// Cloudflare Worker entry for torontogadgets.com.
// Static pages and files are served straight from Workers static assets (free, unlimited);
// only /api/* runs this code (see run_worker_first in wrangler.jsonc).
import {handleSuppliers} from './suppliers';
import {handleShop,type ShopEnv} from './shop';
import {sweepOrders} from './orders';
const API_HEADERS:Record<string,string>={
  'Strict-Transport-Security':'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
};
type Env=ShopEnv&{ASSETS:{fetch:(r:Request)=>Promise<Response>};DB:unknown};
export default {
  async fetch(request:Request,env:Env,ctx:{waitUntil:(p:Promise<unknown>)=>void}):Promise<Response> {
    (globalThis as any).__TG_DB=env.DB;
    const {pathname}=new URL(request.url);
    if(!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    const res=pathname==='/api/suppliers'?await handleSuppliers(request)
      :pathname.startsWith('/api/shop/')?await handleShop(request,env,ctx)
      :new Response('Not found',{status:404});
    // API responses skip the static _headers file, so add the same security headers here.
    const out=new Response(res.body,res);
    for(const [k,v] of Object.entries(API_HEADERS)) if(!out.headers.has(k)) out.headers.set(k,v);
    return out;
  },
  // Every 10 minutes: email the owner about any paid website order not emailed yet (see worker/orders.ts).
  async scheduled(_event:unknown,env:Env,ctx:{waitUntil:(p:Promise<unknown>)=>void}){
    ctx.waitUntil(sweepOrders(env).catch(e=>console.error('order sweep failed',String(e))));
  }
};
