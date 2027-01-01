'use strict';
// node --test tests/shadowing.cjs. No microphone, remote data, or external packages.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const file=(s,e='utf8')=>fs.readFileSync(path.join(__dirname,'..',s),e);
const player=file('shadowing.js'),access=file('shadowing-access.js');
const rows=JSON.parse(player.match(/^const rows=(.*)$/m)[1]);
const speech=rows.filter(r=>!r.skip);
test('all 146 practice turns, timing, exact word order and completeness',()=>{
 assert.equal(speech.length,146);assert.equal(rows.at(-1).b,684.12);
 const diff=vm.runInNewContext(player.slice(player.indexOf('const dict='),player.indexOf('function actions('))+';compareText');
 let stop=0;
 for(const line of rows){
   assert(line.en&&line.vi&&line.a>=stop&&line.b>line.a);
   stop=line.b;
   assert(diff(line,line.en).match);
   assert(!diff(line,'').match);
   assert(!diff(line,line.en+' extra').match);
   if(line.alt)assert(diff(line,line.alt).match);
 }
 assert(!diff(speech[0],'today we are a campaign called he for she').match);
 assert(!diff(speech[0],'today we launching are a campaign called he for she').match);
 assert(diff(speech[0],'today we are launching a campaign called he for she').match);
});
test('video bytes identical to approved speech, model complete and speech-only',()=>{
 const hash=crypto.createHash('sha256');
 for(let i=0;i<3;i++)hash.update(file('shadow-assets/v1/heforshe-part-'+i+'.bin',null));
 assert.equal(hash.digest('hex'),'f9327c7799968f73fa909434f6c3a56e33ebafadc54dc6dd6a9640f16342e8bc');
 const sizes=JSON.parse(player.match(/const files=(\[.*\])/)[1]);
 for(const [name,size] of sizes)assert.equal(file('shadow-assets/v1/'+name,null).length,size);
 assert(!/quick\.mp4|walkthrough|Chọn đoạn/.test(file('shadowing.html')));
});
test('all class aliases and future class IDs open the right lesson',()=>{
 const ctx={window:{},URLSearchParams,URL,btoa,atob,location:{search:''}};
 vm.runInNewContext(file('short-links.js'),ctx);
 const short=ctx.window.BWShort;
 for(const room of ['ie9','ie10','ie11','ie13','teacher',short.classToken('42e35010-603e-4f94-b72c-12ed8eb43d26')]){
   ctx.location.pathname='/'+room+'/shadowing/heforshe';
   assert(short.classID(room));
   assert.equal(short.params().get('studentClass'),short.classID(room));
 }
 for(const page of ['hoc','practice','foundation','writing','shadowing','speaking'])assert.match(file(page+'.html'),/data-side="speaking".*\/speaking.*>Speaking</);
 assert.equal(file('index.html').split('href="/speaking"').length-1,2);
 assert.match(file('_redirects'),/\/:class\/shadowing\/heforshe \/shadowing 200/);
});
test('offline queue, retries, new attempts and teacher separation',async()=>{
 const memory=new Map(),log=[],nodes={},events={},p={id:'user',class_id:'room',roster_id:'student',code:'token'};
 const w={addEventListener:(s,f)=>{events[s]=f}};
 let remote={attempt:1,played:0,finished:false,passed:0,tries:0};
 const env={window:w,document:{addEventListener(){},getElementById:id=>nodes[id]??={classList:{toggle(){}}}},
   navigator:{onLine:false},localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},clearTimeout,setTimeout};
 w.BWClass={get:()=>p,rpc:async(db,api,a)=>{
   assert.equal(api,'bw_shadowing_progress');assert.equal(a.p_class,p.class_id);
   if(a.p_snapshot){log.push(a.p_snapshot);remote={...a.p_snapshot}}
   return remote;
 }};
 vm.runInNewContext(access.replace('return {open,error,parts,partFor};','return {open,error,parts,partFor,store};'),env);
 const store=await w.BWShadow.store({},p,false,()=>{});
 store.write({played:11,finished:false},true);
 store.write({played:684.12,finished:true,passed:1,tries:3},true);
 store.restart();store.write({played:13,finished:false},true);
 assert.equal(log.length,0);
 env.navigator.onLine=true;events.online();
 await new Promise(r=>setTimeout(r,30));
 assert.deepEqual(log.map(x=>[x.attempt,x.passed,x.played]),[[1,1,684.12],[2,0,13]]);
 assert.equal(store.read().attempt,2);
 assert(![...memory.values()].join().includes('token'));
 const staff=await w.BWShadow.store({},p,true,()=>{});
 staff.write({played:56,finished:false},true);
 assert.equal(staff.read().played,56);
 assert.equal(log.length,2);assert.equal(memory.size,2);
});
test('short clips stay intact, long clips use pauses and match server limits',()=>{
 const w={};
 vm.runInNewContext(access.replace('return {open,error,parts,partFor};','return {parts,partFor,sections};'),{window:w});
 const {parts,partFor,sections}=w.BWShadow;
 assert.equal(sections(300,7,[[280,6,'early']],'clip').length,1);
 assert.throws(()=>sections(605,7,[],'clip'));
 assert.equal(parts.length,8);
 const sql=file('shadowing.sql');
 for(const p of parts){
   const turns=speech.slice(p.first,p.until);
   assert(turns.every(s=>s.a>=p.from&&s.b<=p.to));
   assert(p.to-p.from<=120&&p.to>p.from);
   assert(!rows.some(r=>r.a<p.to&&r.b>p.to));
   assert.equal(partFor(p.first),p);
   assert.equal(partFor(p.until-1),p);
 }
 const limits=sql.split('(array[')[1].split(']::numeric[]')[0].split(',').map(Number);
 assert.deepEqual(limits,speech.map(r=>r.b));
 assert.equal(parts.at(-1).until,speech.length);
 assert.equal(parts.at(-1).to,rows.at(-1).b);
});
test('partial shadowing saved locally, restored after reload and synced without full playback',async()=>{
 const memory=new Map(),events={},session={id:'u',class_id:'c',code:'safe',roster_id:'r'};
 let remote={attempt:1,played:24,finished:false,passed:0,tries:0};
 const w={addEventListener:(k,fn)=>events[k]=fn,BWClass:{get:()=>session,rpc:async(d,a,q)=>{
   if(q.p_snapshot)remote={...q.p_snapshot};
   return remote;
 }}};
 const env={window:w,document:{addEventListener(){},getElementById:()=>({classList:{toggle(){}}})},navigator:{onLine:false},
   localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},clearTimeout,setTimeout};
 vm.runInNewContext(access.replace('return {open,error,parts,partFor};','return {store};'),env);
 const load=()=>w.BWShadow.store({},session,false,()=>{});
 const first=await load();
 first.write({played:36,passed:7,tries:11,finished:false},true);
 const second=await load();
 assert.equal(second.read().passed,7);
 assert.equal(second.read().tries,11);
 env.navigator.onLine=true;events.online();
 await new Promise(r=>setTimeout(r,30));
 assert.equal(remote.passed,7);
 assert.equal(remote.finished,false);
 memory.clear();
 const another=await load();
 assert.equal(another.read().passed,7);
 assert.equal(another.read().played,36);
 assert.equal(another.read().tries,11);
});

// Exercise the real player callbacks with a deterministic clock, video and
// recognition output. Media decoding and actual voice matching are separate.
function harness(initial={},video){
 let data={played:0,finished:false,passed:0,tries:0,...initial},timer,frame,heardText='',work;
 const passes=[],streams=[];
 const nodes=new Map(),track={stop(){this.stopped=true}};
 const make=()=>({classList:{toggle(key,on){this[key]=on}},style:{},children:[],append(...a){this.children.push(...a)},
   replaceChildren(){this.children=[]},querySelector(){return {}},setAttribute(){},addEventListener(){},
   getBoundingClientRect(){return {top:10}},getContext(){return {clearRect(){}}}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)};
 const w={addEventListener(){},innerHeight:800,AudioContext:class{
  state='running';sampleRate=16000;close(){return Promise.resolve()}
  createMediaStreamSource(){track.stopped=false;return {connect(){},disconnect(){}}}
  createScriptProcessor(){return work={connect(){},disconnect(){}}}
 }};
 get('levels').firstChild={style:{}};
 get('pulse').style.setProperty=()=>{};
 const env={window:w,AudioContext:w.AudioContext,document:{createElement:make,getElementById:get,querySelectorAll:()=>[],addEventListener(){}},
  innerWidth:1200,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>frame=f,cancelAnimationFrame:()=>{frame=null},
  setTimeout:f=>timer=f,clearTimeout:()=>{timer=null},navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[track]})}},
  BWASR:{listen(rate,vocab,emit){const mic={emit,push(){},stop(){this.closed=true}};streams.push(mic);return mic},transcribe:async(audio,rate,phrases)=>{passes.push({audio,rate,phrases});return typeof heardText==='function'?heardText(phrases):heardText}}};
 if(video){
   w.location={pathname:'/ie9/shadowing/'+video.id,search:''};
   w.BWMcRaven=video;
   env.lessonData=video;
 }
 vm.runInNewContext(access,env);
 const v=get('v');v.pause=()=>v.paused=true;v.play=async()=>{v.paused=false};get('rate').value='1';
 const storage={read:()=>data,write:x=>{data={...x}},restart:()=>data={played:0,finished:false,passed:0,tries:0}};
 env.storageStub=storage;
 const inject=`
  if(window.BWMcRaven)showLesson(lessonData);
  storage=storageStub;mediaReady=true;mediaURL='test';voicePromise=Promise.resolve();voiceReady=true
  window.test={delayVoice:p=>{voiceReady=false;voicePromise=p},openSpeech,back,prepare,toggle,suspend,evaluateVoice,sample,
   state:()=>({mode:state,idx:part.index,turn:localTurn(),lesson})}
 `;
 vm.runInNewContext(player.replace('resize();snow()',inject),env);
 const api=w.test;
 api.openSpeech();
 return {v,get,data:()=>data,track,passes,streams,...api,
   action:id=>get('controls').children.find(b=>b.id===id),
   record:async(text,loud=true)=>{
    heardText=text;
    if(loud)for(let i=0;i<3;i++)work.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(2048).fill(.1)}});
    get('controls').children.find(b=>b.id==='finish').onclick();await settle();
   },step:()=>timer(),tick:t=>{v.currentTime=t;frame()},say:async text=>{heardText=text;await api.evaluateVoice(new Float32Array(100))}};
}
const settle=()=>new Promise(r=>setImmediate(r));
test('direct start, shadow all 146 turns in eight groups, auto-advance and review',async()=>{
 const h=harness();
 assert.equal(h.state().mode,'paused');assert(h.action('resume'));assert(!h.action('listen'));
 await h.action('resume').onclick();await settle();
 let passed=0;
 for(const [i,[end,until]] of [[86,19],[176,37],[246,50],[312,66],[431,88],[528,110],[599,128],[684.12,146]].entries()){
  assert.equal(h.state().idx,i);
  for(;passed<until;passed++){
    assert.equal(h.state().mode,'sample');
    assert.equal(h.get('english').textContent,speech[passed].en);
    assert.equal(h.v.currentTime,speech[passed].a);
    h.tick(speech[passed].b);
    assert.equal(h.state().mode,'wait');
    h.step();await settle();
    assert.equal(h.state().mode,'rec');
    assert.equal(h.get('captions').hidden,false);
    assert.equal(h.get('english').textContent,speech[passed].en);
    assert.equal(h.get('vietnamese').textContent,speech[passed].vi);
    assert.equal(h.get('vietnamese').hidden,false);
    assert.equal(h.get('cc').disabled,true);
    if(passed===0){
     await h.record('today we are');
     assert.equal(h.state().mode,'miss');assert.equal(h.data().passed,0);
     await h.prepare(false);await settle();h.tick(speech[passed].b);h.step();await settle();
    }
    await h.record(speech[passed].en);
    if(passed+1<until)h.step();
    await settle();
  }
  if(until!==146){
   assert.equal(h.v.currentTime,speech[until].a);assert(!h.track.stopped);assert.equal(h.data().played,speech[until-1].b);
  }
 }
 assert.equal(h.state().mode,'done');assert.equal(h.data().passed,146);
 h.back();await settle();assert.equal(h.state().mode,'listen');assert.equal(h.v.currentTime,0);
 h.tick(684.12);assert.equal(h.state().mode,'done');
 h.openSpeech(true);assert.equal(h.state().idx,0);assert.equal(h.v.currentTime,speech[0].a);
});
test('reload, resume, rewind limits, legacy listening and old partial practice',async()=>{
 const h=harness({played:154.083,passed:19,tries:22});
 assert.equal(h.state().idx,1);assert.equal(h.v.currentTime,speech[19].a);
 assert.equal(h.state().mode,'paused');assert.equal(h.get('seek').disabled,true);
 h.toggle();await settle();h.suspend();h.openSpeech();
 assert.equal(h.v.currentTime,speech[19].a);
 assert.equal(h.data().passed,19);
 const practice=harness({played:176,passed:23,tries:30});
 assert.equal(practice.state().mode,'paused');assert.equal(practice.state().turn,5);
 await practice.prepare(false);assert.equal(practice.v.currentTime,speech[23].a);
 practice.suspend();practice.openSpeech();assert.equal(practice.state().turn,5);
 const old=harness({played:198.25,passed:18,tries:18});
 await old.prepare(false);
 for(let i=18;i<37;i++){
   await old.say(speech[i].en);
   if(i!==18&&i!==36)old.step();
 }
 assert.equal(old.state().mode,'sample');assert.equal(old.v.currentTime,speech[37].a);
 const full=harness({played:684.12,finished:true,passed:69,tries:100});
 assert.equal(full.state().idx,4);assert.equal(full.state().turn,4);
 assert.equal(full.state().mode,'paused');
 await full.prepare(false);assert.equal(full.v.currentTime,speech[69].a);
});

test('Speaking opens a catalog before a video and never loads the player on either menu',()=>{
 const hub=file('speaking.html');
 assert.match(hub,/id="shadowingMode" href="\/speaking\/shadowing"/);
 assert.doesNotMatch(hub,/shadowing\.js|heforshe-part-|<video\b/);
 assert.match(file('_redirects'),/^\/speaking\/shadowing \/speaking 200$/m);
 assert.match(file('shadowing.html'),/id="catalogBack" href="\/speaking\/shadowing"/);
 assert.match(file('classes.js'),/skill\('speaking','Speaking'/);
 assert.match(file('home/access.js'),/location\.replace\('\/classes'\)/);
 const ctx={window:{addEventListener(){}},BWClass:{esc:x=>x},URLSearchParams,location:{search:''},URL,btoa,atob};
 for(const js of ['short-links.js','teacher-nav.js'])vm.runInNewContext(file(js),ctx);
 for(const name of ['ie9','ie10','ie11','ie13','teacher']){
  const id=ctx.window.BWShort.classID(name),links=ctx.window.BWTeacher.links(id);
  for(const [key,url] of Object.entries({speaking:'/speaking',shadowingCatalog:'/speaking/shadowing',shadowing:'/shadowing'})){
    assert.equal(links[key],url+'?mode=teacher&class='+id);
  }
 }
});
test('Video card uses the next unfinished turn, including old full-listening records',()=>{
 const window={};vm.runInNewContext(access,{window});
 const js=file('speaking.js');
 const state=vm.runInNewContext(js.slice(js.indexOf('const time='),js.indexOf('function card('))+';videoState');
 const {parts,partFor}=window.BWShadow;
 const check=(passed,played)=>state({passed,played,tries:passed},parts,partFor);
 assert.equal(check(0,0).action,'Học ngay');
 assert.equal(check(0,5).position,'Đoạn 1 · Câu 1/19');
 assert.equal(check(19,86).position,'Đoạn 2 · Câu 1/18');
 assert.equal(check(23,176).position,'Đoạn 2 · Câu 5/18');
 assert.equal(check(0,684.12).completed,false);
 assert.equal(check(0,684.12).position,'Đoạn 1 · Câu 1/19');
 for(const part of parts){
  assert.equal(check(part.first,part.to).part.index,part.index);
  assert.equal(check(part.until-1,part.to).action,'Tiếp tục');
 }
 assert.equal(check(146,684.12).action,'Xem lại');
 assert.equal(check(146,684.12).completed,true);
});

test('small recognition differences, hesitations and repeated words are tolerated without skipping content',()=>{
 const diff=vm.runInNewContext(player.slice(player.indexOf('const dict='),player.indexOf('function actions('))+';compareText');
 const r=speech[0];
 for(const alternative of ['call','cold','cooled','called called','um called','called uh']){
  assert(diff(r,r.en.replace('called',alternative)).match,alternative);
 }
 for(const value of ['','called','campaign called HeForShe','today we are launching a campaign he for she',
  r.en.replace('called','created'),r.en.replace('called','today'),r.en.replace('called','[unk]'),
  r.en.replace('campaign called','called campaign'),r.en.replace('a campaign','a different campaign')]){
  assert(!diff(r,value).match,value);
 }
 assert(diff({en:'I walked to school'},'I walk to school').match);
 assert(!diff({en:'They are not ready'},'they are ready').match);
 assert(diff({en:'The right word'},'the write word').match);
 assert(diff(speech[25],"because they didn't want to appear muscle lee").match);
});
test('during direct practice, the microphone always has both captions. Recheck reuses one recording',async()=>{
 const h=harness();
 h.get('cc').onclick();assert.equal(h.get('vietnamese').hidden,false);
 h.toggle();await settle();
 h.tick(speech[0].b);h.step();await settle();assert.equal(h.state().mode,'rec');
 assert.equal(h.get('vietnamese').hidden,false);assert.equal(h.get('cc').textContent,'EN / VI');
 assert.equal(h.track.enabled,true);
 await h.record(phrases=>phrases?speech[0].en:speech[0].en.replace('called','cool'));
 assert.equal(h.track.enabled,false);assert.equal(h.data().passed,1);assert.equal(h.data().tries,1);
 assert.equal(h.passes.length,2);assert.equal(h.passes[0].audio,h.passes[1].audio);
 assert(h.passes[1].phrases.includes('[unk]'));assert(h.passes[1].phrases.includes('we want to end gender inequality'));
 h.step();await settle();assert.equal(h.get('english').textContent,speech[1].en);
 h.suspend();h.back();await settle();
 assert.equal(h.get('cc').textContent,'EN / VI');assert.equal(h.get('vietnamese').hidden,false);
});
test('a missing word stays pending until spoken, with silence, a wrong repair, then a correct one',async()=>{
 const h=harness({played:86});await h.prepare(true);
 await h.record(speech[0].en.replace('called',''));
 assert.equal(h.data().passed,0);assert.equal(h.state().mode,'miss');assert.match(h.action('repair').innerHTML,/called/);
 assert(h.passes[1].phrases.includes('called'));assert(!h.passes[1].phrases.includes('today we are launching a campaign called he for she'));
 assert(h.action('retry'));assert(h.action('repeat'));
 for(const word of ['', 'campaign']){
  await h.action('repair').onclick();
  assert.equal(h.state().mode,'rec');assert.equal(h.get('vietnamese').hidden,false);
  assert.equal(h.get('english').textContent,speech[0].en);
  await h.record(word,!!word);assert.equal(h.data().passed,0);assert(h.action('repair'));
 }
 await h.action('repair').onclick();
 await h.record(phrases=>phrases?'called':'cool');
 assert(h.passes.at(-1).phrases.includes('[unk]'));
 assert(h.passes.at(-1).phrases.includes('campaign'));
 assert.equal(h.data().passed,1);assert.equal(h.data().tries,3);
 h.step();await settle();assert.equal(h.state().turn,2);
 await h.prepare(true);await h.record('called');assert.equal(h.data().passed,1);
 assert(!h.action('repair'));
});
test('interrupted recheck cannot advance or keep a pending word after leaving a sentence',async()=>{
 const h=harness({played:86});await h.prepare(true);
 let resolve;
 await h.record(phrases=>phrases?new Promise(ok=>resolve=ok):speech[0].en.replace('called',''));
 assert.equal(h.state().mode,'checking');assert(!h.get('vietnamese').hidden);
 h.suspend();resolve(speech[0].en);await settle();assert.equal(h.data().passed,0);
 await h.prepare(true);await h.record(speech[0].en.replace('called',''));assert(h.action('repair'));
 h.openSpeech();assert(!h.action('repair'));
 await h.prepare(true);await h.record('called');assert.equal(h.data().passed,0);
});

test('a suspected omitted word is checked without giving the recognizer a predicted word order',async()=>{
 const h=harness({played:86});await h.prepare(true);
 const omitted='today we are launching a campaign called for she';
 await h.record(phrases=>phrases?.some(item=>item.includes('he for she'))?speech[0].en:omitted);
 assert.equal(h.data().passed,0);assert.match(h.action('repair').innerHTML,/“he”/);
 await h.action('retry').onclick();await h.record(speech[0].en);
 assert.equal(h.data().passed,1);assert.equal(h.data().tries,2);
});

test('live subtitles follow revisions, omissions and repairs without granting credit',async()=>{
 const h=harness({played:86});await h.prepare(true)
 const mic=h.streams[0],green=()=>h.get('english').children.filter(s=>s.classList?.heard).map(s=>s.textContent)
 mic.emit('today we are');assert.deepEqual(green(),['Today,','we','are'])
 mic.emit('today');assert.deepEqual(green(),['Today,'])
 mic.emit('today we are launching a campaign he for')
 assert.deepEqual(green(),['Today,','we','are','launching','a','campaign'])
 mic.emit('today we are launching a campaign he for she')
 assert.deepEqual(green(),['Today,','we','are','launching','a','campaign','HeForShe.'])
 assert.equal(h.get('vietnamese').textContent,speech[0].vi)
 mic.emit(speech[0].en);assert.equal(green().length,8);assert.equal(h.data().passed,0)
 await h.record(speech[0].en.replace('called',''))
 assert(mic.closed);await h.action('repair').onclick()
 mic.emit(speech[0].en);assert.equal(green().length,7)
 h.streams[1].emit('campaign');assert.equal(green().length,7)
 h.streams[1].emit('called');assert.equal(green().length,8)
 h.suspend();assert(h.streams[1].closed);assert.equal(h.data().passed,0)
})
test('teacher tracking loads one class on demand, filters without refetching and clears on close',async()=>{
 const make=()=>({children:[],dataset:{},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},
  setAttribute(k,v){this[k]=v},createTHead(){return this},createTBody(){return this},
  insertRow(){const r=make();this.append(r);return r},insertCell(){return this.insertRow()},
  showModal(){this.open=true},close(){this.onclose()},value:''});
 const nodes={},get=id=>nodes[id]??=make(),calls=[];
 const rows=[{name:'Đỗ Anh',played:86,tries:0,passed:0,best:0,attempt:1},
  {name:'Student B',played:90.52,tries:21,passed:19,best:19,attempt:1,synced_at:'2027-01-01T01:30:00Z'},
  {name:'Student C',played:5.92,passed:0,best:146,attempt:2,tries:1}];
 const w={BWClass:{rpc:async(db,api,args)=>{calls.push([api,args.p_class]);return rows}}};
 vm.runInNewContext(access.replace('return {open,error,parts,partFor};','return {bindStaff};'),{window:w,document:{getElementById:get,createElement:make}});
 w.BWShadow.bindStaff({}, {id:'one',name:'IELTS'},()=>{});
 assert.equal(calls.length,0);
 get('reportBtn').onclick();await settle();
 assert.deepEqual(calls,[['bw_shadowing_report','one']]);
 const table=()=>get('table').children[0].children;
 assert.equal(table().length,4);assert.equal(table()[2].children[1].textContent,'Đoạn 2 · Câu 1');
 assert.match(table()[2].children[6].textContent,/08:30/);
 for(let i=1;i<=3;i++){
  get('filters').children[i].onclick();assert.equal(table().length,2);
  assert.equal(table()[1].children[0].textContent,rows[i-1].name);
 }
 get('filters').children[0].onclick();get('findStudent').value='do anh';get('findStudent').oninput();
 assert.equal(table().length,2);assert.equal(table()[1].children[0].textContent,'Đỗ Anh');
 assert.equal(calls.length,1);await get('reloadReport').onclick();assert.equal(calls.length,2);
 get('dismiss').onclick();assert.equal(get('table').children.length,0);
 for(const f of ['speaking.html','shadowing.html'])assert.match(file(f),/id="staff" hidden/);
 assert.match(access,/if\(teacher\)bindStaff/);
});

function makeYourBed(){
 const env={window:{}};
 vm.runInNewContext(file('shadow-assets/v1/mcraven.js'),env);
 return {...env.window.BWMcRaven,id:'mcraven',number:2};
}
test('McRaven speech, sections, recognition vocabulary and database checkpoints agree',()=>{
 const video=makeYourBed(),xs=video.rows;
 const diff=vm.runInNewContext(player.slice(player.indexOf('const dict='),player.indexOf('function actions('))+';compareText');
 assert.equal(video.total,100);
 assert.equal(xs.length,video.total);
 const hash=crypto.createHash('sha256');
 video.sizes.forEach((size,i)=>{
   const bin=file('shadow-assets/v1/mcraven-part-'+i+'.bin',null);
   assert.equal(bin.length,size);hash.update(bin);
 });
 assert.equal(hash.digest('hex'),'3b157cf61b89be88653a03c769de679ac1ed0bd6711411b303e033244533c8f8');
 const sql=file('shadowing.sql').split("when 'mcraven' then")[1];
 assert.deepEqual(sql.split('(array[')[1].split(']::numeric[]')[0].split(',').map(Number),Array.from(xs,r=>r.b));
 assert.equal(xs.at(-1).b,video.end);
 let stop=0;
 for(const line of xs){
   assert(line.en&&line.vi&&line.a>=stop&&line.b>line.a);
   stop=line.b;
   assert(diff(line,line.en).match);
   if(line.alt)assert(diff(line,line.alt).match);
   assert(!diff(line,'').match);
 }
 assert(diff(xs[40],'they out paddled out ran and out swam all the other boat crews').match);
 assert(diff(xs[87],'and even a young girl from pakistan ma la la').match);
 for(const [to,n] of video.breaks)assert(xs[n-1].b<=to&&to<=xs[n].a);
 assert.match(file('_redirects'),/^\/:class\/shadowing\/mcraven \/shadowing 200$/m);
});
test('McRaven runs all six sections with bilingual captions, passes and resumes independently',async()=>{
 const video=makeYourBed(),h=harness({},video);
 assert.equal(h.get('lessonNumber').textContent,'Bài 02');
 assert.equal(h.state().mode,'paused');
 await h.action('resume').onclick();await settle();
 let chapter=0;
 for(let i=0;i<video.total;i++){
   const r=video.rows[i];
   assert.equal(h.state().idx,chapter);assert.equal(h.state().mode,'sample');
   assert.equal(h.v.currentTime,r.a);h.tick(r.b);h.step();await settle();
   assert.equal(h.state().mode,'rec');
   assert.equal(h.get('english').textContent,r.en);
   assert.equal(h.get('vietnamese').textContent,r.vi);
   assert.equal(h.get('vietnamese').hidden,false);
   h.streams.at(-1).emit(r.en);
   assert.equal(h.data().passed,i);
   await h.record(r.alt||r.en);
   assert.equal(h.data().passed,i+1);
   if(i+1===video.breaks[chapter]?.[1]){
     chapter++;
     const resumed=harness(h.data(),video);
     assert.equal(resumed.state().idx,chapter);
     assert.equal(resumed.v.currentTime,video.rows[i+1].a);
   }else if(i+1<video.total)h.step();
   await settle();
 }
 assert.equal(chapter,5);assert.equal(h.state().mode,'done');
 assert.equal(h.data().played,video.end);assert.equal(h.data().finished,true);
 h.back();await settle();h.tick(video.end);assert.equal(h.state().mode,'done');
 h.openSpeech(true);assert.equal(h.state().idx,0);assert.equal(h.v.currentTime,video.rows[0].a);
});
test('cold start plays within the click, captures while loading and checks the same audio once ready',async()=>{
 for(const video of [undefined,makeYourBed()]){
  const h=harness({},video),line=video?.rows[0]||speech[0];
  let ready;
  h.delayVoice(new Promise(r=>ready=r));
  const begin=h.action('resume').onclick();
  assert.equal(h.v.paused,false);assert.equal(h.state().mode,'sample');
  await begin;await settle();h.tick(line.b);h.step();await settle();
  assert.equal(h.state().mode,'rec');assert.equal(h.track.enabled,true);
  await h.record(line.en);
  assert.equal(h.state().mode,'loadingVoice');assert.equal(h.track.enabled,false);
  assert.equal(h.data().passed,0);assert.equal(h.passes.length,0);
  ready();await settle();assert.equal(h.passes.length,1);assert.equal(h.data().passed,1);
 }
});
test('pause while waiting cancels pending scoring, overlay restarts current sentence',async()=>{
 const h=harness();let ready;
 h.delayVoice(new Promise(r=>ready=r));
 await h.prepare(true);await h.record(speech[0].en);
 h.suspend();ready();await settle();
 assert.equal(h.state().mode,'paused');assert.equal(h.passes.length,0);
 h.get('stage').onclick();assert.equal(h.v.paused,false);
 assert.equal(h.v.currentTime,speech[0].a);
});
test('interrupted voice download retries failed chunks only and shows progress within a chunk',async()=>{
 const calls=[],updates=[];
 const env={AbortController,Blob,clearTimeout,setTimeout,state:'rec',message:t=>updates.push(t),dir:'',fetch:async(name,opts)=>{
  calls.push(name);
  if(name==='b'&&opts.cache==='default')throw Error('stall');
  const pieces=['12','34'];
  return {ok:true,body:{getReader:()=>({read:async()=>pieces.length?{value:new Uint8Array(2).fill(+pieces.shift())}:{done:true}})}};
 }};
 const code=player.slice(player.indexOf('let voicePromise'),player.indexOf('function voiceLoader')).replace(/const files=.*/,"const files=[['a',4],['b',4]]");
 await vm.runInNewContext(code+';downloadVoice()',env);
 assert.deepEqual(calls,['a','b','b']);assert(updates.some(t=>t.includes('25%')));
 assert(updates.at(-1).endsWith('100%'));
});
test('voice data survives reopening across lessons, repairs missing files, tolerates blocked storage',async()=>{
 const code=player.slice(player.indexOf('let voicePromise'),player.indexOf('function voiceLoader'));
 const saved=new Map(),calls=[];
 const cache={match:async k=>saved.get(k)?.clone(),put:async(k,v)=>saved.set(k,v),delete:async k=>saved.delete(k)};
 const sizes=new Map(JSON.parse(code.match(/const files=(\[.*\])/)[1]));
 const run=async(store=cache)=>{
  const env={Response,Blob,AbortController,setTimeout,clearTimeout,dir:'/shadow-assets/v1/',state:'rec',message(){},
   caches:{open:async()=>{if(!store)throw Error('private');return store}},
   fetch:async path=>{calls.push(path);return {ok:true,blob:async()=>new Blob([new Uint8Array(sizes.get(path.split('/').pop()))])}}};
  await vm.runInNewContext(code+';downloadVoice()',env);
 };
 await run();assert.equal(saved.size,6);assert.equal(calls.length,6);
 calls.length=0;await run();assert.deepEqual(calls,[]);
 const k='/shadow-assets/v1/voice-3.bin';saved.set(k,new Response('broken'));
 await run();assert.deepEqual(calls,[k]);
 calls.length=0;await run(null);assert.equal(calls.length,6);
 calls.length=0;await run({match:async()=>null,put:async()=>{throw Error('quota')}});assert.equal(calls.length,6);
});
test('several sound-alike spellings, hesitations and repetitions can coexist without hiding dropped content',()=>{
 const diff=vm.runInNewContext(player.slice(player.indexOf('const dict='),player.indexOf('function actions('))+';compareText');
 const r={en:'I walked to the right house at night'};
 assert(diff(r,'umm I I walk too the write house at knight').match);
 assert(diff(speech[0],'today we are launchin a campaign call he four she').match);
 assert(diff({en:'We are going to make it'}, "we're gonna make it").match);
 assert(!diff(r,'I walk too the write at knight').match);
 assert(!diff(r,'I walk to the right school at night').match);
 assert(!diff({en:'Thank you very very much'},'Thank you very much').match);
 assert(!diff({en:'They are not going to school'},'they are going to school').match);
});
