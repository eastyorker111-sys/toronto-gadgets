// Refused card emails (free plan): when a shopper's card is refused at checkout and the order stays
// unpaid, email the shop owner once so they can offer help. Runs from the 10-minute cron.
// @ts-ignore plain JS module
import {SHOP_LOCATION_ID} from '../shop/normalize.mjs';
// @ts-ignore plain JS module
import {refused,refusedMessage} from '../shop/declined.mjs';
import {claim,details,isPaid,isWebsite,release,sq,type OrderEnv} from './orders';

const WINDOW=24*3600_000;

export async function sweepRefused(env:OrderEnv){
  if(!env.SQUARE_ACCESS_TOKEN||!env.ORDER_EMAIL||!env.ORDER_NOTIFY_TO) return;
  const since=new Date(Date.now()-WINDOW).toISOString();
  const {payments}=await sq(env,`/payments?location_id=${SHOP_LOCATION_ID}&begin_time=${encodeURIComponent(since)}&sort_order=DESC&limit=100`);
  for(const p of refused(payments)){
    try{
      const {order}=await sq(env,`/orders/${p.order_id}`);
      if(!isWebsite(order)||isPaid(order)) continue;
      const key=`refused:${p.order_id}`;
      if(!(await claim(env,key))) continue;
      const d=details(order,p);
      const m=refusedMessage(order,p,d);
      const replyTo=/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)?{email:d.email,name:d.name||d.email}:undefined;
      try{
        await env.ORDER_EMAIL.send({from:{email:env.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets orders'},to:env.ORDER_NOTIFY_TO,...(replyTo?{replyTo}:{}),...m});
      }catch(e){await release(env,key);throw e;}
    }catch(e){console.error('refused card email failed',p.order_id,String(e));}
  }
}
