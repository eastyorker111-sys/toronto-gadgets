// Instant quotes from /quote. The browser sends SKUs, quantities and who it is for; prices, stock,
// shipping and tax are worked out again here from the live shop, then the PDF goes back to the buyer
// and a copy goes to the shop inbox. D1 keeps only the running number, date and total, no names.
import {liveCatalog,type ShopEnv} from './shop';
import {esc,fromOurSite,json,readContact,underDailyLimit,type D1} from './form-guard';
import {quotePdf} from './quote-pdf';
// @ts-ignore plain JS module shared with the page
import {TYPES,MAX_LINES,allowedFor,buildQuote,conditionText,dollars,printable,stockText} from '../shop/quote.mjs';
// @ts-ignore plain JS module shared with the cart page
import {PROVINCES} from '../shop/customer.mjs';

const MAX_BODY=10_000,PER_CONTACT=12,PER_DAY=150;
const RETRY='We could not make the quote just now. Please try again, or email info@torontogadgets.com.';
const LETTERS='Please use English or French letters here, so it prints properly on the PDF.';

async function nextNumber(db:D1,total:number,firm:boolean){
  await db.prepare('CREATE TABLE IF NOT EXISTS shop_quotes (id INTEGER PRIMARY KEY, created_at TEXT NOT NULL, total INTEGER NOT NULL, firm INTEGER NOT NULL)').run();
  // One statement, so two buyers at the same moment can't get the same number.
  const r=await db.prepare('INSERT INTO shop_quotes (id, created_at, total, firm) SELECT COALESCE(MAX(id),1000)+1, ?, ?, ? FROM shop_quotes RETURNING id').bind(new Date().toISOString(),total,firm?1:0).first();
  return Number(r.id);
}

export async function handleQuote(request:Request,env:ShopEnv):Promise<Response>{
  if(request.method!=='POST') return json({error:'Not found'},404);
  if(!fromOurSite(request,env)) return json({error:'Please use torontogadgets.com.'},403);
  const e=env as any,db=env.DB as D1|undefined;
  const size=Number(request.headers.get('content-length'));
  if(!size||size>MAX_BODY) return json({error:'Bad request.'},413);
  let body:any;try{body=await request.json();}catch{return json({error:'Bad request.'},400);}
  if(!body||typeof body!=='object') return json({error:'Bad request.'},400);
  const field=(k:string,max:number)=>typeof body[k]==='string'?body[k].replace(/[\s\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max):'';
  if(field('website',10)) return json({error:RETRY},400); // honeypot: bots fill every field
  const type=Object.hasOwn(TYPES,field('type',20))?field('type',20):'office',t=TYPES[type];
  const who=field('who',100),contact=field('contact',80),email=field('email',120),reference=field('reference',100);
  if(!who) return json({error:`Please enter the ${t.who.toLowerCase()}.`,field:'who'},400);
  if(!readContact(email)?.email) return json({error:'Please enter a valid email address.',field:'email'},400);
  for(const [k,v] of Object.entries({who,contact,email,reference})) if(!printable(v)) return json({error:LETTERS,field:k},400);
  const province=PROVINCES.includes(body.province)?body.province:'';
  const wanted=(Array.isArray(body.lines)?body.lines:[]).slice(0,MAX_LINES).map((l:any)=>({sku:String(l?.sku||''),qty:l?.qty}));
  if(!wanted.length) return json({error:'Please add at least one item.'},400);

  // Test links have no Square key: they read the public shop list and stamp the PDF as a test copy.
  const sample=!env.SQUARE_ACCESS_TOKEN;
  let items:any[];
  try{items=sample?((await (await fetch('https://torontogadgets.com/api/shop/catalog')).json()) as any).items:await liveCatalog(env);}catch{return json({error:RETRY},503);}
  const ok=items.filter(i=>allowedFor(type,i));
  if(wanted.some((w:any)=>items.some(i=>i.sku===w.sku)&&!ok.some(i=>i.sku===w.sku))) return json({error:'Student funding quotes are for new items only. Please take out the used or open box ones.'},400);
  const quote=buildQuote(wanted,ok,province);
  if(quote.missing.length||!quote.lines.length) return json({error:'One of these items is no longer in the shop. Please take it out and try again.',missing:quote.missing},409);

  let number='TGQ-TEST';
  if(!sample){
    if(!db) return json({error:RETRY},503);
    try{
      if(!await underDailyLimit(db,'quote_requests',email.toLowerCase(),PER_CONTACT,PER_DAY)) return json({error:'We have a lot of quote requests right now. Please email info@torontogadgets.com and we’ll make yours.'},429);
      number=`TGQ-${await nextNumber(db,quote.total,quote.firm)}`;
    }catch(err){console.error('quote number failed',String(err));return json({error:RETRY},503);}
  }
  const pdf=quotePdf({number,date:new Date(),who,contact,email,reference,refLabel:t.ref,typeLabel:t.label,quote,sample});
  const kind=quote.firm?'Quote':'Estimate',filename=`Toronto-Gadgets-${kind}-${number}.pdf`;

  if(e.ORDER_EMAIL&&e.ORDER_NOTIFY_TO){
    const rows:[string,string][]=[['For',`${who} (${t.label})`],['Contact',contact||'Not given'],['Email',email],...(reference?[[t.ref,reference] as [string,string]]:[]),['Delivery',quote.delivery],
      ...quote.lines.map((l:any):[string,string]=>[`${l.qty} x ${l.sku}`,`${l.name}, ${conditionText(l.condition)}, ${dollars(l.price)} each. ${stockText(l)}.`]),['Total with tax',dollars(quote.total)]];
    const next=quote.firm?'Everything on it is in stock. Nothing is set aside until they order. Reply to this email to answer them.':`${quote.toFind} of ${quote.units} units need to be found. Reply to this email to confirm the price and timing.`;
    try{
      await e.ORDER_EMAIL.send({
        from:{email:e.ORDER_FROM||'orders@torontogadgets.com',name:'Toronto Gadgets quotes'},to:e.ORDER_NOTIFY_TO,replyTo:{email,name:contact||who},
        subject:`${kind} ${number}: ${who}, ${quote.units} item${quote.units>1?'s':''}, ${dollars(quote.total)}`,
        text:[`Someone made ${kind==='Quote'?'a quote':'an estimate'} on the website. They already have the attached PDF.`,'',...rows.map(([k,v])=>`${k}: ${v}`),'',next].join('\n'),
        html:`<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:600px"><h2 style="margin:0 0 6px">${kind} ${number}</h2><p style="margin:0 0 12px">They already have the attached PDF.</p><table style="border-collapse:collapse;width:100%">${rows.map(([k,v])=>`<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join('')}</table><p style="margin-top:16px;padding:10px 12px;background:#eef3ef;border-radius:6px">${next}</p></div>`,
        attachments:[{content:pdf.buffer,filename,type:'application/pdf',disposition:'attachment'}],
      });
    }catch(err){console.error(`quote email failed for ${number}`,String(err));} // the buyer still gets the quote
  }
  return new Response(pdf as any,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${filename}"`,'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Quote-Number':number,'X-Quote-Kind':kind,'X-Quote-Total':String(quote.total),'X-Quote-File':filename}});
}
