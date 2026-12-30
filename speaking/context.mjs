// Rank the learner's stated reason and follow-up detail before a broad topic.
// A quoted basis is taken only from their own transcript, never the model.
const plain=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d')
  .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const vn=s=>/\b(?:em|toi|minh|thuong|cung|cau long|doc sach|nghe nhac|xem phim|choi game|nha|di hoc|tap gym|lam them|dap xe|di bo|ve nha|da bong|boi loi|nau an|choi co|ngam sao|ngam chim|quan sat chim|ngam bau troi|lap rap|lam mo hinh|khoa hoc vien tuong|nghe ke|choi dan|tap dan)\b/.test(plain(s))&&!/\b(?:i|im|ive|my|we|usually)\b/.test(plain(s));
const relation=/\b(?:my (?:best |older |younger |little |close |school )?(?:friends?|parents?|family|sisters?|brothers?|cousins?|grandparents?|grandma|grandpa|dad|father|mother|mom|mum|aunt|uncle|classmates?|teammates?)|friends|other people)\b/;
const viPeople=[[/(?:voi|cung) (?:may |cac |nhom )?ban than\b/,'my best friend'],[/(?:voi|cung) (?:may |cac |nhom )?ban\b/,'my friends'],[/(?:voi|cung) (?:bo me|ba me)\b/,'my parents'],[/(?:voi|cung) me\b/,'my mum'],[/(?:voi|cung) (?:bo|ba)\b/,'my dad'],[/(?:voi|cung) (?:anh|em) trai\b/,'my brother'],[/(?:voi|cung) (?:chi|em) gai\b/,'my sister'],[/(?:voi|cung) gia dinh\b/,'my family']];
export function vietOpening(first,id,activity){
  if(!vn(first))return '';
  const a=plain(first);
  if(/\b(?:khong|chang|ghet|chua|ko)\b/.test(a))return '';
  const person=viPeople.find(([re])=>re.test(a))?.[1];
  const alone=/\b(?:mot minh|1 minh)\b/.test(a);
  if(!activity && (id!=='company'||(!person&&!alone)))return '';
  let act=(activity||'spending my free time').replace(/\byour\b/g,'my');
  if(/\bnau (?:com|bua toi|an toi)\b/.test(a))act='cooking dinner';
  if(/\bchoi (?:dien tu|game)\b/.test(a))act='playing video games';
  if(/\btrinh tham\b/.test(a))act=/\bxem phim\b/.test(a)?'watching detective films':'reading detective stories';
  if(/\bkhoa hoc vien tuong\b/.test(a))act=/\bxem phim\b/.test(a)?'watching science fiction films':'reading science fiction';
  if(/\b(?:ngam sao|ngam bau troi)\b/.test(a))act='stargazing';
  if(/\b(?:ngam chim|quan sat chim)\b/.test(a))act='birdwatching';
  if(/\b(?:lap rap|che tao|lam) (?:robot|nguoi may)\b/.test(a))act='building robots';
  if(/\bnhac k ?pop\b/.test(a))act='listening to K-pop';
  if(/\b(?:phim hai)\b/.test(a))act='watching comedies';
  if(/\b(?:boi loi|di boi)\b/.test(a))act='swimming';
  const duration=a.match(/\b(\d+) (phut|tieng)\b/);
  let s={after:'After school, I usually spend some time ',weekend:'At weekends, I enjoy ',company:'I prefer ',childhood:'When I was younger, I loved ',try:'I’d like to try '}[id]+act;
  if(person&&!act.includes(' with '))s+=' with '+person;
  else if(alone)s+=' on my own';
  if(duration)s=s.replace('some time ',duration[1]+' '+(duration[2]==='phut'?'minute':'hour')+(duration[1]==='1'?' ':'s '));
  if(duration && id!=='after')s+=' for '+duration[1]+' '+(duration[2]==='phut'?'minute':'hour')+(duration[1]==='1'?'':'s');
  if(/\b(?:o nha|tai nha|ve nha)\b/.test(a)&&!/home/.test(s))s+=' at home';
  if(/\b(?:troi quang|dem quang may)\b/.test(a))s+=' on clear nights';
  if(/\b(?:giam (?:cang thang|stress)|xa stress|thu gian)\b/.test(a))s+=' to relax';
  else if(/\b(?:hoc|cai thien|luyen) (?:tieng anh|anh van)\b/.test(a))s+=' to improve my English';
  else if(/\b(?:ren luyen suc khoe|khoe hon|giu dang|giu suc khoe|nang cao suc khoe)\b/.test(a))s+=' to keep fit';
  else if(/\b(?:cai thien|luyen|ren luyen|nang cao) (?:ky thuat|ki thuat)\b/.test(a))s+=' to improve my technique';
  return s+'.';
}
export function fragment(text,id){
  const a=plain(text);
  const translations=[
    [/^(?:vi |de |boi vi )?(?:em |minh |toi )?(?:muon |can )?(?:giam stress|xa stress|thu gian|giam cang thang)$/,'because it helps me relax'],
    [/^(?:vi |de )?(?:em |toi |minh )?(?:muon )?(?:hoc|luyen|cai thien) tieng anh$/,'to improve my English'],
    [/^(?:vi |boi vi )?(?:no |em thay )?(?:rat )?vui$/,'because it’s fun'],
    [/^(?:vi |de |boi vi )?(?:em |toi |minh )?(?:muon )?(?:giu dang|giu suc khoe|ren luyen suc khoe|khoe hon)$/,'to keep fit'],
    [/^(?:vi |de |boi vi )?(?:em |toi |minh )?(?:muon )?(?:cai thien|luyen|ren luyen|nang cao) (?:ky thuat|ki thuat)$/,'to improve my technique'],
    [/^(?:vi |boi vi )?(?:em |toi |minh )?(?:cam thay |thay )?(?:rat |hoi )?buon$/,'because I feel sad'],
    [/^(?:mot minh|1 minh)$/,'on my own'],
    [/^cuoi tuan$/,'at weekends'],[/^moi ngay$/,'every day'],
    [/^sau (?:khi tan hoc|gio hoc)$/,'after school'],
    [/^(?:tai|o) nha$/,'at home']
  ];
  if(id==='who')for(const [re,p] of viPeople)if(re.test(a)||re.test('voi '+a))return 'with '+p;
  return translations.find(([pattern])=>pattern.test(a))?.[1]||text;
}

export function quote(turns,match){
  for(const t of [...turns].reverse()){
    const v=t.answer.trim();
    const bits=[...v.matchAll(/[\p{L}\p{N}'’]+/gu)];
    const text=bits.map(b=>plain(b[0])).join(' ');
    const m=match?.exec(text);
    if(!m)continue;
    const words=text.slice(0,m.index).trim().split(' ').filter(Boolean).length;
    const start=bits[words]?.index,end=bits[words+m[0].trim().split(' ').length-1];
    if(start!=null&&end)return v.slice(start,end.index+end[0].length);
  }
  const last=turns.at(-1).answer.trim();
  return last.length<76?last:'';
}

export function details({round,turns,profile,hobby,a,all,base,kind,noTime,social,alone,add}){
  const has=re=>re.test(all);
  const id=round.id;
  const why=turns.find(t=>t.id==='why');
  const after=id==='after'||id==='weekend';
  const person=plain(base).match(relation)?.[0];
  const exact=(term,pattern,cue,end)=>add(term,cue,end,null,quote(turns,pattern));
  const targeted=(re,term,cue,end)=>{if(has(re))exact(term,re,cue,end)};
  const companion=/\b(?:my (?:best |close |older |younger |little )?(?:friends?|mum|mom|dad|father|mother|sister|brother|cousins?|family|parents|grandparents|uncle)|together|friends|ban be|voi ban|voi me|voi bo|voi ba)\b/;
  const sport=/^(?:playing (?:badminton|tennis|table tennis|football|soccer|basketball|volleyball|pickleball|cricket|baseball|sports|golf|squash|rugby)|running|jogging|working out|cycling|swimming|skating|dancing|climbing|doing yoga)/.test(hobby);
  const media=/^(?:watching|listening|reading|learning)/.test(hobby);
  const music=/^listening to (?:music|songs|k pop)/i.test(hobby);
  const book=/^reading\b/.test(hobby), show=/^watching/.test(hobby);
  const games=/^playing (?:games|chess|video games)/.test(hobby);
  const lang=/\b(?:english|french|japanese|korean|language|tieng anh|anh van|vocabulary|new words|subtitles|pronunciation)\b/;
  const targetTime=/\b(?:minutes?|hours?|weekends?|twice a week|once a week|every day|after class|phut|moi ngay)\b/;
  const body=/\b(?:stay fit|keep fit|stay healthy|healthier|lose weight|fitness|get stronger|exercise|keep healthy|be fit|keep active|get fit|stay active|physical health|stay in shape|fitness level|boost my stamina|khoe hon|giu dang|giu suc khoe|nang cao suc khoe|ren luyen suc khoe)\b/;
  const low=/\b(?:sad|upset|(?:feel|feeling|im|i am|get|feeling a bit|feel a little|feel a bit) (?:down|low)|my mood|cheers? me up|happy|bad day|buon(?! ngu)|tam trang|vui hon)\b/;
  const relax=/\b(?:relax(?:ing|es|ed)?|unwind|switch off|calm(?:s|ing)? (?:me )?down|wind down|chill(?: out)?|before (?:bed|i sleep|going to bed)|thu gian|truoc khi ngu)\b/;
  const wantsRest=has(relax)&&!has(/\b(?:not to|dont|dont want to|do not|cant|cannot|never|doesnt help me|hard to) (?:really )?(?:relax|unwind|switch off|chill|wind down|calm down)\b/);
  const stressed=/\b(?:stressed|stress|pressure|exams?|tests?|anxious|worry|worries|overwhelmed|cang thang|ap luc)\b/;
  const learn=/\b(?:improve|improving|practi[cs](?:e|ing)|training|better at|get better|skills?|techniques?|footwork|coaches? me|teach(?:es|ing)? me|taught me|shows? me how|learn(?:ing)? (?:new|how to)|good at|master|compete|tournament|competition|progress|win|professional|a pro|career|cai thien|tien bo|thi dau|ki thuat|ky thuat|day em|chi em|tap luyen)\b/;
  const gamesWithFriends=games&&social&&!alone;
  const strategy=/\b(?:strategy|chess|puzzles?|solve|plan|tactics|thinking|co vua|chien thuat)\b/;
  if(noTime){
    if(/\b(?:homework|exams?|study|studying|classes|schoolwork|bai tap)\b/.test(all))
      exact('free up time',/\b(?:homework|exams?|study|studying|classes|schoolwork|bai tap)\b/,'Nếu muốn có thêm thời gian rảnh, em có thể điều chỉnh việc học thế nào?', 'Finishing my schoolwork a bit earlier would free up time for myself.');
    if(hobby&&!/^(?:studying|working|doing homework|resting|going home)/.test(hobby))
      exact('fit it in',/\b(?:busy|little time|hardly|no time|free time)\b/,'Giải thích vì sao khó xếp hoạt động em vừa kể vào lịch.', 'Even when I feel like '+hobby+', it can be hard to fit it in.');
    return;
  }
  if(id==='try'){
    targeted(/\b(?:expensive|costs?|afford|fees?|money|price|tien|dat qua)\b/,'save up for','Nếu chi phí là trở ngại, nêu khoản đầu tiên em cần chuẩn bị.', 'I’d have to save up for it before I could get started.');
    targeted(/\b(?:busy|schoolwork|find time|enough time|schedule)\b/,'fit it in','Nói xem em có thể sắp xếp thời gian nào để thử.', 'I’d need to work out how to fit it in around school.');
    if(/diving|skydiving|parachut/.test(hobby)){
      add('get started','Nêu điều em cần biết trước buổi đầu với người hướng dẫn.', 'I’d want to know what training I need before I get started.');
      if(has(/\b(?:marine life|fish|underwater|ocean|coral)\b/))
        add('look forward to','Nếu được nhìn tận mắt, sinh vật nào dưới biển làm em tò mò nhất?', 'What I’d look forward to most is seeing how the fish behave in their natural habitat.');
    }
    if(/sign language/.test(hobby))exact('get my ideas across',/sign language/,'Nêu một tình huống giao tiếp đơn giản mà em muốn làm được bằng ký hiệu.', 'I’d start with everyday signs so I could get my ideas across in a short conversation.');
    if(/pottery|ceramic/.test(hobby))exact('take shape',/pottery|ceramics/,'Tả điều hấp dẫn khi tự tay nặn món đồ đầu tiên.', 'I’d love to feel a piece of clay take shape in my hands.');
    if(/photo/.test(hobby))exact('frame a shot',/photos?|photography/,'Chọn một kỹ năng chụp ảnh em muốn học đầu tiên.', 'I’d like to learn how to frame a shot so the subject stands out.');
    if(/surfing|skating|dancing/.test(hobby))exact('get the timing right',/surfing|skating|dancing|diving/,'Chọn một động tác và nói vì sao thời điểm thực hiện lại quan trọng.',/surfing/.test(hobby)?'I’d need to get the timing right to catch a wave.':'I’d practise each movement slowly until I could get the timing right.');
    if(/piano|guitar|violin|drums/.test(hobby))exact('play by ear',/guitar|piano|violin|drums/,'Nếu mê một bài hát, em có muốn tự chơi lại bài đó sau khi nghe không?', 'My goal is to play by ear and work out a whole song just by listening to it.');
    if(has(/\b(?:lessons?|course|club|class|teacher|workshop)\b/)&&!has(/\b(?:signed up|already|joined|cant afford|no classes|not interested)\b/))
      exact('sign up for',/lessons?|course|club|class|teacher|workshop/,'Nói xem buổi học thử giúp em quyết định điều gì.', 'I could sign up for a trial session to see if it suits me.');
    if(hobby && !/climb/.test(hobby) && !has(/\b(?:afraid|scared|nervous|fear)\b/))
      add('set a goal','Đặt một mục tiêu nhỏ để biết lần thử đầu tiên có thành công không.', 'Before I try '+hobby+', I’d set a goal that feels realistic for a beginner.');
    return;
  }
  if(id==='childhood'){
    if(has(/\b(?:taught|showed|learned from|learnt from|day em)\b/)&&person)
      exact('pass on',/taught|showed|learned from|learnt from|day em/,'Từ người đã dạy em, kể điều em còn muốn truyền lại cho người khác.', 'I’d love to pass on what I learnt from '+person+' to someone else.');
    if(has(/\b(?:still|even now|these days|van con)\b/)&&!has(/\b(?:dont|no longer|not|stopped|gave up|never)\b/)&&social)
      exact('keep up a tradition',/still|even now|these days|van con/,'So sánh cách hai người duy trì hoạt động đó bây giờ và hồi nhỏ.', 'It’s a lovely way to keep up a tradition we started as kids.');
    if(/(?:reading|watching|playing|drawing|collecting|cycling|riding|making)/.test(hobby)){
      const trigger=/bike|cycling/.test(hobby)?'Seeing a kid ride past on a bike':book?'Opening a book I loved as a child':show?'Hearing a familiar theme tune':'Just thinking about '+hobby;
      add('bring back memories','Chọn một hình ảnh hoặc âm thanh gợi em nhớ đến sở thích này.',trigger+' brings back memories of '+(person&&social?'the time I spent with '+person:'how much I enjoyed it back then')+'.');
    }
    if(hobby)add('be into','Nhấn mạnh em thích điều gì ở hoạt động này khi còn nhỏ.', 'I was so into '+hobby+' that I hardly noticed the time passing.');
    return;
  }
  if(kind && !profile)return;
  if(!/^(?:after|weekend|company)$/.test(id))return;
  if(id==='company'&&has(/\b(?:depends?|either|both)\b/))return;
  if(id==='company'&&social&&has(/\b(?:lonely|loneliness|isolated|co don)\b/))
    exact('keep me company',/lonely|loneliness|isolated|co don/,'Nêu một lúc em muốn có người bên cạnh dù chẳng cần nói nhiều.', 'Sometimes all I need is someone to keep me company, even if we’re both busy doing our own thing.');
  if(/^(?:looking after my (?:brother|sister)|helping my parents)/.test(hobby)){
    if(/brother|sister/.test(hobby)){
      const sibling= /sister/.test(hobby)?'my sister':'my brother';
      add('keep an eye on','Kể một việc em vẫn làm được trong lúc trông em nhỏ.', 'I can still get a few things done while I keep an eye on '+sibling+'.');
      add('come up with','Em nghĩ ra trò gì để cả hai cùng chơi?', 'Sometimes I have to come up with a new game to keep us both entertained.');
    } else if(has(/\b(?:shop|store|customers|business)\b/)){
      add('deal with customers','Nêu một điều em học được từ việc giúp bố mẹ bán hàng.', 'I’m gradually learning how to deal with customers who are in a hurry.');
    }
    add('do my share','Nêu phần việc em phụ giúp để cả nhà đỡ bận.', 'It’s one way I can do my share at home.');
    add('pitch in','Kể một lúc gia đình em cần thêm người phụ giúp.', 'I try to pitch in whenever things get busy.');
    add('make a difference','Nếu em làm thay một việc, bố mẹ sẽ có thời gian làm gì?', 'Even a little help can make a difference on a busy day.');
    return;
  }
  if(hobby==='using my phone'){
    add('scroll through','Nếu hay lướt điện thoại, nói điều gì thường khiến em dừng lại xem.', 'When I scroll through my feed, I sometimes stop to watch a short clip.');
    add('keep in touch','Nếu dùng điện thoại để liên lạc, em thường nhắn tin cho ai?', 'A quick message is often enough to keep in touch.');
    add('get carried away','Nếu lỡ dùng quá lâu, khi nào em mới nhận ra?', 'It’s easy to get carried away and spend longer on my phone than I meant to.');
    return;
  }
  if(hobby==='taking public transport home'){
    add('make the most of','Nêu một việc giúp em tận dụng thời gian trên đường về.', 'I try to make the most of the journey by planning what I need to do when I get home.');
    add('wind down','Nếu đường về là lúc em nghỉ ngơi, nói điều gì giúp em thư giãn.', 'Looking out of the window helps me wind down.');
    add('get carried away','Nếu mải làm việc gì trên xe, em có thể bỏ lỡ điều gì?', 'I try not to get carried away with what I’m doing in case I miss my stop.');
    return;
  }
  if(hobby==='having something to eat'){
    add('take a breather','Nói em tranh thủ nghỉ giữa hai việc nào.', 'It gives me a chance to take a breather before I get on with the rest of my day.');
    add('recharge my batteries','Nêu sự khác biệt sau khi ăn một chút và nghỉ ngơi.', 'Having something to eat and a short break helps me recharge my batteries.');
    add('stick to a routine','Nói em sắp xếp thứ tự ăn, nghỉ và làm việc khác ra sao.', 'It’s easier to stick to a routine if I start with something simple.');
    return;
  }
  if(hobby==='caring for stray animals'){
    add('make a difference','Nêu một thay đổi nhỏ em nhìn thấy ở những con vật đó.', 'It’s rewarding to see how a little care can make a difference.');
    add('keep an eye on','Em để ý chi tiết nào để biết chúng vẫn khỏe?', 'I also try to keep an eye on how the animals are doing.');
    add('pick up on','Nói em nhận ra dấu hiệu nào cho thấy một con vật cần giúp đỡ.', 'Over time I’ve learnt to pick up on small changes in their behaviour.');
    return;
  }
  if(/3D printing|speedcubing|bonsai/.test(hobby)){
    const goal=hobby==='bonsai'?'the way each branch grows':/3D/.test(hobby)?'how the layers fit together':'the order in which I make each turn';
    add('pay attention to detail','Chọn một chi tiết nhỏ và nói nó ảnh hưởng đến kết quả thế nào.', 'I need to pay attention to detail, especially '+goal+'.');
    add('keep track of','Kể cách em theo dõi sự tiến bộ của mình.', 'I like to keep track of what changes each time I try a different approach.');
    add('trial and error','Em học được gì sau một lần thử chưa thành công?', 'There’s a lot of trial and error involved, but that’s part of the appeal.');
    return;
  }
  if(hobby&&has(/\b(?:express myself|express my (?:ideas|emotions|feelings)|show how i feel|the hien cam xuc)\b/))
    exact('get my ideas across',/express myself|express my (?:ideas|emotions|feelings)|show how i feel|the hien cam xuc/,'Nếu diễn đạt cảm xúc bằng lời hơi khó, hoạt động này giúp em làm điều đó ra sao?', 'It helps me get my ideas across when I can’t quite explain how I feel.');
  if(media&&has(lang)&&!has(/\b(?:not to learn|dont understand|dont study|not interested in|without learning)\b/)){
    const source=music?'a chorus I hear over and over':book?'the sentences around them':/podcast/.test(hobby)?'the way people use them in conversation':show?'the dialogue, especially when I replay a short scene':'short conversations';
    exact('pick up new words',lang,'Nói rõ em học thêm từ bằng cách nào, thay vì chỉ nói là để giỏi ngoại ngữ hơn.', 'I can pick up new words from '+source+'.');
    if(music)exact('get better at',lang,'Chọn một kỹ năng nghe em muốn luyện qua bài hát.', 'I want to get better at recognising words when they run together.');
    if(music)exact('sing along to',lang,'Nếu muốn luyện phát âm, em có thể làm gì với đoạn điệp khúc?', 'When I sing along to the chorus, I try to copy the way the words sound.');
    else if(book||show)exact('follow the plot',lang,'Nếu đây là một câu chuyện, em có cần hiểu từng từ mới nắm được nội dung không?', 'I can usually follow the plot even if I miss a few words.');
    else add('put into practice','Chọn điều em vừa học và một lúc em có thể áp dụng.', 'A real conversation gives me a chance to put into practice what I’ve just learnt.');
  }
  if(has(low)&&!has(/\b(?:not (?:happy|sad|upset|feeling down)|dont feel (?:sad|low|down)|doesnt cheer me up|ruins? my mood|makes? me sad)\b/))
    exact('lift my mood',low,'So sánh tâm trạng của em trước và sau hoạt động này.', music?'Even the first few notes of a favourite song can lift my mood.':(hobby?hobby.charAt(0).toUpperCase()+hobby.slice(1):'That')+' can lift my mood when I’ve had a bad day.');
  if(music&&wantsRest)
    exact('wind down',relax,'Nói xem giai điệu giúp em thư giãn dần ra sao.',has(/\b(?:before bed|sleep|night|truoc khi ngu)\b/)?'A few quiet songs help me wind down before I fall asleep.':'I find it easier to wind down when I focus on the rhythm of a familiar song.');
  if(has(stressed)&&!has(/\b(?:more stress|feel stressed when|stresses me out|makes me (?:feel )?(?:stressed|anxious)|not stressed)\b/)&&!profile?.activity?.includes('studying'))
    exact('take my mind off',stressed,'Giải thích điều gì thu hút em đến mức tạm quên đi áp lực vừa kể.',
      (music?'Focusing on the lyrics':book?'Following the story':sport?'Concentrating on each movement':hobby?hobby.charAt(0).toUpperCase()+hobby.slice(1):'It')+' helps take my mind off '+(has(/\bexams?\b/)?'my exams':has(/\btests?\b/)?'upcoming tests':'whatever’s worrying me')+'.');
  const makeFriends=/\b(?:make (?:some )?(?:new |more )?friends|meet (?:new |other |more )?people|get to know (?:people|others|new people)|ket ban|lam quen)\b/;
  if(has(makeFriends)&&!has(/\b(?:not to|dont want to|never|cant|cannot|khong muon) (?:meet|make|get to know|ket ban)\b/)){
    exact('have a lot in common',makeFriends,'Giải thích vì sao có chung sở thích giúp em bắt chuyện với người mới.',
      games?'Once we start talking about how we play, we often find we have a lot in common.':
      sport?'Even if we’ve just met, we already have a lot in common because we enjoy the same sport.':
      'When I meet someone who enjoys the same thing, we often find we have a lot in common.');
    if(games||sport)add('bond over','Kể về một khoảnh khắc vui khi chơi cùng người em vừa quen.', 'Even a mistake we both laugh about can give us something to bond over.');
  }
  if(music&&has(/\b(?:cool(?:ing)? down|after (?:training|a workout|running|exercise)|tha long sau khi tap)\b/) && !has(low))
    exact('wind down',/cool(?:ing)? down|training|workout|running|exercise|tha long/,'Khi tập xong, nhịp nhạc thay đổi cảm giác của em thế nào?', 'A slower beat helps me wind down as my breathing returns to normal.');
  if(sport){
    const court=/badminton|tennis|volleyball|pickleball|squash/.test(hobby);
    const ball=/football|basketball|soccer|rugby/.test(hobby);
    const water=/swimming/.test(hobby);
    const distance=/running|jogging|cycling/.test(hobby);
    const technique=has(/\b(?:footwork|di chuyen)\b/)&&court?'how quickly I get into position':
      has(/\b(?:backhand|trai tay)\b/)&&court?'where I place my backhand':
      has(/\b(?:smash|smashes|dap cau)\b/)&&/badminton/.test(hobby)?'when to hit the shuttlecock for a smash':
      court?'how I serve':ball?'the accuracy of each pass':water?'how I breathe between strokes':
      /running|jogging/.test(hobby)?'keeping my stride even':/cycling/.test(hobby)?'pedalling smoothly':
      /working out/.test(hobby)?'keeping my movements controlled':'how I move';
    if(!has(/\b(?:not to|dont want to|not interested in|dont care about) (?:get|stay|keep|lose|improve|fitness|exercise)\b/))
      targeted(body,'stay in shape','Giải thích chuyển động nào trong môn này giúp em rèn thể lực.',
        court?'Moving around the court to reach each shot helps me stay in shape.':
        ball?'All that running back and forth during a game helps me stay in shape.':
        water?'Swimming a few lengths is a way to stay in shape without putting too much pressure on my knees.':
        distance?'I can stay in shape just by going a little further whenever I feel ready.':
        'It’s a way to stay in shape that I can fit into my usual routine.');
    if(!has(/\b(?:not trying to|dont want to|not interested in|cant|never) (?:learn|practise|practice|train|improve|get better|compete)\b/)){
      const taught=/\b(?:teach(?:es|ing)? me|taught me|shows? me how|coaches? me|day em|chi em)\b/;
      if(has(taught))exact('work on my technique',taught,'Kể một chi tiết người đó giúp em chỉnh khi tập.', 'That feedback helps me work on my technique, especially '+technique+'.');
      targeted(learn,'work on my technique','Nêu một kỹ thuật cụ thể em muốn cải thiện khi tập.', 'When I work on my technique, I focus on '+technique+'.');
      targeted(/\b(?:tournament|competitions?|matches|win|race|thi dau|giai dau)\b/,'set a goal','Nêu một mục tiêu em muốn đạt trong lần thi đấu tiếp theo.', 'I try to set a goal I can control, like making fewer mistakes under pressure.');
      targeted(/\b(?:stamina|endurance|further|longer|suc ben)\b/,'build up stamina','Nói em điều chỉnh thời gian tập thế nào để đỡ nhanh mệt.', 'I try to build up stamina by making each session a little longer.');
    }
    if(social&&has(/\b(?:team|teamwork|together|cooperate|doubles|phoi hop|dong doi)\b/))
      exact('work as a team',/team|teamwork|together|doubles|phoi hop|dong doi/,'Kể lúc em cần phối hợp với người chơi cùng.',/badminton|tennis/.test(hobby)?'We have to work as a team and decide who should go for the '+(/badminton/.test(hobby)?'shuttlecock':'ball')+'.':'We have to work as a team and communicate quickly.');
    if(wantsRest)
      exact('unwind',relax,'Từ lý do em vừa nói, tả khoảnh khắc nào giúp em quên đi công việc.',/badminton/.test(hobby)?'Once I’m focused on where the shuttlecock will land, I can really unwind.':water?'I can unwind just by concentrating on the rhythm of my strokes.':distance?'I find it easier to unwind once I settle into a steady pace.':court||ball?'I find it easier to unwind when I’m concentrating on the game.':'Focusing on one movement at a time helps me unwind.');
    if(ball&&social&&!has(/\b(?:alone|by myself|solo|just the two of us|one on one|against|with my brother|with my sister|with my dad|with my mum|with my mom)\b/))
      add('work as a team','Kể một tình huống em phải quan sát người chơi cùng trước khi quyết định.', 'We have to work as a team, so I’m always looking for a teammate who’s free to receive my next pass.');
    if(social&&has(/\b(?:motivate|motivates|support|motivation|encourage|push each other|co vu|dong vien)\b/))
      exact('cheer each other on',/motivat\w*|support|encourag\w*|push each other|co vu|dong vien/,'Kể một lúc em và người tập cùng động viên nhau.', 'We cheer each other on when one of us feels like giving up.');
  }
  if(social&&!alone && (!kind||profile)){
    if(has(/\b(?:close|closer|talk|chat|share|bond|rarely see|family time|gan gui|tro chuyen|tam su)\b/)&&person)
      exact('spend quality time with',companion,'Nói điều khiến khoảng thời gian với người em vừa nhắc trở nên đáng quý.', 'It lets me spend quality time with '+person+' and talk about how our day went.');
    if(has(/\b(?:live far|different schools|online|moved|different cities|far away|rarely see|keep in contact|giu lien lac)\b/))
      exact('keep in touch',/online|moved|far|different|rarely see|giu lien lac/,'Giải thích hoạt động này giúp em duy trì liên lạc với ai và bằng cách nào.', gamesWithFriends?'Even when we can’t meet in person, playing online helps us keep in touch.':'It’s how we keep in touch when we don’t get to see each other much.');
    if(has(/\b(?:funny|laugh|joke|fun|vui|hai huoc)\b/))
      exact('have a laugh',/funny|laugh|joke|fun|vui/,'Thử kể một chuyện nhỏ khiến cả nhóm cùng cười.', 'We can have a laugh together even when things don’t go to plan.');
  }
  if(id==='company' && alone){
    if(hobby&&!/friends|family|together|hanging out/.test(hobby)) add('at my own pace','Nói điều em tự quyết khi làm việc này một mình.', 'When I’m '+hobby+', I can go at my own pace without waiting for anyone else.');
    if(has(/\b(?:schedule|plans?|freedom|whenever|decide|independent)\b/))
      add('set my own schedule','Cho một ví dụ về việc em được tự chọn thời gian.', 'I can set my own schedule and decide when to stop.');
    if(has(/\b(?:quiet|noisy|noise|tired|talking|space|peace)\b/))
      add('have some time to myself','Nói rõ vì sao đôi lúc em cần một khoảng riêng.', 'It feels good to have some time to myself when everything else gets a bit much.');
    return;
  }
  if(id==='company'&&social&&has(/\b(?:advice|problem|help|listen|talk|talking)\b/))
    add('talk things through','Nêu một lúc có người bên cạnh giúp em nhìn ra cách giải quyết.', 'When I’m stuck on something, it helps to talk things through with someone I trust.');
  if(!after&&!(social&&hobby))return;
  if(profile){
    for(const v of profile.items) add(v.term,v.cue,v.end);
    return;
  }
  if(/bird ?watching|watching (?:the )?birds/.test(hobby)){
    add('pay attention to detail','Kể một dấu hiệu nhỏ giúp em phân biệt hai loài chim trông gần giống nhau.', 'I have to pay attention to detail because even the shape of a beak can tell me which bird I’m looking at.');
    add('keep track of','Nếu em ghi lại những loài đã gặp, em thường chú ý đến thay đổi nào?', 'I like to keep track of which birds I see at different times of the year.');
    add('stand out','Chọn một đặc điểm giúp em nhận ra một chú chim từ xa.', 'Sometimes a single flash of colour makes a bird stand out among the leaves.');
    return;
  }
  if(/star ?gazing|watching (?:the )?stars/.test(hobby)){
    add('pick up on','So sánh những gì em thấy ban đầu với sau một lúc quan sát.', 'The longer I look, the more I pick up on patterns in the night sky.');
    add('keep track of','Nếu em ngắm sao nhiều đêm, em có thể so sánh điều gì?', 'I like to keep track of where the same stars appear from one month to the next.');
    add('look forward to','Giải thích điều kiện thời tiết nào khiến em mong chờ một buổi ngắm sao.', 'I always look forward to a clear night when even the faintest stars are visible.');
    return;
  }
  if(music){
    if(has(/\b(?:sing|lyrics|pop|karaoke|chorus|loi bai hat|hat theo)\b/))
      exact('sing along to',/sing|lyrics|pop|karaoke|chorus|loi bai hat|hat theo/,'Nêu một đoạn khiến em muốn hát theo và giải thích tại sao.', 'I can’t help but sing along to the chorus when I know the words.');
    if(!has(lang))add('lose myself in','Tả điều cuốn em vào bản nhạc, chẳng hạn nhịp điệu hay lời bài hát.', 'I can lose myself in the rhythm and forget what I was worrying about.');
    if(!wantsRest&&!has(/\b(?:cool down|cooling down|slow down|turn down|sit down|lie down|write down|let me down|makes? me sad|ruins? my mood)\b/))
      add('lift my mood','So sánh tâm trạng trước và sau khi nghe.', 'A familiar tune can lift my mood in seconds.');
  }
  if(show&&/football|soccer|tennis|badminton|basketball|volleyball|matches|sport/.test(hobby)){
    add('keep me on my toes','Nếu trận đấu khó đoán, nói điều gì khiến em theo dõi đến cuối.', 'The sudden changes in the score keep me on my toes right up to the end.');
    if(social)add('bond over','Nêu điểm chung khiến hai người muốn xem trận đấu cùng nhau.', 'We bond over the game, especially when we disagree about a decision.');
    add('pay attention to detail','Kể một khoảnh khắc mà em phải xem lại mới thấy chuyện gì xảy ra.', 'Watching a replay makes me pay attention to detail.');
  } else if(book||show){
    const story=book||/films|tv/i.test(hobby)||has(/\b(?:series|films?|movies?|dramas?|anime|stories|phim)\b/);
    if(story&&has(/\b(?:mystery|mysteries|detective|crime|thriller|trinh tham)\b/)){
      exact('pick up on clues',/detective|mystery|mysteries|crime|thriller|trinh tham/,'Nói xem em hay để ý dấu hiệu nào để đoán ra lời giải trước nhân vật.', 'I try to pick up on clues and work out who did it before the ending.');
      add('a plot twist','Giải thích cảm giác khi kết thúc khác với dự đoán của em.', 'I love a plot twist that makes me rethink everything I thought I knew.');
    }
    if(story&&has(/\b(?:comedy|comedies|sitcoms?|funny|humour|phim hai)\b/))
      add('have a laugh','Chọn một tình huống hài khiến em bật cười.', 'It’s an easy way to have a laugh, especially when a character gets into an awkward situation.');
    if(has(/\b(?:episodes|seasons|netflix|series|anime)\b/))
      add('binge-watch','Nếu xem liên tiếp nhiều tập, giải thích vì sao em khó dừng lại.', 'When an episode ends on a cliffhanger, it’s tempting to binge-watch the rest of the series.');
    const scienceFiction=/\b(?:science fiction|sci fi|scifi|khoa hoc vien tuong)\b/;
    if(has(scienceFiction)){
      exact('come up with',scienceFiction,'Chọn một phát minh hoặc thế giới tưởng tượng khiến em tò mò.', 'I love seeing the strange new worlds that writers come up with.');
      add('follow the plot','Điều gì giúp em theo dõi câu chuyện khi bối cảnh hoàn toàn xa lạ?', 'Once I understand the rules of that world, I find it much easier to follow the plot.');
      add('a plot twist','Kể kiểu tình tiết bất ngờ em thích mà không tiết lộ kết thúc.', 'I love a plot twist that changes the way I see the whole story.');
    } else if(has(/\b(?:tutorial|tutorials|how to|educational|documentaries|science|history|learn|news|guide|tips)\b/)&&!has(lang))
      add('come in handy','Nêu một tình huống em có thể áp dụng điều vừa học.', 'What I learn can come in handy when I’m trying to explain something to someone else.');
    else if(story&&!book)add('follow the plot','Nêu điều khiến em muốn tiếp tục theo dõi câu chuyện.', 'I like trying to follow the plot and guess what’s going to happen next.');
  }
  if(games){
    if(gamesWithFriends)add('work as a team','Nếu là game đồng đội, hãy nói một quyết định cả nhóm phải thống nhất.', 'We have to work as a team and decide who does what before the next round.');
    if(has(strategy)||!gamesWithFriends)add('plan ahead','Nêu một quyết định trong lúc chơi và kết quả của nó.', 'I need to plan ahead because my next move depends on what the other player does.');
    add('come up with','Mô tả lúc cách chơi đầu tiên thất bại và em đổi cách làm.', 'If my first approach fails, I have to come up with a different strategy.');
  }
  if(/^playing (?:the )?(?:guitar|piano|drums|violin|flute|ukulele)/.test(hobby)){
    if(social&&person&&has(/\b(?:with|together|cung|voi)\b/))
      exact('get the timing right',companion,'Khi chơi nhạc cùng nhau, em cần lắng nghe người kia để làm gì?', 'Playing together means we have to listen to each other to get the timing right.');
    add('get the timing right','Nêu một đoạn nhạc khó và cách em tập đoạn đó.', 'I slow the tricky parts down until I can get the timing right.');
    add('play by ear','Nếu tự học bằng cách nghe, em dựa vào đâu để chơi lại giai điệu?', 'I like trying to play by ear before I look at the sheet music.');
    add('make steady progress','Kể một dấu hiệu cho thấy em chơi tốt hơn trước.', 'I can hear myself make steady progress when I go back to a difficult piece.');
  }
  if(/^editing (?:\w+ )*(?:video|film|clip|vlog|footage|photo)/.test(hobby)){
    add('cut out','Nêu một phần em quyết định bỏ đi khi chỉnh sửa và lý do.', 'I cut out anything that distracts from the main idea.');
    add('put together','Giải thích cách em lựa chọn và sắp xếp các phần.', 'I enjoy deciding which parts to put together to tell the story.');
    add('get the timing right','Kể khi nào em cần canh thời gian thật chính xác.', 'I sometimes replay a short section several times to get the timing right.');
  }
  if(/^writing|journal/.test(hobby)){
    add('put my thoughts into words','Kể một lúc em diễn đạt bằng cách viết dễ hơn bằng lời nói.', 'Writing gives me time to put my thoughts into words, especially when I’ve had a lot on my mind.');
    add('come up with','Nêu cách em tìm ý từ những việc nhỏ trong ngày.', 'A conversation or a small detail can help me come up with something to write about.');
    add('keep track of','Kể xem em nhận ra điều gì khi đọc lại những gì đã viết.', 'Reading earlier entries helps me keep track of how my ideas have changed.');
  }
  if(/^(?:building|making|creating|designing|drawing|painting|doing origami|crafting|sculpting|folding|coding)/.test(hobby)){
    const focus=/robot/.test(hobby)?'When I put the parts together, I have to pay attention to detail or the robot might not move properly.':
      /planes?|aircraft/.test(hobby)?'I have to pay attention to detail to make sure the wings line up.':
      /houses?|buildings?/.test(hobby)?'I have to pay attention to detail so the doors and windows look right next to each other.':
      /origami|folding/.test(hobby)?'I have to pay attention to detail because one uneven fold can throw off the whole design.':
      /coding/.test(hobby)?'I have to pay attention to detail because even a missing bracket can stop the code from running.':
      /drawing|painting/.test(hobby)?'I have to pay attention to detail to get the light and shadows right.':
      'I have to pay attention to detail because even a small change can affect the final result.';
    add('pay attention to detail','Chỉ ra một chi tiết nhỏ em phải làm thật kỹ và giải thích vì sao.',focus);
    add('take shape','Tả lúc ý tưởng bắt đầu thành hình.', 'The best part is seeing something I imagined gradually take shape.');
    add('put the finishing touches on','Kể một chi tiết cuối làm em thấy hài lòng với sản phẩm của mình.', 'I like taking my time when I put the finishing touches on a project.');
  }
  if(/^cooking/.test(hobby)){
    if(social)add('take turns','Nếu em và người thân chia nhau nấu ăn, hãy nêu hai việc cụ thể.', 'We sometimes take turns preparing the ingredients and doing the washing-up.');
    add('get the balance right','Nói xem em điều chỉnh gia vị thế nào khi nấu.', 'I taste the food as I go so I can get the balance right.');
    add('from scratch','Nếu tự chuẩn bị nguyên liệu, nói em thích nhất công đoạn nào.', 'When I cook from scratch, I can adjust the recipe to suit my taste.');
  }
  if(sport && !/badminton|football|soccer|basketball/.test(hobby)){
    if(social)add('cheer each other on','Kể cách em và người cùng tập động viên nhau.', 'We cheer each other on when the last few minutes get tough.');
    add('set a goal','Nêu một mục tiêu nhỏ giúp em duy trì thói quen vận động.', 'I try to set a goal for each session so I know what to work on next.');
    add('make steady progress','So sánh khả năng của em hiện nay với lúc mới bắt đầu.', 'It’s satisfying to make steady progress even if the changes are small.');
  }
  if(/^learning|practi[cs]ing/.test(hobby)){
    add('put into practice','Lấy ví dụ em áp dụng điều vừa học trong một tình huống thật.', 'I look for chances to put into practice what I’ve just learnt.');
    add('build up my confidence','Nêu một việc em đã bớt ngại nhờ luyện tập.', 'Starting with small tasks helps me build up my confidence.');
    add('make steady progress','Chia nhỏ mục tiêu và nói cách em nhận ra sự tiến bộ.', 'I make steady progress when I focus on one small thing at a time.');
  }
  if(hobby&&why&&has(targetTime)&&!kind)
    add('set aside','Nói xem em sắp xếp thời gian cho hoạt động vừa kể như thế nào.', 'I try to set aside enough time for '+hobby+' so I don’t have to rush.');
}
