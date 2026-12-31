'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test',path='/api/public-classes';
const rows=[{id:'room',name:'Class A'}];

test('only public fields of the fixed class lookup are cached',async t=>{
 const {onRequestGet}=await import('../functions/api/public-classes.js');
 const cache=new Map(),jobs=[];
 const previous={fetch:global.fetch,caches:global.caches};
 t.after(()=>Object.assign(global,previous));
 global.caches={default:{
   match:async k=>cache.get(k.url)?.clone(),
   put:async(k,r)=>cache.set(k.url,r)
 }};
 let requests=0;
 global.fetch=async(url,opts)=>{
   requests++;
   assert.equal(url,global.VOCAB_CONFIG.url+'/rest/v1/rpc/bw_class_list');
   assert.equal(opts.method,'POST');
   assert.deepEqual(Object.keys(opts.headers).sort(),['Content-Type','apikey']);
   assert.equal(opts.body,'{}');
   return Response.json([{...rows[0],extra:'ignored'}]);
 };
 const get=()=>onRequestGet({request:new Request(origin+path+'?x=1',{headers:{Cookie:'ignored'}}),waitUntil:p=>jobs.push(p)});
 const r=await get();
 assert.match(r.headers.get('cache-control'),/s-maxage=45/);
 assert.deepEqual(await r.json(),rows);
 await Promise.all(jobs);
 assert.deepEqual([...cache.keys()],[origin+path]);
 assert.deepEqual(await (await get()).json(),rows);
 assert.equal(requests,1);
 cache.clear();global.fetch=async()=>new Response('Error',{status:502});
 const error=await get();
 assert.equal(error.status,503);assert.equal(error.headers.get('cache-control'),'no-store');
 assert.equal(cache.size,0);
});

test('sign-in uses the public list and falls back without sending student info',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 const page=await browser.newPage();
 page.setDefaultTimeout(6500);
 let mode='ok';
 const requests=[],errors=[];
 // Advance just the backup timer, so we can deliver the two responses in
 // reverse order without making the suite wait for a real network timeout.
 await page.addInitScript(()=>{
   const later=window.setTimeout;
   window.setTimeout=(fn,ms,...args)=>later(fn,ms===5500?350:ms,...args);
 });
 let release;
 const held=new Promise(resolve=>{release=resolve});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
   const req=r.request(),u=new URL(req.url());
   if(u.origin!==origin){errors.push('third party request');return r.abort()}
   if(u.pathname===path){
     requests.push('edge');
     if(req.method()!=='GET'||u.search||req.headers().authorization||req.headers().referer)errors.push('unexpected lookup data');
     if(mode==='error')return r.abort();
     if(mode==='html')return r.fulfill({contentType:'text/html',body:'<html></html>'});
     if(mode==='slow')return held.then(()=>r.fulfill({json:rows}));
     return r.fulfill({json:rows});
   }
   if(u.pathname==='/rest/v1/rpc/bw_class_list'){
     requests.push('direct');
     if(mode==='slow'){release();return r.fulfill({status:503,json:{message:'unavailable'}})}
     return r.fulfill({json:rows});
   }
   if(u.pathname==='/config.js')return r.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'fake',classListPath:'/api/public-classes'}"});
   if(req.method()!=='GET'){errors.push('unexpected write');return r.abort()}
   return r.fulfill({path:join(__dirname,'..',u.pathname==='/'?'index.html':u.pathname)});
 });
 for(mode of ['ok','error','html','slow']){
   requests.length=0;
   await page.goto(origin,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#bw-claim-form select:enabled');
   assert.equal(await page.locator('#bw-claim-form option').last().textContent(),'Class A');
   assert.deepEqual(requests,mode==='ok'?['edge']:['edge','direct']);
 }
 assert.deepEqual(errors,[]);
});
