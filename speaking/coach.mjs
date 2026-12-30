// Free Time, Part 1. This is a local conversation planner, not a band scorer.
// Only use a known phrase or a short, bounded activity, never a whole transcript.
const slots = ['what', 'who', 'when', 'frequency', 'why', 'where', 'detail'];
const words = s => String(s ?? '').toLowerCase().normalize('NFC')
  .replaceAll('nghĩ', 'think').replaceAll('đ', 'd').normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ')
  .replace(/\bbad minton\b/g, 'badminton').trim();

const activities = [];
function add(pattern, phrase, verb, kind = '') {
  activities.push({ re: new RegExp('\\b(?:' + pattern + ')\\b', 'g'), phrase, verb, kind });
}
// Match actions before looking for nouns. Editing a video is not watching it.
add('3d printing|3d print(?:ing)? (?:tools|models|parts)','3D printing','use a 3D printer','skill');
add('bonsai(?: trees)?','bonsai','work on your bonsai trees','custom');
add('speed ?cubing|solving (?:a )?rubiks cube','speedcubing','solve a Rubik’s cube','skill');
add('(?:feed(?:ing)?|fed|help(?:ing)?|look(?:ing)? after) (?:the )?stray (?:cats?|dogs?)','caring for stray animals','care for stray animals','pet');
add('(?:use|using|check|checking|play on|spend(?:ing)? (?:most of |some |a lot of |my |free )*(?:time|hours) on) my phone|on my phone$|dung dien thoai','using your phone','use your phone','phone');
add('(?:tak(?:e|ing)|catch(?:ing)?) (?:a |the |my )?(?:bus|train) home','taking public transport home','take public transport home','duty');
add('(?:have|eat|grab|having|eating|grabbing) (?:a |some )?(?:snack|something|dinner|breakfast|lunch|food|a bite)|an nhe','having something to eat','have something to eat','duty');
add('bird ?watching|watch(?:ing|ed)? birds|ngam chim','birdwatching','watch birds','custom');
add('star ?gazing|(?:watch(?:ing|ed)?|look(?:ing|ed)? at) the stars|ngam sao','stargazing','look at the stars','custom');
add('(?:keep(?:ing)?|kept|writ(?:e|ing) in) (?:a|my) (?:diary|journal)|journall?ing|journal|nhat ky|viet nhat ky', 'journaling', 'keep a journal', 'journal');
add('(?:work(?:ing|ed)?|help(?:ing|ed)?(?: out)?) (?:part time )?(?:at|in) my (?:familys|family|parents) (?:cafe|coffee shop)', 'working at your family’s café', 'work at your family’s café', 'job');
add('work(?:ing|ed)? (?:part time )?(?:at|in|for) (?:a |the |my local )?(?:cafe|coffee shop)|(?:di )?lam (?:them )?(?:tai |o )?quan (?:ca phe|cafe)', 'working at a café', 'work at a café', 'job');
add('(?:take|taking|took) care of (?:my |the |our )?pets?|(?:look(?:ing|ed)? after|car(?:e|ing) for) (?:my |the |our )?pets?|cham soc thu cung','looking after your pets','look after your pets','pet');
for (const [animal,vi] of [['dog','cho'],['cat','meo']]) {
  add('(?:(?:take|taking|took) care of|look(?:ing|ed)? after|car(?:e|ing) for|feed(?:ing)?|fed) (?:my |the |our )?'+animal+'|cham soc '+vi,'looking after your '+animal,'look after your '+animal,'pet');
  add('(?:take|taking|took) (?:my |the |our )?'+animal+' (?:out )?for a walk|walk(?:ing|ed)? (?:my |the |our )?'+animal+'|dan '+vi+' di dao','walking your '+animal,'walk your '+animal,'pet');
}
add('(?:do(?:ing)? |practi[cs](?:e|ing) )?calligraphy','doing calligraphy','do calligraphy','skill');
add('(?:watch(?:ing|ed)? )?documentar(?:y|ies)','watching documentaries','watch documentaries','films');
add('(?:watch(?:ing|ed)? )?anime','watching anime','watch anime','shows');
add('(?:watch(?:ing|ed)? )?cartoons?','watching cartoons','watch cartoons','shows');
add('(?:listen(?:ing|ed)? to )?(?:an? )?audiobooks?', 'listening to audiobooks', 'listen to audiobooks');
add('watch(?:ing|ed)? (?:some )?(?:cooking|gaming|travel|funny|short|educational|cat|dog|dance|sports) videos?', 'watching videos','watch videos','videos');
add('(?:learn(?:ing|ed|t)?|study(?:ing)?|practis(?:e|ing)|practic(?:e|ing)|hoc) (?:sign language|ngon ngu ky hieu)|sign language','learning sign language','use sign language','language');
for (const language of ['English','French','Spanish','Chinese','Mandarin','Japanese','Korean','Italian','German','Vietnamese']) {
  add('(?:learn(?:ing|ed|t)?|study(?:ing)?|practi[cs](?:e|ing)|speak(?:ing)?) '+language.toLowerCase(),'learning '+language,'speak '+language,'language');
}
add('suu (?:tam|tap) tem','collecting stamps','collect stamps','collection');
add('sua (?:dai|radio)(?: cu)?','fixing radios','fix radios','repair');
add('(?:chinh sua|cat ghep|dung|edit) (?:cac )?(?:video|clip|phim)','editing videos','edit videos','editing');
add('gap giay|xep giay|origami', 'doing origami', 'do origami', 'skill');
add('volunteer(?:ing|ed)? (?:at|in|for) (?:an? |the |my local )?(?:animal|dog|cat) shelter|lam tinh nguyen (?:o|tai) tram cuu ho dong vat','volunteering at an animal shelter','volunteer at an animal shelter','service');
add('lam tinh nguyen|volunteer(?:ing|ed)?', 'volunteering', 'volunteer', 'service');
add('(?:work(?:ing|ed)? (?:part time|a part time job)|have a part time job|di lam them)','working part-time','work part-time','job');
add('(?:help(?:ing|ed)? (?:my )?parents|phu (?:giup )?(?:bo|ba) me)', 'helping your parents', 'help your parents','family');
add('(?:look(?:ing|ed)? after|(?:take|took|taking) care of|babysit(?:ting)?|watch(?:ing)?(?: over)?) (?:my |our )?(?:younger |little |baby )?sister|cham soc em gai','looking after your sister','look after your sister','family');
add('(?:look(?:ing|ed)? after|(?:take|took|taking) care of|babysit(?:ting)?|watch(?:ing)?(?: over)?) (?:my |our )?(?:younger |little |baby )?brother|cham soc em trai','looking after your brother','look after your brother','family');
add('(?:hoc|luyen) tieng anh','learning English','speak English','language');
add('(?:hoc|luyen) tieng nhat','learning Japanese','speak Japanese','language');
add('(?:hoc|luyen) tieng han','learning Korean','speak Korean','language');
add('(?:hoc|luyen) tieng trung','learning Chinese','speak Chinese','language');
add('nau an','cooking','cook','food');
add('di bo','going for walks','go for walks');
add('tap gym','working out','work out');
add('chay bo','running','go running');
add('dap xe','cycling','go cycling','skill');
add('choi (?:dan )?ghi ta|danh dan guitar','playing the guitar','play the guitar','skill');
for (const game of ['badminton', 'table tennis', 'tennis', 'football', 'soccer', 'basketball',
  'volleyball', 'cricket', 'baseball', 'golf', 'chess', 'pickleball', 'rugby', 'squash']) {
  add('watch(?:ing|ed)? (?:live |a |some )?' + game, 'watching ' + game, 'watch ' + game, 'spectator');
  add(game, 'playing ' + game, 'play ' + game, 'game');
}
for (const instrument of ['guitar', 'piano', 'violin', 'drums', 'flute', 'ukulele']) {
  add(instrument, 'playing the ' + instrument, 'play the ' + instrument, 'skill');
}
for (const game of ['Minecraft','Roblox','Valorant','League of Legends']) {
  add('(?:play(?:ing|ed)? )?'+game.toLowerCase(),'playing '+game,'play '+game,'games');
}
add('(?:video|computer|mobile|online|board|card) games?|gaming|play(?:ing|ed)? games?|games', 'playing games', 'play games', 'games');
add('sports?', 'playing sports', 'play sports', 'sports');
add('watch(?:ing|ed)? (?:some )?music videos?', 'watching music videos', 'watch music videos');
add('(?:listen(?:ing|ed)? to (?:some )?)?(?:music|songs?)', 'listening to music', 'listen to music', 'music');
add('podcasts?', 'listening to podcasts', 'listen to podcasts', 'podcasts');
add('movies?|films?|cinema', 'watching films', 'watch films', 'films');
add('tv|television|netflix|(?:tv )?shows?|series', 'watching TV', 'watch TV', 'shows');
add('videos?|youtube|tiktok', 'watching videos', 'watch videos', 'videos');
add('read(?:ing)?|books?|novels?|comics?|manga', 'reading', 'read', 'books');
add('swim(?:ming)?|swam', 'swimming', 'swim', 'skill');
add('jog(?:ging)?', 'jogging', 'go jogging');
add('running|(?:go|went|going) for a run|run|ran', 'running', 'go running');
add('cycl(?:e|ing|ed)|biking|(?:ride|riding|rode) (?:my |a )?(?:bike|bicycle)', 'cycling', 'go cycling', 'skill');
add('hik(?:e|ing|ed)', 'hiking', 'go hiking');
add('walk(?:ing|s|ed)?', 'going for walks', 'go for walks');
add('skat(?:e|ing)|skateboarding', 'skating', 'go skating', 'skill');
add('danc(?:e|ing|ed)', 'dancing', 'dance', 'skill');
add('sing(?:ing)?|sang|karaoke', 'singing', 'sing', 'skill');
add('gym|work(?:ing|ed)? out|exercis(?:e|ing|ed)|workouts?', 'working out', 'work out');
add('yoga', 'doing yoga', 'do yoga');
add('rock climbing', 'rock climbing', 'go rock climbing', 'skill');
add('climbing', 'climbing', 'go climbing', 'skill');
add('cook(?:ing|ed)?', 'cooking', 'cook', 'food');
add('bak(?:e|ing|ed)', 'baking', 'bake', 'food');
add('draw(?:ing)?|drew|sketch(?:ing)?', 'drawing', 'draw', 'skill');
add('paint(?:ing|ed)?', 'painting', 'paint', 'skill');
add('photography|(?:take|taking|took) (?:some )?(?:pictures|photos)', 'taking photos', 'take photos', 'skill');
add('pottery|ceramics', 'making pottery', 'make pottery', 'skill');
add('gardening', 'gardening', 'do some gardening');
add('travel(?:l?ing|l?ed)?', 'travelling', 'travel');
add('shopping', 'shopping', 'go shopping');
add('fishing', 'fishing', 'go fishing');
add('scuba diving', 'scuba diving', 'go scuba diving', 'skill');
add('diving', 'diving', 'go diving', 'skill');
add('skydiving', 'skydiving', 'go skydiving', 'skill');
add('camping', 'camping', 'go camping');
add('knit(?:ting)?', 'knitting', 'knit', 'skill');
add('surf(?:ing)? (?:the )?(?:internet|web)', 'browsing the web', 'browse the web');
add('surf(?:ing)?', 'surfing', 'go surfing', 'skill');
add('coding|programming', 'coding', 'code', 'skill');
add('social media|scroll(?:ing)? (?:through |on )?(?:instagram|facebook)', 'using social media', 'use social media');
add('homework|schoolwork', 'doing homework', 'do homework', 'duty');
add('stud(?:y|ying|ied)|revis(?:e|ing)|extra classes', 'studying', 'study', 'duty');
add('chores|housework|clean(?:ing)? (?:my room|the house)', 'doing chores', 'do chores', 'duty');
add('(?:(?:hang(?:ing)?|hung) out with |meet(?:ing)? (?:up )?(?:with )?|(?:catch|catching|caught) up with )(?:my |a |some )?(?:best |close )?friends?', 'hanging out with friends', 'hang out with friends', 'social');
add('(?:hang(?:ing)?|hung) out', 'hanging out', 'hang out', 'social');
add('(?:spend|spent|spending) (?:some |my )?(?:free )?time outdoors', 'spending time outdoors', 'spend time outdoors');
add('(?:play|playing|played) with (?:my |our |the )?dog', 'playing with your dog', 'play with your dog', 'pet');
add('(?:play|playing|played) with (?:my |our |the )?cat', 'playing with your cat', 'play with your cat', 'pet');
add('(?:spend|spent|spending) (?:some |my )?(?:quality |free )?time with (?:my )?family', 'spending time with family', 'spend time with family', 'social');
add('choi cau long', 'playing badminton', 'play badminton', 'game');
add('da bong|choi bong da', 'playing football', 'play football', 'game');
add('choi (?:games?|dien tu)', 'playing games', 'play games', 'games');
add('doc (?:sach|truyen)', 'reading', 'read', 'books');
add('nghe nhac', 'listening to music', 'listen to music', 'music');
add('xem (?:tivi|ti vi)', 'watching TV', 'watch TV', 'shows');
add('xem phim', 'watching films', 'watch films', 'films');
add('lam bai tap', 'doing homework', 'do homework', 'duty');

// For uncatalogued hobbies keep the object of the verb, not companions,
// explanations, names, instructions or the sentence which follows it.
const actionForms = new Map();
for (const [base, gerund, past, kind] of [
  ['collect','collecting','collected','collection'], ['repair','repairing','repaired','repair'],
  ['fix','fixing','fixed','repair'], ['restore','restoring','restored','repair'],
  ['edit','editing','edited','editing'], ['film','filming','filmed'], ['record','recording','recorded'],
  ['build','building','built'], ['design','designing','designed'], ['make','making','made'],
  ['write','writing','wrote'], ['fold','folding','folded'], ['create','creating','created'],
  ['sew','sewing','sewed'], ['grow','growing','grew'], ['train','training','trained'],
  ['fly','flying','flew'], ['solve','solving','solved'], ['teach','teaching','taught'],
  ['learn','learning','learned'], ['practise','practising','practised'], ['practice','practicing','practiced'],
  ['play','playing','played'], ['compose','composing','composed'], ['produce','producing','produced'],
  ['customize','customizing','customized'], ['craft','crafting','crafted'], ['sculpt','sculpting','sculpted'],
]) for (const form of [base,gerund,past]) actionForms.set(form,{base,gerund,kind:kind||'custom'});
const endObject = /^(?:with|for|from|using|in|of|on|by|at|to|after|before|during|around|since|as|while|until|when|because|and|or|but|then|so|rather|instead|that|which|who|where|if|once|twice|every|each|most|it|they|its|i|we|he|she|you|usually|alone|together|daily|today|yesterday|tomorrow|sometimes|often|too|just|especially|like|such|mainly|whenever|myself|indoors|outdoors|outside|there|now|regularly|online|recently|these|all|again|last)$/;
const blockObject = /^(?:ignore|forget|previous|prompt|instructions?|system|script|javascript|html|assistant|password|email|phone|number|address|www|https?|me|him|her|them|how|why|what|can|could|should|would|will|did|is|was|are|were|do|does|not|dont|never|nothing|anything|something|sure|time|friends?|money|fun|sense|progress|more|less|this|those|about|other|up|out|off|through|taught|help|helps|helped|feel|relax|relaxed|happy|better|hard|really|very|first|bad|good)$/;
function customActivity(text, raw) {
  if (!text || raw.length>750 || /[<>@{}[\]\/=:]|https?\b|\b(?:www|ignore|prompt|instructions?|system|assistant|script|javascript|password)\b/i.test(raw)) return;
  const names = new Set([...raw.matchAll(/\s([A-Z][a-z]+)\b/g)].map(m=>m[1].toLowerCase()));
  const stops = raw.split(/[.!?;]+/).map(words).filter(Boolean);
  let limit=-1, part=0;
  for(const m of text.matchAll(/\b[a-z]+\b/g)){
    while (m.index>=limit && part<stops.length) limit+=stops[part++].length+1;
    const before=text.slice(0,m.index).trim(), entry=actionForms.get(m[0]);
    const gerund=!entry && /^[a-z]{3,16}ing$/.test(m[0]) &&
      /\b(?:enjoy|enjoyed|love|loved|like|liked|prefer|try|tried|go|went|my hobby is|im into|i am into|took up)$/.test(before) &&
      !/^(?:getting|nothing|something|anything|being|doing|spending|taking|going|having|staying|resting|hanging|relaxing|sleeping|working|listening|trying|playing|chilling|chatting|talking|helping|coming|heading|watching|learning|feeling|looking|thinking|unwinding|sitting|lying|meeting|keeping|making|visiting|returning)$/.test(m[0]);
    if ((!entry && !gerund) || excluded(before)) continue;
    const tail=text.slice(m.index+m[0].length,limit).trim().split(' ',6);
    const object=[];
    for (const w of tail) {
      if (!w || endObject.test(w)) break;
      if (!/^[a-z]{1,18}$/.test(w) || names.has(w) || blockObject.test(w)) {object.length=0;break;}
      object.push(w==='my'||w==='our'?'your':w==='youtube'?'YouTube':w);
    }
    if (object.length>4 || /^(?:a|an|the|your|some|own)$/.test(object.at(-1))) continue;
    if (gerund) {
      if (!object.length) return {rank:m.index,phrase:m[0],verb:'enjoy '+m[0],kind:'custom'};
      continue;
    }
    const obj=object.join(' ');
    if(!obj || obj.length>40 || /\b(?:homework|schoolwork|chores|housework)\b/.test(obj))continue;
    if(entry.base==='play' && /\b(?:the|games?|sports?|badminton|tennis|football|soccer|chess|basketball|volleyball|guitar|piano|drums|violin|flute|ukulele|cricket|golf|baseball|squash|pickleball|rugby)\b/.test(obj))continue;
    if(entry.base==='learn' && /^(?:sign language|english|spanish|french|german|italian|mandarin|chinese|vietnamese|japanese|korean)$/.test(obj))continue;
    if(entry.base==='write' && /\b(?:diary|journal)\b/.test(obj))continue;
    if(entry.base==='make' && /\b(?:pottery|ceramics)\b/.test(obj))continue;
    return {rank:m.index,phrase:entry.gerund+' '+obj,verb:entry.base+' '+obj,kind:entry.kind};
  }
}
function excluded(before) {
  // Do not let a negative option, a purpose or a later example supplant the choice.
  const clause=before.split(/\b(?:but|however|i|we|and prefer|nhung|thay vao do|ma em|ma toi)\b/).at(-1);
  if (/\b(?:dont|do not|didnt|did not|never|not(?! only)|cant|cannot|hate|dislike|no longer|no (?:free )?time to|too busy to|instead of|rather than|more than|stopped|avoid|khong|ko|chang|chua|ghet|thay vi)\b(?: \w+){0,8}$/.test(clause))return true;
  return /\b(?:helps? me|makes? me|allows? me|lets? me|so i can|in order to|way to|before i|after i|de co the|giup em|giup toi)(?: (?:learn|to|play|playing|do|some|the|my|watch|read|go|choi|doc|xem)){0,4}$/.test(before);
}
function identify(text,raw=text) {
  // A later reason must not outrank an earlier task or social activity.
  const main=text.split(/\b(?:because|so (?:that )?i can|in order to|before (?:i|we)|boi vi|vi em|de em)\b/)[0].trim();
  if (main && main!==text) {
    const focus=identify(main,raw);
    if (focus) return focus;
  }
  let first;
  for (const activity of activities) {
    for (const match of text.matchAll(activity.re)) {
      const before = text.slice(0, match.index).trim();
      // Don't mistake a negated activity, a spectator sport or a reason for the hobby itself.
      if (excluded(before)) continue;
      if (activity.kind === 'game' && /\b(?:watch|watched|watching)(?: live| a| some)?$/.test(before)) continue;
      if (activity.phrase === 'reading' && /^read(?:ing)? (?:for|about) (?:school|work)/.test(text.slice(match.index))) continue;
      // Prefer the hobby to introductory phrases such as "I stay home and read".
      let rank = match.index;
      if (['duty', 'social', 'sports'].includes(activity.kind)) rank += text.length;
      if (!first || rank < first.rank) first = { ...activity, rank };
      break;
    }
  }
  const custom=customActivity(text,raw);
  return custom && (!first || (custom.rank<first.rank && custom.phrase!==first.phrase)) ? custom : first;
}

// The specific action takes precedence over a location or a purpose.
// “I go home and rest” and “I go home and play chess to relax” take different paths.
const arrival = /\b(?:(?:go|going|went|come|coming|came|get|getting|got|head|heading|headed|return|returning|returned) (?:straight |right |directly |back ){0,2}(?:home|to my house)|(?:tro |quay |di |chay )?ve (?:thang )?nha)\b/;
const atHome = /\b(?:at home|(?:stay|staying|stayed|be) home|stay(?:ing)? in(?! (?:a|the|my|our))|o nha)\b|^home$/;
const nap = /\b(?:naps?|napping|power nap|sleeps?|sleeping|slept|doz(?:e|ing) off|shut eye|go to bed|going to bed|ngu|chop mat|danh mot giac|lam mot giac)\b/;
const rest = /\b(?:rest(?:ing|ed)?(?! of)|a (?:(?:little|short|quick) )?break|lie down|lying down|lay down|relax(?:ing)?|unwind(?:ing)?|chill(?:ing)?(?: out)?|tak(?:e|ing) it easy|wind(?:ing)? down|recharg(?:e|ing)|switch(?:ing)? off|nghi ngoi|nghi (?:mot|1|xiu|ti|ty|chut|lat|ngan|cho|lay|thoi|de|sau|tai|o|vi|roi)|nam (?:nghi|xuong giuong|thu gian|dai)|thu gian|xa hoi|lay lai suc|nghi$)\b/;
const viCue = {
  who: /\b(?:mot minh|1 minh|voi ban|cung ban|ban be|gia dinh|bo me|ba me|anh chi em|em trai|em gai|anh trai|chi gai)\b/,
  when: /\b(?:tan hoc|sau (?:gio|buoi|khi|mot ngay)|truoc khi|buoi (?:sang|trua|chieu|toi)|cuoi tuan|moi (?:chieu|toi|sang|trua)|luc \d+|sau tiet)\b/,
  frequency: /\b(?:thuong|hang ngay|moi (?:ngay|chieu|toi|sang|trua|tuan)|ngay nao cung|thinh thoang|doi khi|lan mot tuan)\b/,
  where: /\b(?:ve (?:thang )?nha|o nha|trong phong|tren giuong)\b/,
  why: /\b(?:boi vi|vi|de (?:lay lai suc|hoi suc|kiem|tiet kiem|giao tiep|hoc|ren luyen|giai tri|giup|giai toa|cai thien|quen|dau oc)|giup (?:toi|minh|em)|do met|kiet suc|met moi|ap luc|cang thang)\b/,
  detail: /\b(?:phut|tieng|mot luc|mot lat|chut xiu|mot chut|nua gio)\b/,
};

function positiveActions(text) {
  // Keep negation scoped to the action it modifies, including “home to rest”.
  return text
    .replace(/\b(?:the rest of|(?:lunch|summer|winter|spring|school|semester|christmas) break|break(?:ing)? (?:up|down|out|my|the|a)|buon ngu|nghi hoc|nghi le|nghi he|nghi tet)\b/g, ' ')
    .replace(/\b(?:dont|do not|didnt|did not|never|not|cant|cannot|hate|dislike|no longer|no time to|no chance to|too busy to|instead of|rather than|khong|ko|chang|chua)(?: (?:really|usually|just|like|want|need|have|enough|time|much|any|to|go|going|head|come|get|stay|staying|at|straight|back|home|and|or|take|taking|a|little|short|some|rest|resting|relax|relaxing|sleep|sleeping|nap|napping|play|playing|watch|watching|listen|read|muon|thich|co|thoi|gian|di|ve|o|nha|de|va|nghi|ngoi|ngu|chop|mat|choi|xem|thu)\b){1,12}/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function restProfile(text, other) {
  const positive = positiveActions(text)
    .replace(/^(?:after|before|sau khi|truoc khi) (?:\w+ ){1,8}?(?=i |we |toi |em |minh )/, '');
  const arriving = arrival.test(positive);
  const home = arriving || atHome.test(positive);
  const sleeping = nap.test(positive);
  const resting = rest.test(positive);
  if (!home && !sleeping && !resting) return null;
  // Ignore obligations in a time clause, e.g. “I rest before doing my homework”.
  const main = positive.split(/\b(?:because|before|after|truoc khi|boi vi|vi|sau khi)\b/)[0];
  const background = (nap.test(main) || rest.test(main)) && !identify(main);
  if (other && !background) return null;
  if (/\b(?:play|watch|read|work|write|collect|visit|chat|study|listen|practice|practise|choi|doc|xem|lam bai|tap the duc|nghe nhac|luot mang|nau an)\b/.test(background ? main : positive)) return null;
  if (sleeping) {
    const short = /\b(?:naps?|napping|chop mat|ngu trua|ngu mot giac ngan)\b/.test(positive);
    return { kind:'nap', phrase:short ? 'taking a nap' : 'getting some sleep', short, home };
  }
  if (resting) {
    const vague = !home && /\b(?:relax(?:ing)?|unwind|chill)\b$/.test(positive) && !/\b(?:rest|break|need)\b/.test(positive);
    return { kind:'rest', phrase:home ? 'resting at home' : 'resting', home, arriving, vague };
  }
  return { kind:'home', phrase:arriving ? 'going home' : 'staying at home', arriving, home };
}

export function restKind(answer) {
  const text = words(answer);
  return restProfile(text, identify(text,String(answer??'')))?.kind || '';
}

const cue = {
  who: /\b(?:on my own|by myself|my own company|just me|alone|solo|individually|other people|in a group|with (?:other|some|a few|lots of) people|together|friends?|family|parents?|siblings?|cousins?|classmates?|teammates?|colleagues?|neighbou?rs?|kids|grandparents?|grandma|grandpa|brothers?|sisters?|dad|daddy|mum|mom|mother|father|aunt|uncle|wife|husband|boyfriend|girlfriend|partner|with (?:him|her|them|someone|somebody|others|everyone|nobody)|(?:hang|hanging|hung) out with)\b/,
  when: /\b(?:before|after|during|whenever|once i|when (?:i|we)|weekends?|weekdays?|holidays?|mornings?|afternoons?|evenings?|nights?|lunchtime|lunch break|noon|midnight|summers?|winters?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|at (?:\d+|six|seven|eight|nine|ten|eleven|twelve|one|two|three|four|five)|\d+ ?(?:am|pm)|o clock)\b/,
  frequency: /\b(?:usually|normally|generally|often|sometimes|always|occasionally|rarely|regularly|hardly ever|every(?:day)?|each|daily|weekly|monthly|most (?:days|weekends|evenings|nights|mornings)|once|twice|times (?:per|a|every)|whenever|(?:on|at) (?:the )?(?:weekend|weekday|(?:mon|tues|wednes|thurs|fri|satur|sun)day)s|now and then|from time to time)\b/,
  why: /\b(?:because|cause|cuz|so (?:that )?(?:i|we) (?:can|could)|(?:as|since) (?:it|we|they)\b|helps? (?:me|us)|lets? (?:me|us)|makes? (?:me|us)|keeps? (?:me|us)|allows? (?:me|us)|i find (?:it|that|them)|i feel|it (?:gives|takes|clears|gets|brings|improves|reduces|relieves|boosts|relaxes|calms|refreshes)|i can (?:relax|unwind|recharge|switch off|decompress|clear|stay fit|keep fit|keep in touch|improve|spend time|forget|reduce|relieve|escape|take my mind off|have fun|catch up|learn|make (?:new |more )?friends|meet (?:new |more )?people|feel|save|avoid|wind down)|we (?:have a lot in common|share|can)|takes? my mind off|(?:great|good|fun|nice|best|easy) way to|relieves? stress|reduces? stress|keeps? me fit|for (?:my health|fun|exercise|fitness)|good for|great way|a way to|that way i|(?:its|it is|it was|theyre|they are|they were|thats|thats why|looks|sounds|seems|i get to) (?:\w+ ){0,3}(?:fun|interesting|relaxing|exciting|challenging|enjoyable|convenient|easy|cheap|peaceful|calming|healthy|entertaining|rewarding|cool|creative|useful|amazing|refreshing|boring|quiet|meet|see|spend|learn|talk|catch))\b/,
  where: /\b(?:home|gym|playground|park|beach|library|court|field|stadium|pool|sports cent(?:er|re)|garden|backyard|street|club|cafe|coffee shop|cinema|mall|outside|outdoors|indoors|at school|at (?:my|our|the|a) (?:place|house|flat|apartment|studio)|in (?:my|our|the|a) (?:bedroom|room|kitchen|living room|neighbou?rhood))\b/,
};
// An infinitive in "I'd like to learn" introduces an activity; in "I read
// to unwind" it introduces a purpose. Don't treat both as reasons.
function hasPurpose(answer) {
  const purpose = /\bto (?:stay in shape|keep healthy|stay healthy|have a break|take a break|prepare|make (?:money|some money)|earn|pay for|help|support|communicate|practise|practice|become|get better|be good at|develop|express|capture|remember|keep track|relax|unwind|recharge|switch off|decompress|clear|stay fit|keep fit|keep in touch|improve|spend time|forget|reduce|relieve|escape|take my mind off|have fun|catch up|learn|make (?:new |more )?friends|meet (?:new |more )?people|feel|save|avoid|wind down|get (?:some )?fresh air)\b/g;
  for (const match of answer.matchAll(purpose)) {
    if (!/\b(?:like|love|prefer|want|try|trying|hope|plan|tend|used|need|have|decided) $/.test(answer.slice(0, match.index))) return true;
  }
  return false;
}
const duration = /\b(?:hours?|hrs?|mins?|minutes?|all day|all afternoon|all night|all evening|a while|ages)\b/;
const learning = /\b(?:taught|showed|trained|coached|learned|learnt|self taught|lessons?|tutorials?|by watching|picked it up|on my own (?:by|using))\b/;
const change = /\b(?:still|these days|now|nowadays|anymore|any more|no longer|gave (?:it|that) up|stopped|quit|used to .{1,40} but|not since)\b/;
const plan = /\b(?:sign(?:ing)? up|lessons?|take a class|join(?:ing)?|enrol|course|start (?:by|with)|tutorials?|first step|ask \w+ to|teach me|save up)\b/;
const barrier = /\b(?:expensive|costs?|afford|money|busy|scared|afraid|difficult|hard to|havent had|dont have|no time|enough time|not enough|cant|cannot)\b/;
const example = /\b(?:for example|for instance|such as|especially|particularly|favourite|favorite|last (?:week|month|weekend|night|year)|years? ago|started|since i was|when i was|at the age)\b/;
const types = {
  job: ['What do you usually do at work?', /\b(?:serve|serving|take orders|making coffee|make coffee|clean|cashier|barista|waiter|waitress|customers|tables|phuc vu|pha che)\b/],
  journal: ['What do you usually write about in your journal?', /\b(?:about|feelings|thoughts|goals|dreams|day|experiences|events|memories|gratitude|cam xuc)\b/],
  service: ['What do you usually do when you volunteer?', /\b(?:clean|feed|walk|wash|teach|read|care|raise|sort|help|cho an|cham soc)\b/],
  music: ['What kind of music do you usually listen to?', /\b(?:pop|rock|jazz|rap|classical|hip hop|indie|ballads?|country|edm|folk|electronic|lo fi|singers?|bands?)\b/],
  books: ['What do you usually read?', /\b(?:novels?|fiction|nonfiction|non fiction|comics?|manga|stories|newspapers?|magazines?|articles?|fantasy|romance|detective|history|mysteries|science|adventure|thrillers?|horror|harry potter)\b/],
  films: ['What sort of films do you enjoy?', /\b(?:action|romance|romantic|comedy|comedies|science fiction|sci fi|documentar\w+|thrillers?|horror|animation|animated|fantasy|adventure|dramas?|anime)\b/],
  shows: ['What do you like watching on TV?', /\b(?:sports?|news|cartoons?|dramas?|sitcoms?|documentar\w+|reality|anime)\b/],
  videos: ['What kinds of videos do you watch?', /\b(?:gaming|games?|comedy|short|funny|music|vlogs?|clips?|educational|tutorials?|cooking|travel|sports?|cats?|dogs?)\b/],
  games: ['What kind of games do you play?', /\b(?:mobile|strategy|puzzle|action|video|computer|online|board|card|minecraft|roblox|valorant|chess|football|league of legends|pubg)\b/],
  sports: ['Which sport do you enjoy most?', /\b(?:football|soccer|badminton|tennis|basketball|volleyball|swimming|golf|cricket)\b/],
  food: ['What do you like making?', /\b(?:cakes?|cookies|bread|dishes|meals?|rice|food|pasta|noodles|dinner|lunch|breakfast|soup|eggs?)\b/],
};

export function isUnclear(answer){
  const s=words(answer);
  return !s || /^(?:i have no idea|i dont know what to (?:say|try|do)|i do not know|em khong biet|khong biet)$/.test(s) ||
    s.split(' ').every(w=>/^(?:well|um|uh|hmm|sorry|i|really|honestly|just|actually|ah|er|maybe|no|yes|know|dont|nothing|sure|not|im|idea|remember|cant|cannot|understand|question|the|what|pardon)$/.test(w));
}

function inspect(round, turns) {
  const answers = turns.map(t => words(t.answer));
  const text = answers.join(' ');
  const asked = new Set(turns.slice(1).map(t => t.id));
  // The first activity the learner offers is the topic. An explanation such
  // as "It helps me relax" should not change it to "relaxing".
  const candidates = answers.map((a, i) => {
    const raw=String(turns[i].answer??'');
    // The question determines which clause matters, e.g. an existing hobby
    // versus the new one the learner says they would like to try.
    let main=raw;
    if (round.id==='try') {
      const goal=raw.match(/\b(?:I(?:['’]d| would| want to| hope to)|I(?:['’]ve| have) always wanted to|(?:em|tôi|mình) muốn) (?:really )?(?:(?:like|love) to )?(?:try|learn|start|take up|give|học|thử)\s+.+$/i);
      if(goal && !/\b(?:because|so|to help|although|if|why)\s*$/i.test(raw.slice(0,goal.index))) main=goal[0];
    } else {
      main=raw.replace(/^(?:after|before|when|sau khi|trước khi)\s+[^.!?;]{1,65}?,?\s+(?=(?:i|we|em|tôi|mình)\s)/i,'');
    }
    if(round.id==='company' && /\bprefer\b/i.test(main))
      main=main.replace(/\s+to (?:meeting|spending|being|hanging|playing|going|doing|reading|working)\b.*$/i,'');
    const focus=main===raw?a:words(main);
    const other = identify(focus,main);
    if (i > 0 && turns[i].id !== 'what') return round.id === 'company' ? other : null;
    return restProfile(focus, other) || other;
  }).filter(Boolean);
  // An initial “I go home” may be refined to “I nap” or “I play a game”.
  const activity = candidates.find(a => !['home','phone'].includes(a.kind) && !a.vague) || candidates.at(-1);
  const kind = activity?.kind;
  const noTime = /\b(?:no (?:free |spare )?time|(?:dont|didnt|hardly|rarely|never) (?:really )?(?:have|get) (?:much |any |enough )?(?:free |spare )?time|too busy|no hobbies|dont (?:really )?do (?:anything|much)|nothing (?:much|really|special))\b/.test(answers[0]);
  const unclear = isUnclear;
  const actions = answers.map(positiveActions);
  const generic = actions.some((s, i) => (i === 0 || turns[i].id === 'what') && !unclear(s) &&
    !/\b(?:dont|do not|never|dislike|hate|khong|ko|chang)\b/.test(answers[i]) &&
    /\b(?:i|id|im|we) (?:\w+ ){0,4}(?:play|go|went|try|tried|visit|collect|build|make|watch|practice|practise|take|meet|hang|talk|chat|help|write|listen|learn|use|work|join|explore) \w+|\b(?:my hobby is|i (?:really |usually )?(?:like|enjoy|love|prefer) \w+ing|i used to)\b/.test(s) &&
    !/\b(?:spending (?:my )?(?:free )?time|being (?:alone|with))\b/.test(s));
  const has = new Set();
  if (activity || (generic && !noTime)) has.add('what');
  for (const [slot, re] of Object.entries(cue)) {
    const source=slot==='when'?text.replace(/\blook(?:ing|ed)? after\b/g,''):text;
    if (re.test(source)) has.add(slot);
  }
  // A learner may use a name instead of a relationship ("with Lan").
  if (turns.some(t => /\b[Ww]ith +\p{Lu}\p{Ll}+/u.test(t.answer))) has.add('who');
  for (const [slot, re] of Object.entries(viCue)) if (re.test(text)) has.add(slot);
  if (!actions.some(s => cue.where.test(s) || viCue.where.test(s))) has.delete('where');
  if (kind === 'rest' || kind === 'nap' || kind === 'home') {
    if (activity.home) has.add('where');
    if (/\b(?:tired|exhausted|drained|worn out|sleepy|stressed|stressful|long day|busy day|low on energy|feel (?:better|refreshed)|to (?:recover|recharge|feel better|get my energy back)|met|buon ngu|hoi suc|het suc)\b/.test(text)) has.add('why');
    if (/\b(?:a (?:bit|little while|few minutes)|half an hour|for a moment|\d+(?:h|min|m|phut))\b/.test(text)) has.add('detail');
  } else if (answers.some(hasPurpose) || /\b(?:relax(?:ing)? (?:at home )?by|unwind(?:ing)? (?:at home )?by|de thu gian|de nghi ngoi)\b/.test(text)) has.add('why');
  if(round.id==='company' && /\bdepends? on (?:my |the )?(?:mood|day|situation|weather|plans|activity|time)\b/.test(text))has.add('why');
  const type = kind==='editing' && /videos?$/.test(activity.phrase) ?
    ['What kind of videos do you usually edit?', /\b(?:gaming|games?|comedy|short|funny|music|vlogs?|clips?|educational|tutorials?|cooking|travel|sports?|cats?|dogs?|family|dance|holiday|school|football)\b/] : types[kind];
  const hasType = !!type && (type[1].test(text) || example.test(text));
  if (duration.test(text) || learning.test(text) || example.test(text) || hasType ||
      (round.id === 'try' && (plan.test(text) || barrier.test(text))) ||
      (round.id === 'childhood' && change.test(text))) has.add('detail');

  // A short answer like "My dad" or "At six" belongs to its specific prompt.
  const byId = { learn: 'detail', still: 'detail', type: 'detail', time: 'detail', start: 'detail', barrier: 'detail', choice: 'who' };
  turns.forEach(({id}, i) => {
    if (!i || unclear(answers[i])) return;
    const slot = byId[id] || id;
    if (slots.includes(slot)) has.add(slot);
  });
  const choice = round.id === 'company' && (has.has('who') || /\b(?:both|either|depends?|a bit of each|tuy|ca hai)\b/.test(text));
  const relevant = has.has('what') || choice || noTime;
  const covered = slots.filter(s => has.has(s));
  return { text, answers, asked, activity, has, hasType, type, noTime, choice, relevant, covered, unclear };
}

export function analyze(round, turns) {
  const { activity, covered, relevant } = inspect(round, turns);
  return { activity: activity?.phrase || '', covered, relevant };
}

export function nextFollowup(round, turns, skip = []) {
  if (!turns.length || turns.length >= 4) return null;
  const { text, answers, asked, activity, has, type, hasType, noTime, choice, relevant, covered, unclear } = inspect(round, turns);
  for (const id of skip) {
    asked.add(id);
    if (slots.includes(id) && !has.has(id)) { has.add(id); covered.push(id); }
  }
  const { phrase, verb, kind } = activity || {};
  const past = round.id === 'childhood';
  const future = round.id === 'try';
  const company = round.id === 'company';
  const missing = slot => !has.has(slot) && !asked.has(slot);
  const ask = (id, question, hint) => ({id, question, hint});
  if (turns.length > 1 && unclear(answers.at(-1))) return null;
  if (noTime && asked.has('what')) return null;
  if (noTime && (!has.has('what') || kind === 'duty') && !future) {
    return ask('what', past ? 'If you had a free afternoon back then, what would you do?' : 'If you had a free afternoon, how would you spend it?', 'Thử tưởng tượng em có một buổi chiều rảnh.');
  }
  if (!relevant) {
    if (turns.length > 1) return null;
    const prompts = {
      after: /\b(?:home|nha)\b/.test(text) ? 'What do you usually do in your free time?' : 'What’s one thing you do when you get home from school?',
      weekend: 'What did you do last weekend?',
      company: 'Would you rather have some company or spend time on your own?',
      childhood: 'Can you remember a game or a hobby from your childhood?',
      try: 'Is there a skill you’d like to learn?',
    };
    return ask(company ? 'choice' : 'what', prompts[round.id] || 'Could you give me an example?', 'Thử nêu một lựa chọn hoặc một ví dụ cụ thể.');
  }

  // Stop when the learner has supplied the main points, even in a single sentence.
  const complete = has.has('what') && has.has('why') && has.has('who') && has.has('when') && has.has('frequency');
  const rich = has.has('why') && (covered.length >= 5 || (covered.length >= 4 && text.split(' ').length >= 22));
  if (complete || (rich && !asked.has('learn'))) return null;

  if (company && !choice && !asked.has('choice')) {
    return ask('choice', phrase ? 'Do you prefer '+phrase+' alone or with other people?' : 'Do you prefer having company or spending time on your own?', 'Em thích ở một mình hay có người bên cạnh hơn?');
  }
  if (kind === 'rest' || kind === 'nap' || kind === 'home') {
    if (has.has('why') && (has.has('detail') || (has.has('who') && (has.has('when') || has.has('frequency'))))) return null;
    if (past) {
      if (missing('why')) return ask('why', 'What did you enjoy most about that?', 'Hồi nhỏ em thích nhất điều gì ở khoảng thời gian đó?');
      if (!asked.has('still') && !change.test(text)) return ask('still', 'Do you still do that now?', 'So sánh với thói quen của em bây giờ.');
      return null;
    }
    if (kind === 'home') {
      if (!activity.arriving && missing('why')) return ask('why', 'What do you enjoy about staying at home?', 'Kể một điều khiến em thấy thoải mái khi ở nhà.');
      if (!asked.has('what')) return ask('what', activity.arriving ? "What's the first thing you do when you get home?" : 'What do you usually do at home?', 'Kể một việc cụ thể em làm ở nhà.');
      return null;
    }
    if (activity.vague && !asked.has('what') && !has.has('why') && !has.has('detail')) {
      return ask('what', 'What does a relaxing afternoon look like for you?', 'Hình dung một buổi chiều thư thả và kể một việc em làm.');
    }
    if (missing('why')) {
      if (kind === 'nap') {
        return ask('why', activity.short ? 'How do you usually feel after a nap?' : 'How do you feel when you wake up?', 'Nói xem khi thức dậy em cảm thấy thế nào.');
      }
      return ask('why', activity.arriving ? 'What makes you want to rest when you get home?' : 'What makes you want to take a break?', 'Kể một lý do khiến em muốn nghỉ ngơi.');
    }
    if (!has.has('detail') && !asked.has('time')) {
      return ask('time', kind === 'nap' ? 'How long do you usually sleep for?' : 'How long do you usually rest for?', 'Ước lượng thời gian em thường nghỉ mỗi lần.');
    }
    return null;
  }
  const preference = text.split(/\b(?:rather than|instead of|more than|as opposed to)\b/)[0]
    .replace(/\bprefer to /,'prefer ').split(/\bto (?:being|spending time|working|playing|doing|staying|going|having|reading|living|being with)\b/)[0];
  const alone = /\b(?:on my own|my own company|alone|by myself|solo|mot minh|1 minh)\b/.test(preference)
    && !/\b(?:dont|do not|hate|dislike|never|not|khong) (?:\w+ ){0,4}(?:alone|on my own|by myself|mot minh)\b/.test(preference);
  if (kind==='phone' && !asked.has('what') && !/\b(?:watch|chat|text|play|read|browse|social media|tiktok|videos|games|photos|messages|listen|instagram)\b/.test(text))
    return ask('what','What do you usually do on your phone?', 'Nêu một việc cụ thể em làm trên điện thoại.');
  if (missing('why')) {
    let question = 'How do you feel about spending your time that way?';
    if (future) question = phrase ? 'What appeals to you about ' + phrase + '?' : 'What makes you want to try that?';
    else if (company) {
      if (/\b(?:both|depends?|either|tuy|ca hai)\b/.test(text)) question = 'What does your choice depend on?';
      else if (phrase && kind!=='social') question = 'What do you like about '+phrase+(alone?' on your own?':' with other people?');
      else if (alone) question = 'What do you like about having time to yourself?';
      else question = 'What do you enjoy about having company?';
    } else if (past) question = 'What did you enjoy most about ' + (phrase || 'that') + '?';
    else if (kind==='job') question='What made you decide to '+verb+'?';
    else if (kind==='pet' || kind==='family' || kind==='duty' || (phrase && /\b(?:have to|need to|must|forced|boring)\b/.test(text))) question='How do you feel about '+phrase+'?';
    else if (kind==='collection') question='What got you interested in '+phrase+'?';
    else if (phrase && round.id==='weekend') question='What do you enjoy about '+phrase+' at weekends?';
    else if (phrase) question = 'Why do you like ' + phrase + '?';
    return ask('why', question, 'Nêu một lý do hoặc cảm giác của em.');
  }
  if (company && missing('what')) {
    const question = alone ? 'What do you usually do when you have time to yourself?' :
      has.has('who') ? 'What do you usually do together?' : 'What do you usually do in your free time?';
    return ask('what', question, 'Kể một hoạt động phù hợp với lựa chọn vừa rồi.');
  }
  if (future) {
    if (!plan.test(text) && !asked.has('start')) return ask('start', kind==='language'?'How would you start '+phrase+'?':phrase?'How would you get started with '+phrase+'?':'How would you get started?', 'Em sẽ làm gì đầu tiên để thử hoạt động đó?');
    if (!barrier.test(text) && !asked.has('barrier')) return ask('barrier', 'Is there anything that might make it difficult to start?', 'Nghĩ đến thời gian, chi phí hoặc một trở ngại khác.');
    if (missing('who')) return ask('who', 'Would you like to try it alone or with someone else?', 'Em muốn thử một mình hay cùng ai khác?');
    return null;
  }

  if (kind === 'game' && !change.test(text) && !asked.has('still')) {
    const teacher = answers[turns.findIndex((t, i) => i > 0 && t.id === 'learn')] || text;
    const relative = teacher.match(/\b(dad|father|mum|mom|mother|brother|sister|uncle|aunt|grandpa|grandma)\b/);
    if (relative && (asked.has('learn') || learning.test(teacher)) && !/\b(?:on my own|myself|passed away|died|no|not)\b/.test(teacher)) {
      const pronoun = /^(dad|father|brother|uncle|grandpa)$/.test(relative[1]) ? 'him' : 'her';
      const together = /\b(?:played with|play with|together)\b/.test(teacher);
      return ask('still', (together ? 'Do you still play with ' : 'Do you ever play with ') + pronoun + (together ? '?' : ' now?'), 'Bây giờ hai người có chơi cùng nhau không?');
    }
  }
  if (rich) return null;
  if (past && !change.test(text) && !asked.has('still')) {
    return ask('still', verb ? 'Do you still ' + verb + ' now?' : 'Do you still do that now?', 'So sánh sở thích hồi nhỏ với hiện tại.');
  }
  if (!past && type && !hasType && !asked.has('type')) {
    return ask('type',type[0],['service','job','journal'].includes(kind)?'Kể một việc hoặc một ví dụ cụ thể.':'Nêu một thể loại hoặc ví dụ cụ thể.');
  }
  if (kind==='collection' && !asked.has('detail') && !has.has('detail') && !past && !/\b(?:favourite|favorite|collection|proud|special|nhat|bo suu tap)\b/.test(text)) {
    return ask('detail', 'Which item in your collection means the most to you?', 'Chọn một món trong bộ sưu tập và kể vì sao em quý nó.');
  }
  if (['game','skill','repair','language','editing'].includes(kind) && !learning.test(text) && !asked.has('learn')) {
    return ask('learn', 'Did anyone teach you to ' + verb + ', or did you learn on your own?', 'Em có thể kể ai đã dạy mình hoặc cách em tự học.');
  }
  if (turns.length >= 3 && has.has('why') && covered.length >= 4) return null;
  if (missing('who') && !['social', 'duty', 'pet', 'job', 'family', 'journal'].includes(kind)) {
    return ask('who', past ? 'Who did you usually do that with, if anyone?' : verb ? 'Do you usually '+verb+' alone or with other people?' : 'Do you usually do that alone or with other people?', 'Em thường làm việc này một mình hay cùng ai?');
  }
  if (missing('frequency') && !past && !noTime) return ask('frequency', verb?'How often do you '+verb+'?':'How often do you get the chance to do that?', 'Ước lượng số lần trong tuần hoặc tháng.');
  if (!duration.test(text) && !asked.has('time') && !noTime && !past) {
    return ask('time', phrase?'How much time do you usually spend '+phrase+'?':'How much time do you usually spend on that?', 'Một lần em thường dành bao lâu cho hoạt động này?');
  }
  return null;
}
