'use strict';
// Teacher authoring only. Server RPCs independently require teacher membership.
window.BWVideoEditor=(()=>{
  const LIMIT=300,MAX_CUES=500,MAX_WORDS=60;
  const clone=v=>JSON.parse(JSON.stringify(v));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=v=>v===''||v===null||v===undefined?null:Number(v);
  const valid=v=>Number.isFinite(v);
  const round=v=>Math.round(v*1000)/1000;
  const format=v=>{if(!valid(v))return '—';const ms=Math.round(v*1000);return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');};
  const normalize=s=>String(s??'').trim().normalize('NFC').toLocaleLowerCase('en-US').replace(/\s+/g,' ');
  function youtubeId(input){
    const value=String(input??'').trim(),check=v=>/^[A-Za-z0-9_-]{11}$/.test(v||'')?v:null;
    if(check(value))return value;
    let url;
    try{url=new URL(value.includes('://')?value:'https://'+value);}catch{return null;}
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return null;
    const host=url.hostname.toLowerCase().replace(/^www\./,'');
    if(host==='youtu.be')return check(url.pathname.split('/')[1]);
    if(!['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host))return null;
    if(url.pathname==='/watch')return check(url.searchParams.get('v'));
    const match=url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)\/?$/);
    return match?check(match[1]):null;
  }
  function seconds(text){
    const s=String(text).trim().replace(',','.'),parts=s.split(':').map(Number);
    if(!/^\d{1,3}:\d{2}(?::\d{2})?\.\d{1,3}$/.test(s)||parts.some(n=>!valid(n))||parts.length<2)return null;
    if(parts[parts.length-1]>=60||(parts.length===3&&parts[1]>=60))return null;
    return round(parts.reduce((n,p)=>n*60+p,0));
  }
  function cleanCaption(s){return String(s??'').replace(/<[^>]*>/g,'').replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,c)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[c])).replace(/\s+/g,' ').trim();}
  function parseCaptions(raw){
    const value=String(raw??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
    if(!value)throw Error('Chưa có nội dung phụ đề.');
    if(value[0]==='['||value[0]==='{'){
      const parsed=JSON.parse(value),items=Array.isArray(parsed)?parsed:parsed?.cues;
      if(!Array.isArray(items))throw Error('JSON cần là mảng các dòng {start,end,en,vi}.');
      return {kind:'json',items:items.map(c=>({start:number(c.start),end:number(c.end),en:String(c.en??'').trim(),vi:String(c.vi??'').trim(),text:String(c.text??'').trim()}))};
    }
    const lines=value.split('\n'),items=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i].trim();
      if(/^NOTE(?:\s|$)|^STYLE$|^REGION$/.test(line)){
        while(i+1<lines.length&&lines[i+1].trim())i++;continue;
      }
      const m=line.match(/^(\S+)\s*-->\s*(\S+)(?:\s+.*)?$/);
      if(!m)continue;
      const start=seconds(m[1]),end=seconds(m[2]),texts=[];
      if(!valid(start)||!valid(end))throw Error('Mốc phụ đề không hợp lệ: '+line);
      while(i+1<lines.length&&lines[i+1].trim()&&!lines[i+1].includes('-->'))texts.push(lines[++i]);
      const caption=cleanCaption(texts.join(' '));if(!caption)continue;
      items.push({start,end,text:caption});
    }
    if(!items.length)throw Error('Không tìm thấy mốc thời gian SRT/VTT. Ví dụ: 00:00:01,000 --> 00:00:03,000');
    return {kind:'timed',items};
  }
  function validateTimes(items){
    if(!items.length)throw Error('Cần ít nhất một dòng phụ đề.');
    if(items.length>MAX_CUES)throw Error('Quá nhiều dòng phụ đề (tối đa '+MAX_CUES+').');
    items.forEach((c,i)=>{
      if(!valid(c.start)||!valid(c.end)||c.start<0||c.end<=c.start||c.end>LIMIT)throw Error('Dòng '+(i+1)+': mốc bắt đầu/kết thúc không hợp lệ (0–'+LIMIT+' giây).');
      if(i&&items[i-1].end>c.start)throw Error('Dòng '+(i+1)+': mốc thời gian bị chồng hoặc chưa sắp xếp đúng.');
    });
  }
  function importCaptions(parsed,mode,current=[]){
    const rows=parsed.items.slice().sort((a,b)=>(a.start??-1)-(b.start??-1));validateTimes(rows);
    if(mode==='vi'){
      if(!current.length)throw Error('Hãy thêm phụ đề tiếng Anh trước.');
      const used=new Set(),mapped=clone(current);let matched=0;
      mapped.forEach(c=>{
        let best=null,bestScore=0;
        rows.forEach((v,i)=>{
          if(used.has(i))return;
          const overlap=Math.min(v.end,c.end)-Math.max(v.start,c.start);
          const ratio=overlap/Math.max(v.end-v.start,c.end-c.start);
          const near=Math.abs(c.start-v.start)<=.35&&Math.abs(c.end-v.end)<=.35;
          const score=near?2+Math.max(ratio,0):ratio>=.7?ratio:0;
          if(score>bestScore){best={v,i};bestScore=score;}
        });
        if(best){
          const text=(best.v.vi||best.v.text||best.v.en||'').trim();
          if(text){c.vi=text;matched++;used.add(best.i);}
        }
      });
      return {cues:mapped,matched,unmatched:mapped.length-matched,unused:rows.length-used.size};
    }
    const bilingual=mode==='both';
    if(bilingual&&parsed.kind!=='json')throw Error('Nhập song ngữ cần JSON gồm start, end, en, vi. Với SRT/VTT, nhập tiếng Anh rồi tiếng Việt.');
    const cues=rows.map((c,i)=>{
      const en=(c.en||c.text||'').trim(),vi=bilingual?(c.vi||'').trim():'';
      if(!en)throw Error('Dòng '+(i+1)+' chưa có lời thoại tiếng Anh.');
      return {start:c.start,end:c.end,en,vi,term:null};
    });
    return {cues};
  }
  // The active term is the one in the inspector. Sort all stops by their
  // position in the original caption, independent of click and response order.
  function position(c,t){
    if(!t?.en)return -1;
    const line=c.en.toLowerCase(),text=t.en.toLowerCase();
    return Number.isInteger(t.at)&&t.at>=0&&line.startsWith(text,t.at)?t.at:line.indexOf(text);
  }
  function termsOf(c){
    return c?.term?[c.term,...(c.others||[])].sort((a,b)=>position(c,a)-position(c,b)):[];
  }
  function activate(c,items,active=items[0]){
    c.term=active||null;
    c.others=items.filter(t=>t!==active);
  }
  function form(t){return t.study?.trim()||t.en;}
  function toDraft(lesson){
    if(!lesson)return {id:null,version:null,link:'',title:'',duration:null,verifiedText:false,verifiedTiming:false,cues:[]};
    const cues=[];
    for(const c of lesson.cues){
      const original=Number.isInteger(c.word)?lesson.words[c.word]:null;
      // Some older lessons also underline later occurrences, without a second stop.
      const w=original&&c.wordEnd!=null?original:null;
      const legacy={};
      if(original&&!w)legacy.repeat=original.en;
      if(c.asrCorrectionNote)legacy.asrCorrectionNote=c.asrCorrectionNote;
      const t=w?{en:w.en,vi:w.vi,ipa:w.ipa,note:w.note??'',start:c.wordStart??null,end:c.wordEnd??null,
        ...(w.study?{study:w.study}:{}),...(Number.isInteger(w.at)?{at:w.at}:{})}:null;
      const prev=cues.at(-1),last=termsOf(prev).at(-1);
      if(t&&last&&prev.end===c.start&&prev.en===c.en&&prev.vi===c.vi&&position(c,t)>=position(prev,last)+last.en.length){
        last.boundary=c.start;
        prev.end=c.end;(prev.others??=[]).push(t);
      }else cues.push({en:c.en,vi:c.vi,start:c.start,end:c.end,term:t,...legacy});
    }
    return {id:lesson.id,version:lesson.version,link:lesson.youtubeId??lesson.id,title:lesson.title,duration:number(lesson.duration),
      verifiedText:lesson.transcriptVerified===true,verifiedTiming:lesson.timingVerified===true,cues};
  }
  function serialize(draft,forReview=false){
    const source=youtubeId(draft.link),title=draft.title.trim(),duration=number(draft.duration);
    if(!source)throw Error('Link hoặc ID YouTube không hợp lệ.');
    if(!title||title.length>180)throw Error('Nhập tiêu đề video (tối đa 180 ký tự).');
    if(!valid(duration)||duration<1||duration>LIMIT)throw Error('Nhập thời lượng video từ 1 đến '+LIMIT+' giây.');
    validateTimes(draft.cues);
    if(draft.cues.at(-1).end>duration)throw Error('Mốc phụ đề cuối vượt quá thời lượng video.');
    const words=[],cues=[],terms=new Set(),meanings=new Set();
    draft.cues.forEach((c,i)=>{
      const en=String(c.en??'').trim(),vi=String(c.vi??'').trim();
      if(!en||!vi)throw Error('Dòng '+(i+1)+' cần đủ phụ đề Anh và Việt.');
      if(en.length>1000||vi.length>1000)throw Error('Dòng '+(i+1)+' quá dài; hãy tách dòng.');
      const items=termsOf(c);
      const meta=c.asrCorrectionNote?{asrCorrectionNote:c.asrCorrectionNote}:{};
      if(!items.length){
        const repeat=c.repeat&&en.toLowerCase().includes(c.repeat.toLowerCase())?words.findIndex(w=>w.en===c.repeat&&w.at==null):-1;
        cues.push({start:c.start,end:c.end,en,vi,...meta,...(repeat<0?{}:{word:repeat})});
      }
      let start=c.start,lastOffset=0;
      for(const [k,t] of items.entries()){
        const term=String(t.en??'').trim(),meaning=String(t.vi??'').trim(),ipa=String(t.ipa??'').trim(),note=String(t.note??'').trim(),study=form(t)?.trim();
        if(!term||!meaning||!ipa)throw Error('Dòng '+(i+1)+' chưa đủ nghĩa và IPA. Bấm “Xử lý một lần” hoặc điền thủ công.');
        if(term.length>150||study.length>150||meaning.length>300||ipa.length>200||note.length>1000)throw Error('Dữ liệu từ ở dòng '+(i+1)+' quá dài.');
        const at=position(c,t)-c.en.search(/\S/);
        if(at<lastOffset||!en.toLowerCase().startsWith(term.toLowerCase(),at))throw Error('Chọn lại phần lời thoại cho “'+term+'” ở dòng '+(i+1)+'.');
        if(terms.has(normalize(study))||meanings.has(normalize(meaning)))throw Error('Dòng '+(i+1)+' trùng từ hoặc nghĩa trong quiz. Bỏ một mục hoặc sửa dạng học.');
        if(!valid(t.start)||!valid(t.end)||t.start<start||t.end>c.end||t.end<=t.start)throw Error('Dòng '+(i+1)+' có mốc dừng chồng nhau hoặc ngoài câu. Bấm Tự căn lại.');
        terms.add(normalize(study));meanings.add(normalize(meaning));
        const word={en:term,vi:meaning,ipa,note};
        if(study!==term)word.study=study;
        if(at!==en.toLowerCase().indexOf(term.toLowerCase()))word.at=at;
        // Student player joins adjacent rows with the same bilingual text.
        const next=items[k+1],end=!next?c.end:valid(t.boundary)&&t.boundary>=t.end&&t.boundary<=next.start?t.boundary:t.end;
        cues.push({start,end,en,vi,word:words.length,wordStart:t.start,wordEnd:t.end,...meta});
        words.push(word);start=end;lastOffset=at+term.length;
      }
    });
    validateTimes(cues);
    if(words.length<2||words.length>MAX_WORDS)throw Error('Chọn từ 2 đến '+MAX_WORDS+' từ/cụm từ để tạo quiz.');
    if(!forReview&&(!draft.verifiedText||!draft.verifiedTiming))throw Error('Xác nhận đã đối chiếu phụ đề và mốc dừng với video.');
    return {id:draft.id??source,youtubeId:source,title,duration,words,cues,transcriptVerified:draft.verifiedText===true,timingVerified:draft.verifiedTiming===true,transcriptSource:'Teacher supplied and verified',timingSource:'Teacher manually verified'};
  }
  // Model timings are advisory. Attach them only when the model's word sequence
  // matches the transcript exactly. Coarse fallback estimates are labelled separately.
  function lexicalSpans(text){
    return Array.from(String(text??'').matchAll(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu),m=>({key:m[0].normalize('NFKC').toLocaleLowerCase('en-US').replace(/’/g,"'"),from:m.index,to:m.index+m[0].length}));
  }
  // A dictionary form may be wider than the clicked token. Only expand to a
  // unique span containing this exact occurrence, never to another caption.
  const irregular=new Map(Object.entries({
    keep:['kept'],take:['took','taken'],make:['made'],give:['gave','given'],get:['got','gotten'],
    run:['ran'],come:['came'],go:['went','gone','goes'],put:['put'],let:['let'],leave:['left'],
    set:['set'],bring:['brought'],break:['broke','broken'],hold:['held'],find:['found'],do:['did','done','does'],
    have:['has','had'],be:['am','is','are','was','were','been','being'],say:['said'],tell:['told']
  }));
  function sameHead(base,spoken){
    if(base===spoken||irregular.get(base)?.includes(spoken))return true;
    if(base.length<3)return false;
    const stem=base.replace(/([^e])e$/,'$1'),doubled=/[^aeiou][aeiou][bcdfgklmnprst]$/.test(base)?base+base.at(-1):base;
    return [base+'s',base+'es',base.replace(/y$/,'ie')+'s',stem+'ing',stem+'ed',
      doubled+'ing',doubled+'ed',base.replace(/y$/,'i')+'ed'].includes(spoken);
  }
  function expressionSpan(c,t){
    if(!t.study||normalize(t.study)===normalize(t.en))return null;
    const from=position(c,t),to=from+t.en.length;
    if(from<0)return null;
    const pattern=lexicalSpans(t.study).map(p=>p.key),tokens=lexicalSpans(c.en);
    const slot=k=>['sth','sb','something','somebody','someone'].includes(k);
    const gap=pattern.findIndex(slot);
    if(pattern.length<2||gap===0||gap===pattern.length-1||pattern.filter(slot).length>1)return null;
    // An optional object may be elided before a multiword fixed ending.
    const minExtra=gap>0&&pattern.length-gap>=3?-1:0;
    let found=null;
    for(let i=0;i<=tokens.length-pattern.length-minExtra&&tokens[i].from<=from;i++){
      if(!sameHead(pattern[0],tokens[i].key))continue;
      for(let extra=minExtra;extra<=(gap<0?0:5);extra++){
        const last=i+pattern.length-1+extra;
        if(last>=tokens.length)break;
        const at=tokens[i].from,end=tokens[last].to;
        if(end<to||end-at>150)continue;
        if(pattern.some((key,j)=>j>0&&j!==gap&&tokens[i+j+(j>gap?extra:0)].key!==key))continue;
        if(at===from&&end===to)return null;
        const en=c.en.slice(at,end);
        if(/[.!?,;:…\n]/.test(en))continue;
        if(gap>0&&extra>=0){
          const object=tokens.slice(i+gap,i+gap+extra+1);
          if(object.some(p=>/^(?:and|but|or|so|because|while|when|if|although|then)$/.test(p.key)))continue;
          if(from>=object[0].from&&to<=object.at(-1).to)continue;
        }
        if(found)return null;
        found={at,end,en};
      }
    }
    return found;
  }
  function expandExpression(c,t){
    const span=expressionSpan(c,t);
    if(!span)return false;
    const items=termsOf(c),insideSpan=[];
    for(const v of items){
      const at=position(c,v),end=at+v.en.length;
      if(at<0||end<=span.at||at>=span.end)continue;
      if(at<span.at||end>span.end)return false;
      insideSpan.push(v);
    }
    // If both outer boundaries are known they remain valid after grouping.
    // Never reuse a short selection's end as the end of a longer expression.
    if(!insideSpan.includes(t))return false;
    const first=insideSpan[0],last=insideSpan.at(-1);
    const anchored=position(c,first)===span.at&&position(c,last)+last.en.length===span.end&&
      inside(c,first)&&inside(c,last)&&first.aiTiming!=='rough'&&last.aiTiming!=='rough'&&first.start<last.end;
    const bounds=anchored?{start:first.start,end:last.end,aiTiming:first.aiTiming||last.aiTiming||false}:null;
    const active=insideSpan.includes(c.term)?t:c.term;
    t.en=span.en;t.at=span.at;delete t.boundary;
    activate(c,[...items.filter(v=>!insideSpan.includes(v)),t],active);
    resetTiming(c,t);
    if(bounds&&t.aiTiming==='rough')Object.assign(t,bounds);
    align(c);
    return true;
  }
  function mapWordTimes(text,words,start,end){
    if(!Array.isArray(words)||!valid(start)||!valid(end)||words.length>300)return [];
    const tokens=lexicalSpans(text),mapped=[];let cursor=0,last=start;
    for(const row of words){
      if(!row||typeof row.text!=='string')return [];
      const parts=lexicalSpans(row.text);if(!parts.length)continue;
      if(parts.length+cursor>tokens.length||parts.some((part,i)=>part.key!==tokens[cursor+i].key))return [];
      const a=number(row.start),b=number(row.end);
      if(!valid(a)||!valid(b)||a<start||b>end||a<last||b<=a)return [];
      mapped.push({from:tokens[cursor].from,to:tokens[cursor+parts.length-1].to,start:a,end:b});
      cursor+=parts.length;last=b;
    }
    return cursor===tokens.length?mapped:[];
  }
  function normalizeAutoCues(rows,duration){
    if(!Array.isArray(rows)||!valid(duration)||duration<1||duration>LIMIT||rows.length>MAX_CUES)throw Error('Dữ liệu phụ đề tự động không hợp lệ.');
    const cues=rows.map((r,i)=>{
      if(!r||typeof r.en!=='string'||typeof r.vi!=='string')throw Error('Gemini chưa trả đủ hai ngôn ngữ ở dòng '+(i+1)+'.');
      const en=r.en.trim(),vi=r.vi.trim(),start=number(r.start),end=number(r.end);
      if(!en||!vi||en.length>1000||vi.length>1000)throw Error('Dữ liệu ở dòng '+(i+1)+' chưa đầy đủ hoặc quá dài.');
      return {start,end,en,vi,term:null,aiGenerated:true,wordTimes:mapWordTimes(en,r.words,start,end)};
    });
    validateTimes(cues);
    if(cues.at(-1).end>duration)throw Error('Phụ đề tự động vượt quá thời lượng nguồn. Vui lòng thử lại hoặc nhập thủ công.');
    return cues;
  }
  function selectionTiming(cue,from,to){
    if(!cue||!Array.isArray(cue.wordTimes)||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to>String(cue.en).length||from>=to)return null;
    const tokens=lexicalSpans(cue.en).filter(t=>t.from<to&&t.to>from);
    if(!tokens.length||tokens.some(t=>t.from<from||t.to>to))return null;
    const spans=cue.wordTimes.filter(w=>w.from<to&&w.to>from);
    if(!spans.length||spans.some(w=>w.from<from||w.to>to)||spans[0].from!==tokens[0].from||spans.at(-1).to!==tokens.at(-1).to)return null;
    if(tokens.some(t=>!spans.some(w=>w.from<=t.from&&w.to>=t.to)))return null;
    const start=spans[0].start,end=spans.at(-1).end;
    if(!valid(start)||!valid(end)||start<cue.start||end>cue.end||end<=start)return null;
    return {start,end};
  }
  function inside(c,t){
    return !!t&&valid(t.start)&&valid(t.end)&&t.start>=c.start&&t.end<=c.end&&t.start<t.end;
  }
  // Fill unresolved intervals between reliable anchors. These are explicitly
  // marked rough estimates, never reported as model-measured word boundaries.
  function align(c){
    if(!valid(c.start)||!valid(c.end)||c.end<=c.start)return;
    const tokens=lexicalSpans(c.en),items=termsOf(c).filter(t=>position(c,t)>=0);
    if(!tokens.length||!items.length)return;
    const spans=items.map(t=>{
      const at=position(c,t);
      return {t,lo:tokens.findIndex(p=>p.to>at),hi:tokens.filter(p=>p.from<at+t.en.length).length};
    });
    const fixed=spans.filter(({t})=>inside(c,t)&&!t.aiTiming);
    // Reserve space for intervening selections even when two independent
    // audio lookups happen to meet at the same timestamp.
    function crowded(a,b){
      const gap=b.t.start-a.t.end;
      return gap<0||spans.some(s=>s.lo>=a.hi&&s.hi<=b.lo)&&gap<.045*(b.lo-a.hi);
    }
    const first={hi:0,t:{end:c.start}},last={lo:tokens.length,t:{start:c.end}};
    for(const kind of ['words','audio']){
      for(const a of spans){
        if(a.t.aiTiming!==kind||!inside(c,a.t))continue;
        if(crowded(first,a)||crowded(a,last)||fixed.some(b=>a.lo<b.lo?crowded(a,b):crowded(b,a)))a.t.aiTiming='rough';
        else fixed.push(a);
      }
    }
    fixed.sort((a,b)=>a.lo-b.lo);
    const weights=[0];
    for(const [i,p] of tokens.entries()){
      const pause=/[,.:!?…]/.test(c.en.slice(p.to,tokens[i+1]?.from??c.en.length)) ? .45 : 0;
      weights.push(weights.at(-1)+.65+Math.min(5,(p.key.match(/[aeiouy]+/g)||[]).length||1)*.55+pause);
    }
    for(const a of spans){
      if(fixed.includes(a)||a.lo<0||a.hi<=a.lo)continue;
      const left=fixed.filter(b=>b.hi<=a.lo).at(-1),right=fixed.find(b=>b.lo>=a.hi);
      const from=left?.hi??0,to=right?.lo??tokens.length;
      const begin=left?.t.end??c.start,finish=right?.t.start??c.end;
      if(finish<=begin||to<=from)continue;
      const point=i=>i===from?begin:i===to?finish:round(begin+(finish-begin)*(weights[i]-weights[from])/(weights[to]-weights[from]));
      a.t.start=point(a.lo);a.t.end=point(a.hi);a.t.aiTiming='rough';
    }
  }
  function resetTiming(c,t){
    const from=position(c,t),match=from<0?null:selectionTiming(c,from,from+t.en.length);
    t.start=match?.start??null;t.end=match?.end??null;t.aiTiming=match?'words':'rough';
  }
  let apiPromise=null;
  function youtube(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{
      const prev=window.onYouTubeIframeAPIReady,script=document.createElement('script');
      let settled=false;const timer=setTimeout(()=>finish(Error('YouTube tải quá lâu. Vui lòng thử lại.')),18000);
      function finish(error){
        if(settled)return;settled=true;clearTimeout(timer);
        if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=prev;
        if(error){script.remove();apiPromise=null;reject(error);}else resolve(window.YT);
      }
      function ready(){finish();if(typeof prev==='function')prev();}
      window.onYouTubeIframeAPIReady=ready;script.onerror=()=>finish(Error('Không thể tải trình phát.'));
      script.async=true;script.src='https://www.youtube.com/iframe_api';document.head.append(script);
    });
    return apiPromise;
  }
  function mount(db,app,note){
    let lessons=[],draft=null,selected=-1,dirty=false,busy=false,player=null,playerReady=false,playerId=null,playLimit=null,playingTerm=null,clock=null,loadSerial=0,closed=false,observedDuration=null,pendingSeek=null,loadError=null;
    const $=s=>app.querySelector(s),alive=()=>!closed&&app.isConnected;
    // Teacher and student can share the same public video URL; reload enters the authorized editor.
    const routeParams=window.BWShort?.params()||new URLSearchParams(location.search);
    const requestedVideo=routeParams.get('video'),requestedSlug=routeParams.get('videoSlug');
    function publicVideoUrl(row){
      const short=window.BWShort?.lessonURL('video','',row,{rows:lessons});
      if(short)return short;
      const url=new URL('/hoc',location.href);url.searchParams.set('video',row.id);return url;
    }
    function setEditorUrl(row=null){
      const url=row?.id?publicVideoUrl(row):new URL('/classes.html?view=video-editor',location.href);
      if(url.href!==location.href)history.replaceState(null,'',url);
    }
    async function copyStudentVideo(){
      if(!draft?.id)return;
      const url=publicVideoUrl(lessons.find(row=>row.id===draft.id)||draft);
      try{await navigator.clipboard.writeText(url.href);message('Đã sao chép link video dành cho học sinh.');}
      catch{window.prompt('Sao chép link gửi học sinh:',url.href);}
    }
    const message=(text='',error=false)=>{
      const n=$('[data-ve-msg]');if(n){n.hidden=!text;n.textContent=text;n.classList.toggle('ve-error',error);n.scrollIntoView?.({block:'nearest'});}
      else note?.(text,error);
    };
    let aiKeyState=null,aiStatusRequest=null,aiKeyEpoch=0,aiKeyBusy=false,pendingAuto=null,autoBusy=false,autoSerial=0,autoLabel='',keyMessage='';
    const termRequests=new Set();
    let batch=null,batchNotice='',batchError=false;
    function aiError(code,text){const e=Error(text);e.code=code;return e;}
    async function aiCall(body){
      let result;
      try{result=await db.functions.invoke('bw-auto-subtitles',{body});}
      catch{throw Error('Không kết nối được dịch vụ AI. Kiểm tra mạng rồi thử lại.');}
      if(result?.error){
        // Supabase returns FunctionsHttpError for HTTP auth/network failures.
        // Only surface sanitized error text from our server, never raw provider details.
        let value=null;try{value=await result.error.context?.json?.();}catch{}
        if(value?.ok===false&&typeof value.error==='string')throw aiError(value.code,String(value.error).slice(0,350));
        throw Error('Dịch vụ AI chưa phản hồi được. Hãy kiểm tra kết nối hoặc đăng nhập lại.');
      }
      if(!result?.data||result.data.ok!==true)throw aiError(result?.data?.code,typeof result?.data?.error==='string'?result.data.error.slice(0,350):'Gemini chưa trả dữ liệu hợp lệ.');
      return result.data;
    }
    function updateAutoControls(){
      const status=$('[data-ve-key-status]'),keyButton=$('[data-ve="key"]'),generate=$('[data-ve="auto"]'),progress=$('[data-ve-auto-progress]');
      if(status)status.textContent=aiKeyState?.configured?'Đã kết nối Gemini':aiKeyState?'Chưa kết nối Gemini':'Chưa kiểm tra kết nối';
      if(status)status.classList.toggle('ve-ai-ready',!!aiKeyState?.configured);
      if(keyButton){keyButton.textContent=aiKeyState?.configured?'Cài đặt kết nối':'Kết nối Gemini';keyButton.disabled=aiKeyBusy||autoBusy||!!batch;}
      if(generate){generate.disabled=autoBusy||busy||!!batch;generate.textContent=autoBusy?'Đang xử lý…':'Tạo phụ đề tự động';generate.setAttribute('aria-busy',String(autoBusy));}
      if(progress){progress.hidden=!autoLabel;progress.textContent=autoLabel;}
    }
    async function readKeyStatus(){
      if(aiStatusRequest)return aiStatusRequest;
      const epoch=aiKeyEpoch;aiStatusRequest=aiCall({action:'status'}).then(r=>{if(alive()&&epoch===aiKeyEpoch){aiKeyState=r;updateAutoControls();renderKeyState();}return epoch===aiKeyEpoch?r:(aiKeyState||r);}).finally(()=>{aiStatusRequest=null;});
      return aiStatusRequest;
    }
    function keyDialog(){return $('[data-ve-key-dialog]');}
    function renderKeyState(){
      const dialog=keyDialog();if(!dialog)return;
      const status=dialog.querySelector('[data-ve-key-info]'),save=dialog.querySelector('[data-ve="save-key"]'),remove=dialog.querySelector('[data-ve="remove-key"]'),close=dialog.querySelector('[data-ve="close-key"]'),field=dialog.querySelector('[data-ve-api-key]'),note=dialog.querySelector('[data-ve-key-message]');
      if(status)status.textContent=aiKeyState?.source==='server'?'Bandwing đã có kết nối máy chủ. Anh có thể dùng ngay hoặc lưu khóa riêng.':aiKeyState?.configured?'Đã lưu khóa riêng của tài khoản giáo viên.':'Chưa có khóa Gemini được lưu.';
      if(save)save.disabled=aiKeyBusy;if(close)close.disabled=aiKeyBusy;
      if(remove){remove.hidden=aiKeyState?.source!=='teacher';remove.disabled=aiKeyBusy;}
      if(field)field.disabled=aiKeyBusy;
      if(note){note.hidden=!keyMessage;note.textContent=keyMessage;}
    }
    function openKeyDialog(pending=null){
      if(pending)pendingAuto=pending;
      keyMessage='';const dialog=keyDialog();if(!dialog)return;
      renderKeyState();dialog.querySelector('[data-ve-api-key]').value='';
      if(!dialog.open)dialog.showModal();
      // Refresh connection state without blocking manual editing afterward.
      void readKeyStatus().catch(()=>{if(!alive())return;keyMessage='Không kiểm tra được kết nối. Anh vẫn có thể lưu khóa hoặc thử lại sau.';renderKeyState();});
    }
    function closeKeyDialog(){
      const dialog=keyDialog();if(dialog?.open){dialog.querySelector('[data-ve-api-key]').value='';dialog.close();}
    }
    async function saveAiKey(){
      if(aiKeyBusy)return;const dialog=keyDialog(),field=dialog?.querySelector('[data-ve-api-key]');const apiKey=field?.value.trim()||'';
      if(!apiKey){keyMessage='Dán khóa API Gemini để kết nối.';renderKeyState();return;}
      aiKeyBusy=true;aiKeyEpoch++;keyMessage='Đang kết nối…';renderKeyState();
      // The key is supplied by the teacher and submitted once over HTTPS to the
      // teacher-only function. It is never placed in a URL, page text or browser storage.
      try{
        const result=await aiCall({action:'set_key',apiKey});
        if(!alive())return;aiKeyState=result;const pending=pendingAuto;pendingAuto=null;keyMessage='';closeKeyDialog();
        if(pending&&draft===pending.draft&&youtubeId(draft.link)===pending.id&&JSON.stringify(draft.cues)===pending.cues)void autoSubtitles(true);
        else message('Đã kết nối Gemini. Anh có thể tạo phụ đề hoặc xử lý các từ đã chọn.');
      }catch(e){if(alive()){keyMessage=e.message||'Không lưu được khóa.';renderKeyState();}}
      finally{if(field)field.value='';aiKeyBusy=false;updateAutoControls();renderKeyState();}
    }
    async function removeAiKey(){
      if(aiKeyBusy||!window.confirm('Gỡ khóa Gemini đã lưu của tài khoản giáo viên này?'))return;
      aiKeyBusy=true;aiKeyEpoch++;keyMessage='Đang gỡ khóa…';renderKeyState();
      try{aiKeyState=await aiCall({action:'remove_key'});keyMessage='Đã gỡ khóa riêng.';pendingAuto=null;}
      catch(e){keyMessage=e.message||'Không gỡ được khóa.';}
      finally{aiKeyBusy=false;renderKeyState();updateAutoControls();}
    }
    function stopAuto(){batch=null;termRequests.clear();batchNotice='';batchError=false;autoSerial++;autoBusy=false;autoLabel='';pendingAuto=null;updateAutoControls();}
    function autoCurrent(token,source,id){return alive()&&token===autoSerial&&draft===source&&youtubeId(draft?.link)===id;}
    // An existing lesson may cover only the spoken section before a longer
    // YouTube outro. Use the versioned teacher catalog, never a draft's duration.
    function savedClipEnd(seconds){
      if(!valid(seconds)||seconds<=LIMIT||!draft?.id||!playerId||youtubeId(draft.link)!==playerId)return null;
      const old=lessons.find(l=>l.id===draft.id&&l.version===draft.version);
      if(!old||(old.youtubeId??old.id)!==playerId||old.timingVerified!==true||old.transcriptVerified!==true)return null;
      const end=old.duration,last=old.cues?.at(-1)?.end;
      return valid(end)&&end>=1&&end<=LIMIT&&valid(last)&&last>0&&last<=end?end:null;
    }
    async function waitForVideo(source,id,token){
      if(!(playerReady&&playerId===id&&valid(observedDuration)))await loadVideo();
      const deadline=Date.now()+16000;
      while(autoCurrent(token,source,id)&&Date.now()<deadline){
        if(playerReady&&playerId===id){
          const measured=number(player?.getDuration());if(valid(measured)&&measured>=1){
            const clipEnd=savedClipEnd(measured);
            if(clipEnd!==null)return clipEnd;
            if(measured>LIMIT)throw Error('Video dài hơn 5 phút. Hãy chọn video ngắn hơn.');
            return measured;
          }
        }
        if(loadError!=null)throw Error('Không tải được video nhúng. Hãy kiểm tra video YouTube ở chế độ công khai.');
        await new Promise(resolve=>setTimeout(resolve,120));
      }
      throw Error('Chưa đọc được thời lượng từ YouTube. Hãy phát video rồi bấm Tạo phụ đề tự động lại.');
    }
    async function autoSubtitles(skipConfirm=false){
      if(!draft||autoBusy||busy||batch)return;const source=draft,id=youtubeId(draft.link);
      if(!id){message('Dán link YouTube hợp lệ để tạo phụ đề.',true);return;}
      if(!skipConfirm&&draft.cues.length&&!window.confirm('Tạo lại toàn bộ phụ đề? Các dòng và từ đã chọn trong bản chỉnh sửa sẽ bị thay thế. Bài đã công bố chưa thay đổi cho đến khi bấm Lưu & công bố.'))return;
      const snapshot=JSON.stringify(draft.cues),token=++autoSerial;
      autoBusy=true;autoLabel='Đang xác nhận kết nối Gemini…';updateStatus();
      try{
        const state=aiKeyState?.configured?aiKeyState:await readKeyStatus();
        if(!autoCurrent(token,source,id))return;
        if(!state.configured){openKeyDialog({draft:source,id,cues:snapshot});return;}
        autoLabel='Đang tải video và kiểm tra thời lượng…';updateAutoControls();
        const duration=await waitForVideo(source,id,token);if(!autoCurrent(token,source,id))return;
        autoLabel='Gemini đang chép lời, dịch Anh–Việt và tạo mốc ước lượng. Có thể mất vài phút; không cần bấm lại.';updateAutoControls();
        const result=await aiCall({action:'transcribe',videoId:id,duration});
        if(!autoCurrent(token,source,id))return;
        if(JSON.stringify(draft.cues)!==snapshot)throw Error('Phụ đề đã được chỉnh trong lúc Gemini xử lý. Không ghi đè nội dung hiện tại; hãy tạo lại nếu muốn.');
        const cues=normalizeAutoCues(result.cues,duration);
        draft.cues=cues;draft.duration=duration;if(!draft.title.trim()){draft.title=String(player?.getVideoData?.()?.title||'Video '+id).slice(0,180);$('[data-ve-field="title"]').value=draft.title;}const field=$('[data-ve-field="duration"]');if(field)field.value=duration;selected=0;
        draft.verifiedText=false;draft.verifiedTiming=false;changed();renderTimeline();renderDetail();renderWords();
        const timed=cues.filter(c=>c.wordTimes?.length).length,warnings=Array.isArray(result.warnings)?result.warnings.filter(x=>typeof x==='string').slice(0,3).join(' · '):'';
        message('Đã tạo '+cues.length+' dòng song ngữ; '+timed+' dòng có mốc từ ước lượng. Bấm một từ hoặc kéo qua một cụm trong danh sách phụ đề. Kiểm tra lời thoại và nghe thử điểm dừng trước khi công bố.'+(warnings?'\n'+warnings.slice(0,350):''));
        $('[data-ve-timeline]')?.scrollIntoView({block:'nearest',behavior:'smooth'});
      }catch(e){if(autoCurrent(token,source,id))message(e.message||'Không tạo được phụ đề tự động. Hãy thử lại hoặc nhập phụ đề thủ công.',true);}
      finally{if(token===autoSerial){autoBusy=false;autoLabel='';updateStatus();}}
    }
    function picked(){
      return draft?.cues.flatMap((c,i)=>termsOf(c).map((t,j)=>({c,t,i,j})))||[];
    }
    function pendingTerms(){return !!batch;}
    function updateFields(c){
      if(c!==draft?.cues[selected]||!c?.term)return;
      const t=c.term;
      for(const key of ['en','study','ipa','vi','note','start','end']){
        const el=$('[data-ve-term-field="'+key+'"]');
        if(el&&el!==document.activeElement)el.value=t[key]??(key==='study'&&!t.aiTiming?t.en:'');
      }
      updateTermAi(c);
    }
    // Vocabulary selection, merging and timing edits stay local. Only this
    // explicit action sends vocabulary to the server, including after a 429.
    function needsLookup(t){
      return !!(t.retryLookup||t.refreshStudy||!t.ipa?.trim()||!t.vi?.trim());
    }
    function updateBatchControls(chosen=picked()){
      const waiting=chosen.filter(({t})=>needsLookup(t)).length;
      for(const btn of app.querySelectorAll('[data-ve="process-terms"]')){
        btn.disabled=!!batch||!waiting||autoBusy||busy;
        btn.setAttribute('aria-busy',String(!!batch));
        btn.textContent=batch?'Đang xử lý '+batch.count+' mục…':waiting?'Xử lý một lần · '+waiting+' mục':chosen.length?'Đã đủ nghĩa và IPA':'Xử lý một lần';
      }
      const status=$('[data-ve-batch-status]');
      if(status){
        status.classList.toggle('ve-batch-error',batchError);
        status.textContent=batchNotice||(waiting?'Gemini sẽ tra '+waiting+' mục trong 1 yêu cầu. Anh có thể chọn thêm trước khi bấm.':
          chosen.length?'Kiểm tra lại nghĩa, IPA và nghe thử điểm dừng trước khi công bố.':'Chọn hết từ và cụm từ trong phụ đề trước khi gửi.');
      }
    }
    function lookupSnapshot({c,t},id,videoId){
      const from=position(c,t),context=c.en,term=context.slice(from,from+t.en.length);
      if(from<0||!term.trim()||context.length>1000||term.length>150)
        throw Error('Chọn lại “'+t.en+'” trong phụ đề trước khi gửi.');
      const request={id,term,context,from};
      if(t.study?.trim()&&(t.customStudy||t.retryLookup||!t.aiEnriched))request.study=t.study.trim();
      if(videoId&&t.aiTiming==='rough'&&valid(c.start)&&valid(c.end)&&c.end>c.start&&c.end<=LIMIT)
        request.timing={start:c.start,end:c.end};
      return {request,c,t,before:{...t}};
    }
    function applyLookup(rows,data){
      if(!Array.isArray(data.items))throw Error('Gemini chưa trả được danh sách từ. Các mục đã chọn vẫn được giữ.');
      // A missing, duplicate or mislabelled ID must not shift later answers.
      const byId=new Map(),touched=new Set(),updated=[];
      for(const item of data.items){
        if(Number.isInteger(item?.id))byId.set(item.id,byId.has(item.id)?null:item);
      }
      for(const {request,c,t,before} of rows){
        if(!draft.cues.includes(c)||!termsOf(c).includes(t)||c.en!==request.context||
           position(c,t)!==request.from||t.en!==before.en||t.study!==before.study||
           t.retryLookup!==before.retryLookup||t.refreshStudy!==before.refreshStudy)continue;
        const result=byId.get(request.id);
        if(!result||result.term!==request.term||![result.study,result.ipa,result.meaning].every(v=>typeof v==='string'&&v.trim())){
          if(needsLookup(t))t.aiError='Chưa nhận đủ dữ liệu. Mục này sẽ được tra ở lượt tiếp theo.';
          continue;
        }
        if(request.timing&&t.aiTiming==='rough'&&c.start===request.timing.start&&c.end===request.timing.end&&inside(c,result.timing)){
          t.start=result.timing.start;t.end=result.timing.end;t.aiTiming='audio';
        }
        const fields={study:request.study||result.study,ipa:result.ipa,vi:result.meaning,note:result.note||''};
        for(const [key,cap] of Object.entries({study:150,ipa:200,vi:300,note:1000})){
          if(typeof fields[key]!=='string'||t[key]!==before[key])continue;
          if(t[key]?.trim()&&(!(before.retryLookup||before.refreshStudy)||t.edited?.[key]))continue;
          t[key]=fields[key].trim().slice(0,cap);
        }
        t.aiEnriched=true;t.previousStudy=form(t);delete t.retryLookup;delete t.refreshStudy;delete t.aiError;
        updated.push({c,t});touched.add(c);
      }
      // Apply all timestamps before joining fragments, so a phrase can use
      // the last word's stop even when the provider reverses the results.
      let grouped=0;
      for(const {c,t} of updated){
        if(!termsOf(c).includes(t))continue;
        const previewing=playingTerm&&termsOf(c).includes(playingTerm);
        if(expandExpression(c,t)){
          grouped++;
          if(previewing&&!termsOf(c).includes(playingTerm))playingTerm=t;
        }
      }
      for(const c of touched){
        align(c);
        if(playingTerm&&termsOf(c).includes(playingTerm))playLimit=playingTerm.end;
      }
      if(touched.size){
        changed('time');renderTimeline();
        const cue=draft.cues[selected];
        if(touched.has(cue)){
          const snippet=$('.ve-snippet strong'),tags=$('[data-ve-term-panel] .ve-tags');
          if(snippet)snippet.innerHTML=clickable(cue);
          if(tags)tags.innerHTML=termTags(cue);
          updateFields(cue);
        }
      }
      const rest=picked().filter(({t})=>needsLookup(t)).length;
      batchError=!!rest;
      batchNotice=(grouped?'Đã gộp '+grouped+' cụm. ':'')+(rest?'Còn '+rest+' mục chờ tra. Bấm xử lý để chỉ gửi các mục này.':
        'Đã xử lý xong. Kiểm tra nghĩa, IPA và nghe thử điểm dừng trước khi công bố.');
    }
    async function processTerms(){
      if(!draft||batch||busy||autoBusy||aiKeyBusy)return;
      const source=draft,videoId=youtubeId(draft.link);
      const pending=picked().filter(({t})=>needsLookup(t));
      if(!pending.length)return;
      const job={count:pending.length};batch=job;batchError=false;
      const current=()=>alive()&&batch===job&&draft===source&&youtubeId(source.link)===videoId;
      batchNotice='Đang xử lý cả danh sách trong một yêu cầu. Anh không cần bấm lại.';
      try{
        rememberWork();
        const rows=pending.map((v,id)=>lookupSnapshot(v,id,videoId));
        for(const {t} of rows)termRequests.add(t);
        updateStatus();renderWords();
        const state=aiKeyState?.configured?aiKeyState:await readKeyStatus();
        if(!current())return;
        if(!state.configured){
          batchNotice='Kết nối Gemini rồi bấm xử lý. Các mục đã chọn vẫn được giữ.';
          openKeyDialog();return;
        }
        if(rows.some(({c,t,request:r})=>!draft.cues.includes(c)||!termsOf(c).includes(t)||c.en!==r.context||!needsLookup(t))){
          batchNotice='Danh sách đã thay đổi. Bấm xử lý để gửi các mục hiện tại.';return;
        }
        const body={action:'terms',items:rows.map(r=>r.request)};
        if(rows.some(r=>r.request.timing))body.videoId=videoId;
        const data=await aiCall(body);
        if(current())applyLookup(rows,data);
      }catch(e){
        if(!current())return;
        batchError=true;
        batchNotice=e.code==='quota'?'Gemini đang giới hạn lượt dùng. Danh sách vẫn còn. Đợi rồi bấm xử lý lại khi có hạn mức.':
          (e.message||'Chưa xử lý được từ vựng.')+' Các mục đã chọn vẫn được giữ.';
      }finally{
        if(batch===job){
          termRequests.clear();batch=null;
          if(alive()&&draft===source){rememberWork();updateStatus();renderWords();}
        }
      }
    }
    function updateExpression(c,t){
      const previewing=playingTerm&&termsOf(c).includes(playingTerm);
      if(!expandExpression(c,t))return false;
      changed('time');renderTimeline();
      if(c===draft.cues[selected]){
        // Refresh only the marked text and term buttons while the teacher types.
        const snippet=$('.ve-snippet strong'),tags=$('[data-ve-term-panel] .ve-tags');
        if(snippet)snippet.innerHTML=clickable(c);
        if(tags)tags.innerHTML=termTags(c);
        updateFields(c);
      }
      if(previewing&&(playingTerm===t||!termsOf(c).includes(playingTerm))){
        playingTerm=t;playLimit=t.end;
      }
      renderWords();
      return true;
    }
    function recalculate(c){
      for(const t of termsOf(c))resetTiming(c,t);
      align(c);updateFields(c);
    }
    function updateTermAi(c){
      if(c!==draft?.cues[selected]||!c?.term)return;
      const state=$('[data-ve-term-ai-status]'),button=$('[data-ve="enrich-term"]');if(!state||!button)return;
      const t=c.term,pending=termRequests.has(t),missing=!t.ipa?.trim()||!t.vi?.trim();
      button.disabled=!!batch||busy||autoBusy;
      button.hidden=missing;
      button.textContent=t.retryLookup||t.refreshStudy?'Bỏ tra lại':'Thêm vào lượt tra tiếp';
      state.textContent=pending?'Đang xử lý cùng danh sách…':needsLookup(t)?t.aiError||'Đã chọn · Chờ xử lý chung':'';
      state.classList.toggle('ve-ai-error',!!t.aiError&&!pending);state.hidden=!state.textContent;
      const timing=$('[data-ve-timing]');
      if(timing){
        const rough=t.aiTiming==='rough';
        timing.classList.toggle('ve-rough',rough&&!pending);
        timing.textContent=rough&&pending?'Đang căn theo lời thoại…':!inside(c,t)?'Cần mốc của câu phụ đề':(rough?'Ước lượng theo câu · Nên nghe thử':t.aiTiming==='audio'?'Ước lượng từ âm thanh':t.aiTiming==='words'?'Theo mốc từ trong phụ đề':'Điểm dừng')+' · '+format(t.end);
      }
    }
    // Keep the vocabulary work in this tab across refreshes. Never persist
    // connection credentials, requests or an instruction to run Gemini.
    let draftScope='',savedHere=false,saveTimer=null;
    function localKey(d){
      return draftScope&&d?draftScope+(d.id?d.id+':'+d.version:'new'):'';
    }
    function rememberWork(){
      clearTimeout(saveTimer);saveTimer=null;
      if(!draftScope||!draft||!dirty||!draft.cues.length)return;
      const videoId=youtubeId(draft.link);
      if(!videoId)return;
      try{
        const row={...draft,link:videoId};
        sessionStorage.setItem(localKey(row),JSON.stringify({row,selected}));
        savedHere=true;
        const label=$('[data-ve-dirty]');
        if(label)label.textContent='Đã lưu nháp trong tab này';
      }catch{savedHere=false;}
    }
    function readWork(lesson){
      if(!draftScope)return null;
      try{
        const raw=JSON.parse(sessionStorage.getItem(localKey(lesson||{}))||'null'),row=raw?.row;
        if(!row||row.id!==(lesson?.id??null)||row.version!==(lesson?.version??null)||
           !youtubeId(row.link)||lesson&&youtubeId(row.link)!==(lesson.youtubeId??lesson.id)||
           typeof row.title!=='string'||!Array.isArray(row.cues)||!row.cues.length||row.cues.length>MAX_CUES)return null;
        if(row.cues.some(c=>typeof c?.en!=='string'||typeof c.vi!=='string'||termsOf(c).some(t=>typeof t.en!=='string')))return null;
        return {row,selected:Number.isInteger(raw.selected)&&row.cues[raw.selected]?raw.selected:0};
      }catch{return null;}
    }
    function forgetWork(){
      clearTimeout(saveTimer);savedHere=false;
      try{if(draftScope&&draft)sessionStorage.removeItem(localKey(draft));}catch{}
    }
    function changed(kind='content'){
      if(!draft)return;dirty=true;if(!batch){batchNotice='';batchError=false;}
      if(draftScope){
        const savedHereBefore=savedHere; savedHere=false;clearTimeout(saveTimer);
        if(!draft.cues.length){if(savedHereBefore||draft.id)forgetWork();}else saveTimer=setTimeout(rememberWork,300);
      }
      if(kind==='content'){draft.verifiedText=false;draft.verifiedTiming=false;}
      else if(kind==='time')draft.verifiedTiming=false;
      updateStatus();
    }
    function cleanupPlayer(){
      loadSerial++;clearInterval(clock);clock=null;playerReady=false;playerId=null;playLimit=null;playingTerm=null;pendingSeek=null;observedDuration=null;loadError=null;
      if(player){try{player.destroy();}catch{} player=null;}
    }
    function confirmLeave(){return !(dirty||autoBusy||batch)||window.confirm(autoBusy||batch?'Gemini đang xử lý. Rời trang sẽ bỏ kết quả chưa nhận; hạn mức API có thể đã được sử dụng. Tiếp tục rời?':'Thay đổi chưa được công bố. Bạn muốn rời bản chỉnh sửa?');}
    const beforeUnload=e=>{rememberWork();if(dirty||autoBusy||batch){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',beforeUnload);
    window.addEventListener('pagehide',()=>{rememberWork();closed=true;cleanupPlayer();window.removeEventListener('beforeunload',beforeUnload);},{once:true});
    function setList(){
      rememberWork();stopAuto();cleanupPlayer();draft=null;selected=-1;dirty=false;savedHere=false;
      const saved=readWork(null);
      const resume=saved?'<button type="button" data-ve="resume" class="ve-pick">Tiếp tục bản nháp · '+esc((saved.row.title||saved.row.link).slice(0,60))+'</button>':'';
      setEditorUrl();
      app.innerHTML='<div class="ve"><header class="ve-head"><div><h1>Quản lý video</h1><p>Thêm bài học từ vựng qua video cho tất cả các lớp.</p></div><div class="ve-head-actions">'+resume+'<button type="button" class="primary" data-ve="new">+ Thêm video</button></div></header><p class="ve-message" data-ve-msg role="status" hidden></p><div class="ve-list">'+lessons.map((l,i)=>{
        const source=youtubeId(l.youtubeId??l.id);
        return '<button type="button" class="ve-card" data-ve="edit" data-i="'+i+'"><span class="ve-cover">'+(source?'<img src="https://i.ytimg.com/vi/'+source+'/mqdefault.jpg" alt="" loading="lazy" onerror="this.hidden=true">':'')+'<span class="ve-play">▶</span></span><span class="ve-card-info"><span class="ve-card-index">Video '+String(i+1).padStart(2,'0')+'</span><strong>'+esc(l.title)+'</strong><span class="ve-meta">'+(l.words?.length??0)+' từ · '+(l.cues?.length??0)+' dòng phụ đề</span><span class="ve-edit-link">Chỉnh sửa →</span></span></button>';
      }).join('')+(lessons.length?'':'<div class="ve-blank">Chưa có video nào. Bấm “Thêm video” để tạo bài đầu tiên.</div>')+'</div></div>';
    }
    function edit(index,resume=false){
      if(!confirmLeave())return;stopAuto();cleanupPlayer();
      const old=index<0?null:lessons[index],cached=readWork(old);
      if(cached&&!old&&!resume&&!window.confirm('Tab này còn bản nháp chưa công bố. Tạo bài mới sẽ thay bản nháp khi lưu. Tiếp tục?'))return;
      const restore=cached&&(resume||old&&window.confirm('Tiếp tục bản nháp đã lưu trong tab này? Bấm Hủy để xem bản đã công bố.'));
      draft=restore?cached.row:toDraft(old);
      selected=restore?cached.selected:(draft.cues.length?0:-1);savedHere=dirty=!!restore;
      setEditorUrl(index<0?null:lessons[index]);
      // Recover old split selections in the editable copy only. The teacher
      // still previews and publishes it through the normal versioned save.
      let grouped=0;
      for(const c of draft.cues)for(const t of termsOf(c)){
        if(termsOf(c).includes(t)&&expandExpression(c,t))grouped++;
      }
      if(grouped){draft.verifiedTiming=false;dirty=true;}
      renderEditor();
      if(grouped)message('Đã gộp '+grouped+' cụm trong bản chỉnh sửa. Nghe thử điểm dừng trước khi công bố.');
      void readKeyStatus().catch(()=>{});
      if(draft.id||restore)void loadVideo();
    }
    function renderEditor(){
      app.innerHTML='<div class="ve"><header class="ve-head ve-editor-head"><div><button type="button" class="ve-back" data-ve="back">← Danh sách video</button><h1>'+(draft.id?'Chỉnh sửa bài học':'Thêm video mới')+'</h1><p>'+ (draft.id?'Chỉnh sửa áp dụng mọi lớp; điểm quiz cũ được giữ, lượt đang học dở sẽ bắt đầu theo bản mới.':'Video được công bố cho tất cả các lớp sau khi anh hoàn tất nội dung.')+'</p></div><div class="ve-head-actions"><span data-ve-dirty class="ve-meta"></span>'+ (draft.id?'<button type="button" data-ve="copy-video-link">Sao chép link</button>':'')+'<button type="button" class="primary" data-ve="publish">Lưu &amp; công bố</button></div></header>'+
      '<p class="ve-message" data-ve-msg role="status" hidden></p>'+
      '<section class="ve-panel ve-media"><div class="ve-preview"><div class="ve-video" data-ve-video><div data-ve-placeholder class="ve-video-placeholder">▶<small>Dán link YouTube để xem video</small></div></div><div class="ve-clock"><span>Đang ở <strong data-ve-clock>0:00.000</strong></span><span data-ve-video-status>Chưa tải video</span><button type="button" data-ve="return-detail">Về dòng đang chỉnh ↓</button></div><div class="ve-caption-preview" data-ve-caption><strong>Phụ đề Anh</strong><span>Phụ đề Việt</span></div><div class="ve-preview-word" data-ve-popup hidden></div></div>'+
      '<div class="ve-media-fields"><h2>Thông tin video</h2><label>Link YouTube <input data-ve-field="link" '+(draft.id?'readonly':'')+' value="'+esc(draft.link)+'" placeholder="https://www.youtube.com/watch?v=…"></label><div class="ve-auto-actions"><button type="button" class="primary ve-auto-button" data-ve="auto">Tạo phụ đề tự động</button><button type="button" data-ve="load">Chỉ tải video</button></div><div class="ve-ai-box"><div class="ve-ai-connection"><span data-ve-key-status>Chưa kiểm tra kết nối</span><button type="button" data-ve="key">Kết nối Gemini</button></div><p class="ve-help">Gemini đọc link video <b>công khai</b>, tạo phụ đề Anh–Việt và mốc từ ước lượng. Sau đó chỉ cần chọn cụm khó.</p><p class="ve-ai-progress" data-ve-auto-progress role="status" aria-live="polite" hidden></p></div><label>Tiêu đề <input data-ve-field="title" maxlength="180" value="'+esc(draft.title)+'" placeholder="Tên video"></label><label>Thời lượng video (giây) <input type="number" data-ve-field="duration" min="1" max="'+LIMIT+'" step=".001" value="'+esc(draft.duration??'')+'" placeholder="Tự điền khi tải video"></label><p class="ve-help">Video tối đa 5 phút. AI có thể nghe nhầm và mốc dừng chỉ là ước lượng; luôn kiểm tra trước khi công bố. Vẫn có thể nhập phụ đề thủ công.</p></div></section>'+
      '<section class="ve-panel ve-subtitles"><div class="ve-section-head"><div><h2>Phụ đề song ngữ</h2><p><b>Bấm một từ</b> hoặc <b>kéo từ đầu đến cuối cụm</b> trong phụ đề tiếng Anh. Chọn hết các mục khó rồi bấm <b>Xử lý một lần</b> bên dưới.</p></div><button type="button" data-ve="add-cue">+ Thêm dòng</button></div>'+
      '<details class="ve-import"><summary>Nhập phụ đề từ SRT / VTT / JSON</summary><div class="ve-import-controls"><label>Dữ liệu nhập<select data-ve-import-mode><option value="en">Tiếng Anh (thay danh sách dòng)</option><option value="vi">Tiếng Việt (ghép theo mốc thời gian)</option><option value="both">Song ngữ JSON</option></select></label><label>Chọn tệp<input type="file" accept=".srt,.vtt,.json,.txt,text/plain,application/json" data-ve-import-file></label></div><textarea data-ve-import-text rows="5" placeholder="Dán nội dung SRT/VTT hoặc JSON: [{&quot;start&quot;:1,&quot;end&quot;:3,&quot;en&quot;:&quot;…&quot;,&quot;vi&quot;:&quot;…&quot;}]"></textarea><button type="button" data-ve="import">Nhập phụ đề</button><small>Nhập tiếng Anh trước, sau đó tiếng Việt; kiểm tra lại từng dòng được ghép. Có thể tự nhập bằng nút + Thêm dòng.</small></details>'+
      '<div class="ve-cue-layout"><div class="ve-timeline-wrap"><div class="ve-timeline-title"><strong data-ve-cue-count></strong><small data-ve-term-count></small></div><div class="ve-timeline" data-ve-timeline aria-label="Dòng phụ đề"></div></div><div class="ve-detail" data-ve-detail></div></div></section>'+
      '<section class="ve-panel ve-review"><div class="ve-section-head"><div><h2>Từ vựng đã chọn</h2><p>Mỗi từ hoặc cụm từ tương ứng với một câu quiz Anh ↔ Việt.</p></div><strong data-ve-quiz-count class="ve-pill">0 mục</strong></div><div class="ve-batch"><button type="button" class="primary" data-ve="process-terms" disabled>Xử lý một lần</button><p data-ve-batch-status role="status" aria-live="polite"></p></div><div data-ve-words></div><div data-ve-summary class="ve-meta" role="status"></div><div class="ve-publish-footer"><span class="ve-meta">Học sinh tất cả các lớp sẽ thấy bài sau khi công bố.</span><button type="button" class="primary" data-ve="publish">Lưu &amp; công bố</button></div></section><dialog class="ve-key-dialog" data-ve-key-dialog aria-labelledby="ve-key-heading"><h2 id="ve-key-heading">Kết nối Gemini</h2><p class="ve-meta" data-ve-key-info></p><ol><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>, đăng nhập và tạo API key của anh.</li><li>Dùng dự án có hạn mức miễn phí nếu không muốn phát sinh phí; không cần bật thanh toán.</li><li>Sao chép toàn bộ khóa bằng nút Copy trong Google AI Studio. Giữ nguyên dấu chấm nếu có. Không gửi khóa qua tin nhắn.</li></ol><label>Gemini API key<input type="password" autocomplete="off" spellcheck="false" data-ve-api-key autocapitalize="none" placeholder="Dán toàn bộ API key tại đây"></label><p class="ve-help">Khóa riêng được lưu bảo mật trên máy chủ của Bandwing, không hiện lại trong trình duyệt. Google xử lý video công khai và các từ anh gửi; hạn mức tùy tài khoản.</p><p class="ve-key-message" data-ve-key-message role="status" hidden></p><div class="ve-key-actions"><button type="button" data-ve="remove-key" class="ve-subtle" hidden>Gỡ khóa riêng</button><button type="button" data-ve="close-key">Đóng</button><button type="button" class="primary" data-ve="save-key">Lưu kết nối</button></div></dialog></div>';
      keyDialog()?.addEventListener('cancel',e=>{if(aiKeyBusy){e.preventDefault();return;}pendingAuto=null;const field=keyDialog()?.querySelector('[data-ve-api-key]');if(field)field.value='';});
      keyDialog()?.addEventListener('close',()=>{if(!aiKeyBusy)pendingAuto=null;});
      renderTimeline();renderDetail();renderWords();updateStatus();
    }
    let drag=null;
    function clickable(c){
      let offset=0,html='';
      const items=termsOf(c);
      for(const p of lexicalSpans(c.en)){
        const marked=items.some(t=>{const at=position(c,t);return at>=0&&p.from>=at&&p.to<=at+t.en.length;});
        html+=esc(c.en.slice(offset,p.from))+'<span data-ve-token="'+p.from+'" data-until="'+p.to+'"'+(marked?' class="ve-chosen"':'')+'>'+esc(c.en.slice(p.from,p.to))+'</span>';
        offset=p.to;
      }
      return html+esc(c.en.slice(offset));
    }
    function renderTimeline(){
      if(!draft||drag)return;const list=$('[data-ve-timeline]'),old=list?.scrollTop||0;
      if(!list)return;
      $('[data-ve-cue-count]').textContent=draft.cues.length+' dòng';
      $('[data-ve-term-count]').textContent=picked().length+' đã chọn';
      list.innerHTML=draft.cues.length?draft.cues.map((c,i)=>'<button type="button" data-ve="select-cue" data-i="'+i+'" class="ve-cue'+(i===selected?' ve-active':'')+(c.term?' ve-cue-picked':'')+'"><small>'+String(i+1).padStart(2,'0')+' · '+format(c.start)+' – '+format(c.end)+'</small><strong lang="en">'+(clickable(c)||'Chưa nhập tiếng Anh')+'</strong><span lang="vi">'+esc(c.vi||'Chưa nhập tiếng Việt')+'</span></button>').join(''):'<p class="ve-blank">Chưa có phụ đề. Dán link rồi bấm Tạo phụ đề tự động, hoặc nhập tệp.</p>';
      list.scrollTop=old;
    }
    function timeField(label,scope,key,value){return '<label>'+label+'<span class="ve-time-control"><input type="number" step=".001" min="0" max="'+LIMIT+'" data-ve-'+scope+'-field="'+key+'" value="'+esc(value??'')+'"><button type="button" data-ve="capture" data-scope="'+scope+'" data-k="'+key+'" title="Lấy thời điểm đang phát">Lấy mốc</button></span></label>';}
    function renderDetail(){
      const detail=$('[data-ve-detail]'),c=draft?.cues[selected];if(!detail)return;
      if(!c){detail.innerHTML='<div class="ve-detail-empty">Chọn dòng phụ đề để biên tập nội dung và từ vựng.</div>';return;}
      detail.innerHTML='<div class="ve-detail-head"><h3>Dòng '+(selected+1)+'</h3><button type="button" data-ve="play-cue">▶ Phát dòng</button></div>'+
      '<div class="ve-snippet"><strong lang="en">'+(clickable(c)||'Nhập lời thoại trong phần chỉnh phụ đề.')+'</strong><p>'+esc(c.vi)+'</p></div>'+
      '<div class="ve-term" data-ve-term-panel>'+(c.term?termPanel(c):'<p>Bấm vào một từ hoặc kéo qua cả cụm tiếng Anh. Chọn xong, bấm “Xử lý một lần” để tra nghĩa và IPA cho cả danh sách.</p>')+'</div>'+
      '<details class="ve-more" '+(!c.en?'open':'')+'><summary>Chỉnh phụ đề và thời gian câu</summary><div class="ve-settings">'+
      '<div class="ve-transport"><strong data-ve-detail-clock>—</strong><button type="button" data-ve="toggle-play">▶ / ❚❚</button><button type="button" data-ve="shift-time" data-delta="-0.25">−0,25s</button><button type="button" data-ve="shift-time" data-delta="0.25">+0,25s</button><select data-ve-speed aria-label="Tốc độ phát"><option value="1">1×</option><option value="0.75">0.75×</option><option value="0.5">0.5×</option></select></div>'+
      '<div class="ve-two">'+timeField('Bắt đầu câu (giây)','cue','start',c.start)+timeField('Kết thúc câu (giây)','cue','end',c.end)+'</div>'+
      '<label>Tiếng Anh <textarea rows="3" maxlength="1000" data-ve-cue-field="en" placeholder="Nhập chính xác lời thoại">'+esc(c.en)+'</textarea></label><div class="ve-pick-row"><button type="button" class="ve-pick" data-ve="pick-term">+ Chọn phần bôi đen</button><button type="button" data-ve="split-cue" title="Tách tại con trỏ tiếng Anh và mốc thời gian phát">Tách dòng tại mốc</button></div>'+
      '<label>Tiếng Việt <textarea rows="2" maxlength="1000" data-ve-cue-field="vi" placeholder="Bản dịch tự nhiên, đúng ngữ cảnh">'+esc(c.vi)+'</textarea></label><button type="button" class="ve-subtle" data-ve="delete-cue">Xóa dòng</button></div></details>';
      updateTermAi(c);
    }
    function termTags(c){
      const items=termsOf(c);
      return items.map((v,j)=>'<button type="button" data-ve="switch-term" aria-pressed="'+(v===c.term)+'" data-j="'+j+'">'+esc(v.en)+'</button>').join('')+
        (items.length>1?'<button type="button" class="ve-pick" data-ve="join-terms">Gộp '+items.length+' mục trên dòng này</button>':'');
    }
    function termPanel(c){
      const t=c.term;
      return '<div class="ve-detail-head"><h3>Đã chọn trong phim</h3><button type="button" class="ve-subtle" data-ve="remove-term">Bỏ từ</button></div>'+
      '<div class="ve-tags">'+termTags(c)+'</div>'+
      '<label>Dạng học trong quiz<input data-ve-term-field="study" maxlength="150" value="'+esc(t.study??(t.aiTiming?t.aiEnriched?t.en:'':t.en))+'" placeholder="Điền khi xử lý hoặc tự nhập"></label>'+
      '<div class="ve-two"><label>Phiên âm IPA <input data-ve-term-field="ipa" maxlength="200" placeholder="/…/" value="'+esc(t.ipa)+'"></label><label>Nghĩa theo ngữ cảnh <input data-ve-term-field="vi" maxlength="300" placeholder="Nghĩa tiếng Việt" value="'+esc(t.vi)+'"></label></div>'+
      '<div class="ve-term-ai-actions"><small data-ve-term-ai-status role="status" hidden></small><button type="button" data-ve="enrich-term" hidden>Thêm vào lượt tra tiếp</button></div>'+
      '<div class="ve-detail-head"><small data-ve-timing></small><button type="button" data-ve="preview-term">▶ Nghe thử điểm dừng</button></div>'+
      '<details class="ve-more"><summary>Chỉnh sửa nâng cao</summary><div class="ve-settings"><label>Giải thích thêm<textarea rows="2" data-ve-term-field="note" maxlength="1000">'+esc(t.note)+'</textarea></label>'+
      '<div class="ve-two">'+timeField('Bắt đầu từ (giây)','term','start',t.start)+timeField('Dừng sau từ (giây)','term','end',t.end)+'</div>'+
      '<div class="ve-tags"><button type="button" data-ve="nudge" data-delta="-0.1">Sớm 0,1 giây</button><button type="button" data-ve="nudge" data-delta="0.1">Muộn 0,1 giây</button><button type="button" data-ve="realign">Tự căn lại</button></div></div></details>';
    }
    function renderWords(){
      if(!draft)return;const panel=$('[data-ve-words]');if(!panel)return;
      const chosen=picked(),pending=chosen.filter(({t})=>termRequests.has(t)).length;
      const errors=chosen.filter(({t})=>t.aiError&&(!t.ipa||!t.vi)).length;
      const rough=chosen.filter(({t})=>t.aiTiming==='rough').length;
      const summary=$('[data-ve-summary]');
      if(summary)summary.textContent=[chosen.length===1?'Chọn thêm một từ hoặc cụm khác để có phương án cho quiz.':'',pending?'Đang xử lý '+pending+' mục…':'',errors?errors+' mục chưa tra được.':'',rough?rough+' mốc ước lượng theo câu. Nên nghe thử trước khi công bố.':''].filter(Boolean).join(' ');
      $('[data-ve-quiz-count]').textContent=chosen.length+' mục · '+chosen.length+' câu';
      panel.innerHTML=chosen.length?'<div class="ve-wordlist">'+chosen.map(({i,j,t})=>'<button type="button" class="ve-wordrow" data-ve="jump-word" data-i="'+i+'" data-j="'+j+'"><span><strong lang="en">'+esc(form(t))+'</strong><small>'+esc(t.ipa||'')+'</small></span><span>'+esc(termRequests.has(t)?'Đang xử lý…':t.vi||'Chờ xử lý chung')+'</span><time class="'+(t.aiTiming==='rough'?'ve-rough':'')+'">'+(t.aiTiming==='rough'?'≈ ':'')+format(t.end)+'</time><span class="ve-edit-link">Xem</span></button>').join('')+'</div>':'<p class="ve-blank">Chọn ít nhất 2 từ hoặc cụm từ để tạo quiz.</p>';
    }
    function updateStatus(){
      if(!draft)return;
      const d=$('[data-ve-dirty]');if(d)d.textContent=dirty?(savedHere?'Đã lưu nháp trong tab này':'Có thay đổi chưa lưu'):draft.id?'Bản '+draft.version:'Bản mới';
      app.querySelectorAll('[data-ve="publish"]').forEach(b=>b.disabled=busy||autoBusy||pendingTerms());updateBatchControls();updateAutoControls();updateTermAi(draft.cues[selected]);
    }
    function choose(i,scroll=false){
      if(i<0||i>=draft.cues.length)return;selected=i;renderTimeline();renderDetail();
      if(scroll)$('[data-ve-detail]')?.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    function selectedCue(){if(!draft||selected<0||!draft.cues[selected])throw Error('Hãy chọn một dòng phụ đề trước.');return draft.cues[selected];}
    function actualTime(pause=false){
      if(!playerReady||!player)throw Error('Hãy tải và phát video trước khi lấy mốc.');
      const position=number(player.getCurrentTime());
      if(!valid(position))throw Error('Chưa đọc được thời điểm phát.');
      if(pause){player.pauseVideo();playLimit=null;playingTerm=null;pendingSeek=null;}
      return round(position);
    }
    function captionAt(t){
      const c=draft?.cues.find(row=>valid(row.start)&&valid(row.end)&&row.start<=t&&t<row.end);const target=$('[data-ve-caption]');
      if(!target)return;const en=c?.en||'—',vi=c?.vi||'—';
      if(target.dataset.en===en&&target.dataset.vi===vi)return;
      target.dataset.en=en;target.dataset.vi=vi;target.innerHTML='<strong lang="en">'+esc(en)+'</strong><span lang="vi">'+esc(vi)+'</span>';
    }
    function hidePopup(){const p=$('[data-ve-popup]');if(p)p.hidden=true;}
    function showPopup(t){const p=$('[data-ve-popup]');if(!p)return;p.hidden=false;p.innerHTML='<strong lang="en">'+esc(form(t))+'</strong><span>'+esc(t.ipa)+'</span><b>'+esc(t.vi)+'</b>'+(t.note?'<small>'+esc(t.note)+'</small>':'')+'<button type="button" data-ve="continue-preview">Xem tiếp →</button>';}
    function updateClock(){
      if(!playerReady||!alive()||!draft)return;
      try{
        const t=actualTime(),status=$('[data-ve-clock]');if(status)status.textContent=format(t);const dc=$('[data-ve-detail-clock]');if(dc)dc.textContent=format(t);
        const duration=number(player.getDuration()),clipEnd=savedClipEnd(duration);
        if(valid(duration)&&duration>0){
          observedDuration=duration;
          if(duration>LIMIT){
            const s=$('[data-ve-video-status]');
            const label=clipEnd===null?'Video dài hơn 5 phút.':'Bài học kết thúc ở '+format(clipEnd)+' · Video gốc '+format(duration);
            if(s&&s.textContent!==label)s.textContent=label;
          }
          else if(draft.duration==null){
            draft.duration=duration;
            const f=$('[data-ve-field="duration"]');if(f&&document.activeElement!==f)f.value=draft.duration;changed('meta');
          }
        }
        captionAt(t);
        if(pendingSeek){if(Math.abs(t-pendingSeek.start)<=.6||(t>=pendingSeek.start&&t<playLimit))pendingSeek=null;else if(Date.now()-pendingSeek.when>5000){pendingSeek=null;playLimit=null;playingTerm=null;player.pauseVideo();message('YouTube chưa tới đúng mốc; hãy thử phát lại.',true);return;}else return;}
        if(playLimit!==null&&t>=playLimit){player.pauseVideo();const term=playingTerm;playLimit=null;playingTerm=null;if(term)showPopup(term);}
        else if(clipEnd!==null&&t>=clipEnd&&player.getPlayerState()===1)player.pauseVideo();
      }catch{}
    }
    function previewRange(start,end,term=null){
      if(!playerReady||!player)throw Error('Tải video trước khi xem thử.');
      if(!valid(start)||!valid(end)||start<0||end<=start)throw Error('Hãy nhập mốc bắt đầu và kết thúc hợp lệ.');
      const clipEnd=savedClipEnd(observedDuration);
      if(clipEnd!==null&&end>clipEnd)throw Error('Mốc xem thử vượt quá phần bài học đã lưu.');
      hidePopup();playLimit=end;playingTerm=term;pendingSeek={start,when:Date.now()};player.seekTo(start,true);player.playVideo();
    }
    async function loadVideo(){
      const id=youtubeId(draft?.link);if(!id){message('Link YouTube không hợp lệ.',true);return;}
      if(draft.id&&id!==youtubeId(lessons.find(l=>l.id===draft.id)?.youtubeId??draft.id)){message('Không thể thay nguồn YouTube của bài đã công bố.',true);return;}
      if(playerReady&&playerId===id)return;
      cleanupPlayer();const token=loadSerial;const container=$('[data-ve-video]'),state=$('[data-ve-video-status]');
      if(!container)return;
      state.textContent='Đang tải…';container.innerHTML='<div class="ve-video-placeholder">Đang kết nối YouTube…</div>';
      try{
        const YT=await youtube();if(token!==loadSerial||!alive()||!draft||!container.isConnected)return;
        const node=document.createElement('div');container.replaceChildren(node);
        playerId=id;
        player=new YT.Player(node,{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,origin:location.origin,rel:0},events:{
          onReady:e=>{
            if(token!==loadSerial||!alive()||!draft)return;player=e.target;playerReady=true;state.textContent='Đã tải';try{const title=player.getVideoData()?.title;if(title&&!draft.title){draft.title=String(title).slice(0,180);const f=$('[data-ve-field="title"]');if(f)f.value=draft.title;changed('meta');}}catch{}updateClock();clock=setInterval(updateClock,80);
          },
          onError:e=>{if(token!==loadSerial||!alive())return;playerReady=false;loadError=e.data;clearInterval(clock);state.textContent='Không phát được video (mã '+e.data+').';message('YouTube không phát video nhúng này. Hãy kiểm tra quyền nhúng và video nguồn.',true);}
        }});
      }catch(e){if(token===loadSerial&&alive()){state.textContent='Lỗi tải video';message(e.message||String(e),true);}}
    }
    function addCue(){
      if(draft.cues.length>=MAX_CUES)throw Error('Đã đạt số dòng tối đa.');
      const index=selected>=0?selected+1:draft.cues.length,last=draft.cues[index-1],start=valid(last?.end)?last.end:0;
      draft.cues.splice(index,0,{start,end:null,en:'',vi:'',term:null});changed();choose(index,true);
    }
    function splitCue(){
      const c=selectedCue(),t=actualTime(true),enInput=$('[data-ve-cue-field="en"]'),viInput=$('[data-ve-cue-field="vi"]'),cut=enInput.selectionStart;
      const first=c.en.slice(0,cut).trim(),second=c.en.slice(cut).trim();
      if(!valid(c.start)||!valid(c.end)||t<=c.start||t>=c.end||!first||!second)throw Error('Đặt con trỏ giữa câu tiếng Anh, sau đó đưa video tới đúng mốc tách bên trong thời gian dòng.');
      if(termsOf(c).length>1||termsOf(c).some(t=>termRequests.has(t)))throw Error('Dòng đang có nhiều từ hoặc đang tra từ. Không cần tách dòng để chọn thêm.');
      if(c.term&&(!valid(c.term.start)||!valid(c.term.end)||c.term.start<t&&c.term.end>t))throw Error('Điểm tách cắt qua thời gian từ đã chọn. Chỉnh lại mốc hoặc bỏ từ trước.');
      if(c.term&&!((c.term.end<=t&&first.toLowerCase().includes(c.term.en.toLowerCase()))||(c.term.start>=t&&second.toLowerCase().includes(c.term.en.toLowerCase()))))throw Error('Từ đã chọn không nằm trọn trong nửa dòng tương ứng.');
      const cutVi=viInput.selectionStart,splitVi=cutVi>0&&cutVi<c.vi.length;
      const a={start:c.start,end:t,en:first,vi:splitVi?c.vi.slice(0,cutVi).trim():'',term:c.term&&c.term.end<=t?c.term:null};
      const b={start:t,end:c.end,en:second,vi:splitVi?c.vi.slice(cutVi).trim():'',term:c.term&&c.term.start>=t?c.term:null};
      if(c.aiGenerated){
        a.aiGenerated=b.aiGenerated=true;
        const preserve=(part,offset)=>{part.wordTimes=(c.wordTimes||[]).filter(w=>w.from>=offset&&w.to<=offset+part.en.length&&w.start>=part.start&&w.end<=part.end).map(w=>({...w,from:w.from-offset,to:w.to-offset}));};
        preserve(a,c.en.slice(0,cut).search(/\S/));preserve(b,cut+c.en.slice(cut).search(/\S/));
      }
      // Keep the original translation visible for convenient editing if no explicit VN split was placed.
      if(!splitVi)a.vi=c.vi;
      draft.cues.splice(selected,1,a,b);changed();choose(selected+1,true);renderWords();message('Đã tách dòng. Kiểm tra lại bản dịch tiếng Việt ở hai phần.');
    }
    function pickRange(i,lo,hi){
      const c=draft?.cues[i];if(!c||busy||autoBusy)return;
      const parts=lexicalSpans(c.en).filter(p=>p.from<hi&&p.to>lo);
      if(!parts.length||hi<=lo)throw Error('Chọn một từ hoặc cụm từ tiếng Anh trong phụ đề.');
      const at=parts[0].from,end=parts.at(-1).to,en=c.en.slice(at,end);
      if(en.length>150)throw Error('Chọn một cụm ngắn hơn, tối đa 150 ký tự.');
      const items=termsOf(c),hits=items.filter(t=>{const start=position(c,t);return start<end&&start+t.en.length>at;});
      if(hits.length===1&&position(c,hits[0])<=at&&position(c,hits[0])+hits[0].en.length>=end){
        activate(c,items,hits[0]);choose(i);return;
      }
      if(hits.length&&!window.confirm('Thay '+hits.length+' mục đã chọn bằng một cụm “'+en+'” và tạo một câu quiz?'))return;
      if(picked().length-hits.length>=MAX_WORDS)throw Error('Mỗi bài tối đa '+MAX_WORDS+' từ.');
      const t={en,at,vi:'',ipa:'',note:'',start:null,end:null};
      activate(c,[...items.filter(v=>!hits.includes(v)),t],t);
      resetTiming(c,t);align(c);
      selected=i;changed('time');renderDetail();renderTimeline();renderWords();
    }
    function pickTerm(){
      const input=$('[data-ve-cue-field="en"]');
      pickRange(selected,input.selectionStart,input.selectionEnd);
    }
    function chooseToken(el){
      const i=Number(el.closest('[data-i]')?.dataset.i??selected);
      pickRange(i,Number(el.dataset.veToken),Number(el.dataset.until));
    }
    // Use token boundaries, including reverse drags, to avoid clipping the
    // first/last letter. Let the browser handle vertical touch scrolling.
    app.addEventListener('pointerdown',e=>{
      const token=e.target.closest?.('[data-ve-token]');
      if(!token||e.button!==0||e.isPrimary===false||!draft||busy||autoBusy)return;
      const line=token.closest('strong'),i=Number(token.closest('[data-i]')?.dataset.i??selected);
      drag={line,i,source:draft,first:token,last:token,id:e.pointerId};
      token.classList.add('ve-drag');
      line.setPointerCapture?.(e.pointerId);
    });
    app.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const token=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ve-token]');
      if(!token||!drag.line.contains(token)||token===drag.last)return;
      drag.last=token;
      const a=Number(drag.first.dataset.veToken),b=Number(token.dataset.veToken);
      for(const el of drag.line.querySelectorAll('[data-ve-token]')){
        const x=Number(el.dataset.veToken);el.classList.toggle('ve-drag',x>=Math.min(a,b)&&x<=Math.max(a,b));
      }
    });
    function finishPick(e){
      if(!drag||drag.id!==e.pointerId)return;
      const {source,i,line,first,last}=drag;drag=null;
      for(const el of line.querySelectorAll('.ve-drag'))el.classList.remove('ve-drag');
      if(source!==draft||!line.isConnected||e.type!=='pointerup'){renderTimeline();return;}
      const hit=document.elementFromPoint(e.clientX,e.clientY);
      if(!line.contains(hit)){renderTimeline();return;}
      const final=hit.closest('[data-ve-token]')||last;
      try{pickRange(i,Math.min(+first.dataset.veToken,+final.dataset.veToken),Math.max(+first.dataset.until,+final.dataset.until));}
      catch(err){message(err.message,true);}
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(type,finishPick);
    function importAction(){
      const raw=$('[data-ve-import-text]').value,mode=$('[data-ve-import-mode]').value;
      const res=importCaptions(parseCaptions(raw),mode,draft.cues);
      if(mode!=='vi'&&draft.cues.length&&!window.confirm('Thay toàn bộ phụ đề hiện tại trong bản chỉnh sửa và bỏ các từ đã chọn?'))return;
      draft.cues=res.cues;selected=draft.cues.length?0:-1;changed();renderTimeline();renderDetail();renderWords();
      message(mode==='vi'?'Đã ghép '+res.matched+' dòng; '+res.unmatched+' dòng cần kiểm tra/nhập tay, '+res.unused+' dòng nguồn chưa dùng.':'Đã nhập '+res.cues.length+' dòng phụ đề.');
    }
    async function publish(){
      if(busy||!draft||autoBusy||pendingTerms())return;
      const refresh=picked().some(({t})=>t.retryLookup||t.refreshStudy);
      if(refresh){message('Có mục đang chờ tra lại. Bấm “Xử lý một lần” hoặc chọn “Bỏ tra lại” nếu đã tự kiểm tra.',true);return;}
      let payload;
      try{
        if(draft.id&&!dirty)throw Error('Chưa có thay đổi để công bố.');
        const clipEnd=savedClipEnd(observedDuration);
        if(clipEnd!==null){
          if(draft.duration!==clipEnd)throw Error('Giữ thời lượng phần bài học đã lưu là '+clipEnd+' giây.');
        }else{
          if(valid(observedDuration)&&observedDuration>LIMIT)throw Error('Video dài hơn 5 phút. Hãy chọn video ngắn hơn.');
          if(valid(observedDuration)&&valid(draft.duration)&&Math.abs(draft.duration-observedDuration)>1)throw Error('Thời lượng đã nhập không khớp video. Thời lượng thực: '+observedDuration.toFixed(3)+' giây.');
        }
        if(!draft.id&&[100,101,150].includes(loadError))throw Error('Video nguồn không tồn tại hoặc không cho phép nhúng. Hãy chọn video khác.');
        if(!draft.id&&(!playerReady||!valid(observedDuration)||observedDuration<1))throw Error('Tải và phát video để kiểm tra nguồn và thời lượng trước khi công bố.');
        payload=serialize(draft,true);
      }catch(e){message(e.message,true);return;}
      const count=picked().filter(({t})=>t.aiTiming==='rough').length;
      const review=(count?count+' điểm dừng chỉ ước lượng theo độ dài câu. ':'')+'Anh đã kiểm tra phụ đề và điểm dừng chưa? Bấm OK để xác nhận và công bố cho tất cả các lớp.'+(draft.id?' Điểm cũ vẫn được giữ. Học sinh đang làm dở sẽ bắt đầu lại.':'');
      if(!window.confirm(review))return;
      payload.transcriptVerified=true;payload.timingVerified=true;
      busy=true;updateStatus();message('Đang lưu…');
      const expected=draft.version;
      try{
        const result=await BWClass.rpc(db,'bw_vocab_video_teacher_save',{p_lesson:payload,p_expected_version:expected});
        if(!alive())return;
        if(!result||!Array.isArray(result.lessons)||!result.lesson)throw Error('Phản hồi máy chủ không đúng định dạng.');
        lessons=result.lessons;forgetWork();dirty=false;setList();message('Đã công bố “'+result.lesson.title+'”.');
      }catch(e){message(e.message||String(e),true);}finally{busy=false;updateStatus();}
    }
    app.addEventListener('mousedown',e=>{if(e.target.closest?.('[data-ve="pick-term"]'))e.preventDefault();});
    app.addEventListener('input',e=>{
      if(!draft)return;const el=e.target,k=el.dataset.veField,ck=el.dataset.veCueField,tk=el.dataset.veTermField;
      if(k){draft[k]=k==='duration'?number(el.value):el.value;if(k==='link'){stopAuto();if(playerId&&youtubeId(el.value)!==playerId){for(const c of draft.cues){c.wordTimes=[];recalculate(c);}cleanupPlayer();const video=$('[data-ve-video]');if(video)video.innerHTML='<div class="ve-video-placeholder">▶<small>Tải video nguồn mới</small></div>';}draft.duration=null;const f=$('[data-ve-field="duration"]');if(f)f.value='';changed();}else changed(k==='duration'?'time':'meta');return;}
      const c=draft.cues[selected];if(!c)return;
      if(ck){
        c[ck]=['start','end'].includes(ck)?number(el.value):el.value;
        if(ck!=='vi'){c.wordTimes=[];recalculate(c);}
        if(ck==='en')for(const t of termsOf(c)){if(t.aiEnriched)t.retryLookup=true;}
        const snippet=$('.ve-snippet');
        if(snippet)snippet.innerHTML='<strong lang="en">'+clickable(c)+'</strong><p>'+esc(c.vi)+'</p>';
        changed(['start','end'].includes(ck)?'time':'content');renderTimeline();renderWords();return;
      }
      if(tk&&c.term){
        const time=tk==='start'||tk==='end',t=c.term;
        if(tk==='study'&&!t.customStudy)t.previousStudy=form(t);
        t[tk]=time?number(el.value):el.value;
        if(tk==='study'){
          t.customStudy=true;t.aiError='';t.refreshStudy=!!(t.ipa&&t.vi&&normalize(form(t))!==normalize(t.previousStudy));
        }
        if(['vi','ipa','note'].includes(tk)){
          (t.edited??={})[tk]=!!t[tk]?.trim();delete t.aiError;
          if(t.edited.vi&&t.edited.ipa){delete t.refreshStudy;delete t.retryLookup;}
        }
        if(time){t.aiTiming=false;align(c);}
        changed(time?'time':'meta');renderTimeline();renderWords();
      }
    });
    app.addEventListener('change',async e=>{
      if(!draft)return;const el=e.target;
      if(el.dataset.veTermField==='study'){
        const c=selectedCue(),t=c.term;
        if(t&&t.customStudy){
          updateExpression(c,t);
        }
      }
      if(el.dataset.veCueField==='en'){
        const c=selectedCue();
        for(const t of termsOf(c)){
          if(!termsOf(c).includes(t)||position(c,t)<0)continue;
          updateExpression(c,t);
        }
      }
      if(el.hasAttribute('data-ve-speed')){try{if(!playerReady)throw Error('Tải video để đổi tốc độ.');player.setPlaybackRate(Number(el.value));}catch(err){message(err.message||String(err),true);}}
      if(el.hasAttribute('data-ve-import-file')&&el.files?.[0]){
        try{if(el.files[0].size>2_000_000)throw Error('Tệp phụ đề quá lớn (tối đa 2 MB).');const text=await el.files[0].text();const input=$('[data-ve-import-text]');if(input)input.value=text;}
        catch(err){message(err.message||String(err),true);}
      }
    });
    app.addEventListener('click',async e=>{
      const token=e.target.closest('[data-ve-token]');
      if(token){
        try{chooseToken(token);}catch(err){message(err.message,true);}
        return;
      }
      const b=e.target.closest('[data-ve]');if(!b||b.disabled)return;const action=b.dataset.ve;
      try{
        if(action==='resume'){edit(-1,true);return;}if(action==='new'){edit(-1);return;}if(action==='edit'){edit(Number(b.dataset.i));return;}
        if(action==='back'){if(!busy&&confirmLeave())setList();return;}if(!draft||busy)return;
        if(action==='copy-video-link'){await copyStudentVideo();return;}
        if(action==='auto'){void autoSubtitles();return;}
        if(action==='key'){openKeyDialog();return;}
        if(action==='save-key'){void saveAiKey();return;}
        if(action==='remove-key'){void removeAiKey();return;}
        if(action==='close-key'){if(!aiKeyBusy){pendingAuto=null;closeKeyDialog();}return;}
        if(action==='process-terms'){void processTerms();return;}
        if(action==='enrich-term'){
          const t=selectedCue().term;if(!t||batch)return;
          if(t.retryLookup||t.refreshStudy){delete t.retryLookup;delete t.refreshStudy;}else t.retryLookup=true;
          changed('meta');renderWords();return;
        }
        if(action==='publish'){void publish();return;}if(action==='load'){if(!autoBusy)void loadVideo();return;}
        if(action==='return-detail'){ $('[data-ve-detail]')?.scrollIntoView({block:'center',behavior:'smooth'});return;}
        if(action==='toggle-play'){const t=actualTime();if(player.getPlayerState()===1){player.pauseVideo();playLimit=null;playingTerm=null;pendingSeek=null;}else{hidePopup();player.playVideo();}return;}
        if(action==='shift-time'){const t=actualTime(true);player.seekTo(Math.max(0,Math.min(savedClipEnd(observedDuration)||observedDuration||draft.duration||LIMIT,t+Number(b.dataset.delta))),true);hidePopup();return;}
        if(action==='select-cue'||action==='jump-word'||action==='switch-term'){
          const i=Number(b.dataset.i??selected),c=draft.cues[i],items=termsOf(c);
          if(b.dataset.j!==undefined&&items[+b.dataset.j])activate(c,items,items[+b.dataset.j]);
          choose(i,action==='jump-word');return;
        }
        if(action==='nudge'||action==='realign'){
          const c=selectedCue(),t=c.term;if(!t)return;
          if(action==='nudge'){
            const items=termsOf(c),next=items[items.indexOf(t)+1];
            const end=round(t.end+Number(b.dataset.delta));
            if(!valid(t.end)||end<=t.start||end>(next?.start??c.end))throw Error('Điểm dừng phải nằm trong câu và trước cụm tiếp theo.');
            t.end=end;t.aiTiming=false;
          }else resetTiming(c,t);
          align(c);changed('time');updateFields(c);renderWords();
          if(action==='realign'&&t.aiTiming==='rough'&&!termRequests.has(t)){t.retryLookup=true;changed('time');renderWords();}
          return;
        }
        if(action==='add-cue'){addCue();return;}
        if(action==='import'){importAction();return;}
        if(action==='delete-cue'){const c=selectedCue();if(c.term&&!window.confirm('Xóa dòng và từ đã chọn khỏi bản chỉnh sửa?'))return;draft.cues.splice(selected,1);selected=Math.min(selected,draft.cues.length-1);changed();renderTimeline();renderDetail();renderWords();return;}
        if(action==='pick-term'){pickTerm();return;}
        if(action==='join-terms'){
          const c=selectedCue(),items=termsOf(c),last=items.at(-1);
          if(items.length<2||items.some(v=>position(c,v)<0))throw Error('Chọn lại cụm từ trong phụ đề.');
          pickRange(selected,position(c,items[0]),position(c,last)+last.en.length);return;
        }
        if(action==='remove-term'){const c=selectedCue();activate(c,termsOf(c).filter(v=>v!==c.term));align(c);changed('time');renderDetail();renderTimeline();renderWords();return;}
        if(action==='split-cue'){splitCue();return;}
        if(action==='capture'){
          const c=selectedCue(),t=actualTime(true),scope=b.dataset.scope,k=b.dataset.k,target=scope==='term'?c.term:c;
          if(!target)throw Error('Chọn từ trước.');
          if(scope==='term'&&(t<c.start||t>c.end||(k==='start'?t>=target.end:t<=target.start)))throw Error('Vị trí phát nằm ngoài khoảng hợp lệ. Hãy dùng Tự căn lại.');
          target[k]=t;if(scope==='cue'){c.wordTimes=[];recalculate(c);}else{target.aiTiming=false;align(c);}const field=$('[data-ve-'+scope+'-field="'+k+'"]');if(field)field.value=t;changed('time');renderTimeline();renderWords();return;
        }
        if(action==='play-cue'){const c=selectedCue();previewRange(c.start,c.end);return;}
        if(action==='preview-term'){const c=selectedCue();if(!c.term||!valid(c.term.end)||c.term.end>c.end||c.term.end<=c.start)throw Error('Nhập mốc kết thúc từ bên trong dòng.');previewRange(c.start,c.term.end,c.term);$('[data-ve-video]')?.scrollIntoView({block:'center',behavior:'smooth'});return;}
        if(action==='continue-preview'){hidePopup();player?.playVideo();}
      }catch(err){message(err.message||String(err),true);}
    });
    app.innerHTML='<div class="ve"><h1>Quản lý video</h1><p class="ve-message" data-ve-msg role="status">Đang tải danh sách video…</p></div>';
    return BWClass.rpc(db,'bw_vocab_video_teacher_catalog',{}).then(async result=>{
      if(!alive())return;if(!result||!Array.isArray(result.lessons))throw Error('Dữ liệu video không đúng định dạng.');
      lessons=result.lessons;
      try{
        const uid=(await db.auth?.getSession?.())?.data?.session?.user?.id;
        if(uid)draftScope='bw-video-editor:1:'+uid+':';
      }catch{}
      if(!alive())return;
      const matches=requestedSlug?lessons.filter(l=>window.BWShort?.matchesLesson(l,requestedSlug,lessons)):[];
      const index=requestedSlug?(matches.length===1?lessons.indexOf(matches[0]):-1):requestedVideo?lessons.findIndex(l=>l.id===requestedVideo):-1;
      if(index>=0)edit(index);
      else {setList();if(requestedVideo||requestedSlug)message('Video không còn trong danh sách.',true);}
    }).catch(e=>message(e.message||String(e),true));
  }
  return {mount,youtubeId,seconds,parseCaptions,importCaptions,toDraft,serialize,format,normalizeAutoCues,mapWordTimes,selectionTiming,align,termsOf,resetTiming};
})();
