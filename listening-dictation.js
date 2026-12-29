'use strict';
window.BWDictation=(()=>{
 // Keep the same word boundaries as bw_lis_dictation_words. A missing apostrophe
 // in a contraction doesn't prevent a learner from practising the next line.
 const words=s=>(s||'').toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9']+/g)||[];
 const plain=w=>w.replace(/'/g,'');
 const normalized=s=>words(s).map(plain).filter(Boolean).join(' ');
 const matches=(s,line)=>!!normalized(line)&&normalized(s)===normalized(line);
 // The review RPC supplies the authoritative transcript and absolute cue
 // times in the original Part recording. Never infer timings from word counts.
 function validCues(rows){
  return Array.isArray(rows)&&rows.length>0&&rows.every(row=>
   Array.isArray(row)&&row.length===3&&Number.isFinite(row[0])&&row[0]>=0&&
   Number.isFinite(row[1])&&row[1]>row[0]&&typeof row[2]==='string'&&
   row[2].trim().length<=500&&normalized(row[2]));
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

 // Align entire words so one missed word doesn't make the rest look wrong.
 // The original line is kept intact above this comparison.
 function compareWords(line,typed,esc){
  const tokens=s=>(s.match(/[a-z0-9'’‘]+/gi)||[]).filter(normalized);
  const expected=tokens(line),actual=tokens(typed);
  const a=expected.map(normalized),b=actual.map(normalized),m=a.length,n=b.length;
  const cost=Array.from({length:m+1},()=>new Uint16Array(n+1));
  for(let i=m;i>=0;i--)for(let j=n;j>=0;j--){
   if(i===m)cost[i][j]=n-j;
   else if(j===n)cost[i][j]=m-i;
   else if(a[i]===b[j])cost[i][j]=cost[i+1][j+1];
   else cost[i][j]=1+Math.min(cost[i+1][j+1],cost[i+1][j],cost[i][j+1]);
  }
  if(!cost[0][0])return '<p class="bw-match">Đã khớp. Em nhấn Enter hoặc Kiểm tra để xác nhận.</p>';
  const parts=[];
  let i=0,j=0;
  while(i<m||j<n){
   if(i<m&&j<n&&a[i]===b[j]){
    parts.push('<span lang="en">'+esc(actual[j++])+'</span>');i++;
   }else if(i<m&&cost[i][j]===1+cost[i+1][j]){
    parts.push('<span class="bw-missing"><small>Thiếu</small> <b lang="en">'+esc(expected[i++])+'</b></span>');
   }else if(j<n&&cost[i][j]===1+cost[i][j+1]){
    parts.push('<span class="bw-extra"><small>Thừa</small> <del lang="en">'+esc(actual[j++])+'</del></span>');
   }else{
    parts.push('<span class="bw-wrong"><small>Sai</small> <del lang="en">'+esc(actual[j++])+'</del> → <b lang="en">'+esc(expected[i++])+'</b></span>');
   }
  }
  return '<div class="bw-word-diff">'+parts.join(' ')+'</div><p>Em sửa trong ô trên rồi nhấn Enter hoặc Kiểm tra lại.</p>';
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

 // Decode the cached Part once. Only the current cue goes into the player,
 // so a delayed timer or suspended tab cannot run into the next sentence.
 async function originalAudio(url){
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(Offline&&url.startsWith('blob:')){
   try{
    const response=await fetch(url);
    if(response.ok&&Number(response.headers.get('content-length'))<=6*1024*1024){
     const bytes=await response.arrayBuffer();
     if(bytes.byteLength<=6*1024*1024){
      const audio=await new Offline(1,1,24000).decodeAudioData(bytes);
      return {url,samples:audio.getChannelData(0),sampleRate:audio.sampleRate,duration:audio.duration};
     }
    }
   }catch{ /* Native playback can also use the same absolute cue. */ }
  }
  return {url};
 }
 function cueBlob(audio,from,to){
  const hz=audio.sampleRate;
  const pcm=audio.samples.subarray(Math.round(from*hz),Math.round(to*hz));
  const data=new DataView(new ArrayBuffer(44+pcm.length*2));
  const tag=(pos,str)=>{for(let k=0;k<str.length;k++)data.setUint8(pos+k,str.charCodeAt(k))};
  const u32=(pos,n)=>data.setUint32(pos,n,true),u16=(pos,n)=>data.setUint16(pos,n,true);
  tag(0,'RIFF');u32(4,data.byteLength-8);tag(8,'WAVEfmt ');u32(16,16);
  u16(20,1);u16(22,1);u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);
  tag(36,'data');u32(40,pcm.length*2);
  for(let k=0;k<pcm.length;k++)data.setInt16(44+k*2,Math.max(-32768,Math.min(32767,Math.round(pcm[k]*32768))),true);
  return new Blob([data.buffer],{type:'audio/wav'});
 }
 function mount({app,get,bind,set,head,btn,esc,run,back,live,showReview,draftKey,source,invalidate,check,review,part}){
  let state=review.dictation,rate=1,busy=false;
  let recording=null,disposeLine=null;
  function close(){
   disposeLine?.();disposeLine=null;recording=null;
  }
  const evidence=new Map(review.review.map(e=>[e.number,e]));
  const nums=state.numbers,pending=()=>nums.find(n=>!state.items[n]?.done);
  const drafts=new Map();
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
   disposeLine?.();disposeLine=null;
   if(!state.pending){
    recording=null;
    set(head(4,'Đã hoàn thành Part '+part,btn('lis-retake','Làm lại bài',true))+
     '<section class="w-panel lis-dictation-finish"><h2>✓ Hoàn thành Dictation!</h2><p>Em đã chép đủ '+state.required+'/'+state.required+' đoạn dẫn chứng.</p><div class="w-actions">'+btn('lis-dictation-review','← Xem lại bài')+btn('lis-dictation-home','Về danh sách',true)+'</div></section>');
    bind('lis-dictation-review',()=>run(showReview));bind('lis-dictation-home',back);return;
   }
   const cues=evidence.get(n)?.dictation_lines;
   if(!validCues(cues)){
    set(head(4,'Dictation bắt buộc')+'<section class="w-panel"><p role="alert">Chưa có đoạn nghe hợp lệ cho câu '+esc(n)+'. Em báo giáo viên kiểm tra nhé.</p>'+btn('lis-dictation-review','← Xem lại bài')+'</section>');
    bind('lis-dictation-review',()=>run(showReview));return;
   }
   const lines=cues.map(row=>row[2].trim()),transcript=lines.join(' ');
   const d=draft(n,lines),done=!!state.items[n]?.done;
   const i=position??(done?0:d.answers.length),line=lines[i],last=i===lines.length-1;
   const [from,to]=cues[i];
   let solved=done||i<d.answers.length,heard=solved,revealed=false;
   set(head(4,'Dictation bắt buộc')+
    '<section class="w-panel lis-dictation"><div class="lis-dictation-header"><div><h2>Nghe chép từng câu</h2><p id="lis-dictation-progress">'+progress()+'</p></div><progress max="'+state.required+'" value="'+state.done+'" aria-label="Tiến độ Dictation"></progress></div>'+
    '<nav class="lis-dictation-numbers" aria-label="Câu cần Dictation">'+nums.map(q=>'<button type="button" data-dictation-q="'+q+'" '+(q===n?'aria-current="step" ':'')+'class="'+(state.items[q]?.done?'complete':q===n?'current':'')+'" '+(!state.items[q]?.done&&q!==pending()?'disabled':'')+'>'+(state.items[q]?.done?'✓ ':'')+q+'</button>').join('')+'</nav>'+
    '<div class="lis-dictation-body"><div class="lis-dictation-meta"><strong>Dẫn chứng câu '+n+'</strong><span id="lis-dictation-counter">Câu nghe '+(i+1)+'/'+lines.length+'</span></div>'+
    '<audio id="lis-dictation-player" preload="metadata"></audio>'+
    '<div class="lis-dictation-audio">'+
    '<button class="primary" type="button" id="lis-dictation-play" disabled>▶ Phát</button><button type="button" id="lis-dictation-replay" aria-keyshortcuts="Space" title="Nghe lại câu này (Space)" disabled>↻ Nghe lại</button>'+
    '<label>Tốc độ <select id="lis-dictation-rate"><option value="0.6">0.6×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label></div>'+
    '<div class="lis-dictation-audio bw-clip" id="lis-dictation-clip" hidden><output id="lis-dictation-time">0:00 / 0:00</output><input type="range" id="lis-dictation-seek" min="0" max="1" step=".05" value="0" aria-label="Vị trí trong câu" disabled></div>'+
    '<p id="lis-dictation-status" role="status"></p>'+
    '<form id="lis-dictation-form"><label for="lis-dictation-input">Bản chép của em <small>· '+normalized(line).split(' ').length+' từ</small></label>'+
    '<textarea id="lis-dictation-input" rows="3" maxlength="500" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Type what you hear…"></textarea>'+
    '<div id="lis-dictation-feedback" aria-live="polite"></div><div class="lis-dictation-actions">'+
    (i?btn('lis-dictation-prev','← Câu trước'):'')+
    '<button type="button" id="lis-dictation-hint" disabled>Gợi ý 1 chữ</button>'+
    '<button class="primary" type="submit" id="lis-dictation-check" disabled>Kiểm tra</button><button type="button" class="primary" id="lis-dictation-next" hidden>Câu tiếp theo →</button></div></form>'+
    '<p class="bw-keys"><kbd>Space</kbd> nghe lại · Khi đang gõ, nhấn hai lần để cách từ rồi nghe lại. <kbd>Enter</kbd> xem đáp án và kiểm tra. Đúng rồi, nhấn tiếp để sang câu sau.</p></div></section>');
   const input=id('input'),feedback=id('feedback'),submit=id('check'),next=id('next'),player=id('player');
   const play=id('play'),replay=id('replay'),help=id('hint'),seek=id('seek'),status=id('status');
   let disposed=false;
   const here=()=>!disposed&&live()&&id('player')===player;
   const enable=()=>{
    submit.disabled=busy||solved||!heard;
    help.disabled=submit.disabled||revealed;
   };
   function showHint(){
    if(!here()||busy||solved||!heard||revealed)return;
    feedback.innerHTML='<p class="bw-letter-hint">'+hint(line,input.value)+'</p>';
    input.focus({preventScroll:true});
   }
   help.onclick=showHint;
   input.value=done?line:solved?d.answers[i]:d.text;
   function compare(){
    if(!revealed){
     revealed=true;help.hidden=true;submit.textContent='Kiểm tra lại';
     feedback.innerHTML='<div class="bw-dict-answer"><strong>Đáp án</strong><div lang="en">'+esc(line)+'</div></div><div id="lis-dictation-diff" aria-live="off"></div>';
    }
    id('diff').innerHTML=compareWords(line,input.value,esc);
   }
   input.oninput=()=>{
    if(solved||busy)return;
    d.text=input.value;save(n,d);
    if(revealed)compare();else feedback.replaceChildren();
    enable();
   };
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
    if(!here()||busy||solved||!heard)return;
    stop();
    const typed=input.value.trim();
    if(!matches(typed,line)){
     compare();enable();input.focus({preventScroll:true});return;
    }
    if(!last){
     d.answers.push(typed);d.text='';save(n,d);correct();return;
    }
    const all=[...d.answers,typed].join(' ');
    if(!matches(all,transcript))throw Error('Lời dẫn chứng đã thay đổi. Em mở lại bài nhé.');
    // The existing RPC saves a whole question. Restore only apostrophes that
    // differ from its stricter spelling after validating every learner word.
    const target=words(transcript),actual=words(all);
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
    busy=true;enable();input.readOnly=true;
    const notice=revealed?id('diff'):feedback;
    notice.textContent='Đang lưu…';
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
     if(here()){
      input.readOnly=false;notice.textContent='Chưa lưu được. '+(err?.message||'Em bấm Kiểm tra để thử lại.');
      input.focus({preventScroll:true});
     }
    }finally{busy=false;if(here())enable()}
   }
   id('form').onsubmit=ev=>{ev.preventDefault();run(verify)};
   input.onkeydown=ev=>{
    if(ev.isComposing||ev.repeat)return;
    if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();if(solved)next.click();else if(!submit.disabled)submit.click()}
   };

   // Use only the original recording, with a hard stop at the line boundary.
   let timer,start=0,end=0,objectUrl=null;
   function releaseClip(){
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=null;
   }
   disposeLine=()=>{
    disposed=true;stop();player.onerror=player.onloadedmetadata=null;
    player.removeAttribute('src');player.load();releaseClip();
   };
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
    if(!objectUrl&&player.currentTime>=end-.01&&!player.paused)stop();
    play.textContent=player.paused?'▶ Phát':'Ⅱ Tạm dừng';
   }
   function guard(){
    clearTimeout(timer);
    if(!here()||objectUrl||player.paused)return;
    if(player.currentTime>=end-.015){stop();update();return}
    timer=setTimeout(guard,Math.max(10,(end-player.currentTime)*1000/player.playbackRate-12));
   }
   player.ontimeupdate=player.onpause=player.onended=update;
   player.onplaying=player.onseeked=player.onratechange=guard;
   seek.oninput=()=>{player.currentTime=Math.min(end,start+Number(seek.value));guard()};
   function retry(){
    if(!here())return;
    stop();play.disabled=replay.disabled=seek.disabled=true;
    id('clip').hidden=true;
    status.innerHTML='Chưa tải được đoạn nghe. <button type="button" id="lis-dictation-retry">Tải lại</button>';
    bind('lis-dictation-retry',()=>{releaseClip();recording=null;invalidate();prepare()});
   }
   async function prepare(){
    stop();id('clip').hidden=true;
    play.disabled=replay.disabled=seek.disabled=true;status.textContent='Đang tải bản gốc…';
    try{
     if(!recording)recording=source().then(originalAudio);
     const audio=await recording;
     if(!here())return;
     const validDuration=seconds=>Number.isFinite(seconds)&&cues.every(([a,b])=>a<seconds&&b<=seconds+.05);
     function invalid(){
      status.textContent='Mốc thời gian không khớp bản ghi. Em báo giáo viên kiểm tra nhé.';
     }
     if(audio.samples){
      if(!validDuration(audio.duration))return invalid();
      objectUrl=URL.createObjectURL(cueBlob(audio,from,to));
     }
     player.onerror=retry;
     player.onloadedmetadata=()=>{
      if(!here())return;
      if(!objectUrl&&!validDuration(player.duration))return invalid();
      start=objectUrl?0:from;end=objectUrl?player.duration:Math.min(to,player.duration);
      if(!Number.isFinite(end)||end<=start)return invalid();
      player.currentTime=start;player.playbackRate=rate;seek.max=end-start;
      id('clip').hidden=false;play.disabled=replay.disabled=seek.disabled=false;
      status.textContent='Bản gốc · Em có thể nghe lại từng câu nhiều lần.';
      update();
     };
     player.src=objectUrl||audio.url+'#t='+from+','+to;
    }catch{if(here())retry()}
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
  return close;
 }
 return mount;
})();
