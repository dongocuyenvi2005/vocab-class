import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkMeaning} from '../../speaking/meaning.mjs';
import {nextFollowup} from '../../speaking/coach.mjs';

const starter={id:'after',question:'What do you usually do after school?'};
const answers=[{...starter,answer:'I play badminton. A match takes all the tension out of my shoulders.'}];
const first=nextFollowup(starter,answers);
function inject(t,api) {
  Object.defineProperty(globalThis,'LanguageModel',{value:api,configurable:true});
  t.after(()=>delete globalThis.LanguageModel);
}
test('bypasses a model which requires downloading',async t=>{
  let started=false;
  inject(t,{availability:async()=>'downloadable', create:async()=>{started=true;}});
  assert.equal(await checkMeaning(starter,answers,first),first);
  assert.equal(started,false);
});
test('paraphrase detected locally chooses a different curated question',async t=>{
  let release=0;
  inject(t,{availability:async()=>'available',create:async()=>({
    prompt:async p=>{assert.ok(p.includes(first.question));return 'ANSWERED';},
    destroy:()=>release++
  })});
  assert.equal(first.id,'why');
  const result=await checkMeaning(starter,answers,first);
  assert.equal(result.id,'learn');
  assert.equal(release,1);
});
test('model output never supplies text or holds up the lesson on errors, timeout or abort',async t=>{
  let reply='Question: <b>guess</b>';
  inject(t,{availability:async()=>'available',create:async()=>({prompt:async()=>reply,destroy(){}})});
  assert.equal(await checkMeaning(starter,answers,first),first);
  reply=new Promise(()=>{});
  assert.equal(await checkMeaning(starter,answers,first,undefined,12),first);
  const c=new AbortController();
  const pending=checkMeaning(starter,answers,first,c.signal);
  c.abort();
  assert.equal(await pending,first);
});

