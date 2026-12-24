// Cart reminder: a shopper ticks "Email me my cart if I don't finish" and gets ONE email if they leave
// without paying. Consent (CASL) is that unticked box; nobody else is ever emailed.
// This Worker decides who is due and writes the email. It can't email customers on the free plan, so a
// script in the business Gmail (docs/cart-reminders.md) asks every 15 minutes and sends it from there.
// @ts-ignore plain JS module
import {buyable,cartEmail,CONSENT_LABEL,CONSENT_TEXT} from '../shop/cart-email.mjs';
// @ts-ignore plain JS module
import {SHOP_LOCATION_ID} from '../shop/normalize.mjs';
import {liveCatalog,type ShopEnv} from './shop';
import {details,isPaid,isWebsite,sq} from './orders';
import {esc,fromOurSite,json,readContact,underDailyLimit} from './form-guard';

type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>;all:()=>Promise<{results:any[]}>};
type D1={prepare:(q:string)=>Stmt};
type Line={v:string;q:number};

const HOUR=3600_000,DAY=24*HOUR;
const WAIT=3*HOUR;        // quiet time after the last cart change
const TOO_OLD=3*DAY;      // later than this, a reminder is no longer useful
const GAP=7*DAY;          // at most one reminder a week per email address
const KEEP_CART=60*DAY;   // the email's cart and unsubscribe links work this long (CASL: 60 days minimum)
const KEEP_CONSENT=3*365*DAY;
const KEY_NAME='cart-mailer';
const TOKEN=/^[a-f0-9]{32}$/;
const ago=(ms:number)=>new Date(Date.now()-ms).toISOString();
const sha256=async(s:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');

async function tables(db:D1){
  await db.prepare("CREATE TABLE IF NOT EXISTS cart_reminders (token TEXT PRIMARY KEY, email TEXT NOT NULL, lines TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'waiting', consent TEXT NOT NULL, consent_at TEXT NOT NULL, updated_at TEXT NOT NULL, done_at TEXT)").run();
  await db.prepare('CREATE TABLE IF NOT EXISTS cart_reminder_optouts (email_hash TEXT PRIMARY KEY, created_at TEXT NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS site_keys (name TEXT PRIMARY KEY, sha256 TEXT NOT NULL)').run();
}
const readLines=(raw:unknown):Line[]=>(Array.isArray(raw)?raw:[]).slice(0,30)
  .map((l:any)=>({v:String(l?.variationId||''),q:Math.floor(Number(l?.quantity))}))
  .filter(l=>/^[A-Z0-9]{10,40}$/.test(l.v)&&l.q>=1&&l.q<=5);

/** /api/shop/cart-reminder, /saved-cart, /unsubscribe and /cart-mail. Null when the path is none of these. */
export async function handleCartReminders(request:Request,env:ShopEnv,url:URL):Promise<Response|null>{
  const route=`${request.method} ${url.pathname}`;
  const run=({
    'POST /api/shop/cart-reminder':save,
    'GET /api/shop/saved-cart':savedCart,
    'GET /api/shop/unsubscribe':unsubscribePage,
    'POST /api/shop/unsubscribe':unsubscribe,
    'POST /api/shop/cart-mail':nextMail,
  } as Record<string,(r:Request,db:D1,env:ShopEnv,url:URL)=>Promise<Response>>)[route];
  if(!run) return null;
  const db=env.DB as D1|undefined;if(!db) return json({error:'Not available right now.'},503);
  await tables(db);
  return run(request,db,env,url);
}

/** The cart page: turn the reminder on, keep its items current, or turn it off. */
async function save(request:Request,db:D1,env:ShopEnv){
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  const token=TOKEN.test(body?.token)?String(body.token):'';
  const row=token?await db.prepare('SELECT state, email FROM cart_reminders WHERE token = ?').bind(token).first():null;
  const lines=readLines(body?.lines);
  if(!body?.on||!lines.length){
    if(row?.state==='waiting') await db.prepare("DELETE FROM cart_reminders WHERE token = ? AND state = 'waiting'").bind(token).run();
    return json({ok:true,on:false});
  }
  // Without the mail script nothing would ever be sent, so don't collect the address.
  if(!await db.prepare('SELECT 1 AS x FROM site_keys WHERE name = ?').bind(KEY_NAME).first()) return json({error:'Reminders are off right now.'},503);
  const now=new Date().toISOString(),consent=`${CONSENT_LABEL} | ${CONSENT_TEXT}`;
  const email=body.email?readContact(String(body.email).trim().slice(0,120))?.email||'':'';
  if(body.email&&!email) return json({error:'Enter a valid email.'},400);
  // Already emailed, paid or unsubscribed: that request is finished. The box goes back to unticked.
  if(row?.state!=='waiting'&&!email) return json({ok:true,on:false});
  if(row?.state==='waiting'){
    if(email&&email!==row.email) await db.prepare("UPDATE cart_reminders SET email = ?, consent = ?, consent_at = ? WHERE token = ? AND state = 'waiting'").bind(email,consent,now,token).run();
    await db.prepare("UPDATE cart_reminders SET lines = ?, updated_at = ? WHERE token = ? AND state = 'waiting'").bind(JSON.stringify(lines),now,token).run();
    return json({ok:true,on:true,token});
  }
  if(!await underDailyLimit(db,'cart_saves',request.headers.get('cf-connecting-ip')||'unknown',10,200)) return json({error:'Too many requests today.'},429);
  const fresh=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  await db.prepare("DELETE FROM cart_reminders WHERE email = ? AND state = 'waiting'").bind(email).run();
  await db.prepare('INSERT INTO cart_reminders (token, email, lines, consent, consent_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').bind(fresh,email,JSON.stringify(lines),consent,now,now).run();
  return json({ok:true,on:true,token:fresh});
}

/** The email's link: gives back the items only, never the address. */
async function savedCart(_r:Request,db:D1,_env:ShopEnv,url:URL){
  const row=await find(db,url.searchParams.get('t'));
  const lines:Line[]=row&&row.state!=='paid'?JSON.parse(row.lines):[];
  return json({lines:lines.map(l=>({variationId:l.v,quantity:l.q}))});
}
const find=async(db:D1,t:string|null)=>TOKEN.test(t||'')?db.prepare('SELECT * FROM cart_reminders WHERE token = ?').bind(t).first():null;

const page=(title:string,body:string,status=200)=>new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Toronto Gadgets</title><style>body{margin:0;background:#ecd8a8;color:#293b3b;font:17px/1.55 Arial,sans-serif}main{max-width:480px;margin:12vh auto 0;padding:0 24px}h1{font:600 32px/1.2 Georgia,serif;margin:0 0 12px}button{font:bold 16px Arial,sans-serif;background:#293b3b;color:#f3e6c4;border:0;border-radius:999px;padding:14px 26px;cursor:pointer}a{color:#293b3b}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`,
  {status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}});
const GONE='<p>This link has expired. Email <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> and we’ll take you off right away.</p>';
// A button, not an automatic opt-out: mail scanners open links on their own.
async function unsubscribePage(_r:Request,db:D1,_env:ShopEnv,url:URL){
  const row=await find(db,url.searchParams.get('t'));
  if(!row) return page('Unsubscribe',GONE,404);
  return page('Unsubscribe',`<p>We’ll stop sending cart reminders to <b>${esc(row.email)}</b>.</p><form method="post" action="/api/shop/unsubscribe?t=${row.token}"><button>Unsubscribe</button></form>`);
}
async function unsubscribe(_r:Request,db:D1,_env:ShopEnv,url:URL){
  const row=await find(db,url.searchParams.get('t'));
  if(!row) return page('Unsubscribe',GONE,404);
  await db.prepare('INSERT OR IGNORE INTO cart_reminder_optouts (email_hash, created_at) VALUES (?, ?)').bind(await sha256(row.email),new Date().toISOString()).run();
  await db.prepare("DELETE FROM cart_reminders WHERE email = ? AND state = 'waiting'").bind(row.email).run();
  return page('You’re unsubscribed','<p>You won’t get any more cart reminders from us. If you place an order, we’ll still email you about that order.</p><p><a href="https://torontogadgets.com/shop">Back to the shop</a></p>');
}

/**
 * The Gmail script asks for the next email to send. The row is marked as sent BEFORE the email is
 * handed over, so a crash can lose a reminder but never send it twice.
 */
async function nextMail(request:Request,db:D1,env:ShopEnv){
  const key=(request.headers.get('authorization')||'').replace(/^Bearer /,'');
  const known=await db.prepare('SELECT sha256 FROM site_keys WHERE name = ?').bind(KEY_NAME).first();
  if(!key||!known||await sha256(key)!==known.sha256) return json({error:'Unauthorized'},401);
  const {results}=await db.prepare("SELECT * FROM cart_reminders WHERE state = 'waiting' AND updated_at < ? AND updated_at > ? ORDER BY updated_at LIMIT 20").bind(ago(WAIT),ago(TOO_OLD)).all();
  if(!results.length) return json({mail:null});
  // If Square can't be read these throw, nothing is marked, and the next run tries again.
  const [items,paid]=await Promise.all([liveCatalog(env),paidSince(env,results.reduce((a,r)=>r.consent_at<a?r.consent_at:a,results[0].consent_at))]);
  for(const row of results){
    const finish=async(state:string)=>(await db.prepare("UPDATE cart_reminders SET state = ?, done_at = ? WHERE token = ? AND state = 'waiting' AND updated_at = ?").bind(state,new Date().toISOString(),row.token,row.updated_at).run())?.meta?.changes>0;
    if(paid.some(o=>o.token===row.token||(o.email===row.email&&o.at>=row.consent_at))){await finish('paid');continue;}
    if(await db.prepare('SELECT 1 AS x FROM cart_reminder_optouts WHERE email_hash = ?').bind(await sha256(row.email)).first()){await finish('optout');continue;}
    if(await db.prepare("SELECT 1 AS x FROM cart_reminders WHERE email = ? AND state = 'sent' AND done_at > ?").bind(row.email,ago(GAP)).first()){await finish('recent');continue;}
    const rows=buyable(JSON.parse(row.lines),items);
    if(!rows.length){await finish('soldout');continue;}
    if(await finish('sent')) return json({mail:{to:row.email,...cartEmail(rows,row.token)}});
  }
  return json({mail:null});
}

/** Paid website orders since a date: the cart they came from, the buyer's email, and when they paid. */
async function paidSince(env:ShopEnv,since:string){
  const out:{token:string;email:string;at:string}[]=[];let cursor:string|undefined;
  do{
    const data=await sq(env,'/orders/search',{location_ids:[SHOP_LOCATION_ID],limit:100,cursor,query:{filter:{state_filter:{states:['OPEN','COMPLETED']},date_time_filter:{updated_at:{start_at:since}}},sort:{sort_field:'UPDATED_AT',sort_order:'ASC'}}});
    for(const o of data.orders||[]) if(isWebsite(o)&&isPaid(o)) out.push({token:o.metadata?.tg_cart||'',email:String(details(o,null).email).toLowerCase(),at:String(o.updated_at)});
    cursor=data.cursor;
  }while(cursor);
  return out;
}

/** Cron: forget unsent carts after 3 days, sent carts' items after 60, and the consent record after 3 years. */
export async function sweepCartReminders(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db) return;
  await tables(db);
  await db.prepare("DELETE FROM cart_reminders WHERE state != 'sent' AND updated_at < ?").bind(ago(TOO_OLD)).run();
  await db.prepare("UPDATE cart_reminders SET lines = '[]' WHERE state = 'sent' AND done_at < ? AND lines != '[]'").bind(ago(KEEP_CART)).run();
  await db.prepare("DELETE FROM cart_reminders WHERE state = 'sent' AND done_at < ?").bind(ago(KEEP_CONSENT)).run();
}
