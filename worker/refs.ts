// Tagged links: torontogadgets.com/<any page>?ref=<code>. The cart sends the code with the order, the order
// keeps it (tg_ref), and a paid order adds one row here: code, order number and amount. No shopper details.
//   ref_links: who has a link. kind is 'partner' (IT helpers, repairers, tutors) or 'group' (companies, associations).
// The owner's private page is /partners/count; its key is stored only as a SHA-256 hash in ref_settings.
import {isPaid,isWebsite,orderNumber,paymentId,sq,type OrderEnv} from './orders';
// @ts-ignore plain JS module shared with the browser
import {itemsCents,normRef,orderRef} from '../shop/refs.mjs';
import {allBenefits,benefitOf,setBenefit} from './groups';

type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>;all:()=>Promise<{results:any[]}>};
export type D1={prepare:(q:string)=>Stmt};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});

export async function refTables(db:D1){
  await db.prepare("CREATE TABLE IF NOT EXISTS ref_links (code TEXT PRIMARY KEY, kind TEXT NOT NULL DEFAULT 'partner', name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)").run();
  await db.prepare('CREATE TABLE IF NOT EXISTS ref_sales (order_id TEXT PRIMARY KEY, code TEXT NOT NULL, number TEXT NOT NULL, payment_id TEXT NOT NULL, items INTEGER NOT NULL, total INTEGER NOT NULL, refunded INTEGER NOT NULL DEFAULT 0, paid_out INTEGER NOT NULL DEFAULT 0, sold_at TEXT NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS ref_settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)').run();
}

/** The link behind a code if it exists and is on, else null. Never throws, so it can't hold up a checkout. */
export async function activeRef(env:OrderEnv,raw:unknown):Promise<{code:string;kind:string;name:string}|null>{
  const code=normRef(raw),db=env.DB as D1|undefined;
  if(!code||!db) return null;
  try{return await db.prepare('SELECT code, kind, name FROM ref_links WHERE code = ? AND active = 1').bind(code).first()||null;}
  catch{return null;}
}

/** Name for the order email: "Sam Khan (sam-khan)", or ''. */
export async function refLabel(env:OrderEnv,order:any):Promise<string>{
  const code=orderRef(order),db=env.DB as D1|undefined;
  if(!code||!db) return '';
  const row=await db.prepare('SELECT name FROM ref_links WHERE code = ?').bind(code).first().catch(()=>null);
  return row?`${row.name} (${code})`:'';
}

/** Adds a paid website order to the count. Safe to call again: one row per order. */
export async function recordRefSale(env:OrderEnv,order:any){
  const code=orderRef(order),db=env.DB as D1|undefined;
  if(!code||!db||!isWebsite(order)||!isPaid(order)) return;
  await refTables(db);
  if(!await db.prepare('SELECT 1 AS x FROM ref_links WHERE code = ?').bind(code).first()) return;
  await db.prepare('INSERT OR IGNORE INTO ref_sales (order_id, code, number, payment_id, items, total, sold_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(String(order.id),code,orderNumber(order),paymentId(order),itemsCents(order),Number(order.total_money?.amount||0),String(order.closed_at||order.updated_at||new Date().toISOString())).run();
}

/** Refunds happen in Square, so ask Square about recent sales before showing the count. */
async function refreshRefunds(env:OrderEnv,db:D1){
  if(!env.SQUARE_ACCESS_TOKEN) return;
  const since=new Date(Date.now()-90*86400_000).toISOString();
  const {results}=await db.prepare('SELECT order_id, payment_id, refunded FROM ref_sales WHERE sold_at >= ? AND refunded < total ORDER BY sold_at DESC LIMIT 35').bind(since).all();
  await Promise.all(results.filter(r=>r.payment_id).map(async r=>{
    const p=(await sq(env,`/payments/${r.payment_id}`).catch(()=>null))?.payment;
    const refunded=Number(p?.refunded_money?.amount||0);
    if(refunded>r.refunded) await db.prepare('UPDATE ref_sales SET refunded = ? WHERE order_id = ?').bind(refunded,r.order_id).run();
  }));
}

const sha=async(v:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))].map(b=>b.toString(16).padStart(2,'0')).join('');
export const setting=async(db:D1,name:string)=>String((await db.prepare('SELECT value FROM ref_settings WHERE name = ?').bind(name).first())?.value||'');
/** True when `key` is the private key whose hash is stored under `name`. */
export const keyIs=async(db:D1,name:string,key:string)=>{const want=await setting(db,name);return !!want&&key.length>=32&&await sha(key)===want;};

async function overview(env:OrderEnv,db:D1){
  await refreshRefunds(env,db).catch(e=>console.error('refund check failed',String(e)));
  const links=(await db.prepare('SELECT code, kind, name, active, created_at FROM ref_links ORDER BY created_at DESC').all()).results;
  const sales=(await db.prepare('SELECT order_id, code, number, items, total, refunded, paid_out, sold_at FROM ref_sales ORDER BY sold_at DESC LIMIT 1000').all()).results;
  let pay=null;try{pay=JSON.parse(await setting(db,'pay')||'null');}catch{}
  return {links,sales,pay,benefits:await allBenefits(db)};
}

export async function handleRefs(request:Request,env:OrderEnv):Promise<Response>{
  const url=new URL(request.url),db=env.DB as D1|undefined;
  if(!db) return json({error:'Not available right now.'},503);
  // A page opened with ?ref= asks whether the code is real before the browser keeps it.
  if(url.pathname==='/api/ref/check'&&request.method==='GET'){
    const link=await activeRef(env,url.searchParams.get('code'));
    // Only a group's name is public: its own people see it on the page. Partners stay unnamed.
    return json(link?{ok:true,code:link.code,kind:link.kind,...(link.kind==='group'?{name:link.name,benefit:await benefitOf(env,link)}:{})}:{ok:false});
  }
  if(url.pathname!=='/api/ref/admin') return json({error:'Not found'},404);
  await refTables(db);
  if(!await keyIs(db,'admin_key',request.headers.get('x-tg-key')||'')) return json({error:'This link isn’t right. Open the private link we sent you.'},401);
  if(request.method==='GET') return json(await overview(env,db));
  if(request.method!=='POST') return json({error:'Not found'},404);
  let b:any;try{b=await request.json();}catch{return json({error:'Bad request.'},400);}
  if(b?.action==='add'){
    const name=String(b.name||'').replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,80),code=normRef(b.code||name);
    if(!name) return json({error:'Type the name first.'},400);
    if(!code) return json({error:'The link name needs 3 to 30 letters or numbers.'},400);
    const r=await db.prepare('INSERT OR IGNORE INTO ref_links (code, kind, name, active, created_at) VALUES (?, ?, ?, 1, ?)').bind(code,b.kind==='group'?'group':'partner',name,new Date().toISOString()).run();
    if(!r?.meta?.changes) return json({error:`“${code}” is already taken. Try another link name.`},409);
  }else if(b?.action==='active'){
    await db.prepare('UPDATE ref_links SET active = ? WHERE code = ?').bind(b.on?1:0,normRef(b.code)).run();
  }else if(b?.action==='paid'){
    await db.prepare('UPDATE ref_sales SET paid_out = ? WHERE order_id = ?').bind(b.on?1:0,String(b.order||'')).run();
  }else if(b?.action==='pay'){
    const value=Number(b.value)||0,kind=b.kind==='percent'?'percent':'fixed';
    if(value<0||value>(kind==='percent'?100:1000)) return json({error:'Please check the amount.'},400);
    await db.prepare('INSERT INTO ref_settings (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value = excluded.value').bind('pay',JSON.stringify(value?{kind,value}:null)).run();
  }else if(b?.action==='benefit'){
    await setBenefit(db,normRef(b.code),b.benefit);
  }else return json({error:'Bad request.'},400);
  return json(await overview(env,db));
}
