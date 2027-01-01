'use strict';
// Cache public application files only. Supabase requests and all other
// modules remain network-only; authorised word data lives in the app's IDB.
const CACHE='bw-flashcard-shell-v1',SHELL='/hoc';
const optional=[
 '/winter/coast.webp?v=9fba83fd1ce0','/winter/vocab-menu.webp?v=0d0d9e8f8444',
 '/home/assets/hero-ba0c217a7733.webp','/home/assets/scarf-dc594bc27ed5.webp',
 '/mascots/vocabulary.webp?v=dd997e57552d','/mascots/video.webp?v=c2965a4faa16'
];
const versioned=u=>u.searchParams.has('v')||/^\/vendor\/supabase-[\d.]+\.js$/.test(u.pathname);
const navigation=url=>url.pathname==='/'||/^\/(?:hoc(?:\.html)?\/?|[^/]+\/flashcard\/[^/]+\/?)$/.test(url.pathname);
const photo=url=>url.origin===self.location.origin&&/^\/flashcard-photos\/[a-z0-9-]+\.webp$/.test(url.pathname);
const staticFile=url=>url.origin===self.location.origin&&(
 /^\/(?:notifications|sidebar|classroom|teacher-nav|short-links|flashcard-photos|flashcard-speech|flashcard-offline|app|retro|teacher|vocab-video|config)\.(?:js|css)$/.test(url.pathname)||
 /^\/(?:lexend|bungee)\.woff2$/.test(url.pathname)||
 /^\/bandwing-icon\.webp$/.test(url.pathname)||
 /^\/retro-snow\.svg$/.test(url.pathname)||
 /^\/vendor\/supabase-[\d.]+\.js$/.test(url.pathname)||
 /^\/winter\/(?:inner|scene|cards|coast)\.(?:js|css|webp)$/.test(url.pathname)||
 /^\/home\/assets\/(?:hero|scarf)-[a-f0-9]+\.webp$/.test(url.pathname)||
 /^\/mascots\/(?:vocabulary|video)\.webp$/.test(url.pathname)||url.pathname==='/winter/vocab-menu.webp'||photo(url));
let refreshing;
async function saveShell(response){
 if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('No flashcard shell');
 const cache=await caches.open(CACHE),html=await response.clone().text();
 if(!html.includes('flashcard-offline.js')||!html.includes('id="app"'))throw Error('Unexpected flashcard shell');
 const old=await cache.match(SHELL);
 if(old&&await old.text()===html)return;
 const refs=[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)]
   .map(m=>new URL(m[1],self.location.origin)).filter(staticFile)
   .filter(u=>u.pathname!=='/vocab-video.js');
 // Never replace the saved HTML until every required version is available.
 await Promise.all([...new Set(refs.map(u=>u.href))].map(async href=>{
   if(await cache.match(href))return;
   // The first visit just downloaded most of these. Reuse the browser's
   // copy of exact version URLs rather than fetching the whole page twice.
   const r=await fetch(href,{cache:versioned(new URL(href))?'force-cache':'default',priority:'low'});
   if(!r.ok)throw Error('Asset unavailable');await cache.put(href,r);
 }));
 await Promise.allSettled(optional.map(async path=>{
   if(await cache.match(path))return;
   const r=await fetch(path,{priority:'low'});if(r.ok)await cache.put(path,r);
 }));
 await cache.put(SHELL,response);
}
async function refresh(response){
 if(refreshing)return refreshing;
 refreshing=(async()=>saveShell(response||await fetch(SHELL,{cache:'reload'})))();
 try{await refreshing}finally{refreshing=null}
}
self.addEventListener('install',e=>e.waitUntil(refresh().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 if(e.data?.type!=='photos'||!Array.isArray(e.data.urls))return;
 const paths=[...new Set(e.data.urls.slice(0,250).map(path=>{try{return new URL(path,self.location.origin)}catch{return null}}).filter(u=>u&&photo(u)).map(u=>u.href))];
 e.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   for(const path of paths)try{if(!await cache.match(path)){const r=await fetch(path,{priority:'low'});if(r.ok)await cache.put(path,r)}}catch{}
 })());
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 if(r.mode==='navigate'&&navigation(u)){
   e.respondWith((async()=>{
     try{
       if(self.navigator.onLine===false)throw Error("Offline");
       const net=await fetch(r,{cache:"no-store"});
       // Refresh asynchronously, only for the real vocabulary page.
       if(u.pathname!=='/'&&net.ok){const copy=net.clone();e.waitUntil(refresh(copy).catch(()=>{}))}
       return net;
     }catch{
       const saved=await caches.open(CACHE).then(c=>c.match(SHELL));
       if(saved)return saved;
       return new Response('Hãy kết nối Internet để mở Flashcard lần đầu.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
     }
   })());return;
 }
 if(!staticFile(u))return;
 // Versioned files and local photos can be returned without waiting for a
 // network timeout. Unversioned config and scripts are revalidated online.
 // A slow or full cache must never delay or discard a good online response.
 const result=(async()=>{
   const cache=await caches.open(CACHE).catch(()=>null);
   const saved=await cache?.match(r).catch(()=>null);
   if(saved&&(versioned(u)||photo(u)||r.destination==='font'||r.destination==='image'))return {response:saved};
   let response;
   try{response=await fetch(r)}catch{return {response:saved||Response.error()}}
   const persist=cache&&response.ok&&response.type==='basic'&&u.pathname!=='/vocab-video.js';
   return {response,write:persist?cache.put(r,response.clone()):null};
 })();
 e.respondWith(result.then(x=>x.response));
 e.waitUntil(result.then(x=>x.write).catch(()=>{}));
});
