// Order emails (free plan): after a website order is paid, email the shop owner the customer's
// details and address. Customers get Square's own receipt email, which carries the same order number.
// Runs from the thank-you page (right away) and from a 10-minute cron (catches buyers who close the
// tab before Square sends them back). A D1 row per order makes sure each order is emailed once.
// @ts-ignore plain JS module
import {SHOP_LOCATION_ID} from '../shop/normalize.mjs';
// @ts-ignore plain JS module
import {prettyPhone} from '../shop/customer.mjs';
// @ts-ignore plain JS module
import {TRANSIT,zoneOf} from '../shop/shipping.mjs';
import {recordRefSale,refLabel} from './refs';
// @ts-ignore plain JS module
import {UPGRADE_PREFIX} from '../shop/upgrades.mjs';

type SendEmail={send:(m:any)=>Promise<unknown>};
type D1={prepare:(q:string)=>{bind:(...a:unknown[])=>{run:()=>Promise<any>;first:()=>Promise<any>};run:()=>Promise<any>}};
export type OrderEnv={ORDER_EMAIL?:SendEmail;ORDER_NOTIFY_TO?:string;ORDER_FROM?:string;DB?:unknown;SQUARE_ACCESS_TOKEN?:string};
type Ctx={waitUntil:(p:Promise<unknown>)=>void}|undefined;

const API='https://connect.squareup.com/v2';
const WEB_SOURCE='Toronto Gadgets website';
const headers=(env:OrderEnv)=>({Authorization:`Bearer ${env.SQUARE_ACCESS_TOKEN}`,'Square-Version':'2025-10-16','Content-Type':'application/json'});
export async function sq(env:OrderEnv,path:string,body?:unknown){
  const r=await fetch(API+path,body===undefined?{headers:headers(env)}:{method:'POST',headers:headers(env),body:JSON.stringify(body)});
  const data:any=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(`Square ${path} ${r.status} ${JSON.stringify(data.errors||'').slice(0,300)}`);
  return data;
}
// Compares addresses loosely (case, spaces, punctuation and the word "unit" ignored).
const squash=(a:string)=>a.toLowerCase().replace(/\bunit\b/g,'').replace(/[^a-z0-9]/g,'').split('').sort().join('');
const money=(m:any)=>m?`$${(Number(m.amount||0)/100).toFixed(2)}`:'$0.00';
export const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const paymentId=(o:any)=>o?.tenders?.find((t:any)=>t.payment_id||t.id)?.payment_id||o?.tenders?.[0]?.id||'';
export const isWebsite=(o:any)=>o?.location_id===SHOP_LOCATION_ID&&(o?.source?.name===WEB_SOURCE||!!o?.metadata?.tg_method||String(o?.tenders?.[0]?.note||'').startsWith('Website order'));
export const isPaid=(o:any)=>o&&o.state!=='CANCELED'&&(o.tenders||[]).length>0&&Number(o.net_amount_due_money?.amount??1)===0;
export const orderNumber=(o:any)=>paymentId(o).slice(0,4);

/**
 * For the thank-you page: the order number, whether it is paid, and what the Google Customer Reviews
 * opt-in needs (buyer email, country, estimated delivery date). The order id is the long random id
 * Square puts in the buyer's own redirect link, so only the buyer sees these.
 */
export async function orderStatus(env:OrderEnv,orderId:string,ctx:Ctx){
  if(!/^[A-Za-z0-9_-]{10,64}$/.test(orderId)) return {paid:false};
  try{
    const {order}=await sq(env,`/orders/${orderId}`);
    if(!isWebsite(order)||!isPaid(order)) return {paid:false};
    const p=notifyOrder(env,order).catch(e=>console.error('order email failed',String(e)));
    ctx?ctx.waitUntil(p):await p;
    // Older or retried checkouts carry no tg_email; Square's payment has the buyer's email then.
    let buyerEmail='';
    if(!order.metadata?.tg_email&&paymentId(order)) buyerEmail=(await sq(env,`/payments/${paymentId(order)}`).catch(()=>({})))?.payment?.buyer_email_address||'';
    return {paid:true,number:orderNumber(order),survey:surveyInfo(order,buyerEmail)};
  }catch{return {paid:false};}
}

// Adds n business days (Mon-Fri) to a date; returns YYYY-MM-DD.
function addBusinessDays(from:Date,n:number){
  const d=new Date(from);let left=n;
  while(left>0){d.setUTCDate(d.getUTCDate()+1);const w=d.getUTCDay();if(w!==0&&w!==6) left--;}
  return d.toISOString().slice(0,10);
}
/** Google Customer Reviews opt-in data: Google emails the survey after the estimated delivery date. */
export function surveyInfo(order:any,fallbackEmail=''){
  const m=order.metadata||{};
  const email=String(m.tg_email||fallbackEmail||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
  const pickup=/pickup/i.test(String(m.tg_method||order.tenders?.[0]?.note||''));
  const province=(String(m.tg_address||'').match(/,\s*([A-Z]{2})\s+[A-Z]\d[A-Z]/)||[])[1]||'ON';
  // Pickup: ready within 2 business days. Shipping: 1 handling day + the slowest transit for the zone.
  const days=pickup?2:1+TRANSIT[zoneOf(province) as keyof typeof TRANSIT][1];
  return {email,country:'CA',deliveryDate:addBusinessDays(new Date(order.created_at||Date.now()),days),orderId:String(order.id)};
}

/** Cron: email any paid website order from the last 2 days that has not been emailed yet. */
export async function sweepOrders(env:OrderEnv){
  if(!env.SQUARE_ACCESS_TOKEN) return;
  const since=new Date(Date.now()-2*86400_000).toISOString();
  const data=await sq(env,'/orders/search',{location_ids:[SHOP_LOCATION_ID],limit:50,query:{filter:{state_filter:{states:['OPEN','COMPLETED']},date_time_filter:{updated_at:{start_at:since}}},sort:{sort_field:'UPDATED_AT',sort_order:'DESC'}}});
  for(const o of data.orders||[]) if(isWebsite(o)&&isPaid(o)) await notifyOrder(env,o).catch(e=>console.error('order email failed',o.id,String(e)));
}

export async function claim(env:OrderEnv,orderId:string){
  const db=env.DB as D1|undefined;if(!db) return true;
  await db.prepare('CREATE TABLE IF NOT EXISTS shop_order_emails (order_id TEXT PRIMARY KEY, sent_at TEXT NOT NULL)').run();
  const r=await db.prepare('INSERT OR IGNORE INTO shop_order_emails (order_id, sent_at) VALUES (?, ?)').bind(orderId,new Date().toISOString()).run();
  return (r?.meta?.changes??0)>0;
}
export async function release(env:OrderEnv,orderId:string){
  const db=env.DB as D1|undefined;if(db) await db.prepare('DELETE FROM shop_order_emails WHERE order_id = ?').bind(orderId).run().catch(()=>{});
}

/** Reads details the cart saved on the order; falls back to the payment note for older orders. */
export function details(order:any,payment:any){
  const m=order.metadata||{};
  const note=String(payment?.note||order.tenders?.[0]?.note||'');
  const parts=note.replace(/^Website order:\s*/,'').split(' | ');
  const ship=payment?.shipping_address||{};
  const squareAddr=[ship.address_line_2,ship.address_line_1,ship.locality,ship.administrative_district_level_1,ship.postal_code].filter(Boolean).join(', ');
  return {
    method:m.tg_method||parts[0]||'',
    name:m.tg_name||(parts.length>1?parts[1]:'')||[payment?.billing_address?.first_name,payment?.billing_address?.last_name].filter(Boolean).join(' '),
    phone:m.tg_phone||(parts.length>2?parts[2]:'')||payment?.buyer_phone_number||'',
    email:m.tg_email||(parts.length>3?parts[3]:'')||payment?.buyer_email_address||'',
    address:m.tg_address||(parts.length>4?parts[4]:''),
    squareEmail:payment?.buyer_email_address||'',
    squareAddr,
  };
}

/** "$8.00 GST (5%)" from the tax Square charged. */
export const taxText=(order:any)=>`${money(order.total_tax_money)} ${(order.taxes||[]).map((t:any)=>`${t.name} (${Number(t.percentage)}%)`).join(' + ')||'tax'}`;

/** Discount codes work once: a paid order that used one marks it used (by Square discount id). */
const USED_TABLE='CREATE TABLE IF NOT EXISTS shop_used_codes (discount_id TEXT PRIMARY KEY, code TEXT NOT NULL, order_id TEXT NOT NULL, used_at TEXT NOT NULL)';
async function markCodeUsed(env:OrderEnv,order:any){
  const db=env.DB as D1|undefined;if(!db) return;
  const used=(order.discounts||[]).map((d:any)=>({...d,id:d.metadata?.tg_discount_id||d.catalog_object_id})).filter((d:any)=>d.id);
  if(!used.length) return;
  await db.prepare(USED_TABLE).run();
  for(const d of used) await db.prepare('INSERT OR IGNORE INTO shop_used_codes (discount_id, code, order_id, used_at) VALUES (?, ?, ?, ?)').bind(d.id,String(order.metadata?.tg_code||d.name||''),String(order.id),new Date().toISOString()).run();
}
/** The order that already used this Square discount, or '' if it is still unused. */
export async function codeUsedBy(env:OrderEnv,discountId:string):Promise<string>{
  const db=env.DB as D1|undefined;if(!db) return '';
  await db.prepare(USED_TABLE).run();
  const row=await db.prepare('SELECT order_id FROM shop_used_codes WHERE discount_id = ?').bind(discountId).first();
  return row?.order_id?String(row.order_id):'';
}

export async function notifyOrder(env:OrderEnv,order:any){
  await markCodeUsed(env,order).catch(e=>console.error('mark code used failed',order.id,String(e)));
  await recordRefSale(env,order).catch(e=>console.error('link sale not counted',order.id,String(e)));
  if(!env.ORDER_EMAIL||!env.ORDER_NOTIFY_TO) return;
  if(!(await claim(env,order.id))) return;
  try{
    const pid=paymentId(order);
    const payment=pid?(await sq(env,`/payments/${pid}`)).payment:null;
    const d=details(order,payment);
    const number=payment?.receipt_number||orderNumber(order);
    const lines=(order.line_items||[]).map((l:any)=>({text:`${l.quantity} × ${l.name}${l.variation_name?` (${l.variation_name})`:''}${l.note==='Free gift'?', FREE GIFT: pack it with the order'+(/ or /.test(l.name)?', and email them to ask which one they need':''):''}`,price:money(l.total_money)}));
    const when=new Date(payment?.created_at||order.created_at).toLocaleString('en-CA',{timeZone:'America/Toronto',dateStyle:'medium',timeStyle:'short'});
    const total=money(order.total_money);
    const sentBy=await refLabel(env,order);
    const needsAddress=!/pickup/i.test(d.method);
    const rows:[string,string][]=[
      ['Order number',`#${number}`],['Placed',when],['How',d.method||'Not given'],
      ['Name',d.name||'Not given'],['Phone',d.phone?prettyPhone(d.phone):'Not given'],['Email',d.email||'Not given'],
      ...(needsAddress?[['Address',d.address||d.squareAddr||'Not given'] as [string,string]]:[]),
      ...(d.squareEmail&&d.squareEmail!==d.email?[['Email used at Square',d.squareEmail] as [string,string]]:[]),
      ...(needsAddress&&d.squareAddr&&d.address&&squash(d.squareAddr)!==squash(d.address)?[['Address changed at Square checkout to',d.squareAddr] as [string,string]]:[]),
      ...(order.metadata?.tg_code?[['Discount code',`${order.metadata.tg_code}: ${money((order.discounts||[]).find((x:any)=>x.metadata?.tg_discount_id)?.applied_money||order.total_discount_money)} off (now used up)`] as [string,string]]:[]),
      ...(sentBy?[['Came through the link of',sentBy] as [string,string]]:[]),
      ['Total paid',`${total} (incl. ${taxText(order)})`],
    ];
    const dash=`https://app.squareup.com/dashboard/sales/transactions/${pid}`;
    const fit=(order.line_items||[]).map((l:any)=>String(l.name||'')).filter((n:string)=>n.startsWith(UPGRADE_PREFIX)).map((n:string)=>n.slice(UPGRADE_PREFIX.length));
    const next=(fit.length?`First: fit the upgrade (${fit.join('; ')}) and test it. `:'')+(needsAddress?'Next: ship with Canada Post (tracked; signature for laptops, tablets, phones and desktops), then reply to this email with the tracking number.':'Next: text or WhatsApp the customer to set a pickup time.');
    const text=[`New website order #${number}`,'',...rows.map(([k,v])=>`${k}: ${v}`),'','Items:',...lines.map((l:any)=>`- ${l.text}: ${l.price}`),'',next,`Square: ${dash}`,'Reply to this email to write to the customer.'].join('\n');
    const html=`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px">
<h2 style="margin:0 0 4px">New website order #${esc(number)}</h2><p style="margin:0 0 16px;color:#5b6b64">${esc(total)} paid · ${esc(d.method)}</p>
<table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table>
<h3 style="margin:20px 0 6px">Items</h3><table style="border-collapse:collapse;width:100%">${lines.map((l:any)=>`<tr><td style="padding:4px 0">${esc(l.text)}</td><td style="padding:4px 0;text-align:right">${esc(l.price)}</td></tr>`).join('')}</table>
<p style="margin-top:20px;padding:10px 12px;background:#eef3ef;border-radius:6px">${esc(next)}</p><p><a href="${esc(dash)}">Open in Square</a> · Reply to this email to write to the customer.</p></div>`;
    const replyTo=/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)?{email:d.email,name:d.name||d.email}:undefined;
    await env.ORDER_EMAIL.send({
      from:{email:env.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets orders'},
      to:env.ORDER_NOTIFY_TO,
      ...(replyTo?{replyTo}:{}),
      subject:`New order #${number}: ${total}, ${d.method||'website'}${d.name?`, ${d.name}`:''}`,
      text,html,
    });
  }catch(e){await release(env,order.id);throw e;}
}
