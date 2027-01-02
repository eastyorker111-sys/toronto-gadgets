// Our app inside ChatGPT: https://torontogadgets.com/mcp (Model Context Protocol over plain HTTP, no sign-in).
// Read-only on purpose: it searches the live shop and links to our own pages, where people pay.
// It keeps nothing about who asked or what they asked. See docs/chatgpt-app.md.
import {handleShop,type ShopEnv} from './shop';
// @ts-ignore plain JS module
import {KINDS,MAX_CARDS,PROGRAM_SLUGS,PROVINCES,SORTS,USES,computersForSoftware,productDetails,searchProducts} from '../shop/assistant.mjs';
// @ts-ignore plain JS module
import {WIDGET_HTML,WIDGET_URI} from '../shop/assistant-widget.mjs';

const SITE='https://torontogadgets.com';
const PHOTOS='https://items-images-production.s3.us-west-2.amazonaws.com';
const VERSIONS=['2025-11-25','2025-06-18','2025-03-26'];
const MAX_BODY=32_768;
const MIME='text/html;profile=mcp-app';
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID'};

const INSTRUCTIONS='Toronto Gadgets is a shop in Toronto, Canada. It sells tested used business laptops, desktops and phones, plus new accessories. Stock and prices are live and in Canadian dollars, before tax and delivery. It delivers inside Canada only, or people can pick up for free in Toronto. People pay on torontogadgets.com. When a result has exact=false, say that nothing matched everything and that these are the closest. Say "tested and used", not "refurbished".';

const str=(description:string,extra={})=>({type:'string',description,...extra});
const n=(description:string,extra={})=>({type:'number',minimum:0,description,...extra});
const limit={type:'integer',minimum:1,maximum:MAX_CARDS,description:`How many to show, 1 to ${MAX_CARDS}. Default 6.`};
const PRODUCT={
  id:{type:'string'},name:{type:'string'},price:{type:'number',description:'Before tax and delivery'},currency:{type:'string'},condition:{type:'string'},is_new:{type:'boolean'},
  specs:{type:'array',items:{type:'string'}},in_stock:{type:'boolean'},image:{type:'string'},photo_note:{type:'string'},why:{type:'string'},url:{type:'string',description:'Page where it can be bought'},
};
const object=(properties:Record<string,unknown>,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const LIST={exact:{type:'boolean',description:'false: nothing met every wish, these are the closest'},total:{type:'integer',description:'How many met every wish'},products:{type:'array',items:object(PRODUCT)}};

const tool=(name:string,title:string,description:string,inputSchema:unknown,outputSchema:unknown,doing:string,done:string)=>({
  name,title,description,inputSchema,outputSchema,
  annotations:{title,readOnlyHint:true,destructiveHint:false,openWorldHint:false,idempotentHint:true},
  securitySchemes:[{type:'noauth'}],
  _meta:{ui:{resourceUri:WIDGET_URI},'openai/outputTemplate':WIDGET_URI,securitySchemes:[{type:'noauth'}],'openai/toolInvocation/invoking':doing,'openai/toolInvocation/invoked':done},
});
const TOOLS=[
  tool('search_products','Search Toronto Gadgets',
    'Use this when someone in Canada wants to buy a laptop, workstation, 2-in-1, desktop, phone or tech accessory, and you want real items in stock with live prices. Put budget, memory, screen size and purpose in their own fields, and only brand or model words in query. Do not use it for repairs, selling a device, or delivery outside Canada.',
    object({
      query:str('Brand, model or part words, for example "ThinkPad T14" or "USB-C hub". Leave out for a general search.',{maxLength:120}),
      kind:str('Type of product. "laptop" includes workstations and 2-in-1s.',{enum:Object.keys(KINDS)}),
      use:str('What the computer is for. Ranks computers by how well they suit it.',{enum:Object.keys(USES)}),
      min_price:n('Lowest price in Canadian dollars'),max_price:n('Highest price in Canadian dollars'),
      min_memory_gb:n('Least memory (RAM) in GB'),min_storage_gb:n('Least storage in GB. 1 TB is 1024.'),
      min_screen_inches:n('Smallest screen in inches'),max_screen_inches:n('Largest screen in inches'),
      touch_screen:{type:'boolean',description:'true when a touch screen is a must'},
      condition:str('"used" includes open box',{enum:['new','used']}),
      sort:str('Order of results. Default best_match.',{enum:SORTS}),limit,
    },[]),object(LIST),'Checking the shelves…','Here is what’s in stock'),
  tool('get_product','Product details',
    'Use this when someone wants the full details of one Toronto Gadgets product from an earlier search, or the delivery price to a Canadian province.',
    object({id:str('The product id from search results',{maxLength:200}),province:str('Two-letter province or territory, to work out delivery',{enum:PROVINCES})},['id']),
    object({product:object({...PRODUCT,brand:{type:'string'},about:{type:'string'},quantity_available:{type:'integer'},processor:{type:'string'},graphics:{type:'string'},pickup:{type:'string'},
      delivery:{anyOf:[object({province:{type:'string'},price:{type:'number'},business_days:{type:'string'},carrier:{type:'string'}}),{type:'null'}]},warranty:{type:'string'},tax_note:{type:'string'}})}),
    'Getting the details…','Here are the details'),
  tool('find_computers_for_software','Will it run my software?',
    'Use this when someone needs a computer that runs one of the listed programs, such as AutoCAD, Revit, SolidWorks or Premiere Pro. It compares computers in stock with the software maker’s own published requirements. Send max_price only if the person gave a budget for this computer.',
    object({program:str('The program',{enum:PROGRAM_SLUGS}),max_price:n('Highest price in Canadian dollars'),laptops_only:{type:'boolean',description:'false to include desktops. Default true.'},limit},['program']),
    object({...LIST,program:{type:'string'},advice:{type:'string'},requirements:{type:'array',items:{type:'string'}},source:{type:'string'},source_checked:{type:'string'}}),
    'Checking the requirements…','Here is what runs it'),
];

const UI_META={
  ui:{prefersBorder:false,domain:SITE,csp:{connectDomains:[],resourceDomains:[SITE,PHOTOS]}},
  'openai/widgetDescription':'Shows the products as cards with photo, price, condition and a link to buy on torontogadgets.com. Do not repeat every card in text; help the person choose.',
  'openai/widgetPrefersBorder':false,'openai/widgetDomain':SITE,
  'openai/widgetCSP':{connect_domains:[],resource_domains:[SITE,PHOTOS],redirect_domains:[SITE]},
};
const RESOURCE={uri:WIDGET_URI,name:'Product cards',mimeType:MIME};

class RpcError extends Error{constructor(public code:number,message:string){super(message);}}
const failed=(text:string)=>({content:[{type:'text',text}],isError:true});

async function callTool(params:any,request:Request,env:ShopEnv,ctx?:{waitUntil:(p:Promise<unknown>)=>void}){
  const args=params?.arguments&&typeof params.arguments==='object'?params.arguments:{};
  if(!TOOLS.some(t=>t.name===params?.name)) throw new RpcError(-32602,`Unknown tool: ${String(params?.name).slice(0,60)}`);
  // Same one-minute copy of the shop that the website uses.
  const shop=await handleShop(new Request(new URL('/api/shop/catalog',request.url)),env,ctx);
  if(!shop.ok) return failed('The shop can’t be reached right now. Please try again in a minute, or visit torontogadgets.com/shop.');
  const {items}:any=await shop.json();
  const done=(structuredContent:any,text:string)=>({content:[{type:'text',text}],structuredContent});
  if(params.name==='get_product'){
    const product=productDetails(items,args);
    return product?done({product},`${product.name}: $${product.price} ${product.currency}, ${product.condition}, ${product.in_stock?'in stock':'sold out'}. ${product.url}`)
      :failed('That product isn’t in the shop any more. Search again to see what is in stock.');
  }
  if(params.name==='find_computers_for_software'){
    const r=computersForSoftware(items,args);
    if(!r) return failed(`Pick one of these programs: ${PROGRAM_SLUGS.join(', ')}.`);
    return done(r,r.exact?`${r.total} in stock ${r.total===1?'meets':'meet'} the maker’s list for ${r.program}.`:r.products.length?`Nothing in stock inside those limits is confirmed for ${r.program}. These are the closest; each one says why.`:`Nothing in stock is confirmed for ${r.program} with those limits.`);
  }
  const r=searchProducts(items,args);
  return done(r,r.exact?`Showing ${r.products.length} of ${r.total} in stock.`:r.products.length?'Nothing in stock matches everything asked for. These are the closest.':'Nothing in stock matches.');
}

async function answer(m:any,request:Request,env:ShopEnv,ctx?:{waitUntil:(p:Promise<unknown>)=>void}):Promise<unknown>{
  switch(m.method){
    case 'initialize':{
      const asked=m.params?.protocolVersion;
      return {protocolVersion:VERSIONS.includes(asked)?asked:VERSIONS[0],capabilities:{tools:{},resources:{}},serverInfo:{name:'toronto-gadgets',title:'Toronto Gadgets',version:'1.0.0',websiteUrl:SITE},instructions:INSTRUCTIONS};
    }
    case 'ping': return {};
    case 'tools/list': return {tools:TOOLS};
    case 'tools/call': return callTool(m.params,request,env,ctx);
    case 'resources/list': return {resources:[{...RESOURCE,_meta:UI_META}]};
    case 'resources/templates/list': return {resourceTemplates:[]};
    case 'resources/read':
      // ChatGPT can keep asking for the address it saw first, so older versions get the current page.
      if(!/^ui:\/\/toronto-gadgets\/products-v\d+\.html$/.test(String(m.params?.uri))) throw new RpcError(-32002,'Resource not found');
      return {contents:[{uri:m.params.uri,mimeType:MIME,text:WIDGET_HTML,_meta:UI_META}]};
    default: throw new RpcError(-32601,'Method not found');
  }
}

export async function handleMcp(request:Request,env:ShopEnv,ctx?:{waitUntil:(p:Promise<unknown>)=>void}):Promise<Response>{
  const reply=(body:unknown,status=200,extra={})=>new Response(body===null?null:JSON.stringify(body),{status,headers:{...CORS,'Cache-Control':'no-store','X-Robots-Tag':'noindex',...(body===null?{}:{'Content-Type':'application/json'}),...extra}});
  const error=(id:unknown,code:number,message:string,status=200)=>reply({jsonrpc:'2.0',id,error:{code,message}},status);
  if(request.method==='OPTIONS') return reply(null,204);
  // No live stream and no sessions: every question is answered in its own reply.
  if(request.method!=='POST') return reply({error:'This address is for the Toronto Gadgets app in ChatGPT. Shop at https://torontogadgets.com/shop'},405,{Allow:'POST, OPTIONS'});
  const text=await request.text();
  if(text.length>MAX_BODY) return error(null,-32600,'Request too large',413);
  let m:any;try{m=JSON.parse(text);}catch{return error(null,-32700,'Parse error',400);}
  if(!m||Array.isArray(m)||m.jsonrpc!=='2.0') return error(null,-32600,'Invalid request',400);
  if(m.id===undefined||typeof m.method!=='string') return reply(null,202); // a notice or an answer: nothing to say back
  try{return reply({jsonrpc:'2.0',id:m.id,result:await answer(m,request,env,ctx)});}
  catch(e){
    if(e instanceof RpcError) return error(m.id,e.code,e.message);
    console.error('mcp failed',String(e));
    return error(m.id,-32603,'Something went wrong. Please try again.');
  }
}
