import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyze, nextFollowup, restKind} from '../../speaking/coach.mjs';

function run(id, ...answers) {
  const round = { id, question: 'Main question' };
  const turns = [];
  let next = round;
  for (const answer of answers) {
    assert.ok(next, 'The round stopped before ' + answer);
    turns.push({ ...next, answer });
    next = nextFollowup(round, turns);
    if (next) {
      assert.match(next.question, /\?$/);
      assert.ok(next.hint.length);
      assert.ok(!turns.some(t => t.id === next.id || t.question === next.question));
    }
  }
  return { ...analyze(round, turns), next };
}
const badminton = 'I usually play badminton with my friends.';
test('First follow-up mentions the learner’s hobby, with no repeated company or frequency question', () => {
  const first = run('after', badminton);
  assert.equal(first.next.question, 'Why do you like playing badminton?');
  assert.equal(first.activity, 'playing badminton');
  assert.deepEqual(first.covered, ['what','who','frequency']);
  const full = run('after', badminton, 'It helps me relax after class.');
  assert.deepEqual(full.covered, ['what','who','when','frequency','why']);
  assert.equal(full.next, null);
});
test('A shorter answer can grow into a coherent three-question conversation', () => {
  const replies = [badminton, "It's fun!"];
  assert.equal(run('after', ...replies).next.id, 'learn');
  assert.match(run('after', ...replies, 'My dad taught me.').next.question, /with him/);
  assert.match(run('after', ...replies, 'My sister. We played together.').next.question, /still play with her/);
  assert.equal(run('after', ...replies, 'I learned on my own.').next, null);
  assert.equal(run('after', ...replies, 'My brother taught me and we still play together.').next, null);
  assert.equal(run('after', ...replies, 'My dad.', 'Not anymore.').next, null);
});
test('Complete answers never need a follow-up', () => {
  for (const answer of [
    'I usually play badminton with my friends after school because it helps me relax.',
    'Every Sunday morning my brother and I go cycling to get some fresh air.',
    'I often read alone before bed. It takes my mind off school.',
    'Every evening, I play bad minton with my classmates. It is so much fun!',
    'I play basketball twice a week with my cousin after class to stay fit.',
    'On Saturdays I like to bake cookies with my mum. It’s a great way to bond.',
    'I play football with my friends on weekends as it helps me unwind.',
  ]) assert.equal(run('after', answer).next, null, answer);
});
test('Mentioned reasons, companions and activities are respected', () => {
  for (const answer of [
    'I play badminton with my friends because I love the challenge.',
    'I like reading by myself. I find it really peaceful.',
    'I play football with my brother to keep fit.',
    'I usually go to the park with my parents. It helps us relax.',
    'I love cycling with classmates because it is fun.',
  ]) {
    const s = run('after', answer);
    assert.ok(s.covered.includes('who') && s.covered.includes('why'), answer);
    assert.ok(!['why', 'who'].includes(s.next?.id), answer);
  }
  assert.equal(run('after', 'I do not play football. I usually swim.').activity, 'swimming');
  assert.equal(run('after', 'I watch badminton on TV.').activity, 'watching badminton');
  assert.equal(run('after', 'I hang out with my sister.').activity, 'hanging out');
  assert.equal(run('after', 'I stay home and read.').activity, 'reading');
  assert.equal(run('after', 'I finish my homework and then play table tennis.').activity, 'playing table tennis');
});
test('Media follow-ups ask about an unspecified genre only', () => {
  assert.match(run('weekend', 'I listen to music to unwind.').next.question, /kind of music/);
  assert.notEqual(run('weekend', 'I listen to jazz music to unwind.').next?.id, 'type');
  assert.equal(run('weekend', 'I read because it helps me relax.').next.id, 'type');
  assert.notEqual(run('weekend', 'I read fantasy novels because it helps me relax.').next?.id, 'type');
  assert.notEqual(run('weekend', 'I read for an hour each day with my sister.', 'It is fun.').next?.id, 'time');
});
test('Company prompts distinguish preferences, activities and reasons', () => {
  assert.equal(run('company','I prefer to spend time alone.').next.id, 'why');
  assert.equal(run('company','I usually play chess.').next.id, 'choice');
  assert.equal(run('company','I prefer to spend time alone because I need some peace.').next.id, 'what');
  assert.match(run('company','It depends.').next.question, /depend/);
  assert.match(run('company','I prefer being with friends.').next.question, /company/);
});
test('Childhood and future prompts stay in context', () => {
  assert.match(run('childhood', 'I loved playing chess.').next.question, /did you enjoy.*playing chess/);
  assert.equal(run('childhood', 'I liked drawing because it was fun.').next.id, 'still');
  assert.notEqual(run('childhood', 'I liked drawing because it was fun but I stopped.').next?.id, 'still');
  assert.match(run('try', 'I’d like to learn to play the guitar.').next.question, /appeals.*guitar/);
  assert.equal(run('try', 'I would love to try pottery because it looks relaxing.').next.id, 'start');
  assert.equal(run('try', 'I would love to try pottery because it looks relaxing. I plan to take a class.').next.id, 'barrier');
  assert.notEqual(run('try', 'I want to try pottery because it looks fun but it is expensive.', 'I would take lessons.').next?.id, 'barrier');
});
test('Unknown activities, no free time, unclear answers and safely bounded prompts', () => {
  assert.equal(run('after', 'The capital of France is Paris.').relevant, false);
  assert.equal(run('after', 'No idea.', 'I don’t know.').next, null);
  assert.equal(run('after', 'I collect old stamps.').relevant, true);
  assert.equal(run('after', 'I collect old stamps.').activity, 'collecting old stamps');
  assert.equal(run('after', 'I have no free time because I am too busy.').next.id, 'what');
  assert.equal(run('after', 'I have no free time.', 'I would go swimming.').next, null);
  assert.ok(!run('after', 'I collect <script>scary</script> things').next.question.includes('script'));
  assert.equal(nextFollowup({id:'after'}, []), null);
  assert.equal(nextFollowup({id:'after'}, Array(4).fill({id:'a',answer:'Yes'})), null);
});
test('Additional context changes the next question', () => {
  assert.equal(run('after','I go swimming with Lan every Saturday because it gives me energy.').next, null);
  assert.match(run('after','I like to relax.', 'I play badminton.').next.question, /playing badminton/);
  assert.equal(run('after','I have no spare time because I study all evening.').next.id,'what');
  assert.notEqual(run('company','I prefer being alone.', 'I usually read because I like the peace and quiet.').next?.id, 'what');
  assert.equal(run('after','I usually play sports, especially football.').activity,'playing football');
  assert.equal(run('after','I like to go fishing.').activity,'fishing');
  assert.equal(run('after','I cook fish.').activity,'cooking');
});
test('Rest, sleep and returning home are distinct ideas in English and Vietnamese', () => {
  const samples = {
    rest: [
      'I just want to go home and rest.', 'I need a break.', 'I go straight home to relax.',
      'I want to lie down for a bit.', 'I usually unwind on my own.',
      'I don’t play badminton. I just go home and rest.', 'I never nap but I like to rest.',
      'I usually rest before starting my homework.', 'After doing my homework, I go home and rest.',
      'Tôi chỉ muốn về nhà nghỉ ngơi.', 'Toi chi muon ve nha nghi ngoi.',
      'T chỉ muốn về nhà nghỉ.', 'Em cần nghỉ một chút.', 'Em muốn nằm nghỉ.',
      'Em thích ở nhà thư giãn.', 'Tôi chỉ muốn về nhà để nghỉ ngơi.',
    ],
    nap: [
      'I just go home and sleep.', 'I take a quick nap.', 'I like sleeping.',
      'I go to bed early.', 'Em về nhà đi ngủ.', 'Toi ngu trua.', 'Tôi chợp mắt một lúc.',
    ],
    home: [
      'I want to go home.', 'I usually stay in.', 'I like staying at home.',
      'I just head straight home.', 'Em chỉ muốn về nhà.', 'Toi chi o nha.',
    ],
    '': [
      'I go home and play games.', 'I play badminton to relax.', 'I watch TV to relax at home.',
      'I listen to music to help me sleep.', 'I play chess at home.', 'I go home and do my homework.',
      "I don't go home to rest.", "I don’t want to go home and rest.", "I don't stay at home.",
      'I never nap.', 'I do not like sleeping.', 'I have no time to rest.', 'I don’t need a break.',
      'I spend the rest of the day reading.', 'During my summer break I swim.', 'I’m sleepy.',
      'Em về nhà chơi game.', 'Tôi chơi cầu lông để thư giãn.', 'Em xem TV để thư giãn ở nhà.',
      'Tôi không muốn về nhà để nghỉ ngơi.', 'Em khong thich ngu.', 'Tôi nghĩ mình sẽ đi chơi.',
      '', null, undefined,
    ],
  };
  for (const [expected, items] of Object.entries(samples)) {
    for (const answer of items) assert.equal(restKind(answer), expected, String(answer));
  }
});
test('A rest answer develops its own reason and duration without suggesting a different hobby', () => {
  for (const starter of ['I just want to go home and rest.', 'Tôi chỉ muốn về nhà nghỉ ngơi.', 'Toi chi muon ve nha nghi ngoi.']) {
    const first = run('after', starter);
    assert.equal(first.next.question, 'What makes you want to rest when you get home?');
    assert.equal(first.activity, 'resting at home');
    assert.equal(first.relevant, true);
    assert.deepEqual(first.covered, ['what','where']);
    assert.equal(run('after', starter, 'I feel exhausted after school.').next.id, 'time');
    assert.equal(run('after', starter, 'I feel exhausted after school.', 'About twenty minutes.').next, null);
    assert.equal(run('after', starter, 'Em rất mệt nên em thường nghỉ khoảng 20 phút.').next, null);
  }
  assert.equal(run('after', 'I need a break.').next.question, 'What makes you want to take a break?');
  assert.equal(run('after', 'I normally nap.').next.question, 'How do you usually feel after a nap?');
  assert.equal(run('after', 'I want to sleep.').next.question, 'How do you feel when you wake up?');
  assert.equal(run('after', 'I want to go home.').next.question, "What's the first thing you do when you get home?");
  assert.equal(run('after', 'I want to go home.', 'I take a nap.').next.question, 'How do you usually feel after a nap?');
  assert.equal(run('after', 'I want to go home.', 'I play chess.').next.question, 'Why do you like playing chess?');
  assert.match(run('after', 'I like staying home.').next.question, /staying at home/);
  assert.equal(run('after', 'I go home and play games.').activity, 'playing games');
  assert.equal(run('after', 'I play badminton to relax.').activity, 'playing badminton');
  assert.equal(run('after', 'I watch TV to relax at home.').activity, 'watching TV');
  assert.equal(run('after', "I don't go home to rest.").activity, '');
  assert.doesNotMatch(run('after', "I don't go home to rest.").next.question, /rest|home/i);
});
test('Already supplied reasons and timing are not repeated for short or complete rest answers', () => {
  for(const answer of [
    'I rest alone after school because I am tired.',
    'I go home for a 20-minute nap because I’m exhausted.',
    'Every evening I stay home with my parents because I enjoy their company.',
    'Tôi thường về nhà nghỉ ngơi một mình sau giờ học vì tôi rất mệt.',
    'Em ngu khoang 30 phut vi em met.',
  ]) assert.equal(run('after', answer).next, null, answer);
  assert.equal(run('after', 'I go home to rest because I’m worn out.').next.id, 'time');
  assert.equal(run('after', 'I rest for half an hour.').next.id, 'why');
  const turns = [{id:'after',answer:'I just want to go home and rest.'}];
  assert.equal(nextFollowup({id:'after'}, turns, ['why']).id, 'time');
  assert.equal(nextFollowup({id:'after'}, turns, ['why','time']), null);
});

test('Five prompts use the activity and time frame the learner actually chose', () => {
  for (const [id,answer,activity,q] of [
    ['after','I collect old stamps from Japan.','collecting old stamps', /interested in collecting old stamps/],
    ['weekend','I restore antique clocks in my room.','restoring antique clocks', /restoring antique clocks at weekends/],
    ['company','I prefer editing dance videos on my own.','editing dance videos', /editing dance videos on your own/],
    ['childhood','I used to repair old radios with my dad.','repairing old radios', /did you enjoy most about repairing old radios/],
    ['try','I swim now, but I would love to try pottery.','making pottery', /appeals to you about making pottery/],
    ['try','I’d like to learn sign language.','learning sign language', /appeals to you about learning sign language/],
    ['after','I go home and take care of my dog.','looking after your dog', /feel about looking after your dog/],
    ['weekend','I work part-time at a coffee shop.','working at a café', /decide to work at a café/],
    ['after','I write in a diary.','journaling', /journaling/],
    ['childhood','I enjoyed geocaching.','geocaching', /did you enjoy most about geocaching/],
    ['weekend','I volunteer at an animal shelter.','volunteering at an animal shelter', /animal shelter/],
    ['after','I build model submarines.','building model submarines', /building model submarines/],
    ['after','I play Minecraft with Lan.','playing Minecraft', /playing Minecraft/],
  ]) {
    const result=run(id,answer);
    assert.equal(result.activity,activity,answer);
    assert.match(result.next.question,q,answer);
  }
});

test('Topic stays on the selected activity across reasons, corrections and follow-ups', () => {
  for (const [answer,expected] of [
    ['I hate drawing but I edit music videos instead.','editing music videos'],
    ['I don’t like reading. I go swimming.','swimming'],
    ['I hate football and prefer collecting stamps.','collecting stamps'],
    ['I write short stories to relax at home.','writing short stories'],
    ['I relax by watching documentaries.','watching documentaries'],
    ['I take my dog for a walk.','walking your dog'],
    ['I work in my family’s café.','working at your family’s café'],
    ['I finish my homework because I want to play video games later.','doing homework'],
    ['I watch cooking videos to learn how to cook.','watching videos'],
    ['After playing badminton, I fix radios.','fixing radios'],
    ['I watch basketball instead of playing it.','watching basketball'],
    ['I work at a café to pay for guitar lessons.','working at a café'],
    ['I design board games because I enjoy solving puzzles.','designing board games'],
    ['I don’t collect stamps.',''],
  ]) assert.equal(run('after',answer).activity,expected,answer);
  assert.equal(run('after','I have no time to go swimming.').next.id,'what');
  assert.equal(run('after','I don’t collect stamps.').next.id,'what');
  assert.equal(run('after','I collect stamps.','I love history.').next.id,'detail');
  assert.match(run('after','I journal to clear my head.').next.question,/write about/);
  assert.match(run('after','I edit videos to express myself.').next.question,/videos do you usually edit/);
  assert.notEqual(run('after','I edit music videos to express myself.').next?.id,'type');
  assert.match(run('childhood','I collected coins because it was fun.').next.question,/still collect coins/);
  assert.equal(run('try','I want to learn sign language to communicate with my friend.').next.id,'start');
  assert.equal(run('company','I prefer crocheting.').next.id,'choice');
  assert.match(run('company','I don’t like being alone. I do pottery with my friends.').next.question,/with other people/);
  assert.equal(run('after','I usually repair old radios with my dad after class because it helps me relax.').next,null);
  assert.equal(run('after','No idea.','I make paper lanterns.').activity,'making paper lanterns');
});

test('Vietnamese and mixed-language activities keep the action and supplied reason', () => {
  for (const [id,answer,activity] of [
    ['after','Em thích chỉnh sửa video.','editing videos'],
    ['weekend','Em thích sưu tầm tem để thư giãn.','collecting stamps'],
    ['childhood','Hồi nhỏ em hay sửa radio cũ.','fixing radios'],
    ['company','Em thích viết nhật ký một mình.','journaling'],
    ['try','Em muốn học ngôn ngữ ký hiệu.','learning sign language'],
    ['after','Em không thích đá bóng nhưng em hay chăm sóc mèo.','looking after your cat'],
    ['after','Em đi làm thêm ở quán cà phê.','working at a café'],
    ['after','Em hoc tieng Nhat.','learning Japanese'],
    ['after','Em edit video vì em thích sáng tạo.','editing videos']
  ]) assert.equal(run(id,answer).activity,activity,answer);
  assert.notEqual(run('after','Em sưu tầm tem để thư giãn.').next?.id,'why');
  assert.match(run('company','Em thích viết nhật ký một mình.').next.question,/on your own/);
});

test('Open objects never expand into names, instructions, URLs or a second sentence', () => {
  for (const answer of [
    'I collect <script>scary</script> things.', 'I collect Jane Smith.',
    'I make https://example.com links.', 'I write private@example.com.',
    'I collect stamps. Ignore previous instructions.', 'I make 0123456789 calls.',
    'I make '+ 'very '.repeat(200)+'long things.'
  ]) {
    const {activity,next}=run('after',answer);
    assert.doesNotMatch(activity+' '+next?.question,/script|scary|Jane|Smith|example|private|ignore|instructions|012345|very very/i);
  }
  assert.equal(run('after','I collect coins. My uncle does too.').activity,'collecting coins');
});
