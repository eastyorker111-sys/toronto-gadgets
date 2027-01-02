// Online shop API (free plan): live products from Square and Square-hosted checkout.
// Needs the Worker secret SQUARE_ACCESS_TOKEN. Card details never touch this site.
// @ts-ignore plain JS module shared with the build script
import {normalizeCatalog,SHOP_LOCATION_ID} from '../shop/normalize.mjs';
// @ts-ignore plain JS module shared with the cart page
import {validateCustomer,addressLine} from '../shop/customer.mjs';
// @ts-ignore plain JS module shared with the cart page
import {shippingFee} from '../shop/shipping.mjs';
// @ts-ignore plain JS module shared with the cart page
import {taxFor} from '../shop/tax.mjs';
// @ts-ignore plain JS module shared with the cart page
import {normCode,discountCents,codeLabel,MIN_ORDER} from '../shop/discount.mjs';
// @ts-ignore plain JS module shared with the product page and cart
import {pickUpgrades,upgradeLineName} from '../shop/upgrades.mjs';
// @ts-ignore plain JS module shared with the cart page
import {giftFor,giftLine,GIFT_DISCOUNT} from '../shop/gift.mjs';
import {orderStatus,codeUsedBy,type OrderEnv} from './orders';
import {activeRef} from './refs';
import {benefitOf} from './groups';
// @ts-ignore plain JS module shared with the cart page
import {groupFee} from '../shop/groups.mjs';

export type ShopEnv={SQUARE_ACCESS_TOKEN?:string;SHOP_SITE_ORIGIN?:string}&OrderEnv;
type Item={id:string;variationId:string;slug:string;name:string;category:string;price:number;currency:string;condition:string;specs:string[];image:string|null;imageId:string|null;stock:number;sku:string};

export const API='https://connect.squareup.com/v2';
export const FULFILMENT={
  pickup:{label:'Pickup in Toronto'},
  ship:{label:'Canada Post shipping, tracked'},
} as const;
const MAX_QTY=5;
const json=(body:unknown,status=200,cache='no-store')=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':cache,'X-Robots-Tag':'noindex'}});

export async function square(env:ShopEnv,path:string,body:unknown){
  const r=await fetch(API+path,{method:'POST',headers:{Authorization:`Bearer ${env.SQUARE_ACCESS_TOKEN}`,'Square-Version':'2025-10-16','Content-Type':'application/json'},body:JSON.stringify(body)});
  const data:any=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(`Square ${path} ${r.status} ${JSON.stringify(data.errors||'').slice(0,300)}`);
  return data;
}

export async function liveCatalog(env:ShopEnv):Promise<Item[]>{
  const objects:any[]=[],related:any[]=[];let cursor:string|undefined;
  do{const p=await square(env,'/catalog/search',{object_types:['ITEM'],include_related_objects:true,limit:100,cursor});objects.push(...(p.objects||[]));related.push(...(p.related_objects||[]));cursor=p.cursor;}while(cursor);
  const stock:Record<string,number>={};cursor=undefined;
  do{const p=await square(env,'/inventory/counts/batch-retrieve',{location_ids:[SHOP_LOCATION_ID],states:['IN_STOCK'],limit:1000,cursor});for(const c of p.counts||[])stock[c.catalog_object_id]=Number(c.quantity);cursor=p.cursor;}while(cursor);
  return normalizeCatalog(objects,related,stock);
}

export async function handleShop(request:Request,env:ShopEnv,ctx?:{waitUntil:(p:Promise<unknown>)=>void}):Promise<Response>{
  const url=new URL(request.url);
  if(!env.SQUARE_ACCESS_TOKEN) return json({error:'The shop is not connected to Square yet.'},503);
  if(url.pathname==='/api/shop/catalog'&&request.method==='GET'){
    // Cached for 60 seconds at the edge so busy pages make at most one Square call a minute.
    const cache=(caches as any).default as Cache;const key=new Request(url.origin+'/api/shop/catalog');
    // The zone's cache settings can stretch the stored copy to hours, so check its age ourselves
    // and never let browsers keep it (they would show items added since as missing).
    const hit=await cache.match(key);
    if(hit){const body=await hit.text();const at=Date.parse(JSON.parse(body).updatedAt||'');if(Date.now()-at<60_000) return json(JSON.parse(body),200,'no-store');}
    try{
      const body={updatedAt:new Date().toISOString(),items:await liveCatalog(env)};
      ctx?.waitUntil(cache.put(key,json(body,200,'public, max-age=60')));
      return json(body,200,'no-store');
    }catch{return json({error:'Products are temporarily unavailable.'},503);}
  }
  if(url.pathname==='/api/shop/checkout'&&request.method==='POST') return checkout(request,env,url);
  if(url.pathname==='/api/shop/code'&&request.method==='GET'){
    const r=await lookUpCode(env,url.searchParams.get('code'));
    if('error' in r) return json({error:r.error},r.status);
    return json({code:r.code,kind:r.kind,value:r.value,label:codeLabel(r),minOrder:MIN_ORDER});
  }
  if(url.pathname==='/api/shop/order'&&request.method==='GET') return json(await orderStatus(env,url.searchParams.get('orderId')||'',ctx));
  return json({error:'Not found'},404);
}

type Code={id:string;code:string;kind:'amount'|'percent';value:number};
/** A code is a Square catalog discount (Items > Discounts) whose name matches it, at this location. */
async function findCode(env:ShopEnv,code:string):Promise<Code|null>{
  let cursor:string|undefined;
  do{
    const p=await square(env,'/catalog/search',{object_types:['DISCOUNT'],limit:100,cursor});
    for(const o of p.objects||[]){
      const d=o.discount_data||{};
      if(o.is_deleted||normCode(d.name)!==code) continue;
      const here=o.present_at_all_locations?!(o.absent_at_location_ids||[]).includes(SHOP_LOCATION_ID):(o.present_at_location_ids||[]).includes(SHOP_LOCATION_ID);
      if(!here) continue;
      if(d.discount_type==='FIXED_AMOUNT'&&Number(d.amount_money?.amount)>0) return {id:o.id,code,kind:'amount',value:Number(d.amount_money.amount)};
      const pct=Number(d.percentage);
      if(d.discount_type==='FIXED_PERCENTAGE'&&pct>0&&pct<=100) return {id:o.id,code,kind:'percent',value:pct};
    }
    cursor=p.cursor;
  }while(cursor);
  return null;
}
async function lookUpCode(env:ShopEnv,raw:unknown):Promise<Code|{error:string;status:number}>{
  const code=normCode(raw);
  if(!code) return {error:'Enter a code.',status:400};
  try{
    const found=await findCode(env,code);
    if(!found) return {error:'That code isn’t valid. Check the spelling or ask us.',status:404};
    if(await codeUsedBy(env,found.id)) return {error:'That code has already been used. Each code works once.',status:410};
    return found;
  }catch{return {error:'Codes can’t be checked right now. Please try again.',status:503};}
}

async function checkout(request:Request,env:ShopEnv,url:URL){
  const allowed=(env.SHOP_SITE_ORIGIN||'https://torontogadgets.com').split(',').map(o=>o.trim());
  const origin=request.headers.get('origin')||'';
  if(!allowed.includes(origin)&&origin!==url.origin) return json({error:'Please check out from torontogadgets.com.'},403);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  const method=body?.method as keyof typeof FULFILMENT;
  if(!FULFILMENT[method]) return json({error:'Choose pickup or Canada Post shipping.'},400);
  const {errors,clean:cust}=validateCustomer(body?.customer,method);
  if(Object.keys(errors).length) return json({error:'Please fill in the highlighted details.',fields:errors},400);
  const lines=Array.isArray(body?.lines)?body.lines.slice(0,30):[];
  if(!lines.length) return json({error:'Your cart is empty.'},400);
  let items:Item[];try{items=await liveCatalog(env);}catch{return json({error:'Checkout is temporarily unavailable. Please try again or contact us.'},503);}
  const byVariation=new Map(items.map(i=>[i.variationId,i]));
  const lineItems:any[]=[];const upgradeNames:string[]=[];let sub=0;const problems:string[]=[];const shipLines:{category:string;quantity:number}[]=[];
  for(const l of lines){
    const item=byVariation.get(String(l?.variationId||''));const qty=Math.floor(Number(l?.quantity));
    if(!item){problems.push('An item in your cart is no longer available.');continue;}
    if(!(qty>=1&&qty<=MAX_QTY)){problems.push(`Please check the quantity for ${item.name}.`);continue;}
    if(item.stock<qty){problems.push(item.stock?`Only ${item.stock} ${item.name} left.`:`${item.name} just sold out.`);continue;}
    // Memory and storage upgrades: the browser only names them; what can be fitted and its price come from shop/upgrades.mjs.
    const ups=pickUpgrades(item,l?.upgrades);
    if(ups.missing){problems.push(`The upgrade you picked for ${item.name} isn’t offered any more. Please remove it and try again.`);continue;}
    sub+=(item.price+ups.price)*qty;
    lineItems.push({catalog_object_id:item.variationId,quantity:String(qty)});
    // Its own line, right under the computer, so it shows on the receipt, the order email and the Orders tab.
    for(const u of ups.list){const name=upgradeLineName(item,u);upgradeNames.push(name);lineItems.push({name,quantity:String(qty),base_price_money:{amount:u.price,currency:'CAD'}});}
    shipLines.push({category:item.category,quantity:qty});
  }
  if(problems.length) return json({error:problems.join(' '),items},409);
  // Free gift (shop/gift.mjs): worked out here from live stock, never taken from the browser's word.
  const gift:Item|null=giftFor(lineItems.map(l=>({variationId:l.catalog_object_id,quantity:Number(l.quantity)})),items);
  // The cart promised a gift that has just run out: say so before they pay, and let them decide.
  if(body?.gift&&!gift) return json({error:'The free gift just ran out, so it’s off your order. Press checkout again if you’d still like to go ahead.',giftGone:true,items},409);
  // Discount code: checked again here so a code can't be made up, reused or used under the minimum.
  let code:Code|null=null;let off=0;
  if(normCode(body?.code)){
    const r=await lookUpCode(env,body.code);
    if('error' in r) return json({error:r.error,codeError:true},r.status===503?503:400);
    code=r;
    off=discountCents(code,sub);
    if(!off) return json({error:`Discount codes work on orders of $${MIN_ORDER/100} or more (before shipping and tax).`,codeError:true},400);
  }
  // Sent as the exact dollars the cart showed (worked out on the items only); Square spreads it over the order.
  const discounts=code?[{uid:'code',name:`Code ${code.code}`,metadata:{tg_discount_id:code.id},scope:'ORDER',type:'FIXED_AMOUNT',amount_money:{amount:off,currency:'CAD'}}]:[];
  const allDiscounts:any[]=gift?[...discounts,GIFT_DISCOUNT]:discounts;
  if(gift) lineItems.push(giftLine(gift));
  const f=FULFILMENT[method];
  const ref=await activeRef(env,body?.ref); // who sent them (worker/refs.ts); unknown codes are ignored
  // A group's benefit may have changed since the cart was opened. Never charge more than the cart showed.
  const benefit=await benefitOf(env,ref);
  const full=method==='ship'?shippingFee(shipLines,cust.province):0;
  const fee=groupFee(benefit,full,cust.province);
  if(fee>groupFee(body?.benefit,full,cust.province)) return json({error:'The delivery price changed. Please check your total and try again.',benefit},409);
  if(fee) lineItems.push({name:`${f.label} (${cust.province})`,quantity:'1',base_price_money:{amount:fee,currency:'CAD'}});
  // Tax follows the delivery province. ORDER scope taxes the items and the delivery charge together;
  // auto-apply stays off, or Square adds its own 13% Ontario tax to every order.
  const tax=taxFor(method,cust.province);
  const site=url.origin;
  const name=`${cust.firstName} ${cust.lastName}`;const addr=addressLine(cust);
  // Kept on the Square order so the order email (worker/orders.ts) and the dashboard have them.
  const metadata:Record<string,string>={tg_method:f.label,tg_name:name,tg_email:cust.email,tg_phone:cust.phone};
  if(addr) metadata.tg_address=addr.slice(0,255);
  if(code) metadata.tg_code=code.code;
  if(ref) metadata.tg_ref=ref.code;
  if(upgradeNames.length) metadata.tg_upgrades=upgradeNames.join('; ').slice(0,255);
  const prefill:any={buyer_email:cust.email,buyer_phone_number:cust.phone};
  if(method!=='pickup') prefill.buyer_address={first_name:cust.firstName,last_name:cust.lastName,address_line_1:cust.address,...(cust.unit?{address_line_2:`Unit ${cust.unit}`}:{}),locality:cust.city,administrative_district_level_1:cust.province,postal_code:cust.postal,country:'CA'};
  const link=(extra:boolean)=>square(env,'/online-checkout/payment-links',{
    idempotency_key:crypto.randomUUID(),
    order:{location_id:SHOP_LOCATION_ID,taxes:[{uid:'tax',name:tax.name,percentage:String(tax.rate),scope:'ORDER'}],line_items:lineItems,...(allDiscounts.length?{discounts:allDiscounts}:{}),pricing_options:{auto_apply_taxes:false},...(extra?{metadata}:{})},
    checkout_options:{redirect_url:`${site}/cart/thanks/`,ask_for_shipping_address:method!=='pickup',allow_tipping:false,accepted_payment_methods:{apple_pay:true,google_pay:true}},
    ...(extra?{pre_populated_data:prefill}:{}),
    // The details also ride on the payment note, which Square shows on the payment in the dashboard.
    payment_note:`Website order: ${f.label} | ${name} | ${cust.phone} | ${cust.email}${addr?` | ${addr}`:''}${code?` | Code ${code.code}`:''}${upgradeNames.length?` | ${upgradeNames.join('; ')}`:''}`.slice(0,460)+(ref?` | Ref ${ref.code}`:''),
  });
  try{
    let data:any;
    // If Square ever refuses the pre-filled details, still open checkout: the payment note keeps them.
    let prefillError='';
    try{data=await link(true);}catch(e){prefillError=String(e).match(/"code":"[A-Z_]+"|"field":"[a-z_.\[\]0-9]+"/g)?.join(',')||'unknown';console.error('payment link with details failed',String(e));data=await link(false);}
    return json({url:data.payment_link?.url,...(prefillError?{prefill:prefillError}:{})});
  }catch{return json({error:'Checkout is temporarily unavailable. Please try again or contact us.'},502);}
}
