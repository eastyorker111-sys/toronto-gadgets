// Cloudflare Worker entry for torontogadgets.com.
// Static pages and files are served straight from Workers static assets (free, unlimited);
// only /api/* runs this code (see run_worker_first in wrangler.jsonc).
import {handleSuppliers} from './suppliers';
import {handleShop,type ShopEnv} from './shop';
type Env=ShopEnv&{ASSETS:{fetch:(r:Request)=>Promise<Response>};DB:unknown};
export default {
  async fetch(request:Request,env:Env,ctx:{waitUntil:(p:Promise<unknown>)=>void}):Promise<Response> {
    (globalThis as any).__TG_DB=env.DB;
    const {pathname}=new URL(request.url);
    if(pathname==='/api/suppliers') return handleSuppliers(request);
    if(pathname.startsWith('/api/shop/')) return handleShop(request,env,ctx);
    if(pathname.startsWith('/api/')) return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};
