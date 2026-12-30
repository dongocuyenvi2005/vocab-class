import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ideas,markedExample} from '../../speaking/develop.mjs';
import {used} from '../../speaking/words.mjs';
import {recording} from '../../speaking/clips.mjs';

function run(id,first,...rest){
  const turns=[{id,answer:first},...rest.map(([id,answer])=>({id,answer}))];
  const original=structuredClone(turns);
  const result=ideas({id},turns);
  assert.deepEqual(turns,original);
  assert.equal(new Set(result.map(i=>i.term)).size,3,first);
  for(const item of result) {
    assert.ok(item.cue && item.meaning && item.ipa);
    assert.ok(used(item,item.example),item.example);
    const chunks=markedExample(item);
    assert.equal(chunks.map(x=>x.text).join(''),item.example);
    assert.ok(chunks.some(x=>x.bold && used(item,x.text)),item.example);
  }
  return result;
}
test('both languages produce the home sample, with three distinct recorded expansions',()=>{
  for(const first of ['I just want to go home and relax.','I usually go home and rest.','Muốn về nhà nghỉ ngơi','Em muốn về nhà nghỉ ngơi']){
    const items=run('after',first);
    assert.match(items[0].example,/go straight home.*kick off my shoes and just unwind/);
    assert.deepEqual(items.map(i=>i.term),['unwind','switch off','recharge my batteries']);
    for(const item of items)for(const text of [item.term,item.example]){
      const url=recording(text);
      assert.ok(url && existsSync(new URL('../..'+url,import.meta.url)),text);
    }
  }
});
test('follow-ups retain exact duration and reason and avoid repeating details',()=>{
  const answer='I just want to go home and rest.';
  const item=run('after',answer,['why','Because I’m exhausted after six classes.'],['time','For 20 minutes before my evening class.'])[0];
  assert.match(item.example,/20 minutes before my evening class/);
  assert.match(item.example,/exhausted after six classes/);
  assert.equal(item.term,'recharge my batteries');
  const vn=run('after','muốn về nhà nghỉ ngơi',['why','Vì em mệt'],['time','Khoảng 20 phút'])[0];
  assert.match(vn.example,/for about 20 minutes because I’m tired/);
  for(const [raw,phrase] of [['1 giờ','1 hour'],['1 tiếng','1 hour'],['Half an hour','half an hour'],['One hour','one hour']])
    assert.ok(run('after',answer,['time',raw])[0].example.includes('for '+phrase));
  const example=run('after',answer,['why','Because it is my comfort zone.'])[0].example;
  assert.equal(example.match(/comfort zone/gi).length,1);
});
test('a place does not override a specific hobby, fatigue, sleep or a negative preference',()=>{
  assert.match(run('after','I go home and play games.')[0].example,/next move/);
  assert.match(run('after','I go home.',['what','I play games.'])[0].example,/next move/);
  assert.match(run('after','I go home, take a shower and rest.')[0].example,/shower/);
  assert.match(run('after','I take a nap.')[0].example,/take a power nap/);
  assert.match(run('after','I sleep for two hours.')[0].example,/two hours/);
  assert.doesNotMatch(run('after','I’m exhausted, so I go home and sleep.')[0].example,/hair down|power nap/);
  assert.doesNotMatch(run('after','I go home to rest but I cannot relax at home.')[0].example,/comfort zone/);
  assert.match(run('after',"I don't like going home. I prefer to play football with my friends.")[0].example,/next pass/);
  assert.doesNotMatch(run('weekend','I usually sleep in on weekends.')[0].example,/nap/);
});
test('all five questions keep objects, people, time, and tense',()=>{
  for(const [id,first,pattern] of [
    ['after','I like play badminton with my sister.',/playing badminton with my sister.*shuttlecock/],
    ['weekend','On Sundays I read detective novels.',/Sundays.*detective novels.*get lost in a book/],
    ['company','I prefer spending time on my own.',/at my own pace/],
    ['childhood','I used to ride my bike with my dad.',/my dad.*brings back memories/],
    ['try','I’d like to learn to play the guitar.',/guitar.*whole song/],
    ['after','I collect stamps from Japan.',/stamps from Japan/]
  ])assert.match(run(id,first)[0].example,pattern);
});
test('no invented answer on fragments or unsafe content, and a later clarification can recover',()=>{
  for(const answer of ['', 'I don’t know.', 'hmm', 'I play <img>', 'https://example.net', 'I love '+'a'.repeat(900)])assert.deepEqual(ideas({id:'after'},[{answer}]),[]);
  assert.match(run('after','I don’t know.',['what','I listen to music.'])[0].example,/lose myself in/);
});

test('neither bare home nor detailed rest is a cue for a stock idiom',()=>{
  for(const [id,first,...rest] of [
    ['after','I go home.'],['after','I like to go home and rest.'],['after','Em muốn về nhà nghỉ ngơi.'],
    ['after','I go home and rest for 20 minutes.'],['weekend','I stay at home at weekends.'],
    ['after','I go home to relax.',['why','Because it’s quiet there.']],
    ['after','I go home to rest.',['why','Because I’m tired.'],['time','About 20 minutes.']],
    ['after','I usually go home and sleep.'],['company','I prefer to relax at home on my own.'],
    ['childhood','I loved watching films at home.'],['try','I want to learn the guitar.']
  ])for(const w of run(id,first,...rest))assert.doesNotMatch(w.term+' '+w.example,/comfort zone|hair down/i,first);
  for(const [s,t] of [
    ['I go home and rest for 20 minutes.','take a breather'],
    ['I feel stressed after school, so I go home to relax.','take my mind off'],
    ['I go home to rest because it’s quiet there.','clear my head'],
    ['I go home, take a shower and rest.','wind down']
  ])assert.equal(run('after',s)[0].term,t);
  for(const x of run('after','I usually go home and relax in my comfort zone.')){
    assert.equal(x.example.match(/comfort zone/gi)?.length,1);
    assert.doesNotMatch(x.term,/comfort zone/);
  }
  for(const x of run('after','I cannot relax at home because it’s too noisy.')){
    assert.match(x.example,/cannot relax/);
    assert.doesNotMatch(x.example,/helps me|I can switch off/);
  }
});
test('recorded answers rotate across rounds without randomising a retry or adding student data',()=>{
  const turns=[{id:'after',answer:'I go home and rest.'}];
  const first=ideas({id:'after'},turns);
  const recent=first.map(x=>x.term);
  const second=ideas({id:'after'},turns,recent);
  assert.deepEqual(ideas({id:'after'},turns,recent),second);
  assert.equal(new Set([...first,...second].map(x=>x.term)).size,6);
  const paths=new Set();
  for(const x of [...first,...second]){
    assert.ok(used(x,x.example));
    assert.doesNotMatch(x.example,/comfort zone|hair down/);
    for(const line of [x.example,x.term]){
      const src=recording(line);
      assert.ok(src&&existsSync(new URL('../..'+src,import.meta.url)),line);
      paths.add(src);
    }
  }
  assert.equal(paths.size,12);
  const third=ideas({id:'after'},turns,[...recent,...second.map(x=>x.term)]);
  assert.deepEqual(first,third);
});
test('a genuine fear can unlock a single optional suggestion, not a default or recycled one',()=>{
  const term='step out of my comfort zone';
  const fears=[{id:'try',answer:'I want to try climbing but I’m afraid of heights.'}];
  const suggest=(turns,recent=[])=>ideas({id:'try'},turns,recent).map(x=>x.term);
  assert.equal(suggest(fears)[2],term);
  assert.ok(!suggest(fears,[term]).includes(term));
  for(const answer of ['I am not afraid of heights.','I’m confident.','I have no fear of heights.','My sister is nervous about it.','I want to get out of my comfort zone.']){
    const turns=[{answer:'I want to try climbing.'},{id:'why',answer}];
    assert.ok(!suggest(turns).includes(term),answer);
  }
});
