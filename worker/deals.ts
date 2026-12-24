// Sign-ups for deals, updates and offers: who ticked the box, when, where and what it said.
// Sign-up only. Nothing here sends email; whoever sends later must use only rows with no stopped_at,
// and put the unsubscribe link (/api/deals/unsubscribe?t=<token>) and mailing address in every email.
// @ts-ignore plain JS module
import {DEALS_LABEL,MAILING_ADDRESS,dealsNote} from '../shop/deals.mjs';
import type {ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact,underDailyLimit,type D1} from './form-guard';

const TOKEN=/^[a-f0-9]{32}$/;
const table=(db:D1)=>db.prepare('CREATE TABLE IF NOT EXISTS deal_signups (token TEXT PRIMARY KEY, email TEXT NOT NULL, source TEXT NOT NULL, consent TEXT NOT NULL, consent_at TEXT NOT NULL, stopped_at TEXT)').run();

export async function handleDeals(request:Request,env:ShopEnv):Promise<Response>{
  const url=new URL(request.url),db=env.DB as D1|undefined;
  if(!db) return json({error:'Not available right now.'},503);
  await table(db);
  if(url.pathname==='/api/deals/unsubscribe') return unsubscribe(request,db,url.searchParams.get('t')||'');
  if(url.pathname!=='/api/deals'||request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  const token=TOKEN.test(body?.token)?String(body.token):'';
  // Unticked, or the email changed: this page's own sign-up goes away, and a changed email starts a new one.
  if(token) await db.prepare('DELETE FROM deal_signups WHERE token = ? AND stopped_at IS NULL').bind(token).run();
  if(body?.on!==true) return json({ok:true});
  if(!MAILING_ADDRESS) return json({error:'Sign-up is off right now.'},503);
  const email=readContact(String(body.email||'').trim().slice(0,120))?.email;
  if(!email) return json({error:'Enter a valid email.'},400);
  if(!await underDailyLimit(db,'deal_tries',request.headers.get('cf-connecting-ip')||'unknown',20,500)) return json({error:'Please try again tomorrow.'},429);
  const fresh=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  await db.prepare('INSERT INTO deal_signups (token, email, source, consent, consent_at) VALUES (?, ?, ?, ?, ?)')
    .bind(fresh,email,body.source==='request'?'request':'cart',`${DEALS_LABEL} | ${dealsNote()}`,new Date().toISOString()).run();
  return json({ok:true,token:fresh});
}

const page=(title:string,body:string,status=200)=>new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Toronto Gadgets</title><style>body{margin:0;background:#ecd8a8;color:#293b3b;font:17px/1.55 Arial,sans-serif}main{max-width:480px;margin:12vh auto 0;padding:0 24px}h1{font:600 32px/1.2 Georgia,serif;margin:0 0 12px}button{font:bold 16px Arial,sans-serif;background:#293b3b;color:#f3e6c4;border:0;border-radius:999px;padding:14px 26px;cursor:pointer}a{color:#293b3b}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`,
  {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}});
/** GET shows a button, because mail scanners open links on their own; POST unsubscribes every sign-up of that address. */
async function unsubscribe(request:Request,db:D1,t:string){
  const row=TOKEN.test(t)?await db.prepare('SELECT token, email FROM deal_signups WHERE token = ?').bind(t).first():null;
  if(!row) return page('Unsubscribe','<p>This link doesn’t work any more. Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> and we’ll take you off.</p>',404);
  if(request.method!=='POST') return page('Unsubscribe',`<p>Stop deals, updates and offers to <b>${esc(row.email)}</b>?</p><form method="post" action="/api/deals/unsubscribe?t=${row.token}"><button>Unsubscribe</button></form>`);
  await db.prepare('UPDATE deal_signups SET stopped_at = ? WHERE email = ? AND stopped_at IS NULL').bind(new Date().toISOString(),row.email).run();
  return page('You’re unsubscribed','<p>We won’t send you any more deals or offers. If you place an order, we’ll still email you about that order.</p>');
}

/** Cron: forget unsubscribed addresses after 3 years, as the privacy page says. */
export async function sweepDeals(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db) return;
  await table(db);
  await db.prepare('DELETE FROM deal_signups WHERE stopped_at < ?').bind(new Date(Date.now()-3*365*86400_000).toISOString()).run();
}
