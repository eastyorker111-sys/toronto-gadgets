// Repair quotes (free plan). By picture: a customer sends 1-4 photos, an email and a cell number from
// /repairs, and the owner gets one email with the photos attached, Reply-To set to the customer.
// By phone (kind=call): only a phone number is needed, and the owner gets an email asking to call back.
// Photos are not stored here. D1 keeps only a hashed contact and a time, to stop the form being flooded.
import type {ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact,underDailyLimit,type D1} from './form-guard';

const MAX_PHOTOS=4,MAX_PHOTO=2_000_000,MAX_BODY=8_500_000;
const PER_CONTACT=5,PER_DAY=80;
const isJpeg=(b:ArrayBuffer)=>{const a=new Uint8Array(b,0,Math.min(3,b.byteLength));return a[0]===0xff&&a[1]===0xd8&&a[2]===0xff;};

export async function handleRepairQuote(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  if(!db||!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return json({error:'Photo quotes are not available right now. Please send your picture on WhatsApp.'},503);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>MAX_BODY) return json({error:'Those photos are too big. Please send fewer.'},413);

  let form:FormData;try{form=await request.formData();}catch{return json({error:'Bad request.'},400);}
  // One line each, so nothing typed can add lines to the email or its subject.
  const field=(name:string,max:number)=>{const v=form.get(name);return typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max):'';};
  if(field('website',10)) return json({ok:true}); // honeypot: bots fill every field
  const mail=readContact(field('email',120)),cell=readContact(field('phone',30)),phone=field('phone',30),device=field('device',80),problem=field('problem',80),model=field('model',80),note=field('note',600);
  if(field('kind',10)==='call') return handleCallBack({env,db,cell,phone,name:field('name',80),problem:field('problem',300),page:field('page',80)});
  if(!mail?.email) return json({error:'Please enter your email address.'},400);
  if(!cell||cell.email) return json({error:'Please enter your cell number with area code.'},400);
  const {email}=mail;

  const files=(form.getAll('photo') as unknown[]).filter((f):f is File=>typeof f==='object'&&f!==null);
  if(!files.length) return json({error:'Please add at least one picture.'},400);
  if(files.length>MAX_PHOTOS||files.some(f=>f.size>MAX_PHOTO)) return json({error:`Please send up to ${MAX_PHOTOS} pictures.`},413);
  const photos=await Promise.all(files.map(f=>f.arrayBuffer()));
  if(!photos.every(isJpeg)) return json({error:'We could not read that picture. Please try another one.'},400);

  if(!await underDailyLimit(db,'repair_quotes',email,PER_CONTACT,PER_DAY)) return json({error:'We have a lot of requests right now. Please send your picture on WhatsApp.'},429);

  const what=device||'Repair';
  const rows:[string,string][]=[['Email',email],['Cell',phone],['Repair',what],['Problem',problem||'Not given'],['Model',model||'Not given'],...(note?[['Note',note] as [string,string]]:[])];
  const next='Reply to this email to send them the price, or text or call their cell.';
  try{
    await e.ORDER_EMAIL.send({
      from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets repairs'},
      to:e.ORDER_NOTIFY_TO,
      replyTo:{email,name:email},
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

type CallBack={env:ShopEnv;db:D1;cell:ReturnType<typeof readContact>;phone:string;name:string;problem:string;page:string};

async function handleCallBack({env,db,cell,phone,name,problem,page}:CallBack):Promise<Response>{
  if(!cell||cell.email) return json({error:'Please enter your phone number with area code.'},400);
  if(!await underDailyLimit(db,'repair_quotes',cell.digits,PER_CONTACT,PER_DAY)) return json({error:'We have a lot of requests right now. Please call us at (437) 237-6895.'},429);
  const e=env as any;
  const rows:[string,string][]=[['Phone',phone],['Name',name||'Not given'],['What they need',problem||'Not given'],...(page?[['From page',page] as [string,string]]:[])];
  try{
    await e.ORDER_EMAIL.send({
      from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets repairs'},
      to:e.ORDER_NOTIFY_TO,
      subject:`Call back: ${name||'repair customer'}, ${phone}`,
      text:['A customer asked you to call them about a repair','',...rows.map(([k,v])=>`${k}: ${v}`)].join('\n'),
      html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">Please call this customer</h2><p style="margin:0 0 14px"><a href="tel:${cell.digits.length===10?`+1${cell.digits}`:`+${cell.digits}`}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#293b3b;color:#ecd8a8;font-weight:700;text-decoration:none">Call ${esc(phone)}</a></p><table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table></div>`,
    });
  }catch(err){
    console.error('call back email failed',String(err));
    return json({error:'That did not go through. Please call us at (437) 237-6895.'},502);
  }
  return json({ok:true});
}
