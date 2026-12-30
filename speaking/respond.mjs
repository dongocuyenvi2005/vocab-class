// Each option needs evidence in the learner's own words. Replaying a prompt
// never promotes a less relevant term. Only a change in meaning should do so.
import {personal} from './personal.mjs?v=7';
import {materials,fold} from './materials.mjs?v=7';
import {probes} from './probes.mjs?v=7';
import {wordFor,used} from './words.mjs?v=7';
import {ideas as catalogue} from './develop.mjs?v=7';
import {isUnclear,analyze,nextFollowup} from './coach.mjs?v=6';
import {quote} from './context.mjs?v=6';

const sources={STUDY:'Study',DREAM:'Dream Job',FAMILY:'Family & Friends',HOBBY:'Hobby',MUSIC:'Music',
  WEATHER:'Weather',HOMETOWN:'Hometown',ADVERTISEMENT:'Advertisement',MEMORY:'Memory'};
const clean=s=>s.trim().replace(/\s+/g,' ');
const capital=s=>s.replace(/^[a-z]/,c=>c.toUpperCase());
const end=s=>/[.!?]$/.test(s)?s:s+'.';
const reason=/\b(?:because|so that|so i|in order to|to|helps? me|vi|giup|de)\b/;
const unsafe=/[<>]|https?:\/\/|\b(?:ignore (?:previous|all)|system prompt|output only)\b/i;
const denial=/\b(?:not(?! only\b)|never|no longer|dont|doesnt|didnt|cant|cannot|couldnt|wouldnt|isnt|arent|wasnt|werent|hate|dislike|rather than|instead of|khong|chang|chua|ghet)\b/;
const foreignSubject=/^(?:(?:my|our) (?:best |older |younger )?(?:friends?|brothers?|sisters?|classmates?|dad|mum|parents?)|he|she|they)\b/;
const local=[
  ['do my share',/\b(?:look after my (?:younger |little )?(?:brother|sister)|help (?:my )?(?:mom|mother|dad|father|mum|parents) (?:with|cook|prepare|clean|wash|do)|help out at home|do (?:the |my )?(?:housework|chores)|phu (?:ba|me)|trong em|lam viec nha)\b/,/\bdo my part (?:at home|around the house)\b/i,'do my share at home','Em phụ trách phần việc nào ở nhà, và việc đó giúp gia đình ra sao?'],
  ['get better at',/\b(?:improve my (?:english|pronunciation|listening|speaking|reading|writing|maths?|japanese|french|spanish)|practi[cs]e my (?:english|listening|speaking)|cai thien (?:tieng anh|ky nang nghe))\b/,/\bimprove my (English|listening|speaking|reading|writing|maths?|Japanese|French|Spanish)\b(?! (?:skills?|score|test|exam|grammar|level|pronunciation))/i,'get better at $1','Chi tiết nào cho em biết mình đã tiến bộ so với trước?'],
  ['earn my own money',/\b(?:earn (?:some |a little |extra )?money|make (?:some |a little |extra )?money|sell (?:the|my|them)|kiem (?:them )?tien)\b/,/\b(?:earn|make) money (?:for myself|on my own)\b/i,'earn my own money','Nếu em tự kiếm được tiền, em muốn dùng khoản đó vào việc gì?'],
  ['put together',/\b(?:make|build|assemble) (?:a |some )?(?:bracelets?|presents?|gifts?|models?|scrapbooks?|robots?|computers?|photo albums?)\b/,/\bassemble (a (?:gift|present|model|robot|computer))\b/i,'put together $1','Em chọn chi tiết nào khi làm món đồ ấy, và vì sao?'],
  ['put into practice',/\b(?:use|apply|try out) what i (?:learn|learned|learnt|study)\b/,/\b(?:use|apply) (what I (?:learn|learned|learnt|study))\b/i,'put $1 into practice','Kiến thức nào tỏ ra hữu ích khi em thực hiện việc này?'],
  ['have a proper chat',/\b(?:gossip(?:ing)?|have a (?:good|long) talk|chat (?:for hours|about our day)|tam su|tam chuyen)\b/,/\bhave a good talk\b/i,'have a proper chat','Gần đây có chuyện gì mà em muốn ngồi nói cho hết với người ấy?'],
  ['capture a moment',/\b(?:capture|record|save|keep) (?:a |the |special |precious |those )?(?:moments?|memories)|luu giu khoanh khac\b/,/\brecord a moment\b/i,'capture a moment','Trong kỷ niệm ấy, em muốn lưu giữ chi tiết nào nhất?'],
  ['take my mind off',/\b(?:forget (?:about )?my (?:worries|problems|troubles|stress)|quen di ap luc)\b/,/\bforget (?:about )?(my (?:worries|problems|troubles|stress))\b/i,'take my mind off $1','Lúc ấy, em tập trung vào điều gì đến mức quên đi nỗi lo?'],
  ['have some time to myself',/\b(?:prefer to be alone|need (?:some )?time alone|want (?:some )?time alone|prefer spending my free time on my own)\b/,/\b(?:prefer to be alone|prefer spending my free time on my own)\b/i,'prefer to have some time to myself','Lúc nào trong ngày em thấy cần khoảng thời gian riêng nhất?'],
  ['get the hang of',/\b(?:learn (?:how )?to|muon hoc cach)\b/,/\blearn (?:how )?to play\b/i,'get the hang of playing','Bước nào em nghĩ sẽ cần luyện nhiều lần mới quen?'],
  ['keep in touch',/\b(?:to (?:chat|talk) (?:to|with) my (?:friends?|family)|we live far apart|we live far away|stay in contact|stay in touch|giu lien lac)\b/,/\bstay in (?:contact|touch)\b/i,'keep in touch','Gần đây em và người ấy thường chia sẻ chuyện gì?'],
  ['unwind',/\b(?:relax|thu gian)\b/,/\brelax\b/i,'unwind','Sau khi thư giãn, em thấy điều gì thay đổi rõ nhất?'],
  ['get some rest',/\b(?:rest|nghi ngoi)\b/,/\brest(?=[,.!?]|$| (?:for|after|when|before|until|because|at)\b)/i,'get some rest','Em thấy thế nào sau khi nghỉ?'],
  ['clear my head',/\b(?:think (?:more )?clearly|clear my mind|time to think|dau oc thu thai)\b/,/\bclear my mind\b/i,'clear my head','Sau khi có thời gian suy nghĩ, em nhìn vấn đề nào rõ hơn?'],
  ['stay in shape',/\b(?:stay fit|keep fit|stay healthy|keep healthy|giu dang|giu suc khoe)\b/,/\b(?:stay|keep) fit\b/i,'stay in shape','Dấu hiệu nào cho em biết mình vẫn giữ được thể lực?'],
  ['bring back memories',/\breminds? me of (?:my|our|when|the time)\b/,/\bremind(s?) me of\b/i,'bring$1 back memories of','Chi tiết nào làm em nhớ đến người hoặc khoảng thời gian ấy?'],
  ['spend quality time with',/\bspend (?:some |more )?(?:meaningful |uninterrupted )time with (?:my|our|family|friends)\b/,/\bspend (?:meaningful |uninterrupted )time with\b/i,'spend quality time with','Trong khoảng thời gian bên nhau, em trân trọng nhất khoảnh khắc nào?'],
  ['lift my mood',/\b(?:cheers? me up|makes? me feel happier|puts? me in a better mood|giup em vui hon)\b/,/\b(?:cheer(s?) me up|make(s?) me feel happier|put(s?) me in a better mood)\b/i,'lift$1$2$3 my mood','Điều gì ở hoạt động ấy khiến tâm trạng em thay đổi?'],
  ['pick up new words',/\blearn (?:some )?new (?:english )?words|(?:improve|expand|build) my (?:english )?vocabulary\b/,/\blearn (?:some )?new words\b/i,'pick up new words','Em còn nhớ từ nào đã học được theo cách đó và lần em dùng nó không?'],
  ['sleep in',/\b(?:wake up late|ngu nuong)\b/,/\bwake up late\b/i,'sleep in','Hôm đó lịch sinh hoạt của em thay đổi thế nào?'],
  ['binge-watch',/\bwatch (?:several|many|\w+) episodes (?:in a row|at once)\b/,/\bwatch ((?:several|many|\w+) episodes) (?:in a row|at once)\b/i,'binge-watch $1','Điều gì khiến em muốn xem tiếp ngay tập sau?'],
  ['enjoy my own company',/\b(?:i (?:like|enjoy) being alone|thich o mot minh)\b/,/\bI (?:like|enjoy) being alone\b/i,'I enjoy my own company','Khi ở một mình, em thích nhất khoảng thời gian nào?'],
  ['set aside',/\b(?:reserve|save) (?:some |a little )?time for\b/,/\b(?:reserve|save) ((?:some |a little )?time for)\b/i,'set aside $1','Em thường dành khoảng thời gian ấy vào lúc nào trong ngày?'],
  ['give it a go',/\btry it (?:out|once)\b/,/\btry it (?:out|once)\b/i,'give it a go','Em muốn thử phần nào trước tiên?']
].map(([term,match,re,to,cue])=>({term,match,edits:[[re,to]],cue,priority:1}));
const rules=[...materials,...personal,...local];

// Retain spans to avoid replacing an earlier, negated occurrence of the
// same word. Also keep together phrases like "so I don't get distracted".
function clauses(turns){
  const result=[];
  for(const [index,t] of turns.entries()){
    const answer=t.answer;
    const delim=/[.,!?;:\n]+|\b(?:but|whereas|instead of|rather than|nhưng|and (?=(?:I|we|my|it|she|he|they)\b))\b/gi;
    let offset=0,contrary=false;
    for(const part of [...answer.matchAll(delim),{index:answer.length,0:''}]){
      const raw=answer.slice(offset,part.index),text=fold(raw);
      if(text && !contrary && !isUnclear(raw))result.push({index,raw,text,offset});
      offset=part.index+part[0].length;
      contrary=/^(?:instead of|rather than)$/i.test(part[0]);
    }
  }
  return result;
}
function rejected(part,m,e){
  const left=part.text.slice(0,m.index);
  if(e.term!=='a heavy workload'&&/^(?:i|we) (?:dont|do not|never|hate|dislike)\b/.test(left)&&!/\b(?:so i|so we)\b/.test(left))return true;
  if(denial.test(left.split(/\b(?:because|so|since|although|though|vi)\b/).at(-1)))return true;
  if(denial.test(m[0]) && !/\b(?:dont get distracted|do not get distracted|cant get|missed|didnt understand|did not understand|khong bi|khong nho|cant remember|can hardly|cannot remember)\b/.test(m[0]))return true;
  if(foreignSubject.test(part.text) && !/\b(?:i|me|we|us)\b/.test(part.text))return true;
  if(e.term==='out of obligation'&&/\b(?:have to (?:practise|practice|do chores|look after|help|work))\b/.test(m[0])&&!/\b(?:forced|no choice|obliged)\b/.test(part.text))return true;
  if(e.term==='unwind'&&/\b(?:relax my|relax the|relax your|relax his|relax her)\b/.test(part.text))return true;
  if(e.term==='feel worn out'&&/\b(?:tired of|drained (?:the|a|my))\b/.test(part.text))return true;
  if(e.term==='a regular part of my routine' && (reason.test(part.text)||/\b(?:hardly|rarely|dont|was|used to|last|would|want|if)\b/.test(part.text)))return true;
  if(e.term==='get home' && /\b(?:want to|wish|rather|try to|homework)\b/.test(part.text))return true;
  if(e.term==='get some sleep' && /\b(?:cant|unable|hard|difficult|trouble|struggle|impossible|try) (?:to |getting to )?sleep\b/.test(part.text))return true;
  if(e.term==='a low-cost hobby' && /\b(?:ticket|bus|fare|food|restaurant|transport|price of|buy|bought)\b/.test(part.text))return true;
  if(e.term==='get to know' && /^(?:learn more about (?:my|our))$/.test(m[0])&&!/\b(?:friends?|classmates?|family|parents?|teammates?|teacher|neighbou?rs?)\b/.test(part.text))return true;
  if(e.term==='get some rest' && (/\b(?:the|a|my|some|of) $/.test(left)||/\brest of\b/.test(part.text)))return true;
  if(e.term==='sleep in' && /\b(?:accidentally|alarm|late for)\b/.test(part.text))return true;
  return false;
}
function rewrite(e,part,turns){
  // All edits act on the original learner text. Never append a catalogue
  // continuation, even if it sounds plausible for that hobby.
  const answer=turns[part.index].answer;
  for(const [re,to] of e.edits||[]){
    const offset=part.offset+part.raw.search(/\S/);
    const hit=re.exec(answer.slice(offset));
    if(!hit || hit.index>=part.raw.length || hit.index+hit[0].length>part.raw.length+1)continue;
    let changed=answer.slice(offset).replace(re,to);
    if(offset&&/[.!?]\s*$/.test(answer.slice(0,offset)))changed=capital(changed);
    const next=answer.slice(0,offset)+changed;
    if(next===answer || !used(e.term,next))continue;
    const lines=turns.map((t,i)=>clean(i===part.index?next:t.answer));
    let sentence='';
    for(const [i,line] of lines.entries()){
      if(isUnclear(turns[i].answer)||/[^\x00-\x7f‘’“”–—…éïáóüñç]/i.test(line))continue;
      if(!sentence){
        if(!/^(?:i\b|i['’]|we\b|my\b|a love of\b|before\b|after\b|when\b|every\b|on\b|at\b|sometimes\b|in\b|as\b|even\b|if\b|reading\b|everyone\b|[a-z]+ing\b|it\b|the\b|during\b|usually\b|last\b|this\b|most\b|one\b|[a-z]+days?\b)/i.test(line))continue;
        sentence=end(capital(line));
      }else if(/^(?:because|so that|for \d+|with my|to \w+|when I)\b/i.test(line) && !/[?!]$/.test(sentence)){
        const detail=line[0].toLowerCase()+line.slice(1);
        if(/^for \d+/i.test(line)&&/ because /i.test(sentence))sentence=sentence.replace(/ because /i,' '+detail.replace(/\.$/,'')+' because ');
        else sentence=sentence.replace(/\.$/,'')+' '+end(detail);
      }else if(/^(?:I\b|I['’]|we\b|my\b|it\b|that\b|this\b|he\b|she\b|they\b|the\b|when\b)/i.test(line)){
        sentence+=' '+end(capital(line));
      }
    }
    if(used(e.term,sentence)&&sentence.length<=520)return sentence;
  }
  return '';
}
function matches(turns){
  const full=turns.map(t=>t.answer).join(' ');
  const parts=clauses(turns);
  const revision=parts.findLast(p=>/^(?:(?:actually|no|well) )?(?:i (?:meant|mean|was wrong|hate it|dont like it|dont do that|dont enjoy it|prefer)|scratch that|thuc ra|y em la)\b/.test(p.text));
  if(revision)parts.splice(0,parts.indexOf(revision));
  const context=parts.filter(p=>!denial.test(p.text)).map(p=>p.text).join(' ');
  const options=[];
  const plain=fold(full);
  for(const part of parts){
    for(const e of rules){
      if(e.priority===0 && (turns.length>1 || reason.test(plain) || denial.test(plain)))continue;
      if(e.term==='get the hang of' && !/\b(?:learn (?:how )?to (?:ride|play|draw|swim|code|paint|make|bake|cook|do|skate|surf|ski|dance|sing|use|speak|write)|muon hoc cach)\b/.test(part.text))continue;
      const hit=e.match.exec(part.text);
      if(!hit||rejected(part,hit,e))continue;
      if(e.term==='a regular part of my routine'&&!analyze({id:'after'},turns).relevant)continue;
      const scope=part.text+' '+context;
      if(e.context&&!e.context.test(scope))continue;
      if(e.exclude?.test(part.text)||used(e.term,full))continue;
      if(e.term==='a catchy jingle' && !e.context.test(part.text) && /\b(?:pop|songs?|music|playlist)\b/.test(part.text))continue;
      if(e.term==='a catchy tune' && /\b(?:ads?|advert\w*|commercials?)\b/.test(context) && !/\b(?:pop|songs?|music|playlist)\b/.test(part.text))continue;
      const example=revision?.index>0?rewrite(e,{...part,index:part.index-revision.index},turns.slice(revision.index)):rewrite(e,part,turns);
      const basis=quote([{answer:part.raw}],e.match);
      const probe=e.probe||probes[e.term];
      const answered=turns.some(t=>t.id==='probe'&&(t.term===e.term||(probe&&t.question===probe))&&!isUnclear(t.answer));
      const motive=reason.test(part.text.slice(0,hit.index+hit[0].length));
      const weight=part.index*100+(e.priority??2)*10+(example?4:0)+(motive?6:0)+Math.min(2,hit[0].length/16)+part.offset/2000;
      const source=e.source?sources[e.source]+' · tr. '+e.page:'';
      const detail=answered?turns.find(t=>t.id==='probe')?.answer:'';
      let cue=answered?'':e.cue;
      if(e.term==='a sense of accomplishment'&&/\b(?:finish|complete|solve)\b/.test(plain))cue=answered?'':'Phần nào tốn công nhất để em hoàn thành được việc đó?';
      if(e.term==='get home'&&/\b(?:and|then|roi)\b/.test(plain))continue;
      if(e.term==='a creative outlet'&&/\b(?:anger|joy|sadness|fear|frustration|anxiety|noi buon|tuc gian)\b/.test(plain))cue=answered?'':'Em dùng chi tiết nào trong tác phẩm để người khác cảm nhận được điều đó?';
      if(!answered && e.term==='get some rest' && /\b(?:feel better|feel refreshed|less tired)\b/.test(plain))cue='';
      if(!answered && e.term==='feel worn out' && /\b(?:go home|rest|sleep)\b/.test(plain))cue='Sau khi nghỉ, em còn thấy mệt như lúc vừa về nhà không?';
      options.push({...wordFor(e.term),basis,example,cue,source,weight,answered,detail:detail&&!example.includes(detail)?detail:'',generic:e.priority===0,probe,index:part.index});
    }
  }
  const seen=new Set();
  const specific=options.filter(o=>!o.generic);
  return (specific.length?specific:options).sort((a,b)=>b.weight-a.weight).filter(o=>{
    if(!o.basis || seen.has(o.term)||seen.has(o.basis))return false;
    seen.add(o.term);seen.add(o.basis);
    return true;
  });
}
const generic=new Set(['step out of my comfort zone','my comfort zone','at my own pace','look forward to','make time for','set aside','switch off','let my hair down','recharge my batteries','take a breather','wind down','clear my head']);
const usable=turns=>turns.length&&turns.every(t=>typeof t.answer==='string'&&t.answer.length<=1200&&!unsafe.test(t.answer));
export function respond(round,turns=[],recent=[]){
  if(!usable(turns))return [];
  const options=matches(turns);
  if(options.length)return options.slice(0,3);
  const last=turns.at(-1).answer;
  if(isUnclear(last)&&turns.length===1)return [];
  const all=turns.map(t=>t.answer).join(' ');
  const text=fold(all);
  if(denial.test(text)&&!/\b(?:no time|dont have (?:much |any )?(?:time|free time)|no free time|khong co thoi gian)\b/.test(text))return [];
  if(foreignSubject.test(text)&&!/\b(?:i|me|we|us)\b/.test(text))return [];
  // For broad interests, preserve the actual activity in a small paraphrase.
  // A bare statement of routine does not imply enjoyment or a reason.
  const like=/\bI (?:really )?(?:like|enjoy|love) (?!to\b)([a-z]+ing\b[^.!?,;]*|(?:football|soccer|music|badminton|chess|basketball|tennis|films|movies|books|photography|art|anime|video games)\b)/i;
  const hit=like.exec(last);
  const preferred=hit&&!/\b(?:because|as|since|when|although|but)\b/.test(fold(last.slice(0,hit.index)))?hit:null;
  if(preferred&&!used('be into',all)&&turns.length===1&&!/\b(?:because|to improve|in order to|so that)\b/.test(text)){
    return [{...wordFor('be into'),basis:preferred[0],example:end(last.replace(like,'I’m into $1')),
      cue:'Em nhớ chi tiết nào nhất trong lần gần đây em làm việc ấy?',optional:false,source:'Hobby · tr. 1'}];
  }
  // With insufficient evidence, offer one explicitly optional angle, never
  // present made-up details from a sample as the learner's next sentence.
  const pool=catalogue(round,turns,recent);
  const motives=/\b(?:because|so that|since|to (?:feel|talk|meet|save|earn|learn|stay|improve|avoid|enjoy|help|find|keep|forget|make)|vi|boi vi|de)\b/;
  const explicit=motives.test(text)||turns.some(t=>t.id==='why');
  const candidate=pool.find(x=>{
    if(generic.has(x.term)||used(x.term,all)||!x.basis||!all.includes(x.basis))return false;
    if(x.term==='unwind'&&!/\b(?:relax|rest|wind down|thu gian)\b/.test(text))return false;
    if(x.term==='take a power nap'&&!/\b(?:nap|short|quick|brief|chop mat)\b/.test(text))return false;
    if(x.term==='play by ear'&&!/\b(?:ear|without sheet music|hearing|by listening)\b/.test(text))return false;
    if(x.term==='bring back memories'&&round.id!=='childhood'&&!/\b(?:memory|memories|remember|remind)\b/.test(text))return false;
    if(explicit){
      const motive=fold(turns.at(-1).answer).split(motives).at(-1).trim();
      if(!motive.includes(fold(x.basis))||fold(x.basis)===text)return false;
    }
    return true;
  });
  if(!candidate && preferred && turns.length===1 && !used('be into',all)){
    const motive=last.match(/\b(?:because|so that|in order to)\s+([^.!?]+)/i)?.[1];
    if(motive)return [{...wordFor('be into'),basis:preferred[0],example:end(last.replace(like,'I’m into $1')),source:'Hobby · tr. 1',
      cue:'Em có thể kể một lần cụ thể minh họa cho ý “'+motive+'” không?'}];
  }
  if(!candidate)return [];
  if(candidate.term==='bond over')candidate.cue='Việc cùng chơi có giúp em và bạn thân hơn không? Em có thể kể một lần cụ thể.';
  if(candidate.term==='lift my mood')candidate.cue='Tâm trạng của em có khá hơn sau đó không? Nếu có, điều gì đã giúp em?';
  if(candidate.term==='pick up new words')candidate.cue='Nếu em học được từ mới theo cách này, từ nào khiến em nhớ nhất?';
  if(candidate.term==='bring back memories')candidate.cue='Khi nghĩ đến hoạt động hồi nhỏ ấy, em nhớ ra hình ảnh nào đầu tiên?';
  return [{...candidate,example:'',continuation:false,optional:true,needsDetail:false}];
}
export function follow(round,turns=[],skip=[]){
  if(!usable(turns)||turns.length>=4||turns.some(t=>t.id==='probe'))return null;
  const item=matches(turns)[0];
  const fallback=nextFollowup(round,turns,skip);
  const latest=fold(turns.at(-1).answer);
  if(foreignSubject.test(latest)&&!/\b(?:i|me|we|us)\b/.test(latest)){
    return turns.length>1?null:{id:'what',question:round.question||'What do you usually do in your free time?',hint:'Nêu một việc chính em làm trong thời gian rảnh.'};
  }
  if(/\b(?:i hate it|i dislike it|i dont (?:like|enjoy) it)\b/.test(latest)&&!item?.probe){
    return {id:'probe',question:'How would you spend that time if you had a choice?',hint:'Nếu được tự chọn, em muốn làm gì vào lúc đó?'};
  }
  if(round.id==='try'&&item?.probe&&/\b(?:id like|i want|i hope|i would|i plan|muon thu)\b/.test(latest)&&!/\b(?:already|i tried|i used to)\b/.test(latest)){
    if(!fallback)return null;
    if(['a low-cost hobby','start my own business','job security','a stepping stone','for a living'].includes(item.term))return {id:'probe',term:item.term,question:item.probe,hint:item.cue};
    return fallback.id==='why'&&/\bbecause\b/.test(latest)?{id:'start',question:'How would you get started?',hint:'Em sẽ bắt đầu bằng bước nào?'}:fallback;
  }
  if(item?.probe&&item.index===turns.length-1&&!skip.includes('probe')){
    if(item.term==='feel worn out'&&fallback?.id==='time')return fallback;
    if(fallback?.id==='what'&&/^(?:i (?:feel|am)|im) (?:so |very |really )?(?:lonely|exhausted|tired|bored)$/.test(fold(turns.at(-1).answer)))return fallback;
    if(item.term==='boost my concentration'&&/\b(?:finish|complete|get through|do more|faster|more quickly|in less time)\b/.test(fold(turns.at(-1).answer)))return null;
    if(item.term==='feel worn out'&&!fallback&&turns.length>1)return null;
    const {covered}=analyze(round,turns);
    if(covered.length>=4&&!fallback)return null;
    if(/\b(?:for example|for instance|such as|vi du|chang han)\b/.test(fold(turns.at(-1).answer)))return null;
    return {id:'probe',question:item.probe,hint:item.cue,term:item.term};
  }
  if(item?.term==='do my share'&&turns.length===1&&!analyze(round,turns).covered.includes('detail')&&!/\b(?:hour|hours|minutes|phut|tieng)\b/.test(latest))return {id:'probe',term:item.term,question:'How much time do you usually spend on that?',hint:'Em thường dành bao lâu để phụ giúp gia đình?'};
  if(fallback?.id==='why'&&/^Why do you like /.test(fallback.question)){
    const text=fold(turns.map(t=>t.answer).join(' '));
    if(/\b(?:because|in order to|so i can|to (?:talk|meet|save|earn|learn|practice|practise|keep|escape|spend|avoid|help|see|improve))\b/.test(text))return null;
    if(!/\b(?:prefer|enjoy|love|like|favourite|favorite|thich)\b/.test(text)){
      return {...fallback,question:'How do you feel about spending your time that way?',hint:'Nêu cảm nhận thật của em, dù thích hay không.'};
    }
  }
  if(['stay in shape','get better at','pick up new words','put into practice'].includes(item?.term)&&fallback&&item.index===turns.length-1){
    return {id:'probe',term:item.term,question:item.term==='get better at'?probes['sharpen my skills']:'Could you give me an example?',hint:item.cue};
  }
  if(item?.term==='take my mind off'&&fallback&&item.index===turns.length-1)return {id:'probe',term:item.term,question:'What do you find yourself thinking about instead?',hint:item.cue};
  if(item?.term==='unwind'&&fallback&&turns.length===1&&!/\b(?:home|rest)\b/.test(latest))return {id:'probe',term:item.term,question:'How do you usually feel afterwards?',hint:item.cue};
  if(fallback?.id==='learn' && /\b(?:because|so that|helps me|helps us)\b/.test(fold(turns.at(-1).answer)))return {id:'probe',term:item?.term,question:'Could you give me an example?',hint:'Kể một tình huống cụ thể cho lý do em vừa nói.'};
  return fallback;
}
