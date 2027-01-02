// "Ask for your link" on /partners: one email to the shop inbox, Reply-To set to the person who asked.
// The owner adds them on the private page /partners/count. Nothing they typed is stored here.
import type {ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact,underDailyLimit,type D1} from './form-guard';
// @ts-ignore plain JS module shared with the page
import {normRef,PARTNER_TYPES} from '../shop/refs.mjs';

const RETRY='That did not go through. Please send it on WhatsApp or email info@torontogadgets.com.';

export async function handlePartner(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  if(!db||!e.ORDER_EMAIL||!e.ORDER_NOTIFY_TO) return json({error:RETRY},503);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>10_000) return json({error:'That is too long. Please shorten it, or email us.'},413);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  const line=(k:string,max:number)=>typeof body?.[k]==='string'?body[k].replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max):'';
  if(line('website',10)) return json({ok:true}); // honeypot: bots fill every field
  const name=line('name',80),contact=line('contact',250),about=line('about',600);
  const type=PARTNER_TYPES.includes(body?.type)?body.type:'Not given';
  if(name.length<2) return json({error:'Please tell us your name or your business name.'},400);
  const who=readContact(contact);
  if(!who) return json({error:'Please enter an email or a phone number with area code.'},400);
  if(!await underDailyLimit(db,'contact_messages',`partner:${who.email||who.digits}`,3,80)) return json({error:'We have a lot of messages right now. Please use WhatsApp or call us.'},429);
  const code=normRef(name),add=`https://torontogadgets.com/partners/count#add=${encodeURIComponent(name)}`;
  const rows:[string,string][]=[['Name',name],['What they do',type],['Contact',contact],['About',about||'Not given'],['Link name to use',code||'Pick one when you add them']];
  const next=`To give them a link: open your partner page on a device where it already works, and press Add. Then ${who.email?'reply to this email':'text them'} with their link.`;
  try{
    await e.ORDER_EMAIL.send({
      from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets website'},
      to:e.ORDER_NOTIFY_TO,
      ...(who.email?{replyTo:{email:who.email,name}}:{}),
      subject:`Partner link asked for: ${name}`,
      text:[...rows.map(([k,v])=>`${k}: ${v}`),'',next,add].join('\n'),
      html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">Partner link asked for</h2><table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table><p style="margin-top:20px;padding:10px 12px;background:#eef3ef;border-radius:6px">${esc(next)}</p><p><a href="${esc(add)}">Open the partner page</a></p></div>`,
    });
  }catch(err){console.error('partner email failed',String(err));return json({error:RETRY},502);}
  return json({ok:true});
}
