// Email check before payment: the cart asks for a 6-digit code we email to the buyer, then goes on to Square.
// It proves the buyer can open that inbox. It does not check the card; Square does that.
// It never blocks a sale: the cart carries on if a code can't be sent, and the order says whether it was checked.
// Codes go out through the business Gmail's Apps Script (docs/checkout-email-code.md), because the Worker's own
// free email binding only reaches the shop's inbox.
// @ts-ignore plain JS module shared with the cart page
import {cleanPhone} from '../shop/customer.mjs';
import type {ShopEnv} from './shop';
import {fromOurSite,json,readContact,type D1} from './form-guard';

export type CodeEnv=ShopEnv&{CODE_MAIL_URL?:string};
const MIN=60_000,HOUR=60*MIN,DAY=24*HOUR;
const CODE_LIFE=10*MIN,TRIES=5;
// Gmail allows 100 emails a day and the tracking emails share them, so codes stop at 60.
const PER_EMAIL_HOUR=5,PER_IP_HOUR=10,PER_DAY=60;
const ID=/^[a-f0-9]{64}$/;

const hex=(b:Uint8Array)=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async(v:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
const ago=(ms:number)=>new Date(Date.now()-ms).toISOString();
const table=(db:D1)=>db.prepare('CREATE TABLE IF NOT EXISTS email_codes (id TEXT PRIMARY KEY, email TEXT NOT NULL, ip_hash TEXT NOT NULL, code_hash TEXT NOT NULL, mail_hash TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, checked INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)').run();
export const codesOn=(env:CodeEnv)=>!!(env.CODE_MAIL_URL&&env.DB);

export async function handleEmailCode(request:Request,env:CodeEnv):Promise<Response>{
  const path=new URL(request.url).pathname.replace(/\/$/,'');
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(path==='/api/email-code/issued') return issued(request,env);
  if(!fromOurSite(request,env)||!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'Please use torontogadgets.com.'},403);
  if(!codesOn(env)) return json({error:'Codes are switched off.'},503);
  if(Number(request.headers.get('content-length')||0)>2000) return json({error:'Bad request.'},413);
  let body:any;try{body=await request.json();}catch{body=null;}
  if(!body||typeof body!=='object') return json({error:'Bad request.'},400);
  const db=env.DB as D1;
  try{
    await table(db);
    if(path==='/api/email-code') return await send(request,env,db,body);
    if(path==='/api/email-code/check') return await check(db,body);
    return json({error:'Not found'},404);
  }catch(e){console.error('email code failed',String(e));return json({error:'Something went wrong on our side. Please try again.'},503);}
}

async function send(request:Request,env:CodeEnv,db:D1,body:any){
  const email=readContact(typeof body.email==='string'?body.email.trim().slice(0,120):'')?.email;
  if(!email||!cleanPhone(body.phone)) return json({error:'Enter your email and a 10-digit phone number.'},400);
  const ip=await sha(`ip:${request.headers.get('cf-connecting-ip')||'unknown'}`);
  const n=await db.prepare('SELECT COUNT(*) AS day, SUM(email = ?1 AND created_at > ?2) AS mine, SUM(ip_hash = ?3 AND created_at > ?2) AS ip FROM email_codes WHERE created_at > ?4').bind(email,ago(HOUR),ip,ago(DAY)).first();
  if(Number(n?.mine)>=PER_EMAIL_HOUR||Number(n?.ip)>=PER_IP_HOUR||Number(n?.day)>=PER_DAY){
    console.error('email code limit reached');
    return json({error:'We can’t send another code right now.'},429);
  }
  const id=hex(crypto.getRandomValues(new Uint8Array(32)));
  const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1_000_000).padStart(6,'0');
  // The mail script is a public address, so it asks us back (issued) before it emails anyone. Only it ever sees the ticket.
  const ticket=hex(crypto.getRandomValues(new Uint8Array(32)));
  // Saved before sending, so sends that overlap still count against the limits.
  await db.prepare('INSERT INTO email_codes (id, email, ip_hash, code_hash, mail_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id,email,ip,await sha(`${id}:${code}`),await sha(`${id}:${ticket}:${email}:${code}`),ago(0)).run();
  const r=await fetch(env.CODE_MAIL_URL!,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,ticket,email,code}),signal:AbortSignal.timeout(12_000)}).then(x=>x.json()).catch(e=>({error:String(e)})) as any;
  if(!r?.ok){console.error('code email not sent',String(r?.error||'').slice(0,150));return json({error:'We couldn’t send the code.'},502);}
  return json({ok:true,id});
}

/** The mail script asks: did you really issue this email and code? Yes only once, and only with the ticket we gave it. */
async function issued(request:Request,env:CodeEnv){
  const b:any=await request.json().catch(()=>null),db=env.DB as D1|undefined;
  if(!db||!ID.test(String(b?.id||''))||!ID.test(String(b?.ticket||''))) return json({ok:false},400);
  await table(db);
  const row=await db.prepare("UPDATE email_codes SET mail_hash = '' WHERE id = ? AND mail_hash = ? AND created_at > ? RETURNING id").bind(b.id,await sha(`${b.id}:${b.ticket}:${b.email}:${b.code}`),ago(2*MIN)).first();
  return json({ok:!!row},row?200:403);
}

async function check(db:D1,body:any){
  const id=String(body.id||''),code=String(body.code||'').replace(/\D/g,'');
  const wrong=()=>json({error:'That code isn’t right. Check the newest email.'},400);
  if(!ID.test(id)||code.length!==6) return wrong();
  // One statement counts the try, so guesses sent at the same time can't share one.
  const row=await db.prepare('UPDATE email_codes SET tries = tries + 1 WHERE id = ? AND tries < ? AND created_at > ? RETURNING code_hash').bind(id,TRIES,ago(CODE_LIFE)).first();
  if(!row) return json({error:'That code has expired. Please send a new one.'},400);
  if(row.code_hash!==await sha(`${id}:${code}`)) return wrong();
  await db.prepare('UPDATE email_codes SET checked = 1 WHERE id = ?').bind(id).run();
  return json({ok:true});
}

/** True if this buyer entered the code for this email in the last day. The Worker decides, never the page. */
export async function emailChecked(env:CodeEnv,id:unknown,email:string){
  if(!codesOn(env)||!ID.test(String(id||''))) return false;
  const row=await (env.DB as D1).prepare('SELECT 1 AS yes FROM email_codes WHERE id = ? AND email = ? AND checked = 1 AND created_at > ?').bind(String(id),email,ago(DAY)).first().catch(()=>null);
  return !!row;
}

/** Cron: forget codes after a day, as the privacy page says. */
export async function sweepEmailCodes(env:CodeEnv){
  if(!codesOn(env)) return;
  await table(env.DB as D1);
  await (env.DB as D1).prepare('DELETE FROM email_codes WHERE created_at < ?').bind(ago(DAY)).run();
}
