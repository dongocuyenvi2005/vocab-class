'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');

// Browser test of the actual teacher report, using only synthetic learners.
test('teacher progress and quiz grades remain separate and time is not counted twice',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 t.after(()=>browser.close());
 const origin='https://bandwing.test',classId='30244fd8-bba1-49f5-9893-d9a4ce79e7a7';
 const first='student-1',second='student-2',deck='deck-1',at='2026-12-31T15:10:00Z';
 const data={
  ev_admins:{user_id:'teacher'},
  bw_classes:{id:classId,name:'IE11',active:true},
  bw_class_vocab:[{deck_id:deck}],
  ev_decks:[{id:deck,name:'Vocabulary',published:true}],
  bw_class_roster:[{id:first,name:'Learner One'},{id:second,name:'Learner Two'}],
  ev_sessions:[{id:'online-attempt',deck_id:deck,student_name:'Learner One',student_key:'roster:'+first,study_date:'2026-12-31',started_at:at,score:12,submitted_at:at,class_id:classId,roster_id:first,study_seconds:60,quiz_seconds:20}],
  bw_flashcard_progress:[
   {roster_id:first,deck_id:deck,attempt_id:'online-attempt',local_attempt:false,cards_seen:8,cards_total:10,study_seconds:80,offline_seconds:30,synced_at:at},
   {roster_id:first,deck_id:deck,attempt_id:'offline-attempt',local_attempt:true,cards_seen:10,cards_total:10,study_seconds:90,offline_seconds:70,synced_at:at},
   {roster_id:second,deck_id:deck,attempt_id:'offline-only',local_attempt:true,cards_seen:4,cards_total:10,study_seconds:40,offline_seconds:40,synced_at:at}
  ]
 };
 const page=await browser.newPage({viewport:{width:1366,height:820},serviceWorkers:'block',acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.origin!==origin)return route.abort();
  if(u.pathname==='/config.js')return route.fulfill({contentType:'text/javascript',body:
   'window.VOCAB_CONFIG={url:location.origin,key:"fixture"};window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:"teacher"}}}})},from:table=>{const fixture='+JSON.stringify(data)+';const q={data:fixture[table]||[]};for(const method of ["select","eq","in","order","maybeSingle","range"])q[method]=()=>q;q.then=(ok,bad)=>Promise.resolve({data:q.data}).then(ok,bad);return q;}})};'});
  return route.fulfill({path:join(__dirname,'..',u.pathname==='/hoc'?'hoc.html':u.pathname)});
 });
 try{
  await page.goto(origin+'/hoc?mode=teacher&class='+classId+'&view=results');
  await page.waitForSelector('tbody tr',{timeout:10000}).catch(async e=>{console.log(await page.locator("body").innerText(),errors);throw e});
  const row=name=>page.locator('tbody tr').filter({hasText:name});
  const a=await row('Learner One').locator('td').allTextContents();
  const b=await row('Learner Two').locator('td').allTextContents();
  assert.match(a[3],/10\/10.*Đã xem hết/);
  assert.equal(a[4],'2p 50s');assert.equal(a[5],'1p 40s');assert.equal(a[7],'12/15');assert.equal(a[11],'Đạt');
  assert.match(b[3],/4\/10.*Đang học/);assert.equal(b[4],'0p 40s');assert.equal(b[5],'0p 40s');assert.equal(b[7],'—');assert.equal(b[11],'Chưa kiểm tra');
  await page.selectOption('#report-deck',deck);
  await page.getByText('4/10 thẻ · Đang học · Chưa nộp kiểm tra',{exact:true}).waitFor();
  assert.equal(await page.locator('.report-completion-card.done .report-completion-count').textContent(),'1');
  assert.equal(await page.locator('.report-completion-card.pending .report-completion-count').textContent(),'1');
  assert.deepEqual(errors,[]);
 }finally{await page.close()}
});
