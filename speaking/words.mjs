import {personal} from './personal.mjs?v=7';
import {materials,fold} from './materials.mjs?v=7';
import {language} from './language.mjs?v=6';
import {activityWords} from './activities.mjs?v=6';
// Free Time, Speaking Part 1. Keep British IPA and inflection rules with each
// example. The patterns identify a phrase, not pronunciation or correct usage.
const bank = new Map();
const clean = text => String(text ?? '').normalize('NFKC').toLowerCase()
  .replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const bounded = re => new RegExp('(?:^| )(?:' + re.source + ')(?= |$)');
function add(term, ipa, meaning, example, tip, forms, cues) {
  bank.set(term, {
    word: {term, ipa, meaning, example, tip},
    forms: bounded(forms), cues: bounded(cues)
  });
}

// Everyday activities
add('unwind', '/ʌnˈwaɪnd/', 'thư giãn',
  'It helps me unwind after class.',
  'Sau “helps me”, dùng “unwind” ở dạng nguyên mẫu.',
  /unwind(?:s|ing)?|unwound/,
  /relax(?:ing|es|ed)?|rest(?:ing)?|chill(?:ing)?(?: out)?|wind down|tired|recharge/);
add('take my mind off', '/teɪk maɪ maɪnd ɒf/', 'tạm quên đi điều khiến mình bận tâm',
  'Playing badminton takes my mind off my exams.',
  'Sau “off”, nêu điều khiến em lo lắng, chẳng hạn “schoolwork”.',
  /(?:take|takes|taking|took|taken) (?:my|your|his|her|our|their) minds? off/,
  /stress(?:ed|ful)?|worr(?:y|ies|ied|ying)|exam(?:s)?|schoolwork|pressure|forget/);
add('work up a sweat', '/wɜːk ʌp ə swet/', 'vận động đến mức đổ mồ hôi',
  'I can work up a sweat in just ten minutes on the court.',
  'Dùng khi kể về một hoạt động thể chất khá nặng.',
  /work(?:s|ed|ing)? up a sweat/,
  /badminton|basketball|football|soccer|tennis|volleyball|gym|work(?:ing)? out|running|jogging|dancing|exercise|sports?|swim(?:ming)?/);
add('get some fresh air', '/ɡet səm freʃ eə/', 'ra ngoài hít thở không khí trong lành',
  'I often go for a walk to get some fresh air.',
  '“Air” không đếm được. Nói “some fresh air” hoặc “a bit of fresh air”.',
  /(?:get|gets|getting|got|gotten) (?:some |a bit of |a little |more )?fresh air/,
  /outdoors?|outside|park|walk(?:s|ing)?|hik(?:e|ing)|garden(?:ing)?|cycl(?:e|ing)|bike|beach|ocean|sea/);
add('get lost in a book', '/ɡet lɒst ɪn ə bʊk/', 'đọc sách say mê đến quên cả thời gian',
  'I can get lost in a book for hours.',
  'Có thể thay “a book” bằng “a good novel” hoặc “a comic”.',
  /(?:get|gets|getting|got|gotten) lost in (?:(?:a|the|my|this|that|another) )?(?:(?:good|great|new|favourite|favorite|fantasy|detective) )?(?:books?|novels?|comics?|stor(?:y|ies)|manga)/,
  /read(?:s|ing)?|books?|novels?|comics?|manga|stories/);
add('binge-watch', '/ˈbɪndʒ wɒtʃ/', 'xem liền nhiều tập phim',
  'Sometimes I binge-watch a whole season in one weekend.',
  'Dùng với một bộ phim nhiều tập hoặc một loạt video.',
  /binge ?watch(?:es|ed|ing)?/,
  /netflix|series|episodes?|seasons?|anime|dramas?|shows?|videos?(?! games?)/);
add('lose track of time', '/luːz træk əv taɪm/', 'mải mê đến quên cả thời gian',
  'Sometimes I lose track of time when I play video games.',
  'Dùng “when” để nói hoạt động nào cuốn em đến mức quên giờ.',
  /(?:lose|loses|lost|losing) (?:all )?track of time/,
  /gaming|games?|minecraft|online|for hours|all day|all night|forget the time/);
add('make time for', '/meɪk taɪm fɔː/', 'chủ động dành thời gian cho',
  'Even when I have a lot of homework, I make time for music.',
  'Sau “for”, dùng danh từ hoặc V-ing, như “for drawing”.',
  /(?:make|makes|making|made) (?:some |more |a little |enough )?time for/,
  /busy|homework|study(?:ing)?|schedule|little time|no time|enough time|rarely|hardly|music|guitar|piano|draw(?:ing)?/);

// Weekends and company
add('catch up with', '/kætʃ ʌp wɪð/', 'gặp gỡ, hỏi thăm nhau sau một thời gian',
  'I like to catch up with my friends over coffee.',
  'Dùng “catch up with” khi hai người kể cho nhau nghe chuyện gần đây.',
  /(?:catch|catches|catching|caught) up with/,
  /friends?|classmates?|cousins?|meet(?:ing)?|hang(?:ing)? out|coffee|chat(?:s|ting)?/);
add('spend quality time with', '/spend ˈkwɒləti taɪm wɪð/', 'dành thời gian thực sự ở bên ai đó',
  'Cooking together lets me spend quality time with my family.',
  'Cụm này nhấn vào sự quan tâm dành cho nhau khi ở bên nhau.',
  /(?:spend|spends|spent|spending) (?:some |more |a little )?quality time with/,
  /family|families|parents?|siblings?|grandparents?|brothers?|sisters?|mum|mom|dad|mother|father|girlfriend|boyfriend/);
add('sleep in', '/sliːp ɪn/', 'ngủ dậy muộn hơn thường lệ',
  'Sunday is the only day I can sleep in.',
  '“Sleep in” là dậy muộn. “Stay up late” là thức khuya.',
  /(?:sleep|sleeps|sleeping|slept) in(?! (?:a|an|the|my|his|her|our|their|your) (?!mornings?\b))/,
  /sleep(?:ing)?|slept|wake up|waking up|bed|get up late|mornings?/);
add('take it easy', '/teɪk ɪt ˈiːzi/', 'thư thả, nghỉ ngơi',
  'I usually take it easy on Sunday mornings.',
  'Dùng khi em muốn nghỉ ngơi sau một khoảng thời gian bận rộn.',
  /(?:take|takes|taking|took|taken) it easy/,
  /relax(?:ing)?|rest(?:ing)?|chill(?:ing)?|home|nothing|lazy|tired/);
add('enjoy my own company', '/ɪnˈdʒɔɪ maɪ əʊn ˈkʌmpəni/', 'thích ở một mình',
  'I enjoy my own company, especially after a busy day at school.',
  '“My own company” ở đây diễn tả cảm giác thoải mái khi ở một mình.',
  /enjoy(?:s|ed|ing)? (?:my|your|his|her|our|their) own company/,
  /alone|myself|on my own|quiet|peace(?:ful)?|solitude|introvert(?:ed)?|by myself|solo/);
add('at my own pace', '/ət maɪ əʊn peɪs/', 'theo nhịp độ của riêng mình',
  'I like cycling alone because I can go at my own pace.',
  'Sau “at”, dùng “my own pace” để nhấn mạnh em tự chọn tốc độ.',
  /at (?:my|your|his|her|our|their) own pace/,
  /my own pace|own speed|freedom|independent|whenever|whatever|rush|on my own|by myself/);
add('have a lot in common', '/hæv ə lɒt ɪn ˈkɒmən/', 'có nhiều điểm chung',
  'My best friend and I have a lot in common, so we never run out of things to talk about.',
  'Nếu bắt đầu bằng “I”, thêm “with” để nói em có điểm chung với ai.',
  /(?:have|has|had|having|weve|ive|theyve|youve|got) (?:a lot|so much|lots|a great deal) in common/,
  /both|same|similar|share|interests?|common|hobbies|best friend/);
add('bond over', '/bɒnd ˈəʊvə/', 'trở nên thân thiết nhờ cùng yêu thích điều gì',
  'My brother and I bond over our love of video games.',
  'Sau “over”, nêu sở thích chung, chẳng hạn “our love of football”.',
  /bond(?:s|ed|ing)? over/,
  /together|closer|team(?:mates?)?|play(?:ing)? with|shared/);

// Past interests
add('be into', '/biː ˈɪntuː/', 'thích, mê một hoạt động',
  'When I was younger, I was really into drawing comics.',
  'Đổi “be” thành “was” hoặc “were” khi kể về sở thích hồi nhỏ.',
  /(?:be|been|being|am|is|are|was|were|im|hes|shes|theyre|youre) (?:(?:really|very much|quite|so|still|also|not|never|always) ){0,2}into/,
  /like(?:d)?|love(?:d)?|enjoy(?:ed)?|fan|favourite|favorite|fun|happy/);
add('look forward to', '/lʊk ˈfɔːwəd tuː/', 'mong chờ, háo hức đợi',
  'I always looked forward to playing outside with my neighbours.',
  '“To” là giới từ trong cụm này. Dùng “to playing”, không dùng “to play”.',
  /look(?:s|ed|ing)? forward to/,
  /excited|eager|wait|waiting|every day|each day|after school|weekends?|holidays?/);
add('grow out of', '/ɡrəʊ aʊt əv/', 'lớn lên rồi không còn thích như trước',
  'I used to collect stickers, but I grew out of it.',
  'Nếu đã nhắc đến sở thích, em có thể nói ngắn gọn “I grew out of it”.',
  /(?:grow|grows|grew|grown|growing) out of/,
  /any ?more|no longer|stop(?:ped)?|used to|lost interest|gave up|got bored/);
add('bring back memories', '/brɪŋ bæk ˈmeməriz/', 'gợi lại kỷ niệm',
  'That game brings back happy memories of my childhood.',
  'Đặt thứ gợi nhớ làm chủ ngữ, rồi dùng “memories of” để nói về kỷ niệm.',
  /(?:bring|brings|brought|bringing) back (?:(?:so many|a lot of|lots of|some|many|my) )?(?:(?:good|happy|fond|great|childhood|old) )?memories/,
  /remember|memories|miss|nostalgic|reminds?|still|back then/);

// New activities
add('give it a go', '/ɡɪv ɪt ə ɡəʊ/', 'thử làm xem sao',
  'I’ve never tried pottery, but I’d love to give it a go.',
  'Nhắc đến hoạt động trước để người nghe biết “it” là gì.',
  /(?:give|gives|gave|given|giving) (?:it|that|this) a go/,
  /never|first time|curious|interested/);
add('take up', '/teɪk ʌp/', 'bắt đầu một sở thích mới',
  'I’d like to take up photography so I can capture everyday moments.',
  'Dùng “take up” với tên một hoạt động, như “take up swimming”.',
  /(?:take|takes|took|taking|taken) up(?! (?:too much |a lot of |my |all my )?(?:time|space|room))/,
  /start|begin|hobby|hobbies|photography|swimming|yoga|tennis|painting|cycling/);
add('get the hang of', '/ɡet ðə hæŋ əv/', 'dần biết cách làm sau khi luyện tập',
  'It might take me a while to get the hang of surfing.',
  '“Get the hang of it” diễn tả lúc em bắt đầu làm được sau vài lần thử.',
  /(?:get|gets|got|gotten|getting) the hang of/,
  /learn(?:ing)?|skill(?:s)?|hard|difficult|practi[cs](?:e|ing)|master|guitar|piano/);
add('step out of my comfort zone', '/step aʊt əv maɪ ˈkʌmfət zəʊn/', 'bước ra khỏi vùng an toàn',
  'I’d like to step out of my comfort zone and join a dance class.',
  'Dùng khi việc mới khiến em hơi ngại hoặc lo lắng.',
  /step(?:s|ped|ping)? (?:out of|outside) (?:my|your|his|her|our|their) comfort zone/,
  /afraid|scared|shy|fear|nervous|challenge|challenging|brave|confident|heights|adventure/);
add('sign up for', '/saɪn ʌp fɔː/', 'đăng ký tham gia',
  'I’m planning to sign up for a cooking class this summer.',
  'Dùng “for” trước tên lớp, khóa học hoặc sự kiện.',
  /sign(?:s|ed|ing)? up for/,
  /join|lessons?|classes|class|course|club|teacher|workshop|training/);

// Additional phrases are available on demand, outside the ranked sets and
// their bundled audio. Keep lookup and transcript matching common to both.
function addExtra(term, ipa, meaning, example, tip, forms) {
  bank.set(term, {word: {term, ipa, meaning, example, tip}, forms: bounded(forms)});
}
addExtra('let my hair down', '/let maɪ heə daʊn/', 'thoải mái vui chơi, không còn giữ ý',
  'I can really let my hair down when I’m out with my friends.',
  'Đổi “my” theo người nói, chẳng hạn “she lets her hair down”.',
  /let(?:s|ting)? (?:my|your|his|her|our|their) hair down/);
addExtra('my comfort zone', '/maɪ ˈkʌmfət zəʊn/', 'vùng an toàn, nơi mình thấy thoải mái',
  'I love trying new recipes, but baking is outside my comfort zone.',
  'Dùng “in” cho điều quen thuộc và “outside” cho điều khiến em thấy bỡ ngỡ.',
  /(?:my|your|his|her|our|their) (?:own )?comfort zones?/);
addExtra('recharge my batteries', '/ˌriːˈtʃɑːdʒ maɪ ˈbætəriz/', 'lấy lại năng lượng',
  'A quiet Sunday at home helps me recharge my batteries.',
  'Khi nói về việc lấy lại sức, dùng “batteries” ở số nhiều.',
  /recharg(?:e|es|ed|ing) (?:my|your|his|her|our|their) batteries/);
addExtra('switch off', '/swɪtʃ ɒf/', 'tạm gác mọi lo nghĩ để thư giãn',
  'Listening to music helps me switch off after school.',
  'Với nghĩa thư giãn, dùng “switch off” mà không cần tân ngữ.',
  /switch(?:es|ed|ing)? off(?! (?:(?:a|an|the|my|your|his|her|our|their|all|all the) )?(?:phones?|tv|televisions?|lights?|computers?|laptops?|screens?|notifications?|alarms?|devices?)\b)/);
addExtra('take a breather', '/teɪk ə ˈbriːðə/', 'nghỉ một lát để lấy lại sức',
  'I usually take a breather between games of badminton.',
  'Dùng “between” để nói em nghỉ giữa hai hoạt động nào.',
  /(?:take|takes|taking|took|taken) a (?:(?:quick|short|little|brief) )?breather/);
addExtra('take a power nap', '/teɪk ə ˈpaʊə næp/', 'chợp mắt một lát để tỉnh táo hơn',
  'I sometimes take a power nap before I start my homework.',
  'Có thể thêm thời lượng, chẳng hạn “a 20-minute power nap”.',
  /(?:take|takes|taking|took|taken) (?:an? (?:(?:quick|short|little|brief|(?:\d+|ten|fifteen|twenty|thirty) minute) )?power ?nap|power ?naps)/);
addExtra('wind down', '/waɪnd daʊn/', 'thư giãn dần sau khi bận rộn',
  'I wind down by reading for a while before bed.',
  'Dùng “wind down by” rồi thêm hoạt động ở dạng V-ing.',
  /(?:wind|winds|winding|wound) down/);
addExtra('clear my head', '/klɪə maɪ hed/', 'giúp đầu óc thư thái, sáng suốt hơn',
  'I go for a walk to clear my head after a long day.',
  'Dùng “to clear my head” để giải thích vì sao em muốn nghỉ một chút.',
  /clear(?:s|ed|ing)? (?:my|your|his|her|our|their) heads?/);
addExtra('lose myself in', '/luːz maɪˈself ɪn/', 'chìm đắm vào một việc mình thích',
  'I can lose myself in a good book for hours.',
  'Sau “in”, dùng danh từ hoặc V-ing, chẳng hạn “in painting”.',
  /(?:lose|loses|lost|losing) (?:myself|yourself|himself|herself|ourselves|yourselves|themselves) in/);
addExtra('keep active', '/kiːp ˈæktɪv/', 'duy trì việc vận động',
  'I cycle to school because it’s an easy way to keep active.',
  'Có thể đặt người được nhắc tới ở giữa, như “it keeps me active”.',
  /(?:keep|keeps|keeping|kept) (?:(?:me|us|you|him|her|them|myself|yourself|himself|herself|ourselves|yourselves|themselves) )?(?:physically )?active/);
addExtra('get some rest', '/ɡet səm rest/', 'nghỉ ngơi một chút',
  'When I get home, I try to get some rest before dinner.',
  '“Rest” trong cụm này không đếm được. Giữ nguyên “rest” sau “some”.',
  /(?:get|gets|getting|got|gotten) some (?:(?:much needed|extra|more|proper) )?rest/);
addExtra('get stuck into', '/ɡet stʌk ˈɪntuː/', 'hăng hái bắt tay vào làm gì',
  'On Saturdays, I finally have time to get stuck into a new project.',
  'Cách nói thân mật của Anh. Sau “into”, nêu hoạt động hoặc công việc.',
  /(?:get|gets|getting|got|gotten) (?:really )?stuck into/);
addExtra('spare time', '/speə taɪm/', 'thời gian rảnh',
  'I make short videos in my spare time.',
  'Dùng “in my spare time” để nói em thường làm gì khi rảnh.',
  /spare time/);
addExtra('give it a try', '/ɡɪv ɪt ə traɪ/', 'thử làm xem sao',
  'I’ve never played squash, but I’d like to give it a try.',
  'Nếu vừa nhắc đến hoạt động muốn thử, dùng “it” để khỏi lặp lại tên hoạt động.',
  /(?:give|gives|gave|given|giving) (?:it|that|this) a try/);
addExtra('make the most of', '/meɪk ðə məʊst əv/', 'tận dụng tối đa',
  'I make the most of my weekends by going on short trips.',
  'Sau “of”, nêu thời gian hoặc cơ hội. Thêm “by” và V-ing để nói cách tận dụng.',
  /(?:make|makes|making|made) the (?:very )?most of/);

for(const {term,ipa,meaning,tip,forms,example} of [...activityWords,...language]){
  addExtra(term,ipa,meaning,example,tip,forms);
}

for(const e of [...materials,...personal]){
  addExtra(e.term,e.ipa,e.meaning,'',e.tip,e.forms||new RegExp(fold(e.term)));
}

export function wordFor(term) {
  if (typeof term !== 'string') return null;
  const entry = bank.get(term.trim().replace(/\s+/g, ' ').toLowerCase());
  return entry ? {...entry.word} : null;
}

const everyday = ['unwind', 'make time for', 'get some fresh air', 'take my mind off',
  'work up a sweat', 'get lost in a book', 'binge-watch', 'lose track of time'];
const social = ['catch up with', 'spend quality time with', 'bond over', 'have a lot in common'];
const alone = 'enjoy my own company';
const solo = [alone, 'at my own pace'];
const topics = {
  after: [...everyday, ...social, ...solo],
  weekend: ['take it easy', 'catch up with', 'sleep in', ...social.slice(1), ...everyday, ...solo],
  company: [alone, 'have a lot in common', 'spend quality time with', 'bond over', 'catch up with',
    'at my own pace', 'unwind', 'make time for', 'get lost in a book', 'take my mind off'],
  childhood: ['be into', 'look forward to', 'bring back memories', 'grow out of', 'bond over',
    'spend quality time with', 'get lost in a book', 'get some fresh air', 'work up a sweat'],
  try: ['give it a go', 'take up', 'get the hang of', 'step out of my comfort zone', 'sign up for',
    'make time for', 'get some fresh air', 'work up a sweat', 'bond over']
};

// Phrases shared between topics sometimes need a different tense or context.
const examples = {
  weekend: {
    unwind: 'Going for a bike ride on Saturdays helps me unwind.',
    'make time for': 'I always make time for my hobbies at weekends.'
  },
  company: {
    unwind: 'Going out with my friends helps me unwind.',
    'make time for': 'Even when I’m busy, I make time for my friends.',
    'get lost in a book': 'My sister and I can both get lost in a book for hours.',
    'take my mind off': 'A chat with my friends takes my mind off schoolwork.'
  },
  self: {
    unwind: 'A quiet evening on my own helps me unwind.',
    'make time for': 'Even when I’m busy, I make time for myself.',
    'get lost in a book': 'When I’m alone, I can get lost in a book without any interruptions.',
    'take my mind off': 'A solo bike ride takes my mind off schoolwork.'
  },
  childhood: {
    'bond over': 'My sister and I bonded over our love of cartoons.',
    'spend quality time with': 'I used to spend quality time with my dad in the garden.',
    'get lost in a book': 'As a child, I could get lost in a book for hours.',
    'get some fresh air': 'I used to ride my bike to get some fresh air.',
    'work up a sweat': 'We often worked up a sweat playing football after school.'
  },
  try: {
    'make time for': 'I’d love to make time for guitar lessons this summer.',
    'get some fresh air': 'I’d like to try hiking to get some fresh air.',
    'work up a sweat': 'I’d like to try boxing because I love to work up a sweat.',
    'bond over': 'It would be fun to bond over a new hobby with my sister.'
  }
};

// Where someone explicitly compares two options, use the preferred one.
// Ignore "alone" as a signal in e.g. "I don't like being alone".
function companyPreference(answer) {
  const first = answer.split(/ (?:more than|rather than|instead of|as opposed to) /)[0];
  const clause = /\bprefer\b/.test(first) ? first.replace(/\bprefer to /, 'prefer ').split(' to ')[0] : first;
  const self = /\b(?:alone|by myself|on my own|solo)\b/.test(clause);
  const others = /\b(?:friends?|family|parents?|people|others|together|classmates?|siblings?|group)\b/.test(clause);
  if (self === others) return '';
  const negative = /\b(?:dont|do not|hate|dislike|never|rather not)\b/.test(clause);
  return self !== negative ? 'self' : 'others';
}

export function used(word, text) {
  const entry = bank.get(typeof word === 'string' ? word : word?.term);
  return !!entry && entry.forms.test(clean(text));
}

// A new activity alone doesn't imply anxiety. Keep this as an optional
// expression only when the learner actually mentions facing a fear.
export const stretchTerm = 'step out of my comfort zone';
export function facingFear(turns, recent=[]) {
  const answers = turns.map(t => clean(t.answer));
  const all = answers.join(' ');
  if (recent.includes(stretchTerm) || /\bcomfort zones?\b/.test(all)) return false;
  if (/\b(?:not|never|no|no longer|hardly|isnt|dont|didnt|wasnt|without|used to be|overcame|overcome|got over)\b(?: \w+){0,4} (?:scared|afraid|shy|nervous|anxious|fear|fears|frightened|scares)\b/.test(all)) return false;
  return answers.some(a => /\b(?:(?:i am|im|i feel|i get|i would be|id be|i can be|i tend to be|i might be) (?:(?:really|quite|very|pretty|still|a little|a bit|so) )?(?:scared|afraid|shy|nervous|anxious|frightened)|scares me|makes me nervous|my fear of|i have a fear of)\b/.test(a));
}

export function challenges(round, turns = [], recent = []) {
  const topic = Object.hasOwn(topics, round?.id) ? round.id : 'after';
  const answers = turns.map(t => clean(t.answer));
  const preference = topic === 'company' && companyPreference(answers[0] || '');
  // Never join across question boundaries for matching. Don't suggest a
  // phrase already used unless there are fewer than three unused options.
  const ranked = topics[topic].filter(term=>term!==stretchTerm || facingFear(turns,recent)).map((term, index) => {
    const {word, forms, cues} = bank.get(term);
    const side = solo.includes(term) ? 'self' : social.includes(term) ? 'others' : '';
    const score = (answers.some(a => forms.test(a)) ? -200 : 0)
      + (preference && side ? preference === side ? 8 : -50 : 0)
      + (answers.some(a => cues.test(a)) ? 20 : 0) - index
      - (recent.includes(term) ? 15 : 0);
    const example = examples[preference === 'self' ? 'self' : topic]?.[term] ?? word.example;
    return {word: {...word, example}, score};
  });
  return ranked.sort((a,b) => b.score - a.score).slice(0, 3).map(({word}) => word);
}
