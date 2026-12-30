import {details,quote,vietOpening,fragment} from './context.mjs?v=6';
import {activityIdeas} from './activities.mjs?v=6';
// Build alternatives from this conversation only. Each entry couples one
// expression to the reason, consequence or concrete detail it introduces.
import {analyze,restKind,isUnclear} from './coach.mjs?v=6';
import {wordFor,used,facingFear,stretchTerm} from './words.mjs?v=6';

const clean = s=>String(s??'').trim().replace(/\s+/g,' ');
const fold = s=>clean(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/đ/g,'d').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const cap=s=>s.slice(0,1).toUpperCase()+s.slice(1);
const sentence=s=>cap(clean(s).replace(/^[, ]+|[,.!? ]+$/g,'').replace(/\bi\b/g,'I'))+'.';
// Each short answer has its own matching recording and one focal expression.
const homeIdeas = [
  ["unwind", "Nếu em thường nghỉ ngay khi về nhà, kể một động tác nhỏ đánh dấu lúc bắt đầu thư giãn.",
    "After school, I usually go straight home. I like to kick off my shoes and just unwind for a bit."],
  ["switch off", "Nói điều em tạm gác lại khi nghỉ, chẳng hạn bài vở.",
    "I usually head straight home after school to get some rest. Once I'm home, I can switch off and forget about schoolwork for a while."],
  ["recharge my batteries", "Nếu em còn phải học tiếp, giải thích khoảng nghỉ giúp em lấy lại sức thế nào.",
    "I usually head straight home after school. A little peace and quiet helps me recharge my batteries before I start my homework."],
  ["take a breather", "Nói xem một khoảng nghỉ ngắn có ích thế nào trước khi em bắt đầu việc khác.",
    "When I get home from school, I take a breather before I do anything else. Even five minutes can make a difference."],
  ["wind down", "Nếu em mặc đồng phục, thử kể cảm giác lúc thay đồ sau khi đi học về.",
    "I usually head home after school. I find it easier to wind down once I'm out of my school uniform."],
  ["clear my head", "Thử tả sự thay đổi trong đầu óc em sau vài phút yên tĩnh.",
    "I like to go home and rest after school. A bit of quiet helps me clear my head, especially after a long day in class."]
];
const napSample="I usually take a power nap after school. Even a short nap helps me feel more alert when I sit down to study.";

// Keep named hobbies, reasons and people, including those we don't have a
// canned activity for. Incomplete or unrelated input gets a question instead.
function opening(round,first,info,kind) {
  const a=fold(first);
  const vn=/\b(?:ve nha|nghi ngoi|di ngu|ngu trua|ngu mot|nghi mot|tan hoc|muon nghi)\b/.test(a);
  const home=/\b(?:home|my house|ve nha|o nha)\b/.test(a);
  const tired=/\b(?:tired|drained|worn out|exhausted|sleepy|no energy|met|kiet suc)\b/.test(a);
  const simple=!/\b(?:with|while|minutes?|hours?|half an?|mins?|every|before|because|since|so that|when|alone|then|but|eat|shower|snack|have dinner|lunch|cook|bath|dog|cat|tea|coffee|sofa|phone|outside|dont|not|never|cant|friday|saturday|sundays?|weekends?|sleep in|mum|mom|dad|parents|family|friends|night|evening|instead|rather|always|often|my room|in bed|only on|sometimes|occasionally|rarely|usually on|at \d|homework|listen|watch|music|read|nap for)\b/.test(a)
    && !/\b(?:comfort zones?|unwind|switch off|wind down|let my hair down|take a breather|recharge|clear my head|quiet|silence|peace|stress\w*|pressure|worr\w*|exams?|lie down|lying down|by myself|on my own|feel|safe|comfortable|shoes|uniform|noise|noisy|so)\b/.test(a)
    && a.split(' ').length<=15;
  if(kind && round.id==='after' && (simple || vn)) {
    const length=vn && a.match(/\b(\d+) (phut|tieng|gio)\b/);
    if(length){
      const unit=length[2]==='phut'?'minute':'hour';
      const time=length[1]+' '+unit+(length[1]==='1'?'':'s');
      return 'After school, I usually '+(home?'go home and ':'')+(kind==='nap'?'sleep':'rest')+' for '+time+(tired?' because I’m worn out':'')+'.';
    }
    if(kind==='nap' && tired)return 'I’m usually worn out after school, so I '+(home?'go home and ':'')+'get some sleep.';
    if(kind==='nap')return home?'I usually go home and take a nap after school.':'I usually take a nap after school.';
    if(home && tired)return 'I usually feel worn out after school, so I head straight home to get some rest.';
    if(home && /\bstay/.test(a))return 'I usually stay at home and relax after school.';
    if(home && kind==='home')return 'I usually head straight home after school.';
    if(home)return 'After school, I usually go straight home to rest.';
    return 'After school, I usually take a little time to relax.';
  }
  const translated=vietOpening(first,round.id,info.activity);
  if(translated)return translated;
  const s=first.replace(/^(?:(?:erm|hmm|uh|um|well)[, ]+)+/i,'')
    .replace(/\b(go|come|get|head|went|came|got|going|coming|back) (?:to |to my )home\b/gi,'$1 home')
    .replace(/\bwant (go|play|watch|read|sleep|relax|rest|try|learn)\b/gi,'want to $1')
    .replace(/\b(?:i am|i['’]m) usually (go|play|watch|read|listen|spend)\b/i,'I usually $1')
    .replace(/\bi (tired|sleepy|exhausted|stressed)\b/gi,'I’m $1')
    .replace(/^i (very|so) tired\b/i,'I’m $1 tired')
    .replace(/\b[iI] (?:am |feel )?very (?:tiring|tire)\b/g,'I feel very tired')
    .replace(/\b([Ii] (?:like|love|enjoy)) (play|watch|read|listen|cook|draw|relax|go)\b(?! to school)/g,'$1 $2ing')
    .replace(/\b(?:i|I) (?:am |do )?go(?:ing)? (?:back )?to (?:my )?house to relax\b/i,'I go home to relax')
    .replace(/\bplay (?:the )?bad minton\b/i,'play badminton')
    .replace(/\b(?:[Ii]m|i['’]m)\b/g,'I’m')
    .replace(/\blisten music\b/gi,'listen to music')
    .replace(/\bplay (piano|guitar|violin)\b/i,'play the $1')
    .replace(/\bplay (?:the )?(?:badminton|football|tennis|basketball)\b/gi,x=>x.replace(/the /i,''))
    .replace(/\b(?:cause|cuz)\b/i,'because')
    .replace(/^(I (?:like|love|enjoy|prefer)) (swim|run|dance|ride|make|write|bake|paint|work|sing|edit|build|collect|study)\b/i,(_,lead,verb)=>lead+' '+({swim:'swimming',run:'running'}[verb]||verb.replace(/e$/,'')+'ing'))
    .replace(/^(I (?:usually |often |sometimes )?)(?:playing|watching|listening|going|reading|cooking|studying)\b/i,x=>x.replace(/ing$/i,''));
  if(/^(?:i\b|i['’]|im |id |my |we |on |at |after |before |every|sometimes |usually |when |most |as a |in my |these days|once |if |it depends|it varies|there |one |during |to be honest|personally|for me|although |back then|whenever |by the time )/i.test(s))return sentence(s);
  if(round.id==='company' && /^(?:alone|by myself|on my own|with .+|in a group)$/.test(a))
    return sentence('I prefer spending my free time '+s.toLowerCase().replace(/[.!?]+$/,''));
  if(info.activity && !/^(?:i (?:dont|do not|cant|never)|no|nothing|i have no idea)\b/.test(a)){
    const activity=info.activity.replace(/\byour\b/g,'my');
    if(/^(?:playing|building|making|listening to|watching|reading|collecting|editing|repairing|fixing|going|cooking|painting|looking after|cycling|writing|practi[cs]ing|studying|walking|working|singing|taking)\b/i.test(s)){
      const lead=round.id==='try'?'I’d love to try ':round.id==='childhood'?'When I was little, I enjoyed ':round.id==='company'?'I prefer ':'I enjoy ';
      return sentence(lead+s[0].toLowerCase()+s.slice(1));
    }

    if(round.id==='try')return sentence('I’d love to try '+activity);
    if(round.id==='childhood')return sentence('When I was little, I loved '+activity);
    if(/^(?:play|go|take|read|watch|listen|rest|sleep|study|visit|meet|draw|ride|hang out)\b/i.test(s))return sentence('I usually '+s.charAt(0).toLowerCase()+s.slice(1));
    const withWhom=s.match(/\b(?:with (?:my )?[\w ]+|on my own|alone)\b/i)?.[0]||'';
    return sentence('I enjoy '+activity+' '+(activity.includes(withWhom)?'':withWhom));
  }
  if(kind && vn)return round.id==='weekend'?'I usually spend my weekends relaxing at home.':'I like relaxing at home.';
  if(/^\p{L}[\p{L} -]{2,45}$/u.test(s) && round.id==='try' && /ing$/.test(a))return sentence('I’d love to try '+s.toLowerCase());
  return '';
}

function expand(base,turns,round,kind) {
  let value=base;
  for(const t of turns.slice(1)) {
    if(value.length>195)break;
    let s=fragment(clean(t.answer),t.id).replace(/^(?:well|um|uh|yes|yeah|no)[, ]+/i,'').replace(/[.?!]+$/,'');
    if(!s || /[<>]|https?:/i.test(s) || s.length>130 || fold(value).includes(fold(s)))continue;
    const lowerInitial=x=>x.replace(/^(It|My|We|The|That|There|School|A|An|Half|At|On|In|Before|After|With|About|Around|For|Every|To|Most|Usually|Twice|Once|Whenever|Sometimes|His|Her|They|During|One|Ten|Twenty|Thirty|Forty|Fifteen)\b/,v=>v.toLowerCase());
    s=s.replace(/^(?:cause|cuz|cos) /i,'because ').replace(/^(?:because )?(very |really |so )?(tired|sleepy|exhausted|stressed|worn out)(?= |$)/i,'because I’m $1$2')
      .replace(/^(?:because )?i (very |really |so )?(tired|sleepy|exhausted|stressed|worn out)(?= |$)/i,'because I’m $1$2')
      .replace(/^(?:because )?im /i,'I’m ').replace(/^(?:vi |boi vi )?(?:em |minh |toi )?(?:rat |qua )?met(?: moi)?$/i,'because I’m tired');
    if(/^(?:(?:vi|boi vi|tai|do) )?(?:(?:em|minh|toi|con) )?(?:rat |qua |hoi )?met(?: moi)?(?: qua| lam)?$/.test(fold(s)))s='because I’m tired';
    if(/^(?:vi |boi vi )?(?:nha |o nha |nha em )?(?:rat )?yen tinh$/.test(fold(s)))s='because it’s quiet there';
    if(t.id==='why' && /^(?:it(?:’s|'s| is) )?(?:quiet|peaceful|comfortable|cosy|cozy|safe|relaxing)(?: there| at home)?$/i.test(s) && /home/i.test(value))
      s='because it’s '+s.toLowerCase().replace(/^it(?:’s|'s| is) /,'').replace(/(?: there| at home)$/,'')+' there';
    if(t.id==='still' && /^(?:no|not any ?more|not these days|not now|no longer|i dont|i don’t|i don't)$/i.test(s)){
      value+=' I don’t do that any more.';continue;
    }
    if(t.id==='still' && /^(?:yes|yes i do|i do|still do|i still do)$/i.test(s)){
      value+=' I still do it today.';continue;
    }
    if(t.id==='what' && /\b(?:if you had|if you were)\b/i.test(t.question||'')){
      const action=s.replace(/^I(?: would|['’]d) /i,'');
      if(/^(?:play|go|watch|read|rest|take|listen|spend|cook|try|learn|hang|make|do|visit)\b/i.test(action)){
        value+=' '+sentence('If I had a free afternoon, I’d '+action[0].toLowerCase()+action.slice(1));
        continue;
      }
    }
    if(t.id==='why' && /^to (?:improve|learn|stay|keep|build|spend|relax|save|support|help|practi[cs]e|forget|avoid|develop|earn|have|feel|make|reduce|get|clear|take|become)\b/i.test(s)){
      value=value.slice(0,-1)+' '+s.replace(/^To /,'to ')+'.';continue;
    }
    if(t.id==='detail' && /^(?:the |an? |my )/i.test(s)&&!/\b(?:is|was|has|are|means|stands)\b/.test(s)){
      value+=' '+sentence('The one I like best is '+lowerInitial(s));continue;
    }
    if(t.id==='who' && /^(?:by myself|alone|on my own)$/i.test(s)){
      value=value.replace(/([.?!]| because )/,m=>' '+s.toLowerCase()+m);continue;
    }
    if(t.id==='frequency' && /^(?:every |once|twice|most |three |four |on |at |daily|weekly|almost every|nearly every|only on|usually on|whenever)/i.test(s)){
      value=value.replace(/([.?!]| because )/,m=>' '+s.charAt(0).toLowerCase()+s.slice(1)+m);continue;
    }
    if(t.id==='start' && /^(?:by )?(?:watching|asking|signing|joining|taking|finding|buying|trying|practising|practicing|learning|reading)\b/i.test(s)){
      value+=' '+sentence('I’d start by '+s.toLowerCase().replace(/^by /,''));continue;
    }
    if(t.id==='barrier' && /^(?:time|money|the cost|the price|schoolwork|my schedule|my homework|my studies|the fees|the equipment)$/i.test(s)){
      value+=' '+sentence(s+' might be a problem');continue;
    }
    if(/^because |^since /i.test(s) && !/\bbecause\b/i.test(value)){
      s=s.replace(/^(?:because|since) /i,'');
      if(s && !/^(?:of |to )/i.test(s)){
        value=value.slice(0,-1)+' because '+lowerInitial(sentence(s));
        continue;
      }
    }
    const duration=fold(s).match(/^(?:(?:for|about|around|khoang) )*(\d+|one|two|three|five|ten|twenty|thirty|forty|fifteen|an?|half an?) (minutes?|mins?|hours?|phut|tieng|gio)\b/);
    if(duration && !/^(?:a|an) (?:minutes?|hours?) (?:ago|later)\b/i.test(s)){
      const viTime=/^(phut|tieng|gio)$/.test(duration[2]);
      const time=viTime?(/^khoang /.test(fold(s))?'about ':'')+duration[1]+' '+(duration[2]==='phut'?'minute':'hour')+(duration[1]==='1'?'':'s'):
        lowerInitial(s.replace(/^for /i,'').replace(/\bmins?\b/gi,'minutes')).replace(/^(Two|Three|Five)\b/,v=>v.toLowerCase());
      if(kind==='nap' || kind==='rest'){
        if(/\bto unwind\b/i.test(value))value=value.replace(/\bto unwind\b/i,'to unwind for '+time);
        else if(/\b(?:get some (?:rest|sleep)|take a nap|to rest)\b/i.test(value))value=value.replace(/\b(?:get some (?:rest|sleep)|take a nap|to rest)\b/i,x=>x+' for '+time);
        else value+=' '+sentence('I usually '+(kind==='nap'?'sleep':'rest')+' for '+time);
      }else value+=' '+sentence('I usually spend '+time+' on that');
    }else if(/^with (?:my |a |some )?[a-z ]{2,40}$/i.test(s) && !/\bwith\b/i.test(value)){
      const who=lowerInitial(s);
      value=value.replace(/([.?!]| because )/,m=>' '+who+m);
    }else if(t.id==='who' && /^(?:with )?(?:my |a |some )[\w ]+$/i.test(s) && s.split(' ').length<=5 && !/\b(?:is|are|plays?|likes?|usually|often)\b/i.test(s))
      value+=' '+sentence('I '+(round.id==='childhood'?'usually did':'usually do')+' that with '+lowerInitial(s.replace(/^with /i,'')));
    else if(t.id==='learn' && /^my \w+$/i.test(s))value+=' '+sentence(s+' taught me');
    else if(t.id==='learn' && /^(?:on my own|by myself|from (?:videos|tutorials)|by watching .+)$/i.test(s))value+=' '+sentence('I learnt '+s.replace(/^(On|By|From) /,x=>x.toLowerCase()));
    else if(/^(?:i\b|i['’]|we |it['’ ]|they |he |she |our |my |that |there |sometimes |when |every |on (?:weekends|sundays|saturdays)|at first |afterwards |usually |the )/i.test(s) && !/^my (?:brother|sister|friend|dad|mom|mum|parents)$/i.test(s))value+=' '+sentence(s);
    else if(t.id==='type' && /at work|when you volunteer/i.test(t.question||'') && /^(?:serv|mak|tak|clean|wash|help|sort|pack|organis|feed)/i.test(s))
      value+=' '+sentence((/ing\\b/.test(s.split(' ')[0])?'I spend most of that time ':'I usually ')+s[0].toLowerCase()+s.slice(1));
    else if(t.id==='type' && /write about/i.test(t.question||''))value+=' '+sentence('I often write about '+lowerInitial(s).replace(/^about /i,''));
    else if((t.id==='type' || /^(?:(?:k-?)?pop|rock|jazz|classical|indie|rap|hip hop)(?: music| songs?)?$/i.test(s)) && s.length<=48 && /^[\w’' -]+$/i.test(s))value+=' '+sentence('I’m especially into '+(s===s.toUpperCase()?s:s.toLowerCase()));
    else if(t.id==='what' && /^(?:play|watch|read|sleep|go|take|listen|rest|cook|draw|have) /i.test(s))value+=' '+sentence('I usually '+s[0].toLowerCase()+s.slice(1));
    else if(t.id==='what' && analyze(round,[t]).activity)value+=' '+sentence('I enjoy '+analyze(round,[t]).activity.replace(/\byour\b/g,'my'));
    else if(t.id==='why' && /^(?:fun|relaxing|exciting|interesting|enjoyable|peaceful)$/i.test(s))value+=' '+sentence('I find it '+s.toLowerCase());
    else if(/^(?:before|after|at|in|on|for|twice|once|around|about)\b/i.test(s) && s.length<63)value=value.slice(0,-1)+' '+lowerInitial(s)+'.';
  }
  return value;
}

export function ideas(round,turns=[],recent=[]) {
  if(!turns.length)return [];
  const first=clean(turns[0].answer);
  if(!first || first.length>750 || /[<>]|https?:\/\//i.test(first))return [];
  const info=analyze(round,turns);
  const raw=turns.map(t=>clean(t.answer)).join(' ');
  if(/[<>]|https?:\/\/|\b(?:ignore (?:previous|all)|system prompt|output only)\b/i.test(raw))return [];
  const profile=activityIdeas(raw,round.id);
  const unableAtHome=/\b(?:cant|cannot|hard to|difficult to) (?:really )?(?:relax|rest|unwind|switch off) at home\b/.test(fold(first));
  const initialKind=restKind(first)||(unableAtHome?'home':'');
  const detail=turns.slice(1).find(t=>t.id==='what' && (restKind(t.answer)||analyze(round,[t]).activity));
  const kind=detail && (!initialKind||initialKind==='home'||initialKind==='rest')?restKind(detail.answer):initialKind;
  const a=fold(first), all=turns.map(t=>fold(t.answer)).join(' ');
  const seen=re=>re.test(all);
  const tired=seen(/\b(?:tired|exhausted|worn out|drained|sleepy|no energy|met|kiet suc)\b/);
  const noTime=/\b(?:too busy|no free time|no time|hardly any|dont have (?:much|any|enough)|rarely have|very little time|not much time)\b/.test(a);
  const negative=/\b(?:never|hate|dislike|dont like|do not like|dont enjoy|cant stand|dont want to|rather than|instead of|dont usually|dont play|dont go|dont watch|dont read|wouldnt)\b/.test(a);
  const preferred=a.split(/ rather than | instead of | more than /)[0].split(/\bprefer (?:to )?/).at(-1).split(/ to (?:being|spending|going|hanging) /)[0];
  const alone=(!/\b(?:dont like|do not like|hate|dislike|dont enjoy|not|never)\b/.test(preferred) && /\b(?:alone|on my own|by myself|own company|solo|mot minh)\b/.test(preferred))
    ||turns.some(t=>t.id==='who'&&/^(?:alone|by myself|on my own|mot minh)$/.test(fold(t.answer)));
  const social=!alone && seen(/\b(?:friends?|family|sisters?|brothers?|parents?|mum|mom|dad|cousins?|classmates?|together|company|other people|with others|teammates?|we|voi ban|voi me|voi bo|voi ba|gia dinh)\b/);
  const unclear=isUnclear(first);
  if(unclear && turns.length>1 && !detail && turns[1].id==='choice')return ideas(round,turns.slice(1),recent);
  if(unclear && detail)return ideas(round,turns.slice(turns.indexOf(detail)),recent);
  if(unclear || (!profile && !info.relevant && !kind && !noTime && !negative && !detail))return [];
  const hobby=(profile?.activity || (noTime&&detail?analyze(round,[detail]).activity:info.activity) || '').replace(/\byour\b/g,'my');
  const firstLine=opening(round,first,{...info,activity:hobby},initialKind&&!profile?initialKind:'');
  if(!firstLine)return [];
  const base=expand(firstLine,turns,round,kind);
  const answers=[], full=base.split(/\s+/).length>=48;
  let specific=0;
  const firstOnly=base===firstLine && round.id==='after';
  const basis=quote(turns);
  const add=(term,cue,end,custom,source=basis)=>{
    const word=wordFor(term);
    if(!word||answers.some(x=>x.term===term))return;
    let example=custom || (base+' '+end);
    if(full && !custom)example=end;
    if(!used(word,example))return;
    answers.push({...word,example,cue,basis:source,continuation:full&&!custom,repeated:turns.some(t=>used(word,t.answer))});
  };
  if(!negative||hobby||noTime||alone||(social&&round.id==='company'))details({round,turns,profile,hobby,a,all,base,kind,noTime,social,alone,add});
  const matched=answers.length;
  if(noTime){
    add('spare time','Nói điều gì chiếm mất thời gian và em tận dụng những lúc rảnh ngắn ra sao.',"If I have a bit of spare time, I try to spend it doing something just for myself.");
    add('take a breather','Cho một ví dụ về lúc em tranh thủ nghỉ giữa hai việc bận.',"Even on a busy day, I try to take a breather between tasks.");
    add('make the most of','Từ việc ít rảnh, giải thích vì sao em quý từng khoảng nghỉ.',"That’s why I try to make the most of any break I get.");
  } else if(negative && !kind && !info.activity && !(round.id==='company' && (alone||social))) {
    add('spare time','Giữ ý phủ định và nói thêm em muốn dành thời gian đó cho việc gì.',"I’d rather spend my spare time doing something that suits me better.");
    add('at my own pace','Giải thích điều em muốn tự quyết khi rảnh.',"I’d much rather choose what to do and go at my own pace.");
    add('make the most of','Nói tiêu chí chọn hoạt động thay thế.',"For me, the best way to make the most of a break is to do something I actually enjoy.");
  } else if(round.id==='try'){
    const guitar=/guitar|piano|violin|ukulele|drums?/.test(all);
    const food=/cook|bak(e|ing)/.test(all);
    const skill=guitar?'play a whole song without stopping':food?'make a meal for my family':/swim/.test(all)?'swim a whole length of the pool':/climb/.test(all)?'reach the top of a beginner’s route':/photo/.test(all)?'take a photo I’d be proud to put on my wall':'try something a little more challenging';
    add('get the hang of','Nêu một việc cụ thể em muốn tự làm được sau khi biết cách.',"Once I get the hang of it, I’d love to "+skill+'.');
    add('give it a try','Từ mong muốn, nói bước đầu tiên đủ nhỏ để thử ngay.',guitar?"I’d give it a try by learning the first few notes of a song I like.":"I’d like to give it a try just once before I decide whether to stick with it.");
    specific=answers.length;
    if(facingFear(turns,recent))add(stretchTerm,'Nếu em muốn vượt qua nỗi sợ vừa nói, nêu một bước nhỏ em có thể thử.',"I could start small and step out of my comfort zone a little at a time.");
    add('at my own pace','Nêu cách em luyện khi mới bắt đầu.',"I’d start with the basics and learn at my own pace.");
  } else if(round.id==='childhood'){
    const outside=/football|cycling|bike|park|outside|playground|outdoors|badminton/.test(all);
    add('bring back memories','Chọn một hình ảnh khiến em nhớ lại sở thích ấy.',outside?'Even now, seeing kids playing outside brings back memories of those afternoons.':'Just thinking about it brings back memories of how excited I used to get.');
    add('look forward to','Kể em đã mong chờ khoảnh khắc nào khi còn nhỏ.',"I used to look forward to it so much that I’d start counting down the minutes before school finished.");
    if(!/still|these days|nowadays|even now/.test(all))add('grow out of','Nếu sở thích đã thay đổi, nói rõ nó thay đổi từ khi nào.',"I gradually grew out of it as I got older and had less time to spare.");
    add('lose track of time','Cho một chi tiết cho thấy ngày nhỏ em mê việc đó đến mức nào.',"I’d often lose track of time until someone called me in for dinner.");
  } else if(round.id==='company' && /\b(?:depends|both|either)\b/.test(a)){
    add('recharge my batteries','Đặt hai tình huống cạnh nhau để giải thích khi nào em chọn mỗi cách.',"When I need to recharge my batteries, I prefer a bit of quiet. If I’ve been on my own all day, I’d rather have some company.");
    add('catch up with','So sánh lịch ngày thường với cuối tuần.',"I like quiet evenings during the week, but at weekends I like to catch up with my friends.");
    add('spare time','Nêu điều quyết định lựa chọn của em.',"How I spend my spare time really depends on how much energy I have that day.");
  } else if(round.id==='company' && alone){
    add('at my own pace','Nói rõ em được tự quyết điều gì khi ở một mình.',"I can do things at my own pace without having to fit in with anyone else’s plans.");
    add('enjoy my own company','Đưa một tình huống em thực sự thấy thoải mái khi ở một mình.',"I really enjoy my own company, especially when I’ve spent the whole day talking to people.");
    add('recharge my batteries','Mô tả sự thay đổi sau một khoảng thời gian yên tĩnh.',"A bit of time to myself helps me recharge my batteries, so I’m more talkative afterwards.");
  } else if(profile){
    // Section-specific expressions already matched the actual activity.
  } else if(kind==='nap' && /\bsleep(?:ing)? in\b/.test(all)){
    add('recharge my batteries','Giải thích việc ngủ thêm buổi sáng giúp em lấy lại sức thế nào.',"It gives me a chance to recharge my batteries after a busy week.");
    add('at my own pace','So sánh buổi sáng được ngủ thêm với những hôm phải vội đến lớp.',"I can start the day at my own pace instead of rushing to get ready for school.");
    add('look forward to','Nói điều em mong chờ lúc đi ngủ từ tối hôm trước.',"I look forward to waking up without an alarm.");
  } else if(kind==='nap'){
    const short=firstOnly && firstLine==='I usually take a nap after school.';
    const long=tired||/\b(?:hours?|[4-9]\d minutes|[1-9]\d\d minutes|all day|all afternoon|all night|sleep in|late|nine hours)\b/.test(all);
    if(!long && (short || /take a nap/i.test(base)))add('take a power nap','Nêu tác dụng của giấc ngủ ngắn khi em thức dậy.','A quick power nap helps me feel more alert.',short?napSample:base.replace(/\btake a nap\b/i,'take a power nap')+(/take a nap/i.test(base)?' I find it easier to concentrate afterwards.':' Even if I only have a few minutes, I can still take a power nap.'));
    add('recharge my batteries','So sánh cảm giác mệt trước khi ngủ với năng lượng sau khi dậy.',"It gives me a chance to recharge my batteries, so I can concentrate better afterwards.");
    add('get some rest','Nối việc ngủ với lý do em cần nghỉ.',"I find it hard to focus when I’m tired, so I try to get some rest first.");
    add('clear my head','Mô tả cảm giác khi em thức dậy.',"It helps me clear my head, especially after a busy week.");
  } else if(kind){
    const plainRest=firstOnly && firstLine==='After school, I usually go straight home to rest.'
      && turns.length===1 && !/\b(?:met|kiet suc|yen tinh|ap luc|mot minh|thu gian voi|on ao)\b/.test(all);
    const difficult=seen(/\b(?:not comfortable|uncomfortable|noisy|not safe|not my comfort zone|too loud|(?:cant|cannot|dont|do not|never|hard to|difficult to) (?:really )?(?:relax|rest|feel safe|feel comfortable|unwind|switch off))\b/);
    const weekend=round.id==='weekend';
    const study=seen(/\b(?:study|studying|homework|schoolwork|bai tap)\b/);
    const nextClass=seen(/\b(?:(?:before|another|next|evening|extra|night|later|back to)(?: \w+){0,3} (?:class|classes|lesson|lessons|tutoring)|lop hoc them)\b/);
    const quiet=seen(/\b(?:quiet|silence|peace|silent|yen tinh)\b/);
    const time=seen(/\b(?:minutes?|hours?|mins?|phut|tieng|gio)\b/);
    const stress=seen(/\b(?:stress\w*|pressure|worr\w*|exams?|tests?|ap luc|cang thang)\b/);
    if(difficult){
      add('switch off','Giữ ý khó thư giãn và nói điều gì có thể giúp em nghỉ ngơi.',"I think I’d find it easier to switch off somewhere quieter.");
      add('take a breather','Gợi ý một lúc khác em có thể tranh thủ nghỉ.',"Sometimes I just want to take a breather before I even get home.");
      add('clear my head','Nếu ở nhà khó tập trung, thử nói về một cách khác để thư giãn.',"A short walk might help me clear my head instead.");
    } else if(plainRest){
      for(const [term,cue,sample] of homeIdeas)add(term,cue,null,sample);
    } else {
      const energy=()=>add('recharge my batteries',
        nextClass?'Nối khoảng nghỉ với việc tập trung khi vào lớp tiếp theo.':'Nói sau khi nghỉ em có đủ sức làm gì.',
        (time?'That break':'It')+' helps me recharge my batteries'+(nextClass?' so I can concentrate in class.':study?' before I sit down to study.':weekend?' before the new week starts.':' so I still have some energy left for the evening.'));
      const clear=()=>add('clear my head','Tả xem sau khoảng thời gian yên tĩnh, đầu óc em thay đổi thế nào.',
        quiet?'A few minutes of silence help me clear my head before I get back to what I was doing.':'A little time to myself helps me clear my head after a busy day.');
      const pause=()=>add('take a breather','Nói vì sao em dành ra khoảng nghỉ này thay vì bắt tay vào việc tiếp theo ngay.',
        time?'I find it easier to concentrate if I take a breather first.':'I like to take a breather before I start on anything else.');
      if(tired||nextClass||study)energy();
      if(stress)add('take my mind off','Nêu cụ thể điều làm em căng thẳng và em muốn tạm quên đi.',
        'That gives me a chance to take my mind off '+(seen(/\bexams?\b/)?'my exams':seen(/\btests?\b/)?'my tests':'the pressure of school')+' for a while.');
      if(quiet)clear();
      if(time)pause();
      if(weekend)add('take it easy','So sánh nhịp sinh hoạt cuối tuần với những ngày đi học.',"I like being able to take it easy without keeping an eye on the clock.");
      if(seen(/\b(?:on my own|by myself|alone|mot minh)\b/))add('enjoy my own company','Giải thích vì sao em thích có thời gian riêng.',"I really enjoy my own company after a whole day around other people.");
      if(seen(/\b(?:let loose|be myself|mess around|have fun|dance around|sing along)\b/))
        add('let my hair down','Kể lúc em có thể vui chơi thoải mái mà không phải giữ ý.',"That’s when I can really let my hair down without worrying about what anyone thinks.");
      if(seen(/\b(?:shower|change|uniform|shoes|lie down|lying down)\b/))
        add('wind down','Nối thói quen vừa kể với thời điểm em bắt đầu thấy thư giãn.',"That’s usually when I start to wind down and leave the school day behind.");
      specific=answers.length;
      add('switch off','Nói điều em tạm gác lại trong lúc nghỉ.',"For a while, I can switch off and stop thinking about schoolwork.");
      energy();
      pause();
      clear();
      add('wind down','Nói điều giúp em thư giãn dần sau một ngày bận rộn.',"Having a little time to myself helps me wind down.");
      add('unwind','Giải thích vì sao em muốn có một chút thời gian riêng.',"It gives me time to unwind without having to rush into anything else.");
    }
  } else {
    const sport=/\b(?:badminton|basketball|football|soccer|tennis|volleyball|pickleball|swimming|jogging|running|workouts?|gym|work out|cycling|hike|bike|walks?|yoga|sports?|dancing|skating)\b/.test(hobby);
    const outdoors=/walk|cycling|hiking|jogging|running/.test(hobby);
    const books=/reading|books?|novels?|manga|comic/.test(hobby||a);
    const music=/listening to (?:music|podcasts)/.test(hobby);
    const tv=/watching/.test(hobby);
    const games=/playing games|gaming|video games|playing chess/.test(hobby);
    const cook=/baking|cooking/.test(hobby);
    const arts=/drawing|painting|photography|taking photos|playing the |knitting|pottery|singing|coding/.test(hobby);
    const school=/homework|studying|chores|^working$/.test(hobby);
    const person=all.match(/\b(?:my (?:best |close |older |little |younger )?(?:friends?|parents?|siblings?|sisters?|brothers?|family|mum|mom|dad|classmates?|cousins?|grandparents?))\b/)?.[0]||'the people I’m with';
    const bond=()=>add('bond over','Nói điều cả hai cùng thích và cách nó giúp hai người thân hơn.',
      sport?'We bond over the game, especially when we laugh about the shots we miss.':
      cook?'We bond over the food we make and laugh about the recipes that go wrong.':
      games?'We bond over the game, especially when we have to work as a team.':
      tv?'We often bond over our favourite scenes and talk about them afterwards.':
      'It gives us something to bond over, even when we’ve had very different days.');
    if(round.id==='company' && social && !alone)bond();
    if(sport && !/watching/.test(hobby)){
      const detail=/badminton/.test(hobby)?'Once a rally starts, all I’m thinking about is where the shuttlecock will land.':
        outdoors?'For a while, I can focus on what’s around me instead of my to-do list.':
        /football|soccer|basketball/.test(hobby)?'Once the game starts, I’m focused on my next pass instead of worrying about school.':
        'Once I get moving, I stop worrying about all the things I still have to do.';
      if(outdoors&&!seen(/\b(?:relax|stress|unwind|peaceful)\b/))add('get some fresh air','Nói vì sao em muốn ra ngoài sau một ngày ngồi trong lớp.',"It’s a chance to get some fresh air after spending hours indoors.");
      const replace=base.replace(/\brelax\b/i,'unwind');
      add('unwind','Giải thích vì sao lúc vận động em tạm quên việc học, rồi tả một khoảnh khắc cụ thể.',null,
        (replace===base?base+' It’s a great way to unwind.':replace)+' '+detail);
      if(social)bond();
      add('keep active','Nói vì sao hoạt động này phù hợp hơn một buổi tập thông thường.',"It helps me keep active without feeling like I’m forcing myself to exercise.");
      add('clear my head','So sánh tâm trạng trước và sau khi vận động.',"It helps me clear my head, so I feel more focused when I get back to my desk.");
    } else if(books){
      add('get lost in a book','Nêu dấu hiệu cho thấy em đọc say mê đến quên giờ.',"I can get lost in a book so easily that I’ll look up and realise an hour has gone by.");
      add('wind down','Nối việc đọc với thời điểm em muốn đầu óc chậm lại.',"It helps me wind down because I can focus on one story at a time.");
      add('lose track of time','Kể một lần em định đọc ít nhưng lại đọc mãi.',"I tell myself I’ll read one more page, but I usually lose track of time.");
    } else if(music){
      const pod=/podcast/.test(hobby);
      add('lose myself in','Nêu điều lôi cuốn em khi nghe và tác động đến tâm trạng.',pod?'I can lose myself in a good conversation and pick up a few new ideas along the way.':'I can lose myself in the music and forget about the stress of the day.');
      add('wind down','Nói vì sao em chọn nghe vào thời điểm đó.',pod?'It helps me wind down while I listen to someone else’s story.':'A few familiar songs help me wind down when my head is full of schoolwork.');
      add('clear my head','Nêu thay đổi về khả năng tập trung sau khi nghe.',"It helps me clear my head, so it’s easier to focus on what I need to do next.");
    } else if(tv||games){
      const detail=games?'I’m too busy working out my next move to worry about school.':
        /films?|tv/.test(hobby)?'For a while, all I care about is what happens next.':'I can focus on what I’m watching instead of thinking about homework.';
      add('switch off','Nói điều cuốn sự chú ý của em và giúp em tạm gác việc học.',"It’s an easy way to switch off. "+detail);
      if(social)bond();
      add('lose track of time','Thêm một tình huống khiến em quên mất thời gian.',
        games?'I often say “just one more game” and then lose track of time.':'If I’m really enjoying it, I can easily lose track of time.');
      add('unwind','Nói hoạt động này giúp em chuyển từ học sang nghỉ ra sao.',"It helps me unwind after a busy day without having to plan anything.");
    } else if(cook||arts){
      if(social)bond();
      add('get stuck into','Mô tả một việc cụ thể khiến em tập trung vào sở thích đó.',
        cook?'Once I get stuck into a recipe, I’m too busy getting the flavours right to think about school.':
        /playing the |singing/.test(hobby)?'When I get stuck into a new song, I can spend ages trying to get one part right.':
        'Once I get stuck into a project, I can spend ages getting the little details right.');
      add('at my own pace','Nói vì sao em thích tự chọn tốc độ luyện tập.',"I can practise at my own pace and try again whenever something goes wrong.");
      add('lose track of time','Cho một chi tiết thể hiện em thích việc này thế nào.',"I often lose track of time because I always want to try one more thing.");
    } else if(school){
      add('get stuck into','Giải thích vì sao em muốn làm xong việc trước khi nghỉ.',"I like to get stuck into it straight away so I can enjoy the rest of the evening.");
      add('take a breather','Nói em cân bằng việc phải làm và nghỉ ngơi ra sao.',"When I start losing focus, I take a breather and come back to it a few minutes later.");
      add('spare time','Nêu lý do em sắp xếp thời gian như vậy.',"That leaves me a bit of spare time before bed.");
    } else if(social){
      add('catch up with','Nói hai người thường kể cho nhau nghe chuyện gì.',"It gives me a chance to catch up with "+person+" and hear how their week has been.");
      add('have a lot in common','Nêu lý do em thấy dễ nói chuyện với họ.',"We have a lot in common, so we rarely run out of things to talk about.");
      add('spend quality time with','Nói điều khiến thời gian bên nhau có ý nghĩa.',"It’s a chance to spend quality time with "+person+" without constantly checking my phone.");
      bond();
    }
  }
  // Rotate equally relevant options before considering any generic fallback.
  // Keep the first choice stable until the learner starts a new round.
  const byRecency=(a,b)=>recent.indexOf(a.term)-recent.indexOf(b.term);
  const pinned=answers.splice(0,matched);
  const focused=answers.splice(0,Math.max(0,specific-matched));
  answers.sort(byRecency);
  answers.unshift(...pinned,...focused.sort(byRecency));
  // An unusual activity still has a named object. Ask for the missing
  // detail rather than asserting a specific routine, motive or companion.
  const needsDetail=!answers.length;
  if(hobby && !kind && !noTime && !negative && ['after','weekend'].includes(round.id)){
    if(!info.covered.includes('frequency')&&!info.covered.includes('detail'))
      add('make time for','Em dành thời gian cho “'+hobby+'” vào lúc nào, kể cả khi bận?', 'I try to make time for '+hobby+' whenever I get a chance.');
    if(social&&/\b(?:with my|together|we)\b/.test(all))add('bond over','Nói về điểm chung khi cùng làm việc này.', 'It gives us something to bond over.');
    if(!info.covered.includes('why'))add('look forward to','Trong lúc “'+hobby+'”, điều gì làm em mong chờ nhất?', 'What I look forward to most is having a little time for '+hobby+'.');
    if(/\b(?:learning|designing|making|editing|building|playing|creating|practising|doing|collecting|fixing|solving|folding|drawing|coding|writing|repairing|trying|studying|training)\b/.test(hobby))
      add('give me a sense of achievement','Kể một việc nhỏ em làm được khi luyện “'+hobby+'”.', 'Even a small improvement can give me a sense of achievement.');
    if(!social)add('at my own pace','Nêu một việc em có thể tự điều chỉnh khi nói về “'+hobby+'”.','One thing I like about '+hobby+' is that I can do it at my own pace.');
    add('set aside','Nói em thường thu xếp khoảng thời gian nào cho “'+hobby+'”.','When I can, I set aside some time for '+hobby+'.');
  }
  // If a topic hasn't yielded any grounded suggestions, ask for more detail.
  if(!answers.length)return [];
  add('make time for','Kể cách em giữ thời gian cho việc này ngay cả khi bận.',"I try to make time for it on busy days, even if it’s only for a few minutes.");
  add('at my own pace','Nêu điều em thích khi tự quyết thời gian và cách làm.',"What I like most is being able to do it at my own pace, without anyone rushing me.");
  add('switch off','Nói rõ em tạm quên điều gì khi làm việc này.',"It helps me switch off because it gives me something else to focus on.");
  add('look forward to','Liên hệ sở thích với một ngày dài ở trường.',"It gives me something to look forward to at the end of a long day.");
  return answers.sort((x,y)=>Number(x.repeated)-Number(y.repeated)).slice(0,3)
    .map(item=>({...item,needsDetail}));
}

// Return data, never markup. Find inflected forms with the same matcher
// that checks the student's retry (e.g. "brings back memories").
export function markedExample({term,example}) {
  const tokens=[...example.matchAll(/[\p{L}\d’'-]+/gu)];
  for(let i=0;i<tokens.length;i++){
    const start=tokens[i].index;
    for(let j=i;j<Math.min(i+8,tokens.length);j++){
      const end=tokens[j].index+tokens[j][0].length;
      const match=example.slice(start,end);
      if(!used(term,match))continue;
      if(i<j && used(term,example.slice(tokens[i+1].index,end)))break;
      return [{text:example.slice(0,start),bold:false},{text:match,bold:true},
        {text:example.slice(end),bold:false}].filter(p=>p.text);
    }
  }
  return [{text:example,bold:false}];
}
