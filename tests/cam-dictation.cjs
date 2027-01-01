'use strict';
// CHROMIUM_PATH=/path/to/chromium node --test tests/cam-dictation.cjs
// Isolated fixtures: no real accounts, no external media and no writes to Supabase.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test',classId='30244fd8-bba1-49f5-9893-d9a4ce79e7a7';
const profile={active:true,class_id:classId,roster_id:'student-1',class_name:'IELTS 11',name:'Tester',id:'one',code:'fixture'};
const sections=['Coffee shop','University','Teamwork','Research'].map((title,i)=>({title,start:1+i*10,end:10+i*10}));
const row={id:'one',published:true,title:'Cambridge IELTS 15 · Test 1',sections,question_count:40};
const rows=[row,{...row,id:'two',title:'Cambridge IELTS 21 · Test 4'}];
const lines=[[.20,.95,'One letter for Jamieson.'],[1.4,2.4,'Three samples of calcium hydroxide!']];
const translations=['Một lá thư gửi cho Jamieson.','Ba mẫu canxi hiđroxit!'];
const spellings=[{names:['Jamieson']},{terms:['calcium hydroxide']}];
const source='https://ieltsxuanphi.edu.vn/fixture.wav';
function silence(){
 const b=Buffer.alloc(44+8000*2*4);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);return b;
}
async function run(browser,width,teacher=false){
 const mobile=width<600;
 const p=await browser.newPage({viewport:{width,height:820},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(4300);
 const errors=[],calls=[],files=[];
 let done=0,attempt=1;
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({profile,teacher})=>{
  if(!teacher)localStorage.setItem('bandwing-writing-identity-v1',JSON.stringify(profile));
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}});
 },{profile,teacher});
 const payload=()=>({audio:source,lines:lines.map((c,i)=>i<done?c:c.slice(0,2)),done,attempt,edition:'unit',translations:translations.slice(0,done),spelling:spellings[done]});
 function response(name,a){
  if(name==='bw_student_notifications')return {items:[],unread:0,total:0,snapshot_at:'2027-01-01T00:00:00Z'};
  if(name==='bw_class_profile')return profile;
  if(name==='bw_class_list')return [{id:classId,name:profile.class_name}];
  if(name==='bw_practice_home')return rows;
  assert.equal(name,'bw_cam_dictation');
  const {p_action:action,p_data:d}=a;calls.push(action);
  if(teacher){
   assert.equal(action,'teacher');assert.equal(a.p_code,null);
   return {audio:source,lines,translations,spellingByLine:spellings,roster:[{name:'A',done:1,attempt:1},{name:'B',done:null,attempt:null}]};
  }
  assert.equal(a.p_code,profile.code);
  if(action==='summary')return done?[{assignment_id:'one',part:0,attempt,done,total:2}]:[];
  assert.equal(a.p_assignment,'one');assert.equal(a.p_section,0);
  if(action==='open')return payload();
  assert.equal(d.attempt,attempt);assert.equal(d.edition,'unit');
  if(action==='repeat'){assert.equal(done,2);attempt++;done=0;return payload()}
  assert.equal(d.index,done);
  if(action==='hint')return {word:1,offset:2,letter:'n'};
  assert.equal(action,'check');
  const line=lines[done][2],correct=d.text===line;
  if(correct)done++;
  return {line,correct,done,translation:correct?translations[done-1]:undefined,spelling:correct?spellings[done]:undefined};
 }
 await p.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname;
  files.push(path);
  if(req.url()===source){
   const wav=silence(),start=parseInt(req.headers().range?.split('=')[1]||'0');
   return route.fulfill({body:wav.subarray(start),contentType:'audio/wav',status:206,headers:{'accept-ranges':'bytes','content-range':'bytes '+start+'-'+(wav.length-1)+'/'+wav.length}});
  }
  if(url.origin!==origin){errors.push('External '+url.hostname);return route.abort()}
  if(path.startsWith('/rest/v1/rpc/')){
   try{return route.fulfill({json:response(path.split('/').pop(),req.postDataJSON())})}
   catch(e){errors.push(e.message);return route.fulfill({status:400,json:{message:e.message}})}
  }
  if(path==='/config.js'){
   const mock=teacher?`window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:'teacher'}}}})},from:table=>{
     const res={data:table==='ev_admins'?{user_id:'teacher'}:table==='bw_classes'?{id:'${classId}',name:'IELTS 11',active:true}:${JSON.stringify(rows)}};
     for(const fn of ['select','eq','order','like','maybeSingle'])res[fn]=()=>res;
     return res;
    },rpc:async(n,args)=>({data:await (await fetch('/rest/v1/rpc/'+n,{method:'POST',body:JSON.stringify(args)})).json()})})};`:'';
   return route.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'fixture'};"+mock});
  }
  const page=path.startsWith('/practice')&&!path.endsWith('.js')&&!path.endsWith('.css')||path.includes('/listening/')?'practice.html':path;
  return route.fulfill({path:join(__dirname,'..',page)});
 });
 const wait=s=>p.waitForSelector(s),el=s=>p.locator('#lis-dictation-'+s);
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 try{
  await p.goto(origin+'/practice?skill=listening'+(teacher?'&class='+classId:''));
  await wait('#listening-menu');assert(!calls.length);await fits();
  assert.deepEqual(await p.locator('#listening-menu strong').allTextContents(),['Làm đề','Dictation']);
  await p.mouse.move(0,0);
  const tiles=await p.locator('#listening-menu button').evaluateAll(buttons=>buttons.map(b=>{
   const s=getComputedStyle(b);return [s.backgroundColor,s.backgroundImage,s.borderTopLeftRadius,s.boxShadow];
  }));
  assert.deepEqual(tiles.map(t=>t.slice(0,3)),[['rgb(213, 236, 253)','none','0px'],['rgb(211, 246, 233)','none','0px']]);
  assert(tiles[0][3].includes('rgb(175, 226, 255)')&&tiles[1][3].includes('rgb(183, 242, 220)'));
  assert(!await p.isVisible('.cam-tabs')&&!await p.isVisible('#vol-panel')&&!await p.isVisible('#cam-panel'));
  await p.click('#lis-exams');await wait('#vol-panel');
  assert.equal(await p.textContent('.w-head h1'),'Làm đề');
  assert.deepEqual(await p.locator('.cam-tabs button').allTextContents(),['VOL','CAMBRIDGE IELTS']);
  assert.equal(new URL(p.url()).searchParams.get('series'),'vol');
  await p.click('#tab-cam');assert.equal(await p.locator('[data-mode=dictation]').count(),0);
  await p.reload();await wait('#tab-cam[aria-pressed=true]');assert(!calls.length);
  await p.click('#listening-up');await wait('#listening-menu');
  assert.equal(new URL(p.url()).searchParams.get('series'),null);
  if(width===1366){
   await p.goBack();await wait('#tab-cam[aria-pressed=true]');
   await p.goForward();await wait('#listening-menu');
  }
  await p.click('#lis-drills');await wait('#cam-drill-intro');
  assert.equal(await p.textContent('.w-head h1'),'Dictation');
  assert(!await p.isVisible('.cam-tabs')&&!await p.isVisible('#vol-panel'));
  await p.click('[data-book="21"]');await wait('[data-mode=dictation][data-open=two]');
  await p.click('[data-book="15"]');await fits();
  assert(!files.includes('/cam-dictation.js')&&!files.includes('/fixture.wav'));
  assert(!await p.locator('#cam-tests [data-mode=exam]').count());
  await p.click('#cam-tests [data-mode=dictation][data-open=one][data-section="0"]');
  await wait('#lis-dictation-play:enabled');
  const deep=origin+'/ie11/listening/cam15test1part1?mode=dictation';
  assert.equal(p.url(),deep);await fits();
  const hintWords=()=>el('spelling').locator('strong,span').allTextContents();
  assert.deepEqual(await hintWords(),['Tên riêng','Jamieson']);
  assert(!await p.locator('body').innerText().then(t=>t.includes('calcium hydroxide')));
  assert(!files.includes('/cam-course.js')&&!files.includes('/flashcard-photos.js'));
  if(teacher){
   assert.equal(await p.locator('.drill-report tbody tr').count(),2);
   assert.equal(await el('input').inputValue(),lines[0][2]);
   assert(await el('input').evaluate(e=>e.readOnly));
   assert.equal(await el('translation').textContent(),translations[0]);
   await el('next').click();assert.equal(await el('input').inputValue(),lines[1][2]);
   assert.deepEqual(await hintWords(),['Thuật ngữ','calcium hydroxide']);
   assert.equal(await el('translation').textContent(),translations[1]);
   await p.click('#drill-copy');assert.equal(await p.evaluate(()=>window.copied),deep);
   await p.reload();await wait('.drill-report');assert.deepEqual(calls,['teacher','teacher']);
   await p.click('#lis-back');await wait('#cam-drill-intro');
   assert(!await p.isVisible('.cam-tabs'));
  }else{
   await wait('#lis-dictation-check:enabled');
   assert(await p.isDisabled('[data-dictation-line="2"]'));
   assert(!await p.locator('body').innerText().then(t=>t.includes(lines[0][2])));
   await el('rate').selectOption('0.75');await el('replay').click();
   await el('input').fill('O');await el('hint').click();await wait('.bw-hint-word');
   assert.equal(await p.locator('.bw-hint-word').textContent(),'n');
   await p.keyboard.type('ne');assert.equal(await el('feedback').innerText(),'');
   assert.deepEqual(await hintWords(),['Tên riêng','Jamieson']);
   assert.equal(await el('replay').getAttribute('aria-keyshortcuts'),'Tab');
   assert.match(await el('replay').textContent(),/Tab/);
   await el('replay').evaluate(b=>{window.replays=0;b.addEventListener('click',()=>window.replays++)});
   await p.keyboard.press('Space');await p.keyboard.press('Space');assert.equal(await el('input').inputValue(),'One  ');
   assert.equal(await p.evaluate(()=>window.replays),0);
   await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>window.replays),1);
   assert.equal(await el('input').inputValue(),'One  ');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'lis-dictation-input');
   await p.keyboard.press('Enter');await wait('.cam-solution');
   assert.equal(await p.locator('.cam-solution').textContent(),lines[0][2]);assert.equal(done,0);
   assert.equal(await el('translation').count(),0);
   await el('input').fill(lines[0][2]);await p.keyboard.press('Enter');
   await wait('#lis-dictation-translation');await fits();
   assert.equal(await el('translation').textContent(),translations[0]);
   assert.equal(await el('input').inputValue(),lines[0][2]);assert.equal(done,1);
   assert(await el('input').evaluate(t=>t.readOnly));
   assert(await el('player').evaluate(a=>a.paused));
   assert.equal(await p.evaluate(()=>document.activeElement.id),'lis-dictation-next');
   assert.match(await el('counter').innerText(),/1\/2/);
   assert(!await p.locator('body').innerText().then(t=>t.includes(translations[1])));
   await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>window.replays),2);
   assert(await el('player').evaluate(a=>a.currentTime>=.19&&a.currentTime<1));
   if(width===390){
    await p.reload();await wait('#lis-dictation-translation');
    assert.equal(await el('translation').textContent(),translations[0]);
    assert(await el('player').evaluate(a=>a.paused));await el('rate').selectOption('0.75');
   }
   await p.keyboard.press('Enter');
   await wait('[data-dictation-line="2"][aria-current]');await wait('#lis-dictation-check:enabled');
   assert.equal(await el('rate').inputValue(),'0.75');assert.equal(await p.evaluate(()=>document.activeElement.id),'lis-dictation-input');
   assert.equal(await el('input').inputValue(),'');assert.equal(done,1);
   assert.equal(await el('translation').count(),0);
   assert.deepEqual(await hintWords(),['Thuật ngữ','calcium hydroxide']);await fits();
   assert(await p.locator('.lis-dictation-audio button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)));
   assert(await el('player').evaluate(a=>a.currentTime>=1.38&&a.currentTime<=2.5));
   await el('input').fill('Thr');await el('prev').click();
   assert(!await el('spelling').isVisible());assert.equal(await el('translation').textContent(),translations[0]);
   await el('next').click();
   assert.equal(await el('input').inputValue(),'Thr');
   await p.reload();await wait('#lis-dictation-check:enabled');
   assert.equal(await el('input').inputValue(),'Thr');assert.match(await el('counter').innerText(),/2\/2/);
   assert.deepEqual(await hintWords(),['Thuật ngữ','calcium hydroxide']);
   await p.click('#lis-back');await wait('#cam-drill-intro');
   assert(!await p.isVisible('.cam-tabs'));
   await p.getByText('Tiếp tục · 1/2',{exact:true}).waitFor();
   await p.click('#cam-tests [data-mode=dictation][data-open=one][data-section="0"]');
   await wait('#lis-dictation-check:enabled');
   await el('input').fill(lines[1][2]);await p.keyboard.press('Enter');
   await wait('#lis-dictation-translation');assert(!await p.locator('#drill-review').count());
   assert.equal(await el('translation').textContent(),translations[1]);await fits();
   if(width===320){
    await p.reload();await wait('#lis-dictation-translation');
    assert.equal(await el('translation').textContent(),translations[1]);
    await el('next').click();
   }else await p.keyboard.press('Enter');
   await wait('#drill-review');
   assert.equal(done,2);await fits();await p.click('#drill-review');await wait('#lis-dictation-input[readonly]');
   await p.click('#lis-back');await p.click('#drill-repeat');await wait('#lis-dictation-check:enabled');assert.equal(done,0);
   assert.equal(await el('input').inputValue(),'');assert.equal(attempt,2);
   assert.deepEqual(await hintWords(),['Tên riêng','Jamieson']);
   await p.goto(origin+'/ie9/listening/cam15test1part1?mode=dictation');
   await wait('#bw-claim-form');assert(!await el('input').count());
   await p.goto(origin+'/practice?skill=reading');await wait('#tab-cam');assert(!await p.locator('#listening-menu,#listening-up').count());
  }
  assert.deepEqual(errors,[]);
 }catch(e){console.error(width,p.url(),calls,errors,(await p.locator('body').innerText()).slice(0,420));throw e}
 finally{await p.close()}
}
test('standalone Cambridge Dictation',async t=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const width of [1366,390,320])await t.test('student '+width,()=>run(b,width));
  await t.test('teacher preview and class link',()=>run(b,390,true));
 }finally{await b.close()}
});

// The pre-existing, mandatory post-submission path still checks an entire
// question after its last cue and keeps the original test question number.
test('required Cambridge and VOL dictation still submit per question',async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const cambridge of [true,false]){
   const page=await b.newPage();page.setDefaultTimeout(4000);
   await page.route('**/*',route=>route.abort());
   await page.setContent('<main></main>');
   await page.addScriptTag({path:join(__dirname,'..','listening-dictation.js')});
   await page.evaluate(({cambridge,lines,bytes,translations})=>{
    const app=document.querySelector('main'),get=id=>document.getElementById(id);
    const url=URL.createObjectURL(new Blob([Uint8Array.from(bytes)],{type:'audio/wav'}));
    const dictation={pending:true,done:0,required:1,numbers:[23],items:{}};
    window.checked=[];
    window.closeLesson=BWDictation({
     app,get,cambridge,part:3,head:()=>'',set:html=>{app.innerHTML=html},
     bind:(id,fn)=>{get(id).onclick=fn},btn:(id,t)=>'<button type="button" id="'+id+'">'+t+'</button>',
     esc:v=>String(v),run:fn=>fn(),live:()=>true,source:async()=>url,
     review:{dictation,review:[{number:23,dictation_lines:lines}],translations:{23:translations},
      spelling:{22:[{names:['Other question']}],23:[{names:['Jamieson'],terms:['A & B']},{}]}},draftKey:'required:',
     check:async(...args)=>{window.checked.push(args);return {done:1,required:1,items:{23:{done:true}},pending:false}}
    });
   },{cambridge,lines,translations,bytes:[...silence()]});
   await page.waitForSelector('#lis-dictation-play:enabled');
   assert.equal(await page.inputValue('#lis-dictation-question'),'23');
   assert.deepEqual(await page.locator('#lis-dictation-spelling span').allTextContents(),['Jamieson','A & B']);
   if(!cambridge)await page.click('#lis-dictation-play');
   for(const line of lines){
    await page.waitForSelector('#lis-dictation-check:enabled');
    assert.equal(await page.isVisible('#lis-dictation-spelling'),line===lines[0]);
    assert.equal(await page.evaluate(()=>window.checked.length),0);
    assert.equal(await page.locator('#lis-dictation-translation').count(),0);
    await page.fill('#lis-dictation-input',line[2]);await page.keyboard.press('Enter');
    await page.waitForSelector('#lis-dictation-translation');
    assert.equal(await page.textContent('#lis-dictation-translation'),translations[lines.indexOf(line)]);
    assert.equal(await page.evaluate(()=>window.checked.length),line===lines[0]?0:1);
    assert(!await page.locator('.lis-dictation-finish').count());
    await page.keyboard.press('Enter');
   }
   await page.waitForSelector('.lis-dictation-finish');
   assert.deepEqual(await page.evaluate(()=>window.checked),[[23,lines.map(l=>l[2]).join(' ')]]);
   await page.close();
  }
 }finally{await b.close()}
});
