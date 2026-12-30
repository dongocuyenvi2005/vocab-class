import assert from 'node:assert/strict';
import {challenges, used, wordFor} from '../../speaking/words.mjs';

const suggest = (id, ...answers) => challenges({id}, answers.map(answer => ({answer})));
const options = (id, ...answers) => suggest(id, ...answers).map(w => w.term);
const first = (id, answer) => options(id, answer)[0];
const words = new Set();
for (const id of ['after', 'weekend', 'company', 'childhood', 'try']) {
  const seen = new Set();
  // Take the three new options each time until the topic bank is exhausted.
  for (let n=0; n < 20; n++) {
    const picks = suggest(id, ...(id==='try'?['I am nervous about trying it.']:[]), ...seen);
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
for (const term of words) assert.equal(wordFor(term).term, term);
assert.equal(wordFor('not a phrase'), null);
assert.equal(wordFor(null), null);
assert.equal(wordFor('  BINGE-WATCH ').term, 'binge-watch');
const edit = wordFor('let my   hair down');
edit.example = 'edited';
assert.notEqual(wordFor(edit.term).example, edit.example);
const extra = [
  ['let my hair down', 'She lets her hair down at parties.', 'I let my hair grow.'],
  ['my comfort zone', 'Home is my comfort zone.', 'I feel comfortable.'],
  ['recharge my batteries', 'He recharged his batteries.', 'I recharge my phone.'],
  ['switch off', 'I switched off after work.', 'I switched off my phone.'],
  ['take a breather', 'We took a quick breather.', 'I take a breath.'],
  ['take a power nap', 'She takes a 20-minute power nap.', 'He takes a nap.'],
  ['wind down', 'We wound down after class.', 'I watched the wind blow.'],
  ['clear my head', 'It clears my head.', 'I cleared my headphones.'],
  ['lose myself in', 'She lost herself in a book.', 'I lost myself inside.'],
  ['keep active', 'It kept me physically active.', 'Keep activating it.'],
  ['get some rest', 'I finally got some much-needed rest.', 'I get some restaurants.'],
  ['get stuck into', 'I got stuck into cooking.', 'I get stuck in traffic.'],
  ['spare time', 'In our spare time, we often sing.', 'I have a spare timer.'],
  ['give it a try', 'We gave it a try.', 'I gave it a go.'],
  ['make the most of', 'He made the most of the holidays.', 'I make most of my meals.']
];
for (const [term, yes, no] of extra) {
  assert.ok(!words.has(term));
  const word = wordFor(term);
  assert.equal(word.term, term);
  assert.match(word.ipa, /^\/.+\/$/);
  assert.ok(word.meaning && word.tip);
  assert.ok(used(word, word.example), word.example);
  assert.ok(used(word, term), term);
  assert.ok(used(term, yes), yes);
  assert.ok(!used(term, no), no);
}
assert.ok(used('let my hair down', 'I let my hair down.'));
assert.ok(used('let my hair down', 'They enjoy letting their hair down.'));
assert.ok(used('step out of my comfort zone', 'I like stepping out of my comfort zone.'));
assert.ok(used('my comfort zone', 'I like stepping out of my comfort zone.'));
assert.ok(!used('step out of my comfort zone', 'Home is my comfort zone.'));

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
console.log('Free Time vocabulary tests passed for', words.size, 'ranked and', extra.length, 'optional expressions.');

for(const answer of ['I want to learn guitar.', 'I’m confident about heights.', 'I am not afraid of heights.', 'I have no fear of heights.', 'I am nervous but I already left my comfort zone.']){
  assert.ok(!options('try',answer).includes('step out of my comfort zone'),answer);
}
assert.ok(!challenges({id:'try'},[{answer:'I’m nervous about this.'}],['step out of my comfort zone']).some(x=>x.term.includes('comfort zone')));
