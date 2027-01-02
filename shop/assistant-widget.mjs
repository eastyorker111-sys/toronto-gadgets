// The product cards ChatGPT shows from our app. One self-contained page, drawn in a locked frame.
// It gets its data from ChatGPT (MCP Apps bridge, with window.openai as the older way) and can only open our own site.
// Change the address below whenever the page changes: ChatGPT keeps the old copy for an address it has seen.
// redirectUrl is off because ChatGPT would otherwise put the address of the person's chat in our link.
export const WIDGET_URI = "ui://toronto-gadgets/products-v2.html";
export const WIDGET_HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Toronto Gadgets</title>
<style>
:root{color-scheme:light dark;--ink:#1c2929;--soft:#4f605c;--line:#e3ddcd;--card:#fff;--pic:#f6f1e4;--btn:#293b3b;--btn-ink:#fff;--a:#2f6b48}
:root[data-theme=dark]{--ink:#f3f1ea;--soft:#b9c2bd;--line:#3d4645;--card:#232a2a;--pic:#f1ead8;--btn:#f3e6c4;--btn-ink:#1c2929;--a:#8fd0aa}
*{box-sizing:border-box;margin:0}
html{overflow:hidden}
body{font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:transparent;padding:4px}
.row{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x proximity;scrollbar-width:thin}
.card{flex:0 0 216px;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;background:var(--card);overflow:hidden;scroll-snap-align:start}
.pic{height:132px;background:var(--pic);display:flex;align-items:center;justify-content:center;padding:10px;color:#4f605c;font-size:12px;text-align:center}
.pic img{max-width:100%;max-height:100%;object-fit:contain}
.in{padding:12px;display:flex;flex-direction:column;gap:4px;flex:1}
h2{font-size:15px;line-height:1.3;font-weight:600}
.price{font-size:17px;font-weight:700}
.cond{color:var(--a);font-size:12px;font-weight:600}
.soft{color:var(--soft);font-size:12px}
.btn{margin-top:auto;display:block;text-align:center;text-decoration:none;background:var(--btn);color:var(--btn-ink);border-radius:999px;padding:10px 12px;font-weight:600}
.gap{height:6px}
.btn:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.one .card{flex:1 1 auto;flex-direction:row;flex-wrap:wrap}
.one .pic{flex:1 1 200px;height:auto;min-height:190px}
.one .pic img{max-height:220px}
.one .in{flex:2 1 260px;gap:6px;padding:16px}
.one h2{font-size:18px}.one .price{font-size:22px}.one .soft{font-size:13px}
p.note{padding:4px 4px 10px;color:var(--soft)}
</style></head><body><main id="app" aria-live="polite"></main>
<script>
(function(){
  var SITE="https://torontogadgets.com/",app=document.getElementById("app"),next=1,waiting={},drawn="";
  function send(m){m.jsonrpc="2.0";parent.postMessage(m,"*")}
  function ask(method,params,done){var id=next++;waiting[id]=done||function(){};send({id:id,method:method,params:params})}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
  function money(n){return "$"+Number(n).toLocaleString("en-CA",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
  function size(){send({method:"ui/notifications/size-changed",params:{height:Math.ceil(document.documentElement.getBoundingClientRect().height)}})}
  function theme(t){if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}
  function open(url){
    if(window.openai&&window.openai.openExternal)window.openai.openExternal({href:url,redirectUrl:false});
    else ask("ui/open-link",{url:url});
  }
  function show(p,one){
    var c=el("article","card"),pic=el("div","pic"),b=el("div","in");
    if(/^https:/.test(p.image||"")){var i=el("img");i.alt=p.name;i.src=p.image;i.onerror=function(){pic.textContent="See the photos on our site"};i.onload=size;pic.appendChild(i)}
    else pic.textContent="Ask us for photos";
    c.appendChild(pic);
    b.appendChild(el("h2","",p.name));
    b.appendChild(el("div","price",money(p.price)+" "+p.currency));
    b.appendChild(el("div","cond",p.condition+(p.in_stock?"":" (sold out)")));
    b.appendChild(el("div","soft",(p.specs||[]).slice(0,one?12:4).join(", ")));
    if(p.why)b.appendChild(el("div","soft",p.why));
    if(one){
      if(p.about)b.appendChild(el("div","",p.about));
      b.appendChild(el("div","soft",p.pickup+(p.delivery?". "+p.delivery.carrier+" to "+p.delivery.province+": "+money(p.delivery.price)+", about "+p.delivery.business_days+" business days":", or tracked Canada Post delivery across Canada")));
      b.appendChild(el("div","soft",p.warranty));
      b.appendChild(el("div","soft",p.tax_note));
    }
    if(p.photo_note)b.appendChild(el("div","soft",one?p.photo_note:"Photo is for illustration"));
    b.appendChild(el("div","gap"));
    var url=String(p.url||"");
    if(url.indexOf(SITE)===0){
      var a=el("a","btn",one&&p.in_stock?"Buy on our site":"See it on our site");a.href=url;a.target="_blank";a.rel="noopener";
      a.setAttribute("aria-label",a.textContent+": "+p.name);
      a.onclick=function(e){e.preventDefault();open(url)};b.appendChild(a);
    }
    c.appendChild(b);return c;
  }
  function draw(d){
    if(!d||typeof d!=="object")return;
    var key=JSON.stringify(d);if(key===drawn)return;drawn=key;
    app.textContent="";
    var list=d.product?[d.product]:d.products||[];
    if(!d.product&&!d.exact&&list.length)app.appendChild(el("p","note","Nothing in stock matches all of that. These are the closest."));
    if(!list.length)app.appendChild(el("p","note","Nothing in stock matches that right now."));
    var row=el("div",d.product?"row one":"row");list.forEach(function(p){row.appendChild(show(p,!!d.product))});
    app.appendChild(row);size();
  }
  window.addEventListener("message",function(e){
    if(e.source!==parent)return;var m=e.data;if(!m||m.jsonrpc!=="2.0")return;
    if(m.method==="ui/notifications/tool-result")draw(m.params&&m.params.structuredContent);
    else if(m.method==="ui/notifications/host-context-changed")theme(m.params&&m.params.theme);
    else if(m.method==="ui/resource-teardown"||m.method==="ping")send({id:m.id,result:{}});
    else if(m.id!==undefined&&!m.method&&waiting[m.id]){waiting[m.id](m.result);delete waiting[m.id]}
  });
  function older(){if(window.openai){theme(window.openai.theme);draw(window.openai.toolOutput)}}
  window.addEventListener("openai:set_globals",older);
  if(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)theme("dark");
  older();
  ask("ui/initialize",{appInfo:{name:"toronto-gadgets-products",version:"1.0.0"},appCapabilities:{},protocolVersion:"2026-01-26"},function(r){
    if(r&&r.hostContext)theme(r.hostContext.theme);
    send({method:"ui/notifications/initialized",params:{}});size();
  });
  window.addEventListener("resize",size);if(window.ResizeObserver)new ResizeObserver(size).observe(document.body);
})();
</script></body></html>`;
