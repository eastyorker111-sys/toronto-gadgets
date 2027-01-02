// The owner's private buying page (/buying): paste a seller's list, get the most to pay for each computer.
// Opened with a private key; only its SHA-256 hash is stored (ref_settings, row buying_key).
// The owner's own numbers (profit, costs, part prices) are kept in ref_settings, row buying, and nowhere in the code.
import {keyIs,refTables,setting,type D1} from './refs';
import {handleShop,type ShopEnv} from './shop';
// @ts-ignore plain JS module with its own tests
import {judgeList,readSettings} from '../shop/buying.mjs';

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const MAX_BYTES=200_000;

export async function handleBuying(request:Request,env:ShopEnv,ctx:{waitUntil:(p:Promise<unknown>)=>void}):Promise<Response>{
  const db=env.DB as D1|undefined;
  if(!db) return json({error:'Not available right now.'},503);
  await refTables(db);
  if(!await keyIs(db,'buying_key',request.headers.get('x-tg-key')||'')) return json({error:'This link isn’t right. Open the private link we sent you.'},401);
  let saved:any=null;try{saved=readSettings(JSON.parse(await setting(db,'buying')||'null'));}catch{}
  if(request.method==='GET') return json({settings:saved});
  if(request.method!=='POST') return json({error:'Not found'},404);
  const raw=await request.text();
  if(raw.length>MAX_BYTES) return json({error:'That list is too long. Paste it in two parts.'},413);
  let b:any;try{b=JSON.parse(raw);}catch{return json({error:'Bad request.'},400);}
  if(b?.settings){
    const s=readSettings(b.settings);
    if(!s) return json({error:'Please check the numbers. One of them is missing or too high.'},400);
    await db.prepare('INSERT INTO ref_settings (name, value) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET value = excluded.value').bind('buying',JSON.stringify(s)).run();
    saved=s;
  }
  if(!saved) return json({error:'Set your profit and costs first.'},400);
  const text=String(b?.text||'');
  if(!text.trim()) return json({settings:saved});
  // Today's own prices, through the same one-minute copy the shop page uses.
  const shop=await handleShop(new Request(new URL('/api/shop/catalog',request.url)),env,ctx);
  if(!shop.ok) return json({error:'Your shop prices are not loading right now. Try again in a minute.'},503);
  const {items,updatedAt}:any=await shop.json();
  return json({settings:saved,updatedAt,...judgeList(text,items,saved,{bringCost:b.bringCost})});
}
