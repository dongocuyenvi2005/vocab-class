'use strict';
window.BWDictation=(()=>{
 // Keep the same word boundaries as bw_lis_dictation_words. A missing apostrophe
 // in a contraction doesn't prevent a learner from practising the next line.
 const words=s=>(s||'').toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9']+/g)||[];
 const plain=w=>w.replace(/'/g,'');
 const normalized=s=>words(s).map(plain).filter(Boolean).join(' ');
 const matches=(s,line)=>!!normalized(line)&&normalized(s)===normalized(line);
 function splitLines(text){
  const lines=[];
  // Preserve times, decimals, initials and titles. Pauses in a transcript are
  // boundaries too, without asking the learner to transcribe missing speech.
  const parts=[];
  let at=0;
  for(const m of text.matchAll(/\r?\n+|\[…\]|…+|\.{3,}|[.!?]["'”’]?(?=\s|$)/g)){
   const end=m.index+m[0].length;
   const stop=/^[.!?]["'”’]?$/.test(m[0]);
   if(m[0]==='.'&&/\b(?:Mr|Ms|Mrs|Dr|Prof|St|Sr|Jr|e\.g|i\.e)$/.test(text.slice(at,m.index)))continue;
   parts.push(text.slice(at,stop?end:m.index));at=end;
  }
  parts.push(text.slice(at));
  for(const part of parts){
   let units=part.trim().split(/\s+/).filter(Boolean);
   while(units.length){
    let take=units.length;
    if(take>14){
     // Prefer phrase boundaries, leaving at least four words in the tail.
     const max=Math.min(13,take-4);
     take=Math.min(max,Math.ceil(units.length/Math.ceil(units.length/12)));
     const ideal=take;let best=-Infinity;
     for(let i=5;i<=max;i++){
      const score=(/[,;:]$/.test(units[i-1])?5:/^(and|but|which|because|so|when|while|if|that|where|or|although)$/i.test(units[i])?3:0)-Math.abs(i-ideal)*.6;
      if(score>best){best=score;take=i}
     }
    }
    const line=units.splice(0,take).join(' ');
    if(normalized(line))lines.push(line);
   }
  }
  return lines;
 }

 // The next character depends only on the correct prefix, never on the
 // number of attempts. Re-checking unchanged input cannot reveal more.
 function hint(line,typed){
  const expected=normalized(line).split(' '),actual=normalized(typed).split(' ');
  let word=0;
  while(word<expected.length&&expected[word]===actual[word])word++;
  if(word===expected.length)return actual.length>word?'Em đang thừa từ ở cuối câu.':'Em bấm Kiểm tra nhé.';
  const want=expected[word],got=actual[word]||'';
  let at=0;
  while(at<want.length&&want[at]===got[at])at++;
  const label='Từ thứ '+(word+1);
  if(at===want.length){
   return expected[word+1]&&got.slice(at).startsWith(expected[word+1])?
    label+' cần một khoảng trắng sau chữ thứ '+at+'.':label+' thừa chữ sau vị trí '+at+'.';
  }
  // normalized() limits the displayed character to a single ASCII letter or digit.
  return label+' · '+(/\d/.test(want[at])?'Chữ số':'Chữ')+' thứ '+(at+1)+' <b lang="en" class="bw-hint-letter">'+want[at]+'</b>';
 }

 // Only handle Space in an active dictation. Between words the first Space
 // types a separator, another Space replays without changing the answer.
 document.addEventListener('keydown',ev=>{
  if((ev.code!=='Space'&&ev.key!==' ')||ev.defaultPrevented||ev.isComposing||ev.altKey||ev.shiftKey)return;
  const replay=document.getElementById('lis-dictation-replay');
  if(!replay||replay.disabled)return;
  const t=ev.target;
  if(t.id==='lis-dictation-input'){
   if(!t.readOnly&&!ev.ctrlKey&&!ev.metaKey){
    const pos=t.selectionStart;
    if(pos!==t.selectionEnd||(t.value&&(!pos||!/\s/.test(t.value[pos-1]))))return;
   }
  }else if(t!==document.body&&t!==document.documentElement){
   if(!t.closest?.('.lis-dictation')||t.closest('select,input,textarea,[contenteditable="true"]'))return;
  }
  ev.preventDefault();
  if(!ev.repeat)replay.click();
 });

 // Estimated cuts only: gaps in speech help with timing, but cannot align a transcript exactly.
 async function originalWindows(url,start,end,lines,decode){
  if(!lines.length||!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return [];
  const weights=lines.map(line=>Math.min(6.9,.6+.45*(String(line).match(/\S+/g)?.length||1)));
  const total=weights.reduce((a,b)=>a+b,0),limit=6.9999;
  let left=start,right=end,energy=null,peak=0;
  const step=.02;
  // Only inspect an already cached local blob. Skip expensive decodes on large files.
  if(end-start<=120){
   try{
    const audio=await decode(url);
    const samples=audio.samples,rate=audio.sampleRate,base=Math.round(rate*start);
    const block=Math.round(rate*step),frames=Math.floor((end-start)/step);
    if(frames>=5&&audio.duration>=end-.1){
     energy=new Float32Array(frames);
     // Only examine the requested interval, in 20 ms frames.
     for(let i=0;i<frames;i++){
      const from=base+i*block,to=Math.min(from+block,samples.length);
      let power=0;
      for(let j=from;j<to;j++)power+=samples[j]*samples[j];
      energy[i]=Math.sqrt(power/block);
      peak=Math.max(peak,energy[i]);
     }
    }
   }catch{energy=null}
  }
  if(!energy||peak<.0001)energy=null;
  if(energy){
   const voiced=v=>v>peak*.05;
   const first=energy.findIndex(voiced);
   let last=energy.length-1;
   while(last>first&&!voiced(energy[last]))last--;
   // Ignore isolated clicks. Leave a little air before and after the speech.
   if((last-first)*step>Math.min(.5,total*.25)){
    left=Math.max(left,start+first*step-.12);
    right=Math.min(right,start+(last+1)*step+.16);
   }
  }
  // Loose evidence ranges can include surrounding conversation. Keep the central
  // portion when the clip is much longer than a plausible reading of the lines.
  const span=Math.min(right-left,total*1.25,weights.length*limit);
  left+=(right-left-span)/2;
  right=Math.min(end,left+span);
  const cuts=[],clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  let previous=left,remaining=total;
  for(let i=0;i<weights.length;i++){
   const count=weights.length-i-1;
   if(!count){cuts.push({start:previous,end:right});break}
   const floor=Math.min(.4,(right-previous)/(count+1)*.5);
   const low=Math.max(previous+floor,right-count*limit);
   const high=Math.min(previous+limit,right-count*floor);
   const target=clamp(previous+(right-previous)*weights[i]/remaining,low,high);
   let split=target;
   if(energy){
    const radius=Math.min(.95,(target-previous)*.38,(right-target)*.38);
    const from=Math.max(2,Math.ceil((Math.max(low,target-radius)-start)/step));
    const to=Math.min(energy.length-3,Math.floor((Math.min(high,target+radius)-start)/step));
    let best=Infinity;
    for(let j=from;j<=to;j++){
     const t=start+j*step;
     const level=(energy[j-2]+energy[j-1]+energy[j]+energy[j+1]+energy[j+2])/5;
     const score=Math.min(1,level/(peak*.18))+.7*((t-target)/radius)**2;
     if(score<best){best=score;split=t}
    }
   }
   cuts.push({start:previous,end:split});
   previous=split;remaining-=weights[i];
  }
  return cuts;
 }

 // Keep one source per active view to avoid decoding the entire Part again
 // for each question. Only retain a mono channel at speech-analysis quality.
 async function decodeBlob(url){
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Offline||!url.startsWith('blob:'))throw Error('No local audio');
  const response=await fetch(url);
  if(!response.ok||Number(response.headers.get('content-length'))>6*1024*1024)throw Error('Large source');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength>6*1024*1024)throw Error('Large source');
  const audio=await new Offline(1,1,8000).decodeAudioData(bytes);
  return {samples:audio.getChannelData(0),sampleRate:audio.sampleRate,duration:audio.duration};
 }
 function mount({app,get,bind,set,head,btn,esc,run,back,live,showReview,draftKey,source,invalidate,check,review,part}){
  let state=review.dictation,rate=1,busy=false;
  let decoded;
  const decode=url=>{
   if(decoded?.url!==url)decoded={url,task:decodeBlob(url)};
   return decoded.task;
  };
  const evidence=new Map(review.review.map(e=>[e.number,e]));
  const nums=state.numbers,pending=()=>nums.find(n=>!state.items[n]?.done);
  const windows=new Map(),drafts=new Map();
  const id=s=>get('lis-dictation-'+s);
  const progress=()=>'Đã xong '+state.done+'/'+state.required+' câu sai hoặc bỏ trống';
  const time=t=>'0:'+String(Math.floor(Math.max(t,0))).padStart(2,'0');
  function draft(n,lines){
   if(!drafts.has(n)){
    let data;
    try{data=JSON.parse(localStorage.getItem(draftKey+n))}catch{}
    const answers=[];
    if(Array.isArray(data?.answers)){
     for(const v of data.answers){
      if(answers.length>=lines.length-1||typeof v!=='string'||!matches(v,lines[answers.length]))break;
      answers.push(v);
     }
    }
    drafts.set(n,{answers,text:typeof data?.text==='string'&&data?.answers?.length===answers.length?data.text:''});
   }
   return drafts.get(n);
  }
  function save(n,d){
   try{if(d)localStorage.setItem(draftKey+n,JSON.stringify(d));else localStorage.removeItem(draftKey+n)}catch{}
  }
  function render(n=pending(),position){
   if(!live()||busy)return;
   if(!state.pending){
    set(head(4,'Đã hoàn thành Part '+part,btn('lis-retake','Làm lại bài',true))+
     '<section class="w-panel lis-dictation-finish"><h2>✓ Hoàn thành Dictation!</h2><p>Em đã chép đủ '+state.required+'/'+state.required+' đoạn dẫn chứng.</p><div class="w-actions">'+btn('lis-dictation-review','← Xem lại bài')+btn('lis-dictation-home','Về danh sách',true)+'</div></section>');
    bind('lis-dictation-review',()=>run(showReview));bind('lis-dictation-home',back);return;
   }
   const e=evidence.get(n),lines=splitLines(e?.evidence||'');
   if(!lines.length||normalized(lines.join(' '))!==normalized(e.evidence))throw Error('Thiếu lời dẫn chứng câu '+n+'. Em báo giáo viên kiểm tra nhé.');
   const d=draft(n,lines),done=!!state.items[n]?.done;
   const i=position??(done?0:d.answers.length),line=lines[i],last=i===lines.length-1;
   let solved=done||i<d.answers.length,heard=solved;
   set(head(4,'Dictation bắt buộc')+
    '<section class="w-panel lis-dictation"><div class="lis-dictation-header"><div><h2>Nghe chép từng câu</h2><p id="lis-dictation-progress">'+progress()+'</p></div><progress max="'+state.required+'" value="'+state.done+'" aria-label="Tiến độ Dictation"></progress></div>'+
    '<nav class="lis-dictation-numbers" aria-label="Câu cần Dictation">'+nums.map(q=>'<button type="button" data-dictation-q="'+q+'" '+(q===n?'aria-current="step" ':'')+'class="'+(state.items[q]?.done?'complete':q===n?'current':'')+'" '+(!state.items[q]?.done&&q!==pending()?'disabled':'')+'>'+(state.items[q]?.done?'✓ ':'')+q+'</button>').join('')+'</nav>'+
    '<div class="lis-dictation-body"><div class="lis-dictation-meta"><strong>Dẫn chứng câu '+n+'</strong><span id="lis-dictation-counter">Câu nghe '+(i+1)+'/'+lines.length+'</span></div>'+
    '<audio id="lis-dictation-player" preload="metadata"></audio>'+
    '<div class="lis-dictation-audio">'+
    '<button class="primary" type="button" id="lis-dictation-play" disabled>▶ Phát</button><button type="button" id="lis-dictation-replay" aria-keyshortcuts="Space" title="Nghe lại câu này (Space)" disabled>↻ Nghe lại</button>'+
    '<label>Tốc độ <select id="lis-dictation-rate"><option value="0.6">0.6×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label></div>'+
    '<div class="lis-dictation-audio bw-clip" id="lis-dictation-clip" hidden><output id="lis-dictation-time">0:00 / 0:00</output><input type="range" id="lis-dictation-seek" min="0" max="1" step=".05" value="0" aria-label="Vị trí trong câu" disabled>'+
    '<button type="button" id="lis-dictation-earlier" title="Dịch đoạn nghe sớm hơn một giây">−1 giây</button><button type="button" id="lis-dictation-later" title="Dịch đoạn nghe muộn hơn một giây">+1 giây</button></div>'+
    '<p id="lis-dictation-status" role="status"></p>'+
    '<form id="lis-dictation-form"><label for="lis-dictation-input">Bản chép của em <small>· '+normalized(line).split(' ').length+' từ</small></label>'+
    '<textarea id="lis-dictation-input" rows="3" maxlength="500" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Type what you hear…"></textarea>'+
    '<div id="lis-dictation-feedback" aria-live="polite"></div><div class="lis-dictation-actions">'+
    (i?btn('lis-dictation-prev','← Câu trước'):'')+
    '<button type="button" id="lis-dictation-hint" disabled>Gợi ý 1 chữ</button>'+
    '<button class="primary" type="submit" id="lis-dictation-check" disabled>Kiểm tra</button><button type="button" class="primary" id="lis-dictation-next" hidden>Câu tiếp theo →</button></div></form>'+
    '<p class="bw-keys"><kbd>Space</kbd> nghe lại · Khi đang gõ, nhấn hai lần để cách từ rồi nghe lại. <kbd>Enter</kbd> kiểm tra hoặc sang câu tiếp theo.</p></div></section>');
   const input=id('input'),feedback=id('feedback'),submit=id('check'),next=id('next'),player=id('player');
   const play=id('play'),replay=id('replay'),help=id('hint'),seek=id('seek'),status=id('status');
   const here=()=>live()&&id('player')===player;
   const enable=()=>{
    help.disabled=busy||solved||!heard;
    submit.disabled=help.disabled||!input.value.trim();
   };
   function showHint(){
    if(!here()||busy||solved||!heard)return;
    feedback.innerHTML='<p class="bw-letter-hint">'+hint(line,input.value)+'</p>';
    input.focus({preventScroll:true});
   }
   help.onclick=showHint;
   input.value=done?line:solved?d.answers[i]:d.text;
   input.oninput=()=>{if(!solved&&!busy){d.text=input.value;save(n,d);feedback.replaceChildren();enable()}};
   input.onpaste=input.ondrop=ev=>ev.preventDefault();
   app.querySelectorAll('[data-dictation-q]:not([disabled])').forEach(b=>b.onclick=()=>render(+b.dataset.dictationQ));
   bind('lis-dictation-prev',()=>render(n,i-1));
   next.onclick=()=>{if(solved&&here()){if(last)render();else render(n,i+1)}};
   function correct(){
    solved=true;input.readOnly=true;help.hidden=submit.hidden=true;next.hidden=false;
    next.textContent=last?(state.pending?'Dẫn chứng tiếp theo →':'Hoàn thành →'):'Câu tiếp theo →';
    feedback.innerHTML='<p class="bw-match"><strong>✓ '+(done?'Đã hoàn thành':'Chính xác!')+'</strong> <span lang="en">'+esc(line)+'</span></p>';
    if(!done)next.focus({preventScroll:true});
   }
   if(solved)correct();
   async function verify(){
    if(!here()||busy||solved||!heard||!input.value.trim())return;
    stop();
    const typed=input.value.trim();
    if(!matches(typed,line)){
     showHint();return;
    }
    if(!last){
     d.answers.push(typed);d.text='';save(n,d);correct();return;
    }
    const all=[...d.answers,typed].join(' ');
    if(!matches(all,e.evidence))throw Error('Lời dẫn chứng đã thay đổi. Em mở lại bài nhé.');
    // The existing RPC saves a whole question. Restore only apostrophes that
    // differ from its stricter spelling after validating every learner word.
    const target=words(e.evidence),actual=words(all);
    let text=all;
    if(target.join(' ')!==actual.join(' ')){
     const typedWords=actual.filter(plain);
     let j=0;
     text=target.map(word=>{
      if(!plain(word))return word;
      const letters=Array.from(plain(typedWords[j++]));
      return word.replace(/[a-z0-9]/g,()=>letters.shift());
     }).join(' ');
    }
    busy=true;enable();input.readOnly=true;feedback.textContent='Đang lưu…';
    try{
     const updated=await check(n,text);
     if(!here())return;
     if(!updated?.items?.[n]?.done)throw Error('Bản chép chưa được xác nhận. Em thử lại nhé.');
     state=updated;save(n,null);
     id('progress').textContent=progress();app.querySelector('.lis-dictation-header progress').value=state.done;
     const b=app.querySelector('[data-dictation-q="'+n+'"]');
     b.classList.add('complete');b.textContent='✓ '+n;
     const upcoming=app.querySelector('[data-dictation-q="'+pending()+'"]');
     if(upcoming){upcoming.disabled=false;upcoming.onclick=()=>render()}
     correct();
    }catch(err){
     if(here()){input.readOnly=false;feedback.textContent='Chưa lưu được. '+(err.message||'Em bấm Kiểm tra để thử lại.')}
    }finally{busy=false;if(here())enable()}
   }
   id('form').onsubmit=ev=>{ev.preventDefault();run(verify)};
   input.onkeydown=ev=>{
    if(ev.isComposing||ev.repeat)return;
    if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();if(solved)next.click();else if(!submit.disabled)submit.click()}
   };

   // Use only the original recording, with a hard stop at the line boundary.
   let timer,start=0,end=0,low=0,high=0,epoch=0;
   function stop(){
    clearTimeout(timer);
    player.pause();play.textContent='▶ Phát';
   }
   function listened(){
    heard=true;enable();
    if(!solved&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
   }
   function update(){
    if(!here()||end<=start)return;
    const pos=Math.max(0,Math.min(end-start,player.currentTime-start));
    seek.value=pos;id('time').textContent=time(pos)+' / '+time(Math.ceil(end-start));
    if(player.currentTime>=end-.015&&!player.paused)stop();
    play.textContent=player.paused?'▶ Phát':'Ⅱ Tạm dừng';
   }
   function guard(){
    clearTimeout(timer);
    if(!here()||player.paused)return;
    if(player.currentTime>=end-.015){stop();update();return}
    timer=setTimeout(guard,Math.max(10,(end-player.currentTime)*1000/player.playbackRate-12));
   }
   player.ontimeupdate=player.onpause=player.onended=update;
   player.onplaying=player.onseeked=player.onratechange=guard;
   function shift(by){
    stop();
    const duration=end-start;
    start=Math.max(low,Math.min(high-duration,start+by));end=start+duration;
    player.currentTime=start;seek.max=duration;
    id('earlier').disabled=start<=low+.01;id('later').disabled=end>=high-.01;
    update();
   }
   id('earlier').onclick=()=>shift(-1);id('later').onclick=()=>shift(1);
   seek.oninput=()=>{player.currentTime=Math.min(end,start+Number(seek.value));guard()};
   function retry(){
    if(!here())return;
    stop();play.disabled=replay.disabled=seek.disabled=true;
    id('clip').hidden=true;
    status.innerHTML='Chưa tải được đoạn nghe. <button type="button" id="lis-dictation-retry">Tải lại</button>';
    bind('lis-dictation-retry',()=>{windows.delete(n);invalidate(n);prepare()});
   }
   async function prepare(){
    const seq=++epoch;
    stop();id('clip').hidden=true;
    const valid=()=>here()&&seq===epoch;
    play.disabled=replay.disabled=seek.disabled=true;status.textContent='Đang tải bản gốc…';
    try{
     if(!e.clip)throw Error('Thiếu audio');
     const asset=await source(n,e.clip);
     if(!valid())return;
     player.onerror=()=>{if(valid())retry()};
     player.onloadedmetadata=async()=>{
      if(!valid())return;
      low=asset.sliced?0:Math.max(0,+e.clip.start);
      // A byte slice can retain the duration tag of the entire original MP3.
      high=Math.min(player.duration,asset.sliced?e.clip.end-e.clip.start:+e.clip.end);
      if(!Number.isFinite(high)||!(high>low)){retry();return}
      if(!windows.has(n)){
       const whole=lines.length===1&&high-low<=7&&!e.clip.approximate;
       windows.set(n,whole?[{start:low,end:high}]:originalWindows(asset.url,low,high,lines,decode));
      }
      const ranges=await windows.get(n);
      if(!valid())return;
      if(!ranges[i]){retry();return}
      ({start,end}=ranges[i]);player.playbackRate=rate;
      id('clip').hidden=false;shift(0);play.disabled=replay.disabled=seek.disabled=false;
      status.textContent=high-low>end-start+.01?'Bản gốc · Nếu câu nghe bị lệch, em dịch mốc ±1 giây.':'Bản gốc · Em có thể nghe lại từng câu nhiều lần.';
     };
     player.src=asset.url;
    }catch{if(valid())retry()}
   }
   async function listen(reset){
    if(!here()||play.disabled)return;
    if(!reset&&!player.paused){stop();return}
    stop();
    if(reset||player.currentTime<start||player.currentTime>=end-.08)player.currentTime=start;
    try{
     await player.play();
     if(!here()){player.pause();return}
     listened();guard();update();
    }catch(err){if(here()&&err.name!=='AbortError')status.textContent='Không phát được audio. Em bấm phát để thử lại.'}
   }
   play.onclick=()=>listen(false);replay.onclick=()=>listen(true);
   id('rate').value=String(rate);
   id('rate').onchange=ev=>{rate=+ev.target.value;player.playbackRate=rate};
   prepare();
  }
  render();
 }
 return mount;
})();
