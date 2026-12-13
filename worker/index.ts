// Cloudflare Worker entry for torontogadgets.com.
// Static pages and files are served straight from Workers static assets (free, unlimited);
// only /api/* runs this code (see run_worker_first in wrangler.jsonc).
import {handleSuppliers} from './suppliers';
type Env={ASSETS:{fetch:(r:Request)=>Promise<Response>};DB:unknown};
export default {
  async fetch(request:Request,env:Env):Promise<Response> {
    (globalThis as any).__TG_DB=env.DB;
    const {pathname}=new URL(request.url);
    if(pathname==='/api/suppliers') return handleSuppliers(request);
    if(pathname.startsWith('/api/')) return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};
