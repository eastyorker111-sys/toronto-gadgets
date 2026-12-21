// Price watch (free plan): a shopper leaves an email and a top price on a model page (/used/<slug>).
// Each watch is a D1 row. The owner gets an email for every new watch (a lead), and the 10-minute
// cron emails the owner when an in-stock item matches, with Reply-To set to the shopper and a
// ready-to-send note. Email Routing can only send to the verified business inbox, so the shopper
// hears from the owner directly (one reply), never from an automated list.
// @ts-ignore plain JS module shared with the pages and build scripts
import {familyBySlug} from '../shop/families.mjs';
import {liveCatalog,type ShopEnv} from './shop';

type D1Stmt={bind:(...a:unknown[])=>D1Stmt;run:()=>Promise<any>;first:()=>Promise<any>;all:()=>Promise<{results:any[]}>};
type D1={prepare:(q:string)=>D1Stmt};
const SITE='https://torontogadgets.com';
const DAYS=90;
const EMAIL=/^[^\s@<>"']{1,64}@[^\s@<>"']+\.[a-z]{2,}$/i;
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const money=(cents:number)=>(cents/100).toLocaleString('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});

async function table(db:D1){
  await db.prepare('CREATE TABLE IF NOT EXISTS price_watch (id INTEGER PRIMARY KEY AUTOINCREMENT, family TEXT NOT NULL, email TEXT NOT NULL, max_cents INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, notified TEXT NOT NULL DEFAULT \'\', UNIQUE(family, email))').run();
}

export async function handleWatch(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  const allowed=(env.SHOP_SITE_ORIGIN||SITE).split(',').map(o=>o.trim());
  const origin=request.headers.get('origin')||'';
  if(!allowed.includes(origin)&&origin!==new URL(request.url).origin) return json({error:'Please use torontogadgets.com.'},403);
  const db=env.DB as D1|undefined;if(!db) return json({error:'Price watch is not available right now.'},503);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  if(body?.website) return json({ok:true}); // honeypot: bots fill every field
  const f=familyBySlug(String(body?.family||''));
  const email=String(body?.email||'').trim().toLowerCase();
  const max=Math.round(Number(body?.max)||0);
  if(!f) return json({error:'Unknown model.'},400);
  if(!EMAIL.test(email)) return json({error:'Please enter a valid email.'},400);
  if(max&&(max<50||max>20000)) return json({error:'Please enter a price between $50 and $20,000.'},400);
  await table(db);
  const recent=await db.prepare("SELECT COUNT(*) AS n FROM price_watch WHERE email = ? AND created_at > ?").bind(email,new Date(Date.now()-86400_000).toISOString()).first();
  if(Number(recent?.n)>=10) return json({error:'You have set a lot of watches today. Please try again tomorrow.'},429);
  // A new watch for the same model replaces the old one, and only items that come in later count as matches.
  let current='';
  try{current=(await liveCatalog(env)).filter(i=>i.stock>0&&f.match(i)).map(i=>i.sku).join(',');}catch{}
  await db.prepare('INSERT INTO price_watch (family, email, max_cents, created_at, notified) VALUES (?, ?, ?, ?, ?) ON CONFLICT(family, email) DO UPDATE SET max_cents = excluded.max_cents, created_at = excluded.created_at, notified = excluded.notified')
    .bind(f.slug,email,max*100,new Date().toISOString(),current).run();
  await notifyOwner(env,`New price watch: ${f.name}${max?` up to $${max}`:''}`,[
    `Someone wants a ${f.name}${max?` at or under $${max}`:''}.`,
    `Email: ${email}`,
    `Page: ${SITE}/used/${f.slug}`,
    '',
    'You\'ll get another email from the website when a matching item is in stock. Reply to this email to write to them now.',
  ],email).catch(e=>console.error('watch email failed',String(e)));
  return json({ok:true});
}

/** Cron: email the owner about each watch that now has a matching in-stock item it hasn't been told about. */
export async function sweepWatches(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db||!env.SQUARE_ACCESS_TOKEN) return;
  await table(db);
  await db.prepare('DELETE FROM price_watch WHERE created_at < ?').bind(new Date(Date.now()-DAYS*86400_000).toISOString()).run();
  const {results}=await db.prepare('SELECT * FROM price_watch').all();
  if(!results.length) return;
  const items=(await liveCatalog(env)).filter(i=>i.stock>0);
  for(const w of results){
    const f=familyBySlug(w.family);if(!f) continue;
    const seen=new Set(String(w.notified||'').split(',').filter(Boolean));
    const hits=items.filter(i=>f.match(i)&&!seen.has(i.sku)&&(!w.max_cents||i.price<=w.max_cents));
    if(!hits.length) continue;
    const list=hits.sort((a,b)=>a.price-b.price).slice(0,5);
    const lines=list.map(i=>`- ${i.name}, ${i.condition}, ${money(i.price)}: ${SITE}/shop/${i.slug}`);
    await notifyOwner(env,`Price watch match for ${w.email}: ${f.name}`,[
      `A ${f.name} they asked for is in stock. Reply to this email (it goes to ${w.email}) with the note below, or your own words:`,
      '',
      '---',
      'Hi, you asked us to tell you when a '+f.name+(w.max_cents?` at or under ${money(w.max_cents)}`:'')+' came in. Here\'s what we have now:',
      ...lines,
      '',
      'Tested in Toronto, 15-day warranty, free pickup in East York or Canada Post tracked shipping.',
      'Toronto Gadgets · torontogadgets.com',
      '---',
    ],w.email);
    for(const i of hits) seen.add(i.sku);
    await db.prepare('UPDATE price_watch SET notified = ? WHERE id = ?').bind([...seen].join(','),w.id).run();
  }
}

async function notifyOwner(env:ShopEnv,subject:string,lines:string[],replyTo:string){
  const e=env as any;
  if(!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return;
  const text=lines.join('\n');
  const html=`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px;white-space:pre-wrap">${esc(text)}</div>`;
  await e.ORDER_EMAIL.send({
    from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets website'},
    to:e.ORDER_NOTIFY_TO,
    replyTo:{email:replyTo,name:replyTo},
    subject,text,html,
  });
}
