// Review reminders (free plan): the day after a buyer should have their order, email the shop owner a
// "ask for a Google review" note with the message ready to send. The website never writes to the buyer;
// the owner taps WhatsApp or email and presses Send. Every paid order gets the same reminder, once.
// @ts-ignore plain JS module
import {SHOP_LOCATION_ID} from '../shop/normalize.mjs';
// @ts-ignore plain JS module
import {mailLink,phoneDigits,reviewMessage,whatsAppLink} from '../shop/review.mjs';
import {claim,details,esc,isPaid,isWebsite,orderNumber,paymentId,release,sq,surveyInfo,type OrderEnv} from './orders';

// Orders before this went live (test orders) get no reminder.
const START='2026-12-22T00:00:00Z';
const WINDOW_DAYS=30;
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Toronto'});

/** Cron: runs every 10 minutes, but only emails between 10 AM and 8 PM Toronto time. */
export async function sweepReviewAsks(env:OrderEnv){
  if(!env.SQUARE_ACCESS_TOKEN||!env.ORDER_EMAIL||!env.ORDER_NOTIFY_TO) return;
  const hour=Number(new Date().toLocaleString('en-CA',{timeZone:'America/Toronto',hour:'2-digit',hourCycle:'h23'}));
  if(hour<10||hour>=20) return;
  const since=new Date(Math.max(Date.parse(START),Date.now()-WINDOW_DAYS*86400_000)).toISOString();
  let cursor:string|undefined;
  do{
    const data=await sq(env,'/orders/search',{location_ids:[SHOP_LOCATION_ID],limit:100,cursor,query:{filter:{state_filter:{states:['OPEN','COMPLETED']},date_time_filter:{created_at:{start_at:since}}},sort:{sort_field:'CREATED_AT',sort_order:'ASC'}}});
    for(const o of data.orders||[]) if(isWebsite(o)&&isPaid(o)&&isDue(o)) await remind(env,o).catch(e=>console.error('review reminder failed',o.id,String(e)));
    cursor=data.cursor;
  }while(cursor);
}

/** Due once the estimated delivery (or pickup) day has passed. */
export const isDue=(order:any,day=today())=>deliveryDay(order)<day;
function deliveryDay(order:any){
  // surveyInfo only needs an email to exist; the date does not depend on it.
  return surveyInfo(order,'x@x.xx')!.deliveryDate;
}

async function remind(env:OrderEnv,order:any){
  const key=`review:${order.id}`;
  if(!(await claim(env,key))) return;
  try{
    const pid=paymentId(order);
    const payment=pid?(await sq(env,`/payments/${pid}`)).payment:null;
    await env.ORDER_EMAIL!.send({
      from:{email:env.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets orders'},
      to:env.ORDER_NOTIFY_TO,
      ...reviewEmail(order,details(order,payment),payment?.receipt_number||orderNumber(order)),
    });
  }catch(e){await release(env,key);throw e;}
}

/** Subject, text and HTML of the reminder. */
export function reviewEmail(order:any,d:{name:string;phone:string;email:string},number:string){
  const items=(order.line_items||[]).map((l:any)=>String(l.name||'')).filter((n:string)=>n&&!n.startsWith('Upgrade: '));
  const message=reviewMessage({name:d.name,item:items.length===1?items[0]:''});
  const wa=phoneDigits(d.phone)?whatsAppLink(d.phone,message):'';
  const mail=d.email?mailLink(d.email,message):'';
  const who=d.name||'this buyer';
  const button=(href:string,label:string,bg:string)=>`<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border-radius:999px;background:${bg};color:#ffffff;text-decoration:none;font-weight:600">${label}</a>`;
  return {
    subject:`Ask ${who} for a Google review (order #${number})`,
    text:[`${who} should have order #${number} by now (${items.join(', ')}).`,'If it has not arrived or been picked up yet, wait until it has.','','Message, ready to send:','',message,'',...(wa?[`Send on WhatsApp: ${wa}`]:[]),...(mail?[`Send by email: ${mail}`]:[]),'','Ask every buyer, happy or not, and never offer anything for a review (Google rules).'].join('\n'),
    html:`<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1d2b26;max-width:560px">
<h2 style="margin:0 0 4px">Ask ${esc(who)} for a review</h2>
<p style="margin:0 0 16px;color:#5b6b64">Order #${esc(number)} · ${esc(items.join(', '))}. They should have it by now. If not, wait until they do.</p>
<p style="margin:0 0 16px;padding:14px 16px;background:#f3e6c4;border-radius:10px;white-space:pre-line">${esc(message)}</p>
<p style="margin:0 0 8px">${wa?button(wa,'Send on WhatsApp','#2f6b48'):''}${mail?button(mail,'Send by email','#293b3b'):''}</p>
<p style="margin:8px 0 0;font-size:13px;color:#5b6b64">The message opens typed in. Nothing goes out until you press Send. Ask every buyer, happy or not, and never offer anything for a review (Google rules).</p></div>`,
  };
}
