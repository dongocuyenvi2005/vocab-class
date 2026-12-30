// Free Time, Part 1. This is a local conversation planner, not a band scorer.
// Only phrases from this catalogue enter a question. Never echo raw transcripts.
const slots = ['what', 'who', 'when', 'frequency', 'why', 'where', 'detail'];
const words = s => String(s ?? '').toLowerCase().normalize('NFC')
  .replaceAll('nghĩ', 'think').replaceAll('đ', 'd').normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ')
  .replace(/\bbad minton\b/g, 'badminton').trim();

const activities = [];
function add(pattern, phrase, verb, kind = '') {
  activities.push({ re: new RegExp('\\b(?:' + pattern + ')\\b', 'g'), phrase, verb, kind });
}
for (const game of ['badminton', 'table tennis', 'tennis', 'football', 'soccer', 'basketball',
  'volleyball', 'cricket', 'baseball', 'golf', 'chess', 'pickleball', 'rugby', 'squash']) {
  add('watch(?:ing|ed)? (?:live |a |some )?' + game, 'watching ' + game, 'watch ' + game, 'spectator');
  add(game, 'playing ' + game, 'play ' + game, 'game');
}
for (const instrument of ['guitar', 'piano', 'violin', 'drums', 'flute', 'ukulele']) {
  add(instrument, 'playing the ' + instrument, 'play the ' + instrument, 'skill');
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
add('(?:rock )?climbing', 'climbing', 'go climbing', 'skill');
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

function identify(text) {
  let first;
  for (const activity of activities) {
    for (const match of text.matchAll(activity.re)) {
      const before = text.slice(0, match.index).trim();
      // Don't mistake a negated activity, a spectator sport or a reason for the hobby itself.
      if (/\b(?:dont|do not|didnt|did not|never|not|cant|cannot|hate|dislike|no longer|instead of|rather than)( (?:really|usually|like|enjoy|want|to|go|going|play|playing|the|a|my|much|any|do|watch|watching|read|reading|listen|listening)){0,5}$/.test(before)) continue;
      if (/\b(?:helps? me|makes? me|allows? me|lets? me|so i can|in order to|way to|before i|after i)$/.test(before)) continue;
      if (activity.kind === 'game' && /\b(?:watch|watched|watching)(?: live| a| some)?$/.test(before)) continue;
      if (activity.phrase === 'reading' && /^read(?:ing)? (?:for|about) (?:school|work)/.test(text.slice(match.index))) continue;
      // Prefer the hobby to introductory phrases such as "I stay home and read".
      let rank = match.index;
      if (['duty', 'social', 'sports'].includes(activity.kind)) rank += text.length;
      if (!first || rank < first.rank) first = { ...activity, rank };
      break;
    }
  }
  return first;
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
  why: /\b(?:boi vi|vi|de (?:lay lai suc|hoi suc)|giup (?:toi|minh|em)|do met|kiet suc|met moi|ap luc|cang thang)\b/,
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
  return restProfile(text, identify(text))?.kind || '';
}

const cue = {
  who: /\b(?:on my own|by myself|my own company|just me|alone|solo|individually|other people|in a group|with (?:other|some|a few|lots of) people|together|friends?|family|parents?|siblings?|cousins?|classmates?|teammates?|colleagues?|neighbou?rs?|kids|grandparents?|grandma|grandpa|brothers?|sisters?|dad|daddy|mum|mom|mother|father|aunt|uncle|wife|husband|boyfriend|girlfriend|partner|with (?:him|her|them|someone|somebody|others|everyone|nobody)|(?:hang|hanging|hung) out with)\b/,
  when: /\b(?:before|after|during|whenever|once i|when (?:i|we)|weekends?|weekdays?|holidays?|mornings?|afternoons?|evenings?|nights?|lunchtime|lunch break|noon|midnight|summers?|winters?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|at (?:\d+|six|seven|eight|nine|ten|eleven|twelve|one|two|three|four|five)|\d+ ?(?:am|pm)|o clock)\b/,
  frequency: /\b(?:usually|normally|generally|often|sometimes|always|occasionally|rarely|regularly|hardly ever|every(?:day)?|each|daily|weekly|monthly|most (?:days|weekends|evenings|nights|mornings)|once|twice|times (?:per|a|every)|whenever|(?:on|at) (?:the )?(?:weekend|weekday|(?:mon|tues|wednes|thurs|fri|satur|sun)day)s|now and then|from time to time)\b/,
  why: /\b(?:because|cause|cuz|so (?:that )?(?:i|we) (?:can|could)|(?:as|since) (?:it|we|they)\b|helps? (?:me|us)|lets? (?:me|us)|makes? (?:me|us)|keeps? (?:me|us)|allows? (?:me|us)|i find (?:it|that|them)|i feel|it (?:gives|takes|clears|gets|brings|improves|reduces|relieves|boosts|relaxes|calms|refreshes)|i can (?:relax|unwind|recharge|switch off|decompress|clear|stay fit|keep fit|keep in touch|improve|spend time|forget|reduce|relieve|escape|take my mind off|have fun|catch up|learn|make friends|feel|save|avoid|wind down)|we (?:have a lot in common|share|can)|takes? my mind off|(?:great|good|fun|nice|best|easy) way to|relieves? stress|reduces? stress|keeps? me fit|for (?:my health|fun|exercise|fitness)|good for|great way|a way to|that way i|(?:its|it is|it was|theyre|they are|they were|thats|thats why|looks|sounds|seems|i get to) (?:\w+ ){0,3}(?:fun|interesting|relaxing|exciting|challenging|enjoyable|convenient|easy|cheap|peaceful|calming|healthy|entertaining|rewarding|cool|creative|useful|amazing|refreshing|boring|quiet|meet|see|spend|learn|talk|catch))\b/,
  where: /\b(?:home|gym|playground|park|beach|library|court|field|stadium|pool|sports cent(?:er|re)|garden|backyard|street|club|cafe|coffee shop|cinema|mall|outside|outdoors|indoors|at school|at (?:my|our|the|a) (?:place|house|flat|apartment|studio)|in (?:my|our|the|a) (?:bedroom|room|kitchen|living room|neighbou?rhood))\b/,
};
// An infinitive in "I'd like to learn" introduces an activity; in "I read
// to unwind" it introduces a purpose. Don't treat both as reasons.
function hasPurpose(answer) {
  const purpose = /\bto (?:relax|unwind|recharge|switch off|decompress|clear|stay fit|keep fit|keep in touch|improve|spend time|forget|reduce|relieve|escape|take my mind off|have fun|catch up|learn|make friends|feel|save|avoid|wind down|get (?:some )?fresh air)\b/g;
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
const preference = /\b(?:prefer|rather|both|either|depends?|by myself|alone|on my own|with others|with other people|company|a bit of each)\b/;
const example = /\b(?:for example|for instance|such as|especially|particularly|favourite|favorite|last (?:week|month|weekend|night|year)|years? ago|started|since i was|when i was|at the age)\b/;
const types = {
  music: ['What kind of music do you usually listen to?', /\b(?:pop|rock|jazz|rap|classical|hip hop|indie|ballads?|country|edm|folk|electronic|lo fi|singers?|bands?)\b/],
  books: ['What do you usually read?', /\b(?:novels?|fiction|nonfiction|non fiction|comics?|manga|stories|newspapers?|magazines?|articles?|fantasy|romance|detective|history|mysteries|science|adventure|thrillers?|horror|harry potter)\b/],
  films: ['What sort of films do you enjoy?', /\b(?:action|romance|romantic|comedy|comedies|science fiction|sci fi|documentar\w+|thrillers?|horror|animation|animated|fantasy|adventure|dramas?|anime)\b/],
  shows: ['What do you like watching on TV?', /\b(?:sports?|news|cartoons?|dramas?|sitcoms?|documentar\w+|reality|anime)\b/],
  videos: ['What kinds of videos do you watch?', /\b(?:gaming|games?|comedy|short|funny|music|vlogs?|clips?|educational|tutorials?|cooking|travel|sports?|cats?|dogs?)\b/],
  games: ['What kind of games do you play?', /\b(?:mobile|strategy|puzzle|action|video|computer|online|board|card|minecraft|roblox|chess|football|league of legends|pubg)\b/],
  sports: ['Which sport do you enjoy most?', /\b(?:football|soccer|badminton|tennis|basketball|volleyball|swimming|golf|cricket)\b/],
  food: ['What do you like making?', /\b(?:cakes?|cookies|bread|dishes|meals?|rice|food|pasta|noodles|dinner|lunch|breakfast|soup|eggs?)\b/],
};

function inspect(round, turns) {
  const answers = turns.map(t => words(t.answer));
  const text = answers.join(' ');
  const asked = new Set(turns.slice(1).map(t => t.id));
  // The first activity the learner offers is the topic. An explanation such
  // as "It helps me relax" should not change it to "relaxing".
  const candidates = answers.map((a, i) => {
    const other = identify(a);
    if (i > 0 && turns[i].id !== 'what') return round.id === 'company' ? other : null;
    return restProfile(a, other) || other;
  }).filter(Boolean);
  // An initial “I go home” may be refined to “I nap” or “I play a game”.
  const activity = candidates.find(a => a.kind !== 'home' && !a.vague) || candidates.at(-1);
  const kind = activity?.kind;
  const noTime = /\b(?:no (?:free |spare )?time|(?:dont|didnt|hardly|rarely|never) (?:really )?(?:have|get) (?:much |any |enough )?(?:free |spare )?time|too busy|no hobbies|dont (?:really )?do (?:anything|much)|nothing (?:much|really|special))\b/.test(answers[0]);
  const unclear = s => !s || /^(?:(?:well|um|uh|hmm|sorry|i|really|honestly|just|actually|ah|er|maybe|no|yes|know|dont|nothing|sure|not|im|idea|remember|cant|cannot|understand|question|the|what|pardon) ?)+$/.test(s);
  const actions = answers.map(positiveActions);
  const generic = actions.some((s, i) => (i === 0 || turns[i].id === 'what') && !unclear(s) &&
    /\b(?:i|id|im|we) (?:\w+ ){0,4}(?:play|go|went|try|tried|visit|collect|build|make|watch|practice|practise|take|meet|hang|talk|chat|help|write|listen|learn|use|work|join|explore) \w+|\b(?:my hobby is|i (?:really |usually )?(?:like|enjoy|love|prefer) \w+ing|i used to)\b/.test(s) &&
    !/\b(?:spending (?:my )?(?:free )?time|being (?:alone|with))\b/.test(s));
  const has = new Set();
  if (activity || generic) has.add('what');
  for (const [slot, re] of Object.entries(cue)) if (re.test(text)) has.add(slot);
  // A learner may use a name instead of a relationship ("with Lan").
  if (turns.some(t => /\b[Ww]ith +\p{Lu}\p{Ll}+/u.test(t.answer))) has.add('who');
  for (const [slot, re] of Object.entries(viCue)) if (re.test(text)) has.add(slot);
  if (!actions.some(s => cue.where.test(s) || viCue.where.test(s))) has.delete('where');
  if (kind === 'rest' || kind === 'nap' || kind === 'home') {
    if (activity.home) has.add('where');
    if (/\b(?:tired|exhausted|drained|worn out|sleepy|stressed|stressful|long day|busy day|low on energy|feel (?:better|refreshed)|to (?:recover|recharge|feel better|get my energy back)|met|buon ngu|hoi suc|het suc)\b/.test(text)) has.add('why');
    if (/\b(?:a (?:bit|little while|few minutes)|half an hour|for a moment|\d+(?:h|min|m|phut))\b/.test(text)) has.add('detail');
  } else if (answers.some(hasPurpose) || /\b(?:relax by|unwind by|de thu gian|de nghi ngoi)\b/.test(text)) has.add('why');
  const type = types[kind];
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
  const choice = round.id === 'company' && (preference.test(text) || has.has('who'));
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
    return ask('choice', 'Do you prefer having company or spending time on your own?', 'Em thích ở một mình hay có người bên cạnh hơn?');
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
  if (missing('why')) {
    let question = 'How do you feel about spending your time that way?';
    if (future) question = phrase ? 'What appeals to you about ' + phrase + '?' : 'What makes you want to try that?';
    else if (company) {
      if (/\b(?:both|depends?|either)\b/.test(text)) question = 'What does your choice depend on?';
      else if (/\b(?:on my own|my own company|alone|by myself|solo)\b/.test(text)) question = 'What do you like about having time to yourself?';
      else question = 'What do you enjoy about having company?';
    } else if (past) question = 'What did you enjoy most about ' + (phrase || 'that') + '?';
    else if (phrase && kind !== 'duty' && !/\b(?:have to|need to|must|forced|boring|hate|dislike)\b/.test(text)) question = 'Why do you like ' + phrase + '?';
    return ask('why', question, 'Nêu một lý do hoặc cảm giác của em.');
  }
  if (company && missing('what')) {
    const alone = /\b(?:on my own|my own company|alone|by myself|solo)\b/.test(text);
    const question = alone ? 'What do you usually do when you have time to yourself?' :
      has.has('who') ? 'What do you usually do together?' : 'What do you usually do in your free time?';
    return ask('what', question, 'Kể một hoạt động phù hợp với lựa chọn vừa rồi.');
  }
  if (future) {
    if (!plan.test(text) && !asked.has('start')) return ask('start', 'How would you get started?', 'Em sẽ làm gì đầu tiên để thử hoạt động đó?');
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
    return ask('type', type[0], 'Nêu một thể loại hoặc ví dụ cụ thể.');
  }
  if ((kind === 'game' || kind === 'skill') && !learning.test(text) && !asked.has('learn')) {
    return ask('learn', 'Did anyone teach you to ' + verb + ', or did you learn on your own?', 'Em có thể kể ai đã dạy mình hoặc cách em tự học.');
  }
  if (turns.length >= 3 && has.has('why') && covered.length >= 4) return null;
  if (missing('who') && !['social', 'duty', 'pet'].includes(kind)) {
    return ask('who', past ? 'Who did you usually do that with, if anyone?' : 'Do you usually do that alone or with other people?', 'Em thường làm việc này một mình hay cùng ai?');
  }
  if (missing('frequency') && !past && !noTime) return ask('frequency', 'How often do you get the chance to do that?', 'Ước lượng số lần trong tuần hoặc tháng.');
  if (!duration.test(text) && !asked.has('time') && !noTime && !past) {
    return ask('time', 'How much time do you usually spend on that?', 'Một lần em thường dành bao lâu cho hoạt động này?');
  }
  return null;
}
