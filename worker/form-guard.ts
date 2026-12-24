// Shared by the public forms that email the shop (worker/repair-quote.ts, worker/contact.ts, worker/cart-reminders.ts):
// JSON replies, safe text, contact checks and a small daily limit so a form can't be flooded.
import type {ShopEnv} from './shop';

export type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>};
export type D1={prepare:(q:string)=>Stmt};
const SITE='https://torontogadgets.com';
const EMAIL=/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,}$/i;
export const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
export const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function fromOurSite(request:Request,env:ShopEnv){
  const allowed=(env.SHOP_SITE_ORIGIN||SITE).split(',').map(o=>o.trim());
  const origin=request.headers.get('origin')||'';
  return allowed.includes(origin)||origin===new URL(request.url).origin;
}

/** An email address or a phone number with area code, or null. */
export function readContact(contact:string):{email:string;digits:string}|null{
  const email=EMAIL.test(contact)?contact.toLowerCase():'';
  const digits=contact.replace(/\D/g,'');
  if(!email&&!(/^[\d\s().+-]+$/.test(contact)&&digits.length>=10&&digits.length<=15)) return null;
  return {email,digits};
}

type Table='repair_quotes'|'contact_messages'|'cart_saves';
const create=(table:Table)=>`CREATE TABLE IF NOT EXISTS ${table} (id INTEGER PRIMARY KEY AUTOINCREMENT, contact_hash TEXT NOT NULL, created_at TEXT NOT NULL)`;

/** Counts this send against the day's limits. False means the limit is reached. Only a hash of the contact is kept. */
export async function underDailyLimit(db:D1,table:Table,key:string,perContact:number,perDay:number){
  await db.prepare(create(table)).run();
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const since=new Date(Date.now()-86400_000).toISOString();
  const n=await db.prepare(`SELECT COUNT(*) AS total, SUM(contact_hash = ?) AS mine FROM ${table} WHERE created_at >= ?`).bind(hash,since).first();
  if(Number(n?.total)>=perDay||Number(n?.mine)>=perContact) return false;
  await db.prepare(`INSERT INTO ${table} (contact_hash, created_at) VALUES (?, ?)`).bind(hash,new Date().toISOString()).run();
  return true;
}

/** Cron: forget contacts after a day, as the privacy page says. */
export async function sweepFormLimits(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db) return;
  const cutoff=new Date(Date.now()-86400_000).toISOString();
  for(const table of ['repair_quotes','contact_messages','cart_saves'] as const){
    await db.prepare(create(table)).run();
    await db.prepare(`DELETE FROM ${table} WHERE created_at < ?`).bind(cutoff).run();
  }
}
