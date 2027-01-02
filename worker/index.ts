// Cloudflare Worker entry for torontogadgets.com.
// Static pages and files are served straight from Workers static assets (free, unlimited);
// only /api/*, /mcp (our app in ChatGPT) and /updates.xml (laptop of the day) run this code (see run_worker_first in wrangler.jsonc).
import {handleSuppliers} from './suppliers';
import {handleShop,type ShopEnv} from './shop';
import {sweepOrders} from './orders';
import {sweepRefused} from './declined';
import {sweepReviewAsks} from './reviews';
import {handleWatch,sweepWatches} from './watch';
import {handleRepairQuote} from './repair-quote';
import {handleContact} from './contact';
import {handleQuote} from './quote';
import {handleWanted,sweepWanted} from './wanted';
import {sweepFormLimits} from './form-guard';
import {dailyFeed} from './daily';
import {handleRefs} from './refs';
import {handlePartner} from './partner';
import {handleBuying} from './buying';
import {handleMcp} from './mcp';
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
    if(pathname==='/updates.xml') return dailyFeed(await env.ASSETS.fetch(new Request(request.url,{method:request.method})),request.method);
    if(pathname!=='/mcp'&&!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    const res=pathname==='/mcp'?await handleMcp(request,env,ctx)
      :pathname==='/api/suppliers'?await handleSuppliers(request)
      :pathname.startsWith('/api/shop/')?await handleShop(request,env,ctx)
      :pathname==='/api/watch'?await handleWatch(request,env)
      :pathname==='/api/repair-quote'?await handleRepairQuote(request,env)
      :pathname==='/api/request'?await handleWanted(request,env)
      :pathname==='/api/quote'?await handleQuote(request,env)
      :pathname==='/api/contact'?await handleContact(request,env)
      :pathname.startsWith('/api/ref/')?await handleRefs(request,env)
      :pathname==='/api/partner'?await handlePartner(request,env)
      :pathname==='/api/buying'?await handleBuying(request,env,ctx)
      :new Response('Not found',{status:404});
    // API responses skip the static _headers file, so add the same security headers here.
    const out=new Response(res.body,res);
    for(const [k,v] of Object.entries(API_HEADERS)) if(!out.headers.has(k)) out.headers.set(k,v);
    return out;
  },
  // Every 10 minutes: email the owner about any paid website order not emailed yet (see worker/orders.ts), about orders due a review ask (worker/reviews.ts),
  // about price watches (worker/watch.ts) and device requests (worker/wanted.ts) that now have a match. Also clears day-old form limits (worker/form-guard.ts).
  async scheduled(_event:unknown,env:Env,ctx:{waitUntil:(p:Promise<unknown>)=>void}){
    ctx.waitUntil(sweepOrders(env).catch(e=>console.error('order sweep failed',String(e))));
    ctx.waitUntil(sweepRefused(env).catch(e=>console.error('refused card sweep failed',String(e))));
    ctx.waitUntil(sweepReviewAsks(env).catch(e=>console.error('review sweep failed',String(e))));
    ctx.waitUntil(sweepWatches(env).catch(e=>console.error('watch sweep failed',String(e))));
    ctx.waitUntil(sweepWanted(env).catch(e=>console.error('request sweep failed',String(e))));
    ctx.waitUntil(sweepFormLimits(env).catch(e=>console.error('form limit sweep failed',String(e))));
  }
};
