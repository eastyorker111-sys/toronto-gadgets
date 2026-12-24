// "Find me a device" (free plan): a shopper tells us what they want and leaves an email.
// The owner gets one email per request with Reply-To set to the shopper. The request is also kept in D1
// for 90 days, and the 10-minute cron emails the owner when something that fits is in stock.
// The shopper always hears from the owner, never from an automated list.
// @ts-ignore plain JS module shared with the tests
import {matchWanted,needsModel,pickLine,pickRows,readPicks} from '../shop/wanted.mjs';
import {liveCatalog,type ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact} from './form-guard';

type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>;all:()=>Promise<{results:any[]}>};
type D1={prepare:(q:string)=>Stmt};
type Picks={kind:string;use:string;cpu:string;ram:string;ssd:string;year:string;model:string;qty:number;max:number};
type Hit={name:string;condition:string;price:number;slug:string;sku:string};
const SITE='https://torontogadgets.com';
const DAYS=90,PER_EMAIL=5,PER_DAY=80,MAX_BODY=10_000;
const RETRY='Your request did not go through. Please send it on WhatsApp or email info@torontogadgets.com.';
const money=(cents:number)=>(cents/100).toLocaleString('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});
const list=(hits:Hit[])=>hits.slice(0,5).map(i=>`- ${i.name}, ${i.condition}, ${money(i.price)}: ${SITE}/shop/${i.slug}`);

const table=(db:D1)=>db.prepare("CREATE TABLE IF NOT EXISTS device_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, picks TEXT NOT NULL, email TEXT NOT NULL, created_at TEXT NOT NULL, notified TEXT NOT NULL DEFAULT '')").run();

export async function handleWanted(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  if(!db||!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return json({error:RETRY},503);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>MAX_BODY) return json({error:'That is a bit long. Please shorten it, or email us.'},413);

  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  if(!body||typeof body!=='object') return json({error:'Bad request.'},400);
  if(body.website) return json({ok:true}); // honeypot: bots fill every field
  const p=readPicks(body) as Picks,email=readContact(typeof body.email==='string'?body.email.trim().slice(0,120):'')?.email;
  if(needsModel(p.kind)&&p.model.length<2) return json({error:'Please tell us which one you want.'},400);
  if(!email) return json({error:'Please enter your email so we can get back to you.'},400);

  await table(db);
  const since=new Date(Date.now()-86400_000).toISOString();
  const n=await db.prepare('SELECT COUNT(*) AS total, SUM(email = ?) AS mine FROM device_requests WHERE created_at >= ?').bind(email,since).first();
  if(Number(n?.total)>=PER_DAY||Number(n?.mine)>=PER_EMAIL) return json({error:'We have a lot of requests right now. Please use WhatsApp or call us.'},429);

  let hits:Hit[]=[];
  if(env.SQUARE_ACCESS_TOKEN) try{hits=matchWanted(p,await liveCatalog(env));}catch(err){console.error('request match failed',String(err));}
  const rows:[string,string][]=[...(pickRows(p) as [string,string][]),['Email',email]];
  const next='Reply to this email to answer them. If something that fits comes into stock in the next 90 days, the website emails you again.';
  try{
    await send(env,email,`${p.use==='business'?'Business device':'Device'} request: ${pickLine(p)}${p.qty>1?` x ${p.qty}`:''}`,'Someone wants a device',rows,hits.length?['In stock now and could fit:',...list(hits)]:[],next);
  }catch(err){
    console.error('request email failed',String(err));
    return json({error:RETRY},502);
  }
  // The owner already has the email, so a failed save must not tell the shopper it was lost.
  try{
    await db.prepare('INSERT INTO device_requests (picks, email, created_at, notified) VALUES (?, ?, ?, ?)')
      .bind(JSON.stringify(p),email,new Date().toISOString(),hits.map(i=>i.sku).join(',')).run();
  }catch(err){console.error('request save failed',String(err));}
  return json({ok:true});
}

/** Cron: email the owner about each request that now has a fitting in-stock item they haven't been told about. */
export async function sweepWanted(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db) return;
  await table(db);
  await db.prepare('DELETE FROM device_requests WHERE created_at < ?').bind(new Date(Date.now()-DAYS*86400_000).toISOString()).run();
  if(!env.SQUARE_ACCESS_TOKEN) return;
  const {results}=await db.prepare('SELECT * FROM device_requests').all();
  if(!results.length) return;
  const items=await liveCatalog(env);
  for(const r of results){
    const p=readPicks(JSON.parse(r.picks)) as Picks;
    const seen=new Set(String(r.notified||'').split(',').filter(Boolean));
    const hits=(matchWanted(p,items) as Hit[]).filter(i=>!seen.has(i.sku));
    if(!hits.length) continue;
    await send(env,r.email,`In stock now for ${r.email}: ${pickLine(p)}`,'We may have what they asked for',
      [...(pickRows(p) as [string,string][]),['Asked on',r.created_at.slice(0,10)]],
      [`Hi, you asked us to look for: ${pickLine(p)}. Here's what we have now:`,...list(hits),'','Tested in Toronto, 15-day warranty, free pickup in East York or Canada Post tracked shipping.','Toronto Gadgets · torontogadgets.com'],
      `Reply to this email to write to them. You can copy the note above.`);
    for(const i of hits) seen.add(i.sku);
    await db.prepare('UPDATE device_requests SET notified = ? WHERE id = ?').bind([...seen].join(','),r.id).run();
  }
}

async function send(env:ShopEnv,email:string,subject:string,title:string,rows:[string,string][],lines:string[],next:string){
  const e=env as any;
  await e.ORDER_EMAIL.send({
    from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets website'},
    to:e.ORDER_NOTIFY_TO,
    replyTo:{email,name:email},
    subject,
    text:[...rows.map(([k,v])=>`${k}: ${v}`),'',...(lines.length?[...lines,'']:[]),next].join('\n'),
    html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">${title}</h2><table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table>${lines.length?`<p style="margin:16px 0;white-space:pre-wrap">${esc(lines.join('\n'))}</p>`:''}<p style="padding:10px 12px;background:#eef3ef;border-radius:6px">${next}</p></div>`,
  });
}
