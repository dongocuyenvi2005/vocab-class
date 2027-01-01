'use strict';
// Keep the normal animation preference for this test. No real accounts or network.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test';

test('background rests under login, menus and typing, and wakes on return',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const width of [1366,390])await t.test(String(width),async t=>{
  const page=await browser.newPage({viewport:{width,height:820},isMobile:width<500,hasTouch:width<500,reducedMotion:'no-preference'});
  t.after(()=>page.close());
  const errors=[],files=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7000);
  await page.addInitScript(()=>{
   window.framesDrawn=0;
   const clear=CanvasRenderingContext2D.prototype.clearRect;
   CanvasRenderingContext2D.prototype.clearRect=function(...args){
    if(this.canvas.matches('#flakes,#cloth,#dust,.bw-flurry,.rdStars,.rdCloth'))window.framesDrawn++;
    return clear.apply(this,args);
   };
  });
  const student={id:'student',class_id:'class',active:true,class_name:'IE11',name:'Learner',roster_id:'roster',decks:[]};
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin!==origin)return r.abort();
   const path=u.pathname;
   if(path==='/config.js')return r.fulfill({contentType:'text/javascript',body:'window.VOCAB_CONFIG={url:location.origin,key:"fixture"}'});
   if(path.startsWith('/rest/v1/rpc/')){
    const fn=path.split('/').pop();
    const data={bw_class_list:[{id:'class',name:'IE11'}],bw_class_claim:student,bw_class_profile:student,bw_student_notifications:{items:[],unread:0,total:0,snapshot_at:"2027-01-01T00:00:00Z"},
     bw_practice_home:[{id:'one',title:'Vol 01 · Test 1 · Part 1 · Example',question_count:10}],bw_cam_dictation:[],
     bw_lis_start:{part:1,topic:'Example',vocab:[{english:'term',meaning:'word'}],seen:[0],
      quiz:[{type:'en_vi',word:'term',options:['A','B','C','D']}]}};
    if(!Object.hasOwn(data,fn)){errors.push(fn);return r.abort()}
    return r.fulfill({json:data[fn]});
   }
   files.push(path);
   return r.fulfill({path:join(__dirname,'..',path==='/'?'index.html':path==='/practice'?'practice.html':path)});
  });
  async function settled(){
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   await page.evaluate(()=>{window.framesDrawn=0});
   await page.waitForTimeout(230);
   assert.equal(await page.evaluate(()=>window.framesDrawn),0);
  }
  async function playing(){
   await page.evaluate(()=>{window.framesDrawn=0});
   await page.waitForFunction(()=>window.framesDrawn>=6);
  }
  await page.goto(origin);
  await page.waitForSelector('#bw-claim-form select:enabled');
  await settled();
  assert(!files.some(x=>/\/(silk|skills|scarf)-/.test(x)));
  await page.selectOption('[name=class]','class');await page.fill('[name=name]','Learner');
  await page.click('#bw-claim-form button');await page.waitForSelector('#account.online');
  await playing();
  const trigger=width<500?'#menu':'#selector';
  await page.click(trigger);await settled();
  await page.click(trigger);await playing();
  await page.goto(origin+'/practice?skill=listening&series=dictation');
  await page.waitForSelector('#cam-drill-intro');
  assert(!await page.isVisible('.cam-tabs'));
  assert.equal(await page.locator('#vol-books').count(),0);
  await page.click('#listening-up');await page.click('#lis-exams');await page.waitForSelector('#vol-books');await playing();
  await page.focus('#bw-find');await settled();
  await page.locator('#bw-find').blur();await playing();
  await page.click('#menu-toggle');await page.waitForSelector('#site-menu[open]');await settled();
  await page.click('.menu-close');await playing();
  await page.click('[data-lis="one"]');await page.waitForSelector('#lis-quiz-form');await settled();
  await page.click('#lis-back');await page.waitForSelector('#vol-books');await playing();
  await page.emulateMedia({reducedMotion:'reduce'});await settled();
  assert.deepEqual(errors,[]);
 });
});
