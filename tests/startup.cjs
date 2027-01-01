'use strict';
// CHROMIUM_PATH=/path/to/chromium node --test tests/startup.cjs
// Use the bundled browser client, but intercept every request. No live accounts or writes.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test';
const classId='30244fd8-bba1-49f5-9893-d9a4ce79e7a7';
const learner={id:'learner',roster_id:'entry',active:true,name:'Test Learner',class_name:'IE11',class_id:classId,
  decks:[{id:'cards',name:'Set',published:true}]};
const words=Array.from({length:15},(_,i)=>({word:'term'+i,english:'term'+i,meaning:'meaning'+i}));
const task={id:'task',task:2,published:true,title:'Essay',prompt:'Sample prompt'};
function response(name,args){
 switch(name){
  case 'bw_student_notifications':return {items:[],unread:0,total:0,snapshot_at:'2027-01-01T00:00:00Z'};
  case 'bw_class_list':return [{id:classId,name:'IE11'}];
  case 'bw_class_claim':case 'bw_class_profile':return learner;
  case 'bw_class_study':return {session:'session',words,questions:args.p_quiz?response('ev_quiz',{}):null};
  case 'bw_class_start':return 'session';
  case 'ev_save_time':return true;
  case 'ev_quiz':return words.map(w=>({direction:'en-vi',prompt:w.english,options:['A','B','C','D']}));
  case 'ev_submit':return {score:args.p_answers.filter(x=>x===0).length};
  case 'bw_vocab_video':return {...learner,lessons:[{id:'movie',version:1,title:'Video',words}]};
  case 'bw_writing_home':return {assignments:[task],submissions:[]};
  case 'bw_writing_prompt':return task;
  case 'bw_practice_home':return Array.from({length:9},(_,i)=>({
   id:'unit'+(9-i),title:'Vol 0'+(9-i)+' · Test 1 · '+(args.p_skill==='reading'?'Passage 1 · Q1–13':'Part 1')+' · Topic '+(9-i),
   question_count:args.p_skill==='reading'?13:10
  }));
  case 'bw_lis_start':return {part:1,topic:'Topic',vocab:words.slice(0,10),seen:[],passed:false};
  case 'bw_lis_study':return [0,1];
  default:throw Error('Unexpected RPC '+name);
 }
}
async function study(browser,mobile){
 const p=await browser.newPage({viewport:{width:mobile?390:1366,height:844},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
 p.setDefaultTimeout(5000);
 // Leave each utterance pending so rapid navigation exposes any speech queue.
 await p.addInitScript(()=>{
  window.spoken=[];
  window.speechQueue=[];
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  Object.defineProperty(window,'speechSynthesis',{value:{
   cancel(){window.speechQueue.length=0},
   speak(u){window.spoken.push(u.text);window.speechQueue.push(u.text)}
  }});
 });
 const checkSpeech=async(words,active=true)=>{
  assert.deepEqual(await p.evaluate(()=>window.spoken),words);
  assert.deepEqual(await p.evaluate(()=>window.speechQueue),active?words.slice(-1):[]);
 };
 const errors=[],calls=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));
 let resume;
 const loading=new Promise(r=>{resume=r});
 await p.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url()),path=url.pathname;
  if(url.origin!==origin){errors.push('External request '+url.host);return route.abort()}
  if(path.startsWith('/rest/v1/rpc/')){
   const name=path.split('/').pop();
   calls.push(name);
   if(name==='bw_class_list')await loading;
   try{return route.fulfill({json:response(name,request.postDataJSON())})}
   catch(e){errors.push(e.message);return route.fulfill({status:400,json:{message:e.message}})}
  }
  if(path==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'local'}"});
  files.push(path);
  const page=path==='/'?'index.html':path==='/hoc'||path.includes('/flashcard/')||path.includes('/video/')?'hoc.html':path==='/practice'||path.match(/\/(reading|listening)\//)?'practice.html':path==='/writing'||path.includes('/writing/')?'writing.html':null;
  return route.fulfill({path:join(__dirname,'..',page||path)});
 });
 const wait=selector=>p.waitForSelector(selector);
 const goto=path=>p.goto(origin+path);
 const count=xs=>xs.filter(x=>x==='bw_class_profile').length;
 try{
  await goto('/');
  await wait('#night');
  await wait('#access[open]');
  assert.equal(await p.locator('.skill').count(),4);
  await wait('#bw-claim-form');
  assert(!files.some(f=>/^\/home\/assets\/(skills|silk)-/.test(f)));
  await p.keyboard.press('Escape');
  assert(await p.isVisible('#access'));
  assert(await p.evaluate(()=>document.querySelector('#campus').inert));
  assert.equal(p.url(),origin+'/');
  assert.equal(await p.isDisabled('#bw-claim-form button'),true);
  await p.fill('[name=name]',learner.name);
  resume();
  await wait('#bw-claim-form select:enabled');
  assert.equal(await p.inputValue('[name=name]'),learner.name);
  await p.selectOption('[name=class]',classId);
  await p.click('#bw-claim-form button');
  await wait('#account.online');
  await p.waitForFunction(()=>document.querySelector('.fabric img')?.hasAttribute('src')&&getComputedStyle(document.querySelector('.paint')).backgroundImage.includes('skills-'));
  assert.equal(count(calls),0);
  assert.equal(p.url(),origin+'/');
  assert.equal(await p.getAttribute('#account','title'),'Test Learner · IE11');
  await p.reload();await wait('#account.online');
  assert.equal(p.url(),origin+'/');
  assert.equal(await p.isVisible('#access'),false);
  assert.equal(calls.filter(x=>x==='bw_class_claim').length,1);
  if(mobile)await p.click('#menu');
  await p.click('#nav a[href="/hoc"]');
  await wait('#vv-cards');
  await p.mouse.move(0,0);
  const tiles=await p.locator('#vv-cards,#vv-video').evaluateAll(buttons=>buttons.map(b=>{
   const s=getComputedStyle(b);return [s.backgroundColor,s.backgroundImage,s.borderTopLeftRadius,s.boxShadow];
  }));
  assert.deepEqual(tiles.map(t=>t.slice(0,3)),[['rgb(254, 232, 200)','none','0px'],['rgb(222, 221, 254)','none','0px']]);
  assert(tiles[0][3].includes('rgb(255, 212, 152)')&&tiles[1][3].includes('rgb(173, 191, 253)'));
  assert.equal(p.url(),origin+'/hoc');
  await p.click('#menu-toggle');
  await wait('#site-menu[open] [data-side="vocab"][aria-current="page"]');
  assert.equal(await p.isVisible('#nav-foundation'),false);
  assert.equal(await p.getAttribute('#site-menu .brand','href'),'/');
  const oldMenu='#site-menu [data-side="overview"],#site-menu [data-side="results"],#side-scores,#nav-results';
  assert.equal(await p.locator(oldMenu).count(),0);
  assert.equal(await p.locator('#site-menu .nav > .side-section:first-of-type').innerText().then(x=>x.toLowerCase()),'luyện kỹ năng');
  assert.equal(await p.locator('#site-menu .brand img').evaluate(img=>img.complete&&img.naturalWidth===128),true);
  assert(!calls.includes('bw_practice_home'));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#site-menu',{state:'hidden'});
  await p.click('#menu-toggle');
  assert.equal(await p.locator(oldMenu).count(),0);
  await p.click('.menu-close');
  await wait('#readingScene');
  await p.evaluate(()=>document.fonts.ready);
  const scene=await p.locator('#readingScene').boundingBox();
  if(mobile)await p.touchscreen.tap(scene.x+scene.width*.85,scene.y+scene.height*.64);
  else await p.mouse.click(scene.x+scene.width*.71,scene.y+scene.height*.34);
  await p.waitForURL(origin+'/');await wait('#account.online');
  assert.equal(calls.filter(x=>x==='bw_class_claim').length,1);
  await p.click('#night a.quiet[href="/hoc"]');
  await wait('#vv-cards');
  assert(!files.includes('/flashcard-photos.js')&&!files.includes('/vocab-video.js'));
  await p.click('#vv-video');await wait('[data-video-index]');
  assert(!files.includes('/flashcard-photos.js'));
  await p.click('#vc-back');await p.click('#vv-cards');await p.click('[data-study-mode=cards]');
  await wait('#flip');await checkSpeech(['term0']);
  await p.click('#flip');await p.click('#flip');await checkSpeech(['term0']);
  await p.click('#next-card');
  await p.waitForFunction(()=>document.querySelector('#card-position')?.textContent.startsWith('2 '));
  await checkSpeech(['term0','term1']);
  await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowRight');
  await p.click('#speak-card');await checkSpeech(['term0','term1','term0','term1','term1']);
  assert.equal(files.filter(x=>x==='/flashcard-photos.js').length,1);
  await p.reload();await wait('#flip');
  await checkSpeech(['term1']);
  assert.equal(await p.textContent('#card-position'),'2 / 15');
  assert.equal(calls.filter(x=>x==='bw_class_study').length,1);
  assert(!calls.includes('bw_class_start')&&!calls.includes('bw_class_words'));
  await p.click('#quiz-start');
  for(let i=0;i<15;i++){
   await p.click(i<10?'[data-answer="0"]':'[data-answer="1"]');
   await p.click(i<14?'#next-q':'#submit-q');
  }
  await wait('.pill.pass');
  await checkSpeech(['term1'],false);
  assert.equal(await p.textContent('.score'),'10/15');
  assert.equal(calls.filter(x=>x==='ev_submit').length,1);
  // Starting directly from the deck list returns the questions with the
  // session. Neither a second quiz call nor a flashcard autoplay is needed.
  await goto('/hoc');await wait('#vv-cards');await p.click('#vv-cards');
  const before=calls.length;
  await p.click('[data-study-mode=quiz]');await wait('[data-answer="0"]');
  assert.deepEqual(calls.slice(before),['bw_class_study']);
  await checkSpeech([],false);
  await goto('/ie11/writing/essay~task');await wait('#essay');
  await p.locator('#essay').pressSequentially('New draft');await p.reload();await wait('#essay');
  assert.equal(await p.inputValue('#essay'),'New draft');
  for(const skill of ['reading','listening']){
   files.length=0;
   await goto('/ie11/'+skill+'/vol7test1'+(skill==='reading'?'passage':'part')+'1');
   await wait('#lis-flip');
   await checkSpeech(['term0']);
   assert(files.includes('/flashcard-photos.js'));
   assert.equal(files.includes('/listening-sheet.css'),skill==='listening');
   assert.equal(files.includes('/listening-dictation.js'),skill==='listening');
   assert(!files.includes('/cam-course.js'));
   assert(await p.isDisabled('#lis-quiz-start'));
   await p.click('#lis-next');await p.click('#lis-flip');
   assert((await p.textContent('#lis-flip')).includes('meaning1'));
   await checkSpeech(['term0','term1']);
   await p.click('#lis-tts');await p.click('#lis-prev');
   await checkSpeech(['term0','term1','term1','term0']);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await p.click('#lis-back');
   await wait('#vol-books [data-volume="7"][aria-pressed=true]');
   await checkSpeech(['term0','term1','term1','term0'],false);
   const books=p.locator('#vol-books button');
   assert.deepEqual(await books.allTextContents(),Array.from({length:9},(_,i)=>'VOL '+(i+1)));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await books.last().click();await wait('#vol-tests [data-lis="unit9"]');
   await p.fill('#bw-find','V2 T1 P1');await wait('#vol-tests [data-lis="unit2"]');
   assert.equal(await p.locator('#vol-tests [data-lis]').count(),1);
   await p.fill('#bw-find','');await wait('#vol-tests [data-lis="unit9"]');
   assert.equal(new URL(p.url()).pathname,'/practice');
   await p.reload();await wait('#vol-books [data-volume="9"][aria-pressed=true]');
   await p.click('#bw-all');
   assert.equal(await p.locator('#vol-tests [data-lis]').count(),9);
  }
  files.length=0;
  await goto('/ie9/reading/vol1test1passage1');await wait('#bw-claim-form select:enabled');
  assert.equal(await p.locator('#lis-flip').count(),0);
  await p.evaluate(()=>localStorage.clear());
  files.length=0;
  await goto('/practice.html?skill=reading');await wait('#bw-claim-form select:enabled');
  assert.equal(p.url(),origin+'/');
  assert(!files.some(f=>/listening-|cambridge|cam-course|flashcard-photos|practice-workbench/.test(f)));
  assert.deepEqual(errors,[]);
 }catch(e){console.error(p.url(),errors,calls,(await p.locator('body').innerText()).slice(0,250));throw e}
 finally{await p.close()}
}
test('login, optional scripts, deep links, drafts, scoring, class isolation',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const mobile of [false,true])await t.test(mobile?'mobile':'desktop',()=>study(browser,mobile));
});
