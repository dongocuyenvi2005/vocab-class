'use strict';
// Exercise classroom.js and the bundled client in fresh, fully intercepted contexts.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://picker.test';
const hints=[{id:'room',name:'Old class'},{id:'other',name:'Other class'}];
const renamed=[hints[1],{id:'room',name:'Updated class'}];
const learner={id:'learner',active:true,class_id:'room',roster_id:'entry',name:'Test Student',class_name:'Updated class',decks:[]};
const shell=`<!doctype html><main></main>
<script src="/vendor/supabase-2.121.0.js"></script>
<script>
window.VOCAB_CONFIG={url:location.origin,key:'local',classListPath:'/api/public-classes',publicClassHints:${JSON.stringify(hints)}};
</script>
<script src="/classroom.js"></script>
<script>
const db=supabase.createClient(location.origin,'local');
window.accepted=[];window.notices=[];
BWClass.login(db,document.querySelector('main'),p=>accepted.push(p.id),msg=>notices.push(msg));
</script>`;

let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})});
after(async()=>{await browser?.close()});
async function picker(t,{blockStorage=false}={}){
 const ctx=await browser.newContext({serviceWorkers:'block'});
 const page=await ctx.newPage();
 if(blockStorage)await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{
   get(){throw new DOMException('Storage blocked','SecurityError')}
 }));
 page.setDefaultTimeout(4000);
 const errors=[],claims=[],pending=new Set();
 let edgeReady,claimReady;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname;
   if(url.origin===origin){
     if(path==='/')return route.fulfill({contentType:'text/html',body:shell});
     if(path==='/classroom.js'||path==='/vendor/supabase-2.121.0.js')return route.fulfill({path:join(__dirname,'..',path)});
     if(path==='/api/public-classes'||path==='/rest/v1/rpc/bw_class_list'){
       pending.add(route);
       if(path==='/api/public-classes')edgeReady();
       return;
     }
     if(path==='/rest/v1/rpc/bw_class_claim'){claims.push(req.postDataJSON());claimReady(route);return}
   }
   errors.push('Unexpected request '+path);await route.abort();
 });
 t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])});
 const select=page.locator('#bw-claim-form select'),name=page.locator('[name=name]'),submit=page.locator('#bw-claim-form button');
 async function load(){
   const edge=new Promise(resolve=>{edgeReady=resolve});
   if(page.url()===origin+'/')await page.reload();else await page.goto(origin);
   await edge;
   assert(await select.isEnabled());
   assert(await submit.isEnabled());
 }
 async function refresh(rows){
   for(const route of pending)await route.fulfill({json:rows});
   pending.clear();
 }
 await load();
 assert.equal(await select.locator('option[value=room]').textContent(),hints[0].name);
 await name.fill(learner.name);
 await select.selectOption('room');
 async function claim(){
   const request=new Promise(resolve=>{claimReady=resolve});
   await submit.click();return request;
 }
 return {page,select,name,submit,claims,claim,load,refresh};
}
async function attempt(t,reply,blockStorage=false){
 const {page,submit,claims,claim}=await picker(t,{blockStorage});
 const route=await claim();
 assert.equal(claims.length,1);
 const {p_class,p_name,p_code}=claims[0];
 assert.equal(p_class,learner.class_id);assert.equal(p_name,learner.name);assert(p_code);
 assert(await submit.isDisabled());
 const state=()=>page.evaluate(()=>[accepted,BWClass.get()?.id||null]);
 assert.deepEqual(await state(),[[],null]);
 await route.fulfill(reply);
 if(reply.json===learner){
   await page.waitForFunction(()=>accepted.length===1);
   assert.deepEqual(await state(),[[learner.id],blockStorage?null:learner.id]);
 }else{
   await page.waitForFunction(()=>notices.some(Boolean));
   assert.deepEqual(await state(),[[],null]);
   assert(await submit.isEnabled());
 }
}
test('a public hint can submit before discovery but waits for server confirmation',{timeout:12000},t=>attempt(t,{json:learner}));
test('a rejected claim leaves no session even with a class hint',{timeout:12000},t=>attempt(t,{status:400,json:{code:'P0001',message:'Not on roster'}}));
test('a response for another class cannot establish a session',{timeout:12000},t=>attempt(t,{json:{...learner,class_id:'other'}}));
test('an inactive profile cannot establish a session',{timeout:12000},t=>attempt(t,{json:{...learner,active:false}}));
test('blocked local storage still permits a verified in-memory login',{timeout:12000},t=>attempt(t,{json:learner},true));
test('renaming a class preserves the selected ID and typed name',{timeout:12000},async t=>{
 const {page,select,name,refresh,claims}=await picker(t);
 await refresh(renamed);
 await page.waitForFunction(label=>[...document.querySelector('select').options].some(o=>o.text===label),renamed[1].name);
 assert.equal(await select.inputValue(),'room');
 assert.equal(await name.inputValue(),learner.name);
 assert.deepEqual(claims,[]);
});
test('removing a class clears its selection and the refreshed list wins on reload',{timeout:12000},async t=>{
 const {page,select,name,refresh,load,claims}=await picker(t);
 const replacement={id:'new-room',name:'New class'};
 await refresh([replacement,hints[1]]);
 await page.waitForFunction(()=>document.querySelector('option[value=new-room]'));
 assert.equal(await select.locator('option[value=room]').count(),0);
 assert.equal(await select.inputValue(),'');
 assert.equal(await name.inputValue(),learner.name);
 await load();
 assert.equal(await select.locator('option[value=room]').count(),0);
 assert.equal(await select.locator('option[value=new-room]').textContent(),replacement.name);
 assert.deepEqual(claims,[]);
});
