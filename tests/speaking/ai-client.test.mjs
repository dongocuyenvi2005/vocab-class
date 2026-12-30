import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCoach,installLocal,localState} from '../../speaking/ai-coach.mjs';
const data={round:'after',mode:'dialogue',level:'5.5',recent:[],turns:[
  {question:'What do you usually do after school?',answer:'I repair old radios because I like finding out how they work.'}
]};
const sample={
  follow:'Which part of a radio is hardest for you to fix?',
  hint:'Em có thể kể một lần em sửa chiếc đài cũ.',
  words:[{term:'figure out',basis:'finding out how they work',meaning:'tìm ra cách hoạt động',
    example:'I repair old radios because I like to figure out how they work.',
    cue:'Bộ phận nào của chiếc đài khiến em tò mò nhất?',
    tip:'Dùng figure out trước một mệnh đề bắt đầu bằng how.'}]
};
function stub(t,fn){
  const saved=globalThis.fetch;
  const calls=[];
  globalThis.fetch=async(url,opt)=>{
    calls.push({url,...opt});
    return fn?.(opt);
  };
  t.after(()=>{globalThis.fetch=saved;delete globalThis.LanguageModel;});
  return calls;
}
test('No cloud by default, no silent model download; explicit installation destroys the session',async t=>{
  const calls=stub(t);
  let created=0,destroyed=0;
  globalThis.LanguageModel={availability:async()=>'downloadable',create:async()=>{created++;return {destroy(){destroyed++;}};}};
  assert.equal(await localState(),'downloadable');
  const result=await createCoach().suggest(data);
  assert.equal(result.words,undefined);
  assert.equal(created,0);
  assert.equal(calls.length,0);
  await installLocal(new AbortController().signal,()=>{});
  assert.equal(created,1);
  assert.equal(destroyed,1);
});
test('Installed local model takes priority, receives one confirmed exchange, returns new vocabulary and cleans up',async t=>{
  const calls=stub(t);
  let destroyed=0,prompt;
  const local=structuredClone(sample);
  local.hint='Talk about the parts you find hard to fix.';
  Object.assign(local.words[0],{cue:'Which part of the radio interests you?',meaning:'understand or solve',tip:'Use figure out before a how clause.'});
  globalThis.LanguageModel={availability:async()=>'available',create:async()=>({
    prompt(text,options){prompt=text;assert.ok(options.responseConstraint);return JSON.stringify(local);},
    destroy(){destroyed++;}
  })};
  const result=await createCoach({cloud:true}).suggest(data);
  assert.equal(result.follow,sample.follow);
  assert.equal(result.words[0].term,'figure out');
  assert.equal(result.words[0].ai,true);
  assert.deepEqual(JSON.parse(prompt).turns,data.turns);
  assert.equal(calls.length,0);
  assert.equal(destroyed,1);
});
test('No private data or unconfirmed model access, unbound function gets only one empty readiness request',async t=>{
  const calls=stub(t,()=>Response.json({available:false}));
  const coach=createCoach({cloud:true});
  const bad=structuredClone(data);
  bad.turns[0].answer='Call me on 0123456789.';
  await coach.suggest(bad);
  assert.equal(calls.length,0);
  await coach.suggest(data);await coach.suggest(data);
  assert.equal(calls.length,1);
  assert.equal(calls[0].body,undefined);
  assert.equal(calls[0].credentials,'omit');
});
test('API success accepts the excerpt, never sends identifiers from the app or falls back to a second service',async t=>{
  const calls=stub(t,opt=>Response.json(opt.body?sample:{available:true}));
  const result=await createCoach({cloud:true}).suggest(data);
  assert.equal(result.words[0].basis,sample.words[0].basis);
  assert.equal(result.follow,sample.follow);
  assert.deepEqual(JSON.parse(calls[1].body),data);
  assert.equal(calls.length,2);
  assert.ok(calls.every(c=>c.url==='/api/speaking-coach'&&c.mode==='same-origin'&&c.redirect==='error'&&c.credentials==='omit'&&c.referrerPolicy==='no-referrer'));
});
test('Untrustworthy output, timeout and cancellation all let the existing lesson continue',async t=>{
  const bad=structuredClone(sample);
  bad.words[0].basis='an invented example';
  const calls=stub(t,opt=>Response.json(opt.body?bad:{available:true}));
  const coach=createCoach({cloud:true});
  assert.equal((await coach.suggest(data)).words,undefined);
  assert.equal(calls.length,2);
  globalThis.fetch=()=>new Promise(()=>{});
  const pending=coach.suggest(data);
  coach.cancel();
  assert.equal((await pending).words,undefined);
  assert.equal((await coach.suggest(data,12)).words,undefined);
});
test('Rate limit pauses cloud calls without retries or paid failover',async t=>{
  const calls=stub(t,opt=>opt.body?new Response(null,{status:429}):Response.json({available:true}));
  const coach=createCoach({cloud:true});
  assert.match((await coach.suggest(data)).notice,/giới hạn/);
  assert.equal((await coach.suggest(data)).words,undefined);
  assert.equal(calls.length,2);
});
