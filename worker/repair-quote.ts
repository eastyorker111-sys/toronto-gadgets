// Repair quotes by picture (free plan): a customer sends 1-4 photos and an email or phone number from
// /repairs, and the owner gets one email with the photos attached, Reply-To set to the customer.
// Photos are not stored here. D1 keeps only a hashed contact and a time, to stop the form being flooded.
import type {ShopEnv} from './shop';

type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>};
type D1={prepare:(q:string)=>Stmt};
const SITE='https://torontogadgets.com';
const EMAIL=/^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,}$/i;
const MAX_PHOTOS=4,MAX_PHOTO=2_000_000,MAX_BODY=8_500_000;
const PER_CONTACT=5,PER_DAY=80;
const TABLE='CREATE TABLE IF NOT EXISTS repair_quotes (id INTEGER PRIMARY KEY AUTOINCREMENT, contact_hash TEXT NOT NULL, created_at TEXT NOT NULL)';
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const isJpeg=(b:ArrayBuffer)=>{const a=new Uint8Array(b,0,Math.min(3,b.byteLength));return a[0]===0xff&&a[1]===0xd8&&a[2]===0xff;};

export async function handleRepairQuote(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  const allowed=(env.SHOP_SITE_ORIGIN||SITE).split(',').map(o=>o.trim());
  const origin=request.headers.get('origin')||'';
  if(!allowed.includes(origin)&&origin!==new URL(request.url).origin) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  if(!db||!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return json({error:'Photo quotes are not available right now. Please send your picture on WhatsApp.'},503);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>MAX_BODY) return json({error:'Those photos are too big. Please send fewer.'},413);

  let form:FormData;try{form=await request.formData();}catch{return json({error:'Bad request.'},400);}
  // One line each, so nothing typed can add lines to the email or its subject.
  const field=(name:string,max:number)=>{const v=form.get(name);return typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max):'';};
  if(field('website',10)) return json({ok:true}); // honeypot: bots fill every field
  const contact=field('contact',120),device=field('device',80),problem=field('problem',80),model=field('model',80),note=field('note',600);
  const email=EMAIL.test(contact)?contact.toLowerCase():'';
  const digits=contact.replace(/\D/g,'');
  if(!email&&!(/^[\d\s().+-]+$/.test(contact)&&digits.length>=10&&digits.length<=15)) return json({error:'Please enter an email or a phone number with area code.'},400);

  const files=(form.getAll('photo') as unknown[]).filter((f):f is File=>typeof f==='object'&&f!==null);
  if(!files.length) return json({error:'Please add at least one picture.'},400);
  if(files.length>MAX_PHOTOS||files.some(f=>f.size>MAX_PHOTO)) return json({error:`Please send up to ${MAX_PHOTOS} pictures.`},413);
  const photos=await Promise.all(files.map(f=>f.arrayBuffer()));
  if(!photos.every(isJpeg)) return json({error:'We could not read that picture. Please try another one.'},400);

  await db.prepare(TABLE).run();
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email||digits)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const since=new Date(Date.now()-86400_000).toISOString();
  const n=await db.prepare('SELECT COUNT(*) AS total, SUM(contact_hash = ?) AS mine FROM repair_quotes WHERE created_at >= ?').bind(hash,since).first();
  if(Number(n?.total)>=PER_DAY||Number(n?.mine)>=PER_CONTACT) return json({error:'We have a lot of requests right now. Please send your picture on WhatsApp.'},429);
  await db.prepare('INSERT INTO repair_quotes (contact_hash, created_at) VALUES (?, ?)').bind(hash,new Date().toISOString()).run();

  const what=device||'Repair';
  const rows:[string,string][]=[['Contact',contact],['Repair',what],['Problem',problem||'Not given'],['Model',model||'Not given'],...(note?[['Note',note] as [string,string]]:[])];
  const next=email?'Reply to this email to send them the price.':'Text or call them with the price.';
  try{
    await e.ORDER_EMAIL.send({
      from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets repairs'},
      to:e.ORDER_NOTIFY_TO,
      ...(email?{replyTo:{email,name:email}}:{}),
      subject:`Repair quote: ${what}${model?`, ${model}`:''}`,
      text:['New repair quote request from the website','',...rows.map(([k,v])=>`${k}: ${v}`),'',`${photos.length} picture${photos.length>1?'s':''} attached. ${next}`].join('\n'),
      html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">Repair quote request</h2><table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table><p style="margin-top:16px;padding:10px 12px;background:#eef3ef;border-radius:6px">${photos.length} picture${photos.length>1?'s':''} attached. ${next}</p></div>`,
      attachments:photos.map((content,i)=>({content,filename:`photo-${i+1}.jpg`,type:'image/jpeg',disposition:'attachment'})),
    });
  }catch(err){
    console.error('repair quote email failed',String(err));
    return json({error:'Your picture did not go through. Please send it on WhatsApp.'},502);
  }
  return json({ok:true});
}

/** Cron: forget contacts after a day, as the privacy page says. */
export async function sweepRepairQuotes(env:ShopEnv){
  const db=env.DB as D1|undefined;if(!db) return;
  await db.prepare(TABLE).run();
  await db.prepare('DELETE FROM repair_quotes WHERE created_at < ?').bind(new Date(Date.now()-86400_000).toISOString()).run();
}
