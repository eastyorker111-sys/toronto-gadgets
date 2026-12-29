// Adds the laptop of the day to /updates.xml, the feed Pinterest reads by itself, so a new laptop
// goes out every day with no publish. If anything goes wrong the normal feed is served as it is.
import shop from '../app/data/shop.json';
import daily from '../app/data/daily.json';
import media from '../app/data/laptop-media.json';
// @ts-ignore plain JS module shared with the site
import {feedLines,torontoDay,withDaily} from '../shop/daily.mjs';
export async function dailyFeed(res:Response,method='GET',now=new Date()):Promise<Response>{
  if(res.status!==200||method!=='GET') return res;
  const xml=await res.text();
  let body=xml;
  try{body=withDaily(xml,feedLines(torontoDay(now),daily.days,shop.items,media,daily.start));}catch(e){console.error('daily feed failed',String(e));}
  const headers=new Headers(res.headers);
  for(const h of ['etag','content-length','last-modified']) headers.delete(h);
  headers.set('Cache-Control','public, max-age=900');
  return new Response(body,{status:200,headers});
}
