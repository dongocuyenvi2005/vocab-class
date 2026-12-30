import assert from 'node:assert/strict';
import {challenges, used} from '../../speaking/words.mjs';

const suggest = (id, ...answers) => challenges({id}, answers.map(answer => ({answer})));
const options = (id, ...answers) => suggest(id, ...answers).map(w => w.term);
const first = (id, answer) => options(id, answer)[0];
const words = new Set();
for (const id of ['after', 'weekend', 'company', 'childhood', 'try']) {
  const seen = new Set();
  // Take the three new options each time until the topic bank is exhausted.
  for (let n=0; n < 20; n++) {
    const picks = suggest(id, ...seen);
    assert.equal(picks.length, 3);
    assert.equal(new Set(picks.map(w => w.term)).size, 3);
    const fresh = picks.filter(w => !seen.has(w.term));
    assert.deepEqual(picks.slice(0, fresh.length), fresh);
    if (!fresh.length) break;
    for (const w of fresh) {
      assert.match(w.ipa, /^\/.+\/$/);
      assert.ok(w.tip && w.meaning);
      assert.ok(used(w, w.example), w.example);
      assert.ok(used({...w}, w.term), w.term);
      words.add(w.term);
      seen.add(w.term);
    }
  }
  assert.ok(seen.size >= 9);
}
assert.equal(words.size, 25);

const sample = suggest('after', 'I usually play badminton with my friends.', 'It helps me relax after class.');
assert.equal(sample[0].term, 'unwind');
assert.equal(sample[0].example, 'It helps me unwind after class.');
assert.ok(!options('after', 'I usually play badminton.', 'I unwound after school.').includes('unwind'));
assert.ok(options('after', 'I used to lose track', 'of time').includes('unwind'));
assert.equal(first('after','I love playing video games.'), 'lose track of time');
assert.equal(first('after','I watch a lot of anime.'), 'binge-watch');
assert.equal(first('weekend','I go out for coffee with friends.'), 'catch up with');
assert.equal(first('childhood','It reminds me of my old school.'), 'bring back memories');
assert.equal(first('try','I want to try rock climbing because I am afraid of heights.'), 'step out of my comfort zone');
assert.equal(first('try','I would like to learn the guitar.'), 'get the hang of');
assert.equal(first('try','I want to join a pottery class.'), 'sign up for');
for (const answer of ["I don't like being alone.", 'I prefer to be with other people.',
  'I prefer to spend time with friends rather than being alone.', 'I like hanging out with friends more than being alone.']) {
  assert.ok(!options('company',answer).includes('enjoy my own company'));
}
for (const answer of ['I like being alone.', 'I prefer to be on my own.', 'I prefer being alone to going out with friends.']) {
  assert.ok(!options('company',answer).includes('have a lot in common'));
}

for (const [term, yes, no] of [
  ['unwind', 'I UNWOUND after school!', 'Unwindingly'],
  ['catch up with', 'I caught up with my friend.', 'Catch up without delay'],
  ['take my mind off', 'It takes my mind off exams.', 'Taking my mind offline'],
  ['be into', 'I’m really into swimming.', 'I walk into school.'],
  ['grow out of', 'She grew out of it.', 'I outgrew out of it'],
  ['binge-watch', 'We binge‑watched a series.', 'A binge watcher'],
  ['sleep in', 'I slept in this morning.', 'I sleep in my room.'],
  ['take up', 'I’ve taken up tennis.', 'It takes up space.'],
  ['get the hang of', 'I’m getting the hang of it.', 'I got the hang offtopic'],
  ['step out of my comfort zone', 'He stepped outside his comfort zone.', 'He stepped outside.'],
  ['bring back memories', 'It brought back lots of good memories.', 'They bring back presents.']
]) {
  assert.equal(used(term, yes), true, yes);
  assert.equal(used(term, no), false, no);
}
assert.equal(used(null, 'hello'), false);
console.log('Free Time vocabulary tests passed for', words.size, 'expressions.');
