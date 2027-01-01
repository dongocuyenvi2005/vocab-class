'use strict';
// Run locally. No live accounts, production data, or network writes.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {existsSync}=require('node:fs');
const {chromium}=require('playwright');
const origin='https://bandwing.test';
const classId='30244fd8-bba1-49f5-9893-d9a4ce79e7a7';
const code='a'.repeat(32),otherCode='b'.repeat(32);
const student={id:'learner',name:'Test Learner',class_id:classId,class_name:'IELTS 11',roster_id:'roster',active:true,decks:[]};
const other={...student,id:'other',roster_id:'other-roster',name:'Other Learner'};
const task={id:'assignment',title:'Writing Task 2 – Sample',task:2,prompt:'A practice prompt',published:true};
const returned='2027-01-01T03:00:00+00:00';
const first={id:'first',assignment_id:task.id,version:1,essay:'First student essay',submitted_at:'2027-01-01T01:00:00Z',returned_at:returned,ta:6,cc:6,lr:6,gra:6,overall:6,feedback:'First returned feedback',annotations:[],rewrite_required:true};
const second={...first,id:'second',version:2,essay:'Second student essay',feedback:'Second returned feedback',returned_at:'2027-01-01T04:00:00+00:00',rewrite_required:true};
const pending={...first,id:'pending',version:3,essay:'Pending essay',returned_at:null,rewrite_required:false};
const output=(sub,is_read)=>({id:sub.id,assignment_id:task.id,title:task.title,task:task.task,version:sub.version,returned_at:sub.returned_at,rewrite_required:sub.rewrite_required,is_read});

test('notifications appear only for returned work, open the exact attempt, and sync read receipts',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const width of [1366,390,320])await t.test(String(width),async t=>{
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
  t.after(()=>page.close());
  page.setDefaultTimeout(8000);
  const reads=new Set(),errors=[],calls=[];
  let returnedRows=[first],submissions=[first,{...second,returned_at:null},pending];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({student,code})=>{
   if(!localStorage.getItem('bandwing-writing-identity-v1'))localStorage.setItem('bandwing-writing-identity-v1',JSON.stringify({...student,code}));
  },{student,code});
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==origin)return route.abort();
   const path=url.pathname;
   if(path==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'test'}"});
   if(path.startsWith('/rest/v1/rpc/')){
    const name=path.split('/').pop(),args=route.request().postDataJSON();calls.push({name,args});
    let data;
    switch(name){
     case 'bw_class_profile':data=args.p_code===otherCode?other:student;break;
     case 'bw_writing_home':data={assignments:[task],submissions};break;
     case 'bw_writing_prompt':data=task;break;
     case 'bw_student_notifications':{
      const entries=args.p_code===code?returnedRows:[];
      if(args.p_read&&entries.some(x=>x.id===args.p_read&&x.returned_at===args.p_returned_at))reads.add(args.p_read);
      if(args.p_read_before)entries.filter(x=>x.returned_at<=args.p_read_before).forEach(x=>reads.add(x.id));
      const items=entries.map(x=>output(x,reads.has(x.id)));
      data={items,unread:items.filter(x=>!x.is_read).length,total:items.length,snapshot_at:'2027-01-01T05:00:00+00:00'};break;
     }
     default:return route.fulfill({status:400,json:{message:'Unexpected RPC '+name}});
    }
    return route.fulfill({json:data});
   }
   const file=path==='/'?'index.html':path==='/writing'||path.includes('/writing/')?'writing.html':path;
   const filename=join(__dirname,'..',file);
   if(!existsSync(filename))return route.fulfill({status:404,body:''});
   return route.fulfill({path:filename});
  });
  await page.goto(origin+'/');
  await page.waitForSelector('#account.online');
  await page.waitForSelector('#bw-notification-home .bwn-count:visible');
  assert.equal(await page.locator('#bw-notification-home .bwn-count').innerText(),'1');
  assert(await page.locator('#bw-notification-home').evaluate(el=>{const r=el.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth}));
  assert(await page.locator('#bar .row').evaluate(el=>Array.from(el.querySelectorAll('.brand,.tools>button')).filter(x=>getComputedStyle(x).display!=='none').every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})));
  await page.click('#bw-notification-home');
  await page.waitForSelector('.bwn-item');
  assert.equal(await page.locator('.bwn-item').count(),1);
  assert.match(await page.locator('.bwn-item').innerText(),/Cần viết lại/);
  assert(await page.locator('#bw-notification-dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}));
  // A new return becomes visible without changing pages. No pending drafts.
  returnedRows=[second,first];submissions=[first,second,pending];
  await page.click('#bwn-refresh');
  await page.waitForFunction(()=>document.querySelectorAll('.bwn-item').length===2);
  assert.equal(await page.locator('.bwn-unread').count(),2);
  await page.locator('.bwn-item').filter({hasText:'Lần 1'}).click();
  await page.waitForSelector('.w-scoreboard');
  assert.match(await page.locator('#w-app').innerText(),/First returned feedback/);
  assert.doesNotMatch(await page.locator('#w-app').innerText(),/Second returned feedback/);
  await page.waitForFunction(()=>document.querySelector('#menu-toggle .bwn-count')?.textContent==='1');
  assert(reads.has('first'));
  assert.equal(new URL(page.url()).searchParams.get('review'),'first');
  await page.reload();await page.waitForSelector('.w-scoreboard');
  assert.match(await page.locator('#w-app').innerText(),/First returned feedback/);
  await page.click('#menu-toggle');
  await page.click('#bw-notification-menu');
  await page.waitForSelector('#bw-notification-dialog[open] .bwn-item');
  assert.equal(await page.locator('.bwn-unread').count(),1);
  assert.match(await page.locator('.bwn-unread').innerText(),/Lần 2/);
  await page.click('#bwn-all');
  await page.waitForFunction(()=>document.querySelector('#bwn-summary').textContent==='0 chưa đọc');
  assert(reads.has('second'));
  await page.click('#bwn-close');
  await page.goto(origin+'/');
  await page.waitForSelector('#account.online');
  await page.waitForSelector('#bw-notification-home');
  await page.waitForFunction(()=>document.querySelector('#bw-notification-home .bwn-count').hidden);
  await page.click('#bw-notification-home');
  await page.waitForSelector('.bwn-item');
  assert.equal(await page.locator('.bwn-unread').count(),0);
  // Same-device logout removes private notification contents at once.
  await page.evaluate(()=>window.BWClass.clear());
  assert.equal(await page.locator('.bwn-item').count(),0);
  assert.equal(await page.locator('#bw-notification-home').isVisible(),false);
  assert.equal(await page.locator('#bw-notification-dialog').isVisible(),false);
  assert.deepEqual(errors,[]);
 });
});
