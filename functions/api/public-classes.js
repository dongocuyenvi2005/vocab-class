// Reuse the browser's public project configuration. Never forward the visitor's
// credentials, request body, query string or headers into this shared cache.
import '../../config.js';

export async function onRequestGet({request,waitUntil}){
  const key=new Request(new URL('/api/public-classes',request.url));
  const cache=caches.default;
  const hit=await cache.match(key).catch(()=>null);
  if(hit)return hit;
  const {url,key:apiKey}=globalThis.VOCAB_CONFIG;
  let stage='fetch';
  try{
    const upstream=await fetch(url+'/rest/v1/rpc/bw_class_list',{
      method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},
      body:'{}',redirect:'manual'
    });
    stage='upstream-'+upstream.status;
    if(!upstream.ok)throw Error();
    const rows=await upstream.json();
    if(!Array.isArray(rows)||!rows.every(row=>typeof row?.id==='string'&&typeof row.name==='string'))throw Error();
    // Keep only public fields. Membership and active status are always
    // checked by bw_class_claim at sign-in, never inferred from these hints.
    stage='response';
    const response=new Response(JSON.stringify(rows.map(({id,name})=>({id,name}))),{
      headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=15, s-maxage=45','X-Content-Type-Options':'nosniff'}
    });
    stage='cache';
    waitUntil(cache.put(key,response.clone()).catch(()=>{}));
    return response;
  }catch{
    return new Response(null,{status:503,headers:{'Cache-Control':'no-store','X-Class-Lookup':stage}});
  }
}
