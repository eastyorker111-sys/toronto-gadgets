// TG Networking supplier API, served by the Cloudflare Worker (was app/api/suppliers/route.ts on Vercel).
import {accountForSession,perform,publicAccount,sessionCookie} from '../app/lib/supplier-server';
import {dashboard} from '../app/lib/supplier-market';
import {marketplace} from '../app/lib/marketplace';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
const json=(body:unknown,status=200,extra:Record<string,string>={})=>new Response(JSON.stringify(body),{status,headers:{...headers,'Content-Type':'application/json',...extra}});
const cookie=(request:Request,name:string)=>{for(const part of (request.headers.get('cookie')||'').split(';')){const i=part.indexOf('=');if(i>0&&part.slice(0,i).trim()===name)return decodeURIComponent(part.slice(i+1).trim());}return undefined;};
export async function handleSuppliers(request:Request):Promise<Response> {
  if(request.method==='GET') return get(request);
  if(request.method==='POST') return post(request);
  return json({error:'Method not allowed.'},405,{Allow:'GET, POST'});
}
async function get(request:Request) {
  const params=new URL(request.url).searchParams;
  try {const account=await accountForSession(cookie(request,sessionCookie));if(params.get('market')==='1'){if(!account)return json({error:'Sign in required.'},401);return json(await marketplace(account,Object.fromEntries(params)));}return json({account:account?publicAccount(account):null,...(account?await dashboard(account):{})});}
  catch {return json({error:'Supplier accounts are temporarily unavailable.'},503);}
}
async function post(request:Request) {
  // SUPPLIER_SITE_ORIGIN may list several origins, comma-separated (live domain + preview URL).
  const allowed=(process.env.SUPPLIER_SITE_ORIGIN||'https://torontogadgets.com').split(',').map(o=>o.trim());
  const origin=request.headers.get('origin')||'';
  if(!allowed.includes(origin)||!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'Request not allowed.'},403);
  try {
    const reader=request.body?.getReader(); if(!reader) throw new Error('Empty request.');
    let raw='',size=0; const decoder=new TextDecoder();
    while(true) {const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>600000){await reader.cancel();return json({error:'Request too large.'},413);}raw+=decoder.decode(value,{stream:true});}
    raw+=decoder.decode(); const body=JSON.parse(raw);
    const ip=request.headers.get('cf-connecting-ip')||'unknown';
    const result=await perform(body.action,body,cookie(request,sessionCookie),ip);
    const {session,clearSession,...visible}=result as typeof result & {session?:string;clearSession?:boolean};
    const extra:Record<string,string>={};
    if(session||clearSession) extra['Set-Cookie']=`${sessionCookie}=${session||''}; Path=/; Max-Age=${clearSession?0:12*60*60}; HttpOnly; SameSite=Strict${origin.startsWith('https:')?'; Secure':''}`;
    return json(visible,200,extra);
  } catch(e) {const message=e instanceof Error?e.message:'Unable to complete this request.';return json({error:/SQL|constraint|fetch|JSON|Unexpected|D1/i.test(message)?'Unable to complete this request. Please check your details and try again.':message},400);}
}
