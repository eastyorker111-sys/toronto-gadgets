// Writes the quote as a one- or two-page Letter PDF. Small on purpose: built-in Helvetica, one logo,
// no library, so it runs in about a millisecond on the free plan.
import {LOGO_B64,LOGO_W,LOGO_H} from './quote-logo';
// @ts-ignore plain JS module shared with the page
import {conditionText,dollars,stockText,VALID_DAYS} from '../shop/quote.mjs';

const REG=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,...Array(10).fill(556),278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const BOLD=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,...Array(10).fill(556),333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const WIN:Record<string,number>={'\u20ac':128,'\u2026':133,'\u0152':140,'\u2018':145,'\u2019':146,'\u201c':147,'\u201d':148,'\u2022':149,'\u2013':150,'\u2014':151,'\u0153':156,'\u0178':159};
// Inch marks and other signs from product specs that the font has no letter for.
const plain=(s:string)=>s.replace(/[\u2033\u2036]/g,'"').replace(/\u2032/g,"'").replace(/[\u2011\u2010]/g,'-').replace(/\s+/g,' ');
const code=(c:string)=>WIN[c]??(c.charCodeAt(0)<256?c.charCodeAt(0):63);
const width=(s:string,size:number,bold=false)=>{
  let w=0;for(const c of plain(s)){const base=c.normalize('NFD').charCodeAt(0);w+=(bold?BOLD:REG)[base-32]??(c==='\u2014'||c==='\u2026'?1000:556);}
  return w*size/1000;
};
const escText=(s:string)=>[...plain(s)].map(c=>{const n=code(c);return n===40||n===41||n===92?`\\${String.fromCharCode(n)}`:n<32||n>126?`\\${n.toString(8).padStart(3,'0')}`:String.fromCharCode(n);}).join('');
/** Breaks text to fit a width; a word longer than the line is cut. */
function wrap(s:string,size:number,max:number,bold=false){
  const out:string[]=[];let line='';
  for(let word of plain(s).trim().split(' ')){
    const next=line?`${line} ${word}`:word;
    if(width(next,size,bold)<=max){line=next;continue;}
    if(line) out.push(line);
    while(width(word,size,bold)>max){let n=word.length-1;while(n>1&&width(word.slice(0,n),size,bold)>max)n--;out.push(word.slice(0,n));word=word.slice(n);}
    line=word;
  }
  if(line) out.push(line);
  return out;
}

export type QuoteDoc={number:string;date:Date;who:string;contact:string;email:string;reference:string;refLabel:string;typeLabel:string;quote:any;sample?:boolean};
const day=(d:Date)=>d.toLocaleDateString('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'long',day:'numeric'});
const TEAL='0.161 0.231 0.231',GREY='0.36 0.42 0.4',RULE='0.8 0.83 0.8',CREAM='0.953 0.902 0.769';
const L=48,R=564,BOTTOM=64;

export function quotePdf(d:QuoteDoc):Uint8Array{
  const q=d.quote,title=q.firm?'Quote':'Estimate';
  const pages:string[]=[];let ops:string[]=[],y=0;
  const text=(s:string,x:number,yy:number,size=9.5,o:{bold?:boolean;color?:string;right?:boolean}={})=>ops.push(`BT /${o.bold?'B':'F'} ${size} Tf ${o.color||TEAL} rg ${(o.right?x-width(s,size,o.bold):x).toFixed(2)} ${yy.toFixed(2)} Td (${escText(s)}) Tj ET`);
  const rule=(yy:number,color=RULE,w=.7)=>ops.push(`${color} RG ${w} w ${L} ${yy.toFixed(2)} m ${R} ${yy.toFixed(2)} l S`);
  const box=(x:number,yy:number,w:number,h:number,color:string)=>ops.push(`${color} rg ${x} ${yy.toFixed(2)} ${w} ${h} re f`);
  const para=(s:string,x:number,max:number,size=9,o:{bold?:boolean;color?:string}={},lead=size*1.38)=>{for(const l of wrap(s,size,max,o.bold)){text(l,x,y,size,o);y-=lead;}};
  const newPage=()=>{if(ops.length)pages.push(ops.join('\n'));ops=[];y=744;};
  const tableHead=()=>{
    box(L,y-7,R-L,20,TEAL);const o={bold:true,color:'0.925 0.847 0.659'};
    text('Item',L+8,y,9,o);text('Qty',400,y,9,{...o,right:true});text('Each',478,y,9,{...o,right:true});text('Amount',R-8,y,9,{...o,right:true});y-=24;
  };
  const room=(need:number,table=false)=>{if(y-need>=BOTTOM) return;newPage();text(`${title} ${d.number}, continued`,L,y,9,{color:GREY});y-=26;if(table)tableHead();};

  newPage();
  const lh=42,lw=lh*LOGO_W/LOGO_H;
  ops.push(`q ${lw.toFixed(2)} 0 0 ${lh} ${L} ${y-28} cm /Logo Do Q`);
  text('Toronto Gadgets',L+lw+12,y,15,{bold:true});
  text('A trade name of East Yorker Corp',L+lw+12,y-14,9,{color:GREY});
  text('GST/HST 766421804 RT0001',L+lw+12,y-26,9,{color:GREY});
  text(title,R,y-4,26,{bold:true,right:true});
  y-=48;rule(y,TEAL,1.4);y-=20;
  const top=y;
  text('PREPARED FOR',L,y,7.5,{bold:true,color:GREY});y-=14;
  para(d.who,L,235,11,{bold:true});
  for(const s of [d.contact,d.email,d.reference?`${d.refLabel}: ${d.reference}`:'']) if(s) para(s,L,235,9.5);
  const leftEnd=y;y=top;
  text('FROM',300,y,7.5,{bold:true,color:GREY});y-=14;
  for(const s of ['Toronto Gadgets','East York, Toronto, Ontario','(437) 237-6895','info@torontogadgets.com','torontogadgets.com']){text(s,300,y,9.5);y-=13.1;}
  const midEnd=y;y=top;
  const until=new Date(d.date.getTime()+VALID_DAYS*86400_000);
  for(const [k,v] of [['NUMBER',d.number],['DATE',day(d.date)],['GOOD UNTIL',day(until)]]){text(k,R,y,7.5,{bold:true,color:GREY,right:true});text(v,R,y-13,9.5,{bold:true,right:true});y-=30;}
  y=Math.min(leftEnd,midEnd,y)-12;

  tableHead();
  for(const l of q.lines){
    const specs=wrap(l.specs.filter((s:string)=>!/^we confirm/i.test(s)).join(', '),8.5,290),name=wrap(l.name,10,290,true);
    const note=[conditionText(l.condition),stockText(l),l.sku].filter(Boolean).join('  |  ');
    room(name.length*13+(specs.length+1)*11.5+10,true);
    text(String(l.qty),400,y,10,{right:true});text(dollars(l.price),478,y,10,{right:true});text(dollars(l.total),R-8,y,10,{right:true});
    for(const s of name){text(s,L+8,y,10,{bold:true});y-=12.5;}
    for(const s of specs){text(s,L+8,y,8.5,{color:GREY});y-=11.5;}
    text(note,L+8,y,8.5,{color:GREY});y-=9;rule(y);y-=15;
  }
  room(110);y-=2;
  const row=(k:string,v:string)=>{text(k,478,y,9.5,{color:GREY,right:true});text(v,R-8,y,9.5,{right:true});y-=15;};
  row('Items',dollars(q.goods));
  if(q.discount) row(`Bulk price, ${q.percent}% off computers`,`-${dollars(q.discount)}`);
  row(q.delivery,q.shipping?dollars(q.shipping):'Free');
  row('Subtotal before tax',dollars(q.beforeTax));
  row(q.taxLabel,dollars(q.tax));
  y-=6;box(330,y-9,R-330,26,CREAM);text('Total (CAD)',478,y,11,{bold:true,right:true});text(dollars(q.total),R-8,y,12,{bold:true,right:true});y-=34;

  const terms=[
    ...(q.firm?[`These computers and items are in stock today. Prices are good until ${day(until)}, as long as the items are still in stock. We set them aside once you order.`]
      :[`This is an estimate because ${q.toFind} of the ${q.units} units are not in stock today. We look for matching ones and confirm the exact items, price and timing with you in writing before you pay anything.`]),
    'Used computers are tested by hand and described by grade: A is close to new, B has light wear, C has visible wear and works fully. Items marked New or Open box are sold as that.',
    'Everything we sell has our 15-day warranty: torontogadgets.com/returns. All prices are in Canadian dollars, with tax on its own line.',
    `To order or change anything, reply with ${title.toLowerCase()} number ${d.number} to info@torontogadgets.com, or call or text (437) 237-6895.`,
  ];
  const need=terms.reduce((n,t)=>n+wrap(t,9,R-L).length*12.4+5,18);
  room(need);text('GOOD TO KNOW',L,y,7.5,{bold:true,color:GREY});y-=14;
  for(const t of terms){para(t,L,R-L,9);y-=5;}
  if(ops.length) pages.push(ops.join('\n'));

  // Footer and, on test copies, a clear mark.
  const all=pages.map((p,i)=>{ops=[];rule(46);text('Toronto Gadgets is an independent reseller, not affiliated with the brands it sells.',L,34,7.5,{color:GREY});text(`${d.number}  |  Page ${i+1} of ${pages.length}`,R,34,7.5,{color:GREY,right:true});if(d.sample)text('TEST COPY, NOT A QUOTE',L,18,9,{bold:true,color:'0.75 0.1 0.1'});return `${p}\n${ops.join('\n')}`;});

  // File assembly. Every part is single-byte text except the logo.
  const logo=atob(LOGO_B64),objs:string[]=[];
  const kids=all.map((_,i)=>`${7+i*2} 0 R`).join(' ');
  objs.push('<</Type/Catalog/Pages 2 0 R/Lang(en-CA)>>',`<</Type/Pages/Count ${all.length}/Kids[${kids}]>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
    `<</Type/XObject/Subtype/Image/Width ${LOGO_W}/Height ${LOGO_H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${logo.length}>>\nstream\n${logo}\nendstream`,
    `<</Title(${escText(`${title} ${d.number}, Toronto Gadgets`)})/Author(Toronto Gadgets)>>`);
  all.forEach((p,i)=>objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F 3 0 R/B 4 0 R>>/XObject<</Logo 5 0 R>>>>/Contents ${8+i*2} 0 R>>`,`<</Length ${p.length}>>\nstream\n${p}\nendstream`));
  let out='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const at:number[]=[];
  objs.forEach((o,i)=>{at.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const xref=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${at.map(n=>`${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<</Size ${objs.length+1}/Root 1 0 R/Info 6 0 R>>\nstartxref\n${xref}\n%%EOF`;
  const bytes=new Uint8Array(out.length);for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i);
  return bytes;
}
