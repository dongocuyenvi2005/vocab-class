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
 for(const page of ['hoc','practice','foundation','writing'])assert.match(file(page+'.html'),/data-side="speaking".*shadowing/);
 assert.equal(file('index.html').split('href="/shadowing"').length-1,2);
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
 vm.runInNewContext(access.replace('return {open,error};','return {open,error,store};'),env);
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
