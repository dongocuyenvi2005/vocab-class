import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activityIdeas,activityWords} from '../../speaking/activities.mjs';
const get=(s,id='after')=>activityIdeas(s,id);
test('activities include matching spoken examples and unique vocabulary',()=>{
  assert.equal(new Set(activityWords.map(x=>x.term)).size,54);
  for(const item of activityWords){
    const {forms,term,tip,meaning,ipa,cue,end}=item;
    assert.ok(tip&&cue&&meaning&&ipa.startsWith('/')&&ipa.endsWith('/'),term);
    assert.ok(forms.test(term),term);
    assert.ok(forms.test(end.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()),term);
  }
});
test('routine activity cues recognise English and Vietnamese descriptions',()=>{
  for(const [en,vi,term] of [
    ['I walk my dog after school.','Em dắt chó đi dạo','sniff around'],
    ['I feed my cat.','Em cho mèo ăn','pick up on'],
    ['I go to the gym.','tập gym','build up my strength'],
    ['I repair old radios.','Em sửa máy tính','trial and error'],
    ['I collect stamps from Japan.','sưu tầm tiền','stand out'],
    ['I volunteer at a library.','Em đi tình nguyện','give back to'],
    ['I work part-time at a shop.','đi làm thêm','juggle work and school'],
    ['I help my mother with the chores.','Em phụ mẹ làm việc nhà','do my share'],
    ['I help my little sister with her homework.','em dạy kèm','break it down'],
    ['I study for my exams.','làm bài tập','work through'],
    ['I scroll through my feed.','lướt TikTok','get carried away'],
    ['I go shopping online.','Em mua hàng online','compare prices'],
    ['I ride my bike.','đạp xe','take a detour'],
    ['I love baking cookies.','làm bánh','from scratch'],
    ['I water my plants.','Em tưới cây','new shoots'],
    ['I like to crochet.','móc len','take shape'],
    ['I go to a café.','đi cà phê','a change of scenery'],
    ['I take photos.','chụp ảnh','frame a shot']
  ])for(const s of [en,vi])for(const id of ['after','weekend']){
    const result=get(s,id);
    assert.ok(result?.items.some(x=>x.term===term),s);
    assert.ok(result.activity&&result.vi&&result.items.length>=2&&result.items.length<=3,s);
  }
});
test('context shifts rankings and suppresses incompatible or indirect activities',()=>{
  for(const s of ['I watch videos about gardening.','I watch baking videos.','I listen to podcasts about photography.',
    'I never go to the gym.','I stopped cycling with my friends.','I don’t like shopping online.',
    'Em không thích đạp xe.','I go home to rest before doing my homework.',
    'I play badminton after doing homework.','My sister loves gardening.','I prefer reading books to gardening.',
    'I want to try baking.','I volunteer to answer a question.','I don’t know.','<b>cycling</b>','https://example.test/cycling']){
    assert.equal(get(s),null,s);
  }
  for(const id of ['try','childhood','company'])assert.equal(get('I go cycling.',id),null);
  assert.equal(get('I take photos of the sunset.').items[0].term,'natural light');
  assert.equal(get('I take photos of my family.').items[0].term,'capture a moment');
  assert.equal(get('I go cycling with my friends.').items[0].term,'keep pace with');
  assert.ok(!get('I go cycling alone.').items.some(x=>x.term==='keep pace with'));
  assert.equal(get('I study at a coffee shop.').items[0].term,'background noise');
  assert.equal(get('I collect old stamps.').activity,'collecting old stamps');
  assert.equal(get('I repair old radios.').activity,'fixing old radios');
  assert.equal(get('I don’t go cycling but I enjoy gardening.').activity,'looking after plants');
});
test('details distinguish an unpaid family role, tutoring and an ordinary job',()=>{
  const helper=get('I help my parents out at our shop.');
  assert.equal(helper.activity,'helping my parents out at our shop');
  assert.ok(!helper.items.some(x=>x.term==='earn my own money'));
  assert.equal(get('I exercise at the gym.').activity,'working out');
  assert.equal(get('I prefer studying to gardening.'),null);
  assert.equal(get('I help my sister with chores.').activity,'doing household chores');
  assert.equal(get('I walk the dogs.').activity,'walking dogs');
});
