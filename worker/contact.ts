// Messages from /contact (shoppers) and business quote requests: one email to the shop inbox,
// Reply-To set to the customer when they gave an email. The message itself is not stored here.
import type {ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact,underDailyLimit,type D1} from './form-guard';

const MAX_BODY=40_000,PER_CONTACT=6,PER_DAY=80;
const RETRY='Your message did not go through. Please send it on WhatsApp or email info@torontogadgets.com.';

export async function handleContact(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  if(!db||!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return json({error:RETRY},503);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>MAX_BODY) return json({error:'That message is too long. Please shorten it, or email us.'},413);

  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  if(!body||typeof body!=='object') return json({error:'Bad request.'},400);
  const line=(k:string,max:number)=>typeof body[k]==='string'?body[k].replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max):'';
  if(line('website',10)) return json({ok:true}); // honeypot: bots fill every field
  const name=line('name',100),contact=line('contact',250),topic=line('topic',60)||'Question';
  // Line breaks are kept in the message; other control characters are dropped.
  const message=typeof body.message==='string'?body.message.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g,' ').trim().slice(0,12_000):'';
  const who=readContact(contact);
  if(!who) return json({error:'Please enter an email or a phone number with area code.'},400);
  if(message.length<3) return json({error:'Please write your message first.'},400);
  if(!await underDailyLimit(db,'contact_messages',who.email||who.digits,PER_CONTACT,PER_DAY)) return json({error:'We have a lot of messages right now. Please use WhatsApp or call us.'},429);

  const rows:[string,string][]=[['Topic',topic],['Name',name||'Not given'],['Contact',contact]];
  const next=who.email?'Reply to this email to answer them.':'Text or call them to answer.';
  try{
    await e.ORDER_EMAIL.send({
      from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets website'},
      to:e.ORDER_NOTIFY_TO,
      ...(who.email?{replyTo:{email:who.email,name:name||who.email}}:{}),
      subject:`Website message: ${topic}${name?`, from ${name}`:''}`,
      text:[...rows.map(([k,v])=>`${k}: ${v}`),'',message,'',next].join('\n'),
      html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">${esc(topic)}</h2><table style="border-collapse:collapse;width:100%">${rows.slice(1).map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table><p style="margin:16px 0;white-space:pre-wrap">${esc(message)}</p><p style="padding:10px 12px;background:#eef3ef;border-radius:6px">${next}</p></div>`,
    });
  }catch(err){
    console.error('contact email failed',String(err));
    return json({error:RETRY},502);
  }
  return json({ok:true});
}
