'use strict';
// The class, attempts and RPCs are local fixtures. Never connect to real accounts.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test';
const profile={id:'student',roster_id:'roster',name:'Student',class_id:'30244fd8-bba1-49f5-9893-d9a4ce79e7a7',class_name:'IE11',active:true};
const key='bandwing-writing-identity-v1';

test('VOL full tests reuse the selected study deck and refresh progress safely',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const skill of ['listening','reading'])await t.test(skill,async t=>{
  const reading=skill==='reading',sizes=reading?[13,13,14]:[10,10,10,10];
  const page=await browser.newPage({viewport:{width:reading?1366:390,height:820},reducedMotion:'reduce'});
  t.after(()=>page.close());
  page.setDefaultTimeout(6500);
  const errors=[],starts=[],seen=new Set(),passed=new Set();
  let pending=false;
  const units=sizes.map((question_count,i)=>({
   id:'unit'+i,question_count,title:'Vol 01 · Test 1 · '+(reading?'Passage '+(i+1)+' · Q'+(13*i+1)+'–'+(13*i+question_count):'Part '+(i+1))+' · Topic '+i
  }));
  const ids=units.map(u=>u.id);
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(([key,profile])=>localStorage.setItem(key,JSON.stringify({...profile,code:'a'.repeat(32)})),[key,profile]);
  await page.route('**/*',r=>{
   const url=new URL(r.request().url()),path=url.pathname;
   if(url.origin!==origin)return r.abort();
   if(path==='/config.js')return r.fulfill({contentType:'text/javascript',body:'window.VOCAB_CONFIG={url:location.origin,key:"fixture"}'});
   if(path.startsWith('/rest/v1/rpc/')){
    const method=path.split('/').pop(),id=r.request().postDataJSON().p_assignment;
    const send=json=>r.fulfill({json});
    if(method==='bw_student_notifications')return send({items:[],unread:0,total:0,snapshot_at:'2027-01-01T00:00:00Z'});
    if(method==='bw_class_profile')return send(profile);
    if(method==='bw_practice_home')return send([...units].reverse());
    if(method==='bw_lis_start'){
     starts.push(id);
     return send({part:ids.indexOf(id)+1,topic:id,vocab:[{word:id,meaning:'word'}],seen:seen.has(id)?[0]:[],
      dictation:pending&&id==='unit0'?{pending:true,done:0,required:1}:null,passed:passed.has(id)});
    }
    if(method==='bw_lis_study'){seen.add(id);return send([0])}
    if(method==='bw_lis_quiz')return send([{type:'en_vi',word:id,options:['A','B']}]);
    if(method==='bw_lis_quiz_submit'){passed.add(id);return send({passed:true,total:1,score:1})}
    errors.push(method);return r.abort();
   }
   return r.fulfill({path:join(__dirname,'..',r.request().isNavigationRequest()?'practice.html':path)});
  });
  const wait=s=>page.waitForSelector(s);
  await page.goto(origin+'/ie11/'+skill+'/vol1test1');
  await wait('#bk-start:disabled');
  assert.deepEqual([...starts].sort(),ids);
  await Promise.all([page.waitForResponse(r=>r.url().endsWith('/bw_lis_study')),page.click('[data-study="1"]')]);
  await wait('#lis-flip');
  assert.equal(await page.textContent('#lis-flip .term'),'unit1');
  assert.equal(starts.length,ids.length);
  assert(seen.has('unit1'));
  await page.click('#lis-back');await wait('#bk-start:disabled');
  assert.match(await page.textContent('[data-study="1"]'),/1\/1/);
  assert.deepEqual(starts.slice(ids.length),['unit1']);
  await page.click('[data-study="1"]');await page.click('#lis-quiz-start');
  await page.click('#lis-quiz-form label >> nth=0');
  await page.click('#lis-quiz-form button[type="submit"]');await wait('#bk-start:disabled');
  assert.match(await page.textContent('[data-study="1"]'),/Đã đạt/);
  assert.deepEqual(starts.slice(ids.length),['unit1','unit1']);
  // A tab switch invalidates reuse, including progress changed on another device.
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  starts.length=0;
  await page.click('[data-study="0"]');await wait('#lis-flip');
  assert.deepEqual(starts,['unit0']);
  pending=!reading;
  await page.click('#lis-back');await wait(pending?'[data-pending="0"]':'#bk-start:disabled');
  assert.deepEqual(starts.slice(1).sort(),ids);
  if(pending)assert.equal(await page.locator('#bk-start').count(),0);
  else{
   await page.evaluate(key=>localStorage.removeItem(key),key);
   await page.click('[data-study="0"]');
   await page.waitForFunction(()=>document.getElementById('practice-note').textContent.includes('Hồ sơ đã thay đổi'));
   assert.equal(await page.locator('#lis-flip').count(),0);
  }
  assert.deepEqual(errors,[]);
 });
});
