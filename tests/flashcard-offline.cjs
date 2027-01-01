'use strict';
// Exercise a real service worker and real Chromium offline mode. All data
// comes from a private localhost fixture; no live student or Supabase writes.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createServer}=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const classId='30244fd8-bba1-49f5-9893-d9a4ce79e7a7';
const learner={active:true,id:'learner',roster_id:'roster',name:'Offline Learner',class_name:'IE11',class_id:classId,code:'fixture'};
const decks=[{id:'one',name:'First deck',published:true},{id:'two',name:'Second deck',published:true},{id:'hidden',name:'Hidden deck',published:false}];
const words=id=>Array.from({length:15},(_,i)=>({english:id+' term '+i,ipa:'/test/',meaning:id+' meaning '+i,synonyms:'similar',antonyms:'opposite'}));
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml'};
test('automatic offline Flashcard preparation, cold reload, reconnect and class isolation',async t=>{
 let assigned=decks.slice(),calls=[],denied=false,failSync=true,failWords=false;
 const synced=new Map();
 const server=createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost'),p=u.pathname;
  if(p.startsWith('/rest/v1/rpc/')){
   const name=p.split('/').pop();let body='';for await(const chunk of req)body+=chunk;const a=JSON.parse(body||'{}');
   calls.push({name,...a});
   const send=(data,status=200)=>{res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(data))};
   if(name==='bw_student_notifications')return send({items:[],unread:0,total:0,snapshot_at:'2027-01-01T00:00:00Z'});
   if(name==='bw_class_profile')return denied?send({code:'P0001',message:'Inactive'},400):send({...learner,decks:assigned});
   if(name==='bw_class_words')return failWords?send({message:'Failed to fetch'},503):send(words(a.p_deck));
   if(name==='bw_flashcard_sync'){
     if(failSync){failSync=false;return send({code:'fixture',message:'Temporary connection failure'},503)}
     for(const entry of a.p_entries)if(assigned.some(d=>d.published&&d.id===entry.deck_id))synced.set(entry.attempt_id,entry);
     return send(a.p_entries.map(e=>e.attempt_id));
   }
   if(name==='bw_class_study')return send({session:'server-session',words:words(a.p_deck),questions:a.p_quiz?words(a.p_deck).map(w=>({direction:'en-vi',prompt:w.english,options:['A','B','C','D']})):null});
   if(name==='ev_quiz')return send(words('two').map(w=>({direction:'en-vi',prompt:w.english,options:['A','B','C','D']})));
   if(name==='ev_save_time')return send(true);
   if(name==='ev_submit')return send({score:15});
   if(name==='bw_class_list')return send([{id:classId,name:'IE11'}]);
   return send({message:'Unexpected RPC '+name},400);
  }
  if(p==='/config.js'){res.setHeader('content-type','text/javascript');return res.end('window.VOCAB_CONFIG={url:location.origin,key:"fixture"}')}
  const name=p==='/'?'index.html':p==='/hoc'||p==='/hoc.html'||p.includes('/flashcard/')?'hoc.html':p.slice(1);
  try{const file=path.join(root,name),data=await fs.readFile(file);res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(data)}
  catch{res.statusCode=404;res.end('not found')}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});t.after(()=>browser.close());
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage();page.setDefaultTimeout(10000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.addInitScript(p=>{
  if(!localStorage.getItem('bandwing-writing-identity-v1'))localStorage.setItem('bandwing-writing-identity-v1',JSON.stringify(p));
  window.spoken=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},speak(u){window.spoken.push(u.text)}}});
 },learner);
 const wait=s=>page.waitForSelector(s);
 try{
  await page.goto(origin+'/hoc');
  await wait('#vv-cards');
  await page.getByText('✓ Sẵn sàng học offline · 2/2 bộ',{exact:true}).waitFor();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.deepEqual(calls.filter(c=>c.name==='bw_class_words').map(c=>c.p_deck),['one','two']);
  assert(!calls.some(c=>c.name==='bw_class_study'));
  const assets=await page.evaluate(async()=>{const keys=await caches.keys();return (await (await caches.open(keys.find(k=>k.startsWith('bw-flashcard-shell')))).keys()).map(r=>new URL(r.url).pathname)});
  assert(assets.includes('/hoc')&&assets.includes('/app.js')&&assets.includes('/flashcard-offline.js'));
  assert(['/notifications.js','/notifications.css','/bandwing-icon.webp','/mascots/vocabulary.webp','/mascots/video.webp'].every(path=>assets.includes(path)));
  assert(!assets.some(a=>a.startsWith('/rest/')||a==='/practice'||a==='/vocab-video.js'));
  const reloadWords=async()=>{
    const start=calls.length;
    await page.reload();await wait('#vv-cards');
    await page.getByText('✓ Sẵn sàng học offline · 2/2 bộ',{exact:true}).waitFor();
    assert(calls.slice(start).some(c=>c.name==='bw_class_profile'));
    return calls.slice(start).filter(c=>c.name==='bw_class_words').map(c=>c.p_deck);
  };
  // Revalidate the learner without downloading every deck on every visit.
  assert.deepEqual(await reloadWords(),[]);
  assigned=[{...decks[0],name:'First deck (revised)'},...decks.slice(1)];
  failWords=true;
  assert.deepEqual(await reloadWords(),['one']);
  assert.equal(await page.evaluate(()=>BWOfflineCards.words(BWClass.get(),'one')?.length),15);
  failWords=false;
  // A failed refresh keeps the old copy usable but does not mark it fresh.
  assert.deepEqual(await reloadWords(),['one']);
  assert.deepEqual(await reloadWords(),[]);
  const count=calls.length;
  await ctx.setOffline(true);
  await page.goto(origin+'/');await wait('.vc-deck-item');
  assert.equal(await page.locator('.vc-deck-item').count(),2);
  assert(await page.isDisabled('[data-study-mode=quiz] >> nth=0'));
  await page.click('[data-study-deck="two"][data-study-mode=cards]');
  await wait('#flip');assert.match(await page.textContent('#flip'),/two term 0/);
  assert(await page.isDisabled('#quiz-start'));
  await page.click('#flip');assert.match(await page.textContent('#flip'),/two meaning 0/);
  await page.click('#next-card');assert.equal(await page.textContent('#card-position'),'2 / 15');
  await page.waitForTimeout(200);
  const savedUrl=page.url();await page.reload();await wait('#flip');
  assert.equal(page.url(),savedUrl);assert.equal(await page.textContent('#card-position'),'2 / 15');
  assert.deepEqual(await page.evaluate(()=>window.spoken),['two term 1']);
  await page.click('#flip');await page.waitForTimeout(1200);
  // Leave a second deck's progress on the device. Replacing the active draft
  // must not discard the first deck's independent outbox entry.
  await page.goto(origin+'/');await wait('.vc-deck-item');
  await page.click('[data-study-deck="one"][data-study-mode=cards]');await wait('#flip');
  await page.click('#flip');await page.waitForTimeout(1200);
  await page.goto(origin+'/');await wait('.vc-deck-item');
  assert.equal(await page.evaluate(()=>BWClass.flashProgress.pending()),2);
  assert.equal(calls.length,count); // cold offline load has made no server call
  await ctx.setOffline(false);
  await wait(".vc-deck-item");
  // Simulate an unsuccessful first upload, then reopen the site. Both entries
  // should automatically be retried and acknowledged without a quiz.
  await page.waitForFunction(()=>BWClass.flashProgress.pending()===2);
  for(let i=0;i<30&&failSync;i++)await page.waitForTimeout(100);
  assert.equal(failSync,false);
  await page.goto(origin+'/hoc');await wait('#vv-cards');
  await page.waitForFunction(()=>BWClass.flashProgress.pending()===0);
  const uploaded=[...synced.values()];
  assert.equal(uploaded.length,2);
  assert(uploaded.some(x=>x.deck_id==='two'&&x.cards_seen===2&&x.offline_seconds>=1));
  assert(uploaded.some(x=>x.deck_id==='one'&&x.cards_seen===1&&x.offline_seconds>=1));
  assert(!calls.some(c=>c.name==='bw_class_study'));
  await page.goto(savedUrl);await wait('#flip');await wait('#quiz-start:enabled');
  await page.click('#quiz-start');await wait('[data-answer="0"]');
  assert(calls.some(c=>c.name==='bw_class_study'&&c.p_deck==='two'));
  assert(calls.some(c=>c.name==='ev_quiz'||c.name==='bw_class_study'&&c.p_deck==='two'&&c.p_quiz===true));
  const before=calls.filter(c=>c.name==='ev_save_time').length;
  await page.evaluate(()=>Promise.all([syncTimes(),syncTimes(),syncTimes(true)]));
  assert.equal(calls.filter(c=>c.name==='ev_save_time').length,before+1);
  // A removed assignment must disappear on the next successful online catalog refresh.
  assigned=[decks[0]];
  await page.goto(origin+'/hoc');await wait('#vv-cards');
  await page.getByText('✓ Sẵn sàng học offline · 1/1 bộ',{exact:true}).waitFor();
  await ctx.setOffline(true);
  await page.goto(origin+'/');await wait('.vc-deck-item');
  assert.equal(await page.locator('.vc-deck-item').count(),1);
  await page.goto(savedUrl);await wait('.vc-deck-item');
  assert(!await page.locator('#flip').count());
  // A different learner or class cannot read the previous local catalog.
  await page.evaluate(p=>localStorage.setItem('bandwing-writing-identity-v1',JSON.stringify(p)),{...learner,id:'different',roster_id:'different',class_id:'other',code:'another'});
  await page.goto(origin+'/hoc');await wait('#offline-retry');
  assert(!await page.locator('.vc-deck-item').count());
  assert.deepEqual(errors,[]);
 }catch(e){console.error('fixture',page.url(),errors,calls,await page.locator('body').innerText().catch(()=>''));throw e}
 finally{await ctx.close()}
});
