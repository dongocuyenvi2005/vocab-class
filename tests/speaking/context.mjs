import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {language} from '../../speaking/language.mjs';
import {activityWords} from '../../speaking/activities.mjs';
import {ideas,markedExample} from '../../speaking/develop.mjs';
import {used,wordFor} from '../../speaking/words.mjs';
import {recording} from '../../speaking/clips.mjs';
import {nextFollowup} from '../../speaking/coach.mjs';

function reply(id,first,...rest){
  const turns=[{id,answer:first},...rest.map(([id,answer])=>({id,answer}))];
  const group=ideas({id},turns,['pick up new words','work on my technique','lift my mood']);
  assert.equal(group.length,3,first);
  assert.equal(new Set(group.map(x=>x.term)).size,3);
  for(const row of group){
    assert.ok(row.cue&&row.meaning&&row.ipa&&row.tip,row.term);
    assert.ok(used(row,row.example),row.example);
    assert.ok(markedExample(row).some(p=>p.bold&&used(row,p.text)),row.example);
    if(row.basis)assert.ok(turns.some(t=>t.answer.includes(row.basis)),row.basis);
    assert.doesNotMatch(row.example,/comfort zone/i);
  }
  return group[0];
}
test('all added expressions come with pronunciation, an exact matcher and an existing clip',()=>{
  const all=[...language,...activityWords];
  assert.equal(new Set(all.map(x=>x.term)).size,95);
  for(const {term} of all){
    assert.ok(used(term,term),term);
    assert.match(wordFor(term).ipa,/^\/.+\/$/);
    const clip=recording(term);
    assert.ok(clip&&existsSync(new URL('../..'+clip,import.meta.url)),term);
  }
});
test('the same activity leads to different vocabulary and examples as the motivation changes',()=>{
  for(const [reason,term,basis] of [
    ['To improve my English.','pick up new words','English'],
    ['Because I feel sad.','lift my mood','sad'],
    ['To relax.','wind down','relax'],
    ['It takes my mind off exams.','lose myself in','It takes my mind off exams.']
  ]){
    const row=reply('after','I listen to music.',['why',reason]);
    assert.equal(row.term,term,reason);
    assert.equal(row.basis,basis,reason);
    assert.match(row.example,/listen to music/i);
  }
  assert.equal(reply('after','Em nghe nhạc.',['why','Để học tiếng Anh.']).term,'pick up new words');
  assert.equal(reply('after','I play badminton.',['why','To stay fit.']).term,'stay in shape');
  const taught=reply('after','I play badminton with my sister.',['why','She teaches me new techniques.']);
  assert.equal(taught.term,'work on my technique');
  assert.match(taught.example,/my sister.*She teaches me new techniques/);
});
test('activity, role and object are kept across positive and negative answers',()=>{
  for(const [first,term] of [
    ['I watch football with my dad.','keep me on my toes'],
    ['I play football with my friends.','work as a team'],
    ['I play football to meet new people.','have a lot in common'],
    ['I don’t play football. I babysit my little sister instead.','keep an eye on'],
    ['I edit travel videos.','cut out'],
    ['I collect stamps from Japan.','come across'],
    ['I’m into birdwatching.','pay attention to detail'],
    ['I fix old radios.','figure out'],
    ['I usually read science fiction novels.','come up with'],
    ['I don’t like reading. I prefer building robots.','pay attention to detail'],
    ['I like 3D printing.','pay attention to detail'],
    ['I listen to music to cool down after a workout.','wind down'],
    ['I play chess.','plan ahead'],
  ])assert.equal(reply('after',first).term,term,first);
  assert.equal(reply('company','I prefer spending my time alone to meeting friends.').term,'at my own pace');
  assert.equal(reply('company','I hate being alone. I prefer being with my friends.').term,'bond over');
  assert.equal(reply('company','I prefer to be with others because I get lonely.').term,'keep me company');
  assert.equal(reply('try','I want to learn sign language.').term,'get my ideas across');
  assert.equal(reply('weekend','I play the piano.').term,'get the timing right');
  assert.match(reply('childhood','I used to ride my bike with my dad.').example,/time I spent with my dad/);
});
test('ask for a detail, recover after clarification and respect a hypothetical activity',()=>{
  const r={id:'after'};
  for(const answer of ['I really don’t know.','Hmm, maybe.','Em không biết.','My favourite subject is physics.','I usually','<img>']){
    assert.deepEqual(ideas(r,[{answer}]),[],answer);
  }
  const phone=nextFollowup(r,[{answer:'I spend time on my phone.'}]);
  assert.equal(phone.id,'what');
  assert.equal(reply('after','I spend time on my phone.',['what','I edit my videos.']).term,'cut out');
  assert.equal(reply('after','I don’t know.',['what','I like playing chess.']).term,'plan ahead');
  assert.notEqual(nextFollowup(r,[{answer:'I play football to meet new people.'}])?.id,'why');
  assert.notEqual(nextFollowup({id:'company'},[{answer:'It depends on my mood.'}])?.id,'why');
  const start={answer:'I have no free time because I have to study.'};
  const next=nextFollowup(r,[start]);
  const row=ideas(r,[start,{...next,answer:'I would play basketball with my friends.'}])[0];
  assert.match(row.example,/If I had a free afternoon, I’d play basketball with my friends/);
});
