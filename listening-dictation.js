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

 // Both Hint and Check stop at the first mismatch. Repeating either
 // action without correcting the prefix never reveals a later word.
 function wordHint(line,typed,esc,letterOnly){
  if(letterOnly){
   const target=normalized(line).split(' '),copy=normalized(typed).split(' ');
   let j=0,k=0;
   while(j<target.length&&target[j]===copy[j])j++;
   if(j===target.length)return copy.length>j?'Em đang gõ thừa từ.':'Em bấm Enter để kiểm tra nhé.';
   const part=copy[j]||'';
   while(k<target[j].length&&target[j][k]===part[k])k++;
   if(k===target[j].length)return 'Từ thứ '+(j+1)+' có ký tự thừa.';
   return 'Từ thứ '+(j+1)+' · Chữ thứ '+(k+1)+' <b class="bw-hint-word">'+esc(target[j][k])+'</b>';
  }
  const tokens=s=>(s.match(/[a-z0-9'’‘]+/gi)||[]).filter(normalized);
  const target=tokens(line),copy=tokens(typed);
  function aligned(a,b){
   let count=0;
   while(a<target.length&&b<copy.length&&normalized(target[a++])===normalized(copy[b++]))count++;
   return count;
  }
  const i=aligned(0,0);
  if(i===target.length&&i===copy.length)return 'Em bấm Kiểm tra để xác nhận nhé.';
  // Flag an extra word only when removing it realigns the following words
  // more reliably than inserting or correcting one word at this position.
  const extra=i===target.length||aligned(i,i+1)>Math.max(aligned(i+1,i),aligned(i+1,i+1));
  const label=extra?'Thừa từ thứ ':'Từ thứ ';
  return label+(i+1)+' <b lang="en" class="bw-hint-word">'+esc(extra?copy[i]:target[i])+'</b>';
 }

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
 // Persistent spelling aids are independent of feedback cleared while typing.
 function showSpellings(box,hints){
  box.replaceChildren();
  for(const [kind,label] of [['names','Tên riêng'],['terms','Thuật ngữ']]){
   if(!Array.isArray(hints?.[kind]))continue;
   const row=document.createElement('div'),title=document.createElement('strong');
   row.dataset.kind=kind;
   title.textContent=label;row.append(title);
   for(const word of hints[kind]){
    if(typeof word!=='string'||!word.trim())continue;
    const item=document.createElement('span');
    item.lang='en';item.textContent=word;row.append(item);
   }
   if(row.childElementCount>1)box.append(row);
  }
  box.hidden=!box.childElementCount;
 }
 function mount({app,get,bind,set,head,btn,esc,run,back,live,showReview,draftKey,source,invalidate,check,review,part,cambridge=false,drill=null}){
  let state=review?.dictation,rate=1,busy=false;
  let recording=null,disposeLine=null;
  function close(){
   disposeLine?.();disposeLine=null;recording=null;
  }
  const evidence=new Map(review?.review.map(e=>[e.number,e]));
  const nums=state?.numbers,pending=()=>drill?drill.done:nums.find(n=>!state.items[n]?.done);
  const drafts=new Map();
  // A correct answer is saved immediately. The local bookmark just remembers
  // which translation is being read and can never unlock an unfinished cue.
  const readingKey=drill?(drill.preview?null:drill.key+':reading'):draftKey+'reading';
  function bookmark(value){
   if(!readingKey)return;
   try{
    if(value)localStorage.setItem(readingKey,JSON.stringify(value));
    else localStorage.removeItem(readingKey);
   }catch{}
  }
  const id=s=>get('lis-dictation-'+s);
  const progress=()=>drill?drill.progress():'Đã chép xong dẫn chứng cho '+state.done+'/'+state.required+' câu trong đề';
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
    let text=typeof data?.text==='string'&&data?.answers?.length===answers.length?data.text:'';
    // A saved Cambridge answer may cover several newly separated listening lines.
    // Reuse completed prefixes only if every learner word matches the new cues.
    if(cambridge&&Array.isArray(data?.answers)&&answers.length<data.answers.length&&data.answers.every(v=>typeof v==='string')){
     const saved=data.answers.slice(answers.length).join(' ').trim();
     const entries=[...saved.matchAll(/[a-z0-9'’‘]+/gi)].filter(x=>plain(words(x[0])[0]||''));
     let at=0;
     while(answers.length<lines.length-1&&at<entries.length){
      const line=lines[answers.length],count=words(line).filter(plain).length;
      const chunk=entries.slice(at,at+count).map(x=>x[0]).join(' ');
      if(!count||!matches(chunk,line))break;
      answers.push(chunk);at+=count;
     }
     text=[at<entries.length?saved.slice(entries[at].index):'',typeof data.text==='string'?data.text:''].filter(Boolean).join(' ');
    }
    drafts.set(n,{answers,text});
   }
   return drafts.get(n);
  }
  function save(n,d){
   try{if(d)localStorage.setItem(draftKey+n,JSON.stringify(d));else localStorage.removeItem(draftKey+n)}catch{}
  }
  function render(n=pending(),position,autoplay=false){
   if(!live()||busy)return;
   // Keep the learner's keyboard and the already activated player across cues.
   const reuse=!!disposeLine;
   const finished=position===undefined&&(drill?!drill.preview&&drill.done===drill.lines.length:!state.pending);
   disposeLine?.(cambridge&&!finished);disposeLine=null;
   if(finished){
    bookmark(null);recording=null;
    if(drill)return drill.finish();
    set(head(4,cambridge?'Đã chép xong các câu sai và bỏ trống':'Đã hoàn thành Part '+part,btn('lis-retake','Làm lại bài',true))+
     '<section class="w-panel lis-dictation-finish"><h2>✓ Hoàn thành Dictation!</h2><p>Em đã chép đủ '+state.required+'/'+state.required+' đoạn dẫn chứng.</p><div class="w-actions">'+btn('lis-dictation-review','← Xem lại bài')+btn('lis-dictation-home','Về danh sách',true)+'</div></section>');
    bind('lis-dictation-review',()=>run(showReview));bind('lis-dictation-home',back);return;
   }
   const rawCues=drill?drill.lines:evidence.get(n)?.dictation_lines;
   const cues=cambridge&&!drill&&rawCues?rawCues.map(([a,b,t])=>[a,b,t.replace(/é/g,'e')]):rawCues;
   if(!drill&&!validCues(cues)){
    set(head(4,'Dictation bắt buộc')+'<section class="w-panel"><p role="alert">Chưa có đoạn nghe hợp lệ cho câu '+esc(n)+'. Em báo giáo viên kiểm tra nhé.</p>'+btn('lis-dictation-review','← Xem lại bài')+'</section>');
    bind('lis-dictation-review',()=>run(showReview));return;
   }
   // In free practice the server withholds unsubmitted lines. Its cursor
   // determines availability, even after reopening the Part on another device.
   const lines=cues.map(row=>row[2]?.trim()),transcript=lines.join(' ');
   const d=drill?drill.draft():draft(n,lines),done=drill?drill.preview:!!state.items[n]?.done;
   const i=position??(done?0:d.answers.length),line=lines[i],last=i===lines.length-1;
   const [from,to]=cues[i];
   let solved=done||i<d.answers.length;
   let heard=solved;
   if(!reuse)set(head(4,drill?'Tự luyện':'Dictation bắt buộc')+
    '<section class="w-panel lis-dictation'+(drill?' cam-drill':'')+'"><div class="lis-dictation-header"><div><h2>Nghe chép từng câu</h2><p id="lis-dictation-progress"></p></div><progress max="'+(drill?lines.length:state.required)+'" aria-label="Tiến độ Dictation"></progress></div>'+
    '<div class="lis-dictation-body"><div class="lis-dictation-meta">'+(drill?'':'<label>Dẫn chứng <select id="lis-dictation-question" aria-label="Câu trong đề Listening"></select></label>')+'<span id="lis-dictation-counter" aria-live="polite"></span></div>'+
    '<nav class="lis-dictation-numbers" aria-label="Câu nghe trong dẫn chứng"></nav>'+
    '<audio id="lis-dictation-player" preload="metadata"></audio>'+
    '<div class="lis-dictation-audio">'+
    '<button class="primary" type="button" id="lis-dictation-play" disabled>▶ Phát</button><button type="button" id="lis-dictation-replay" aria-keyshortcuts="Tab" title="Nhấn Tab để nghe lại câu này" disabled>↻ Nghe lại <kbd>Tab</kbd></button>'+
    '<label>Tốc độ <select id="lis-dictation-rate"><option value="0.6">0.6×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label></div>'+
    '<div class="lis-dictation-audio bw-clip" id="lis-dictation-clip" hidden><output id="lis-dictation-time">0:00 / 0:00</output><input type="range" id="lis-dictation-seek" min="0" max="1" step=".05" value="0" aria-label="Vị trí trong câu" disabled></div>'+
    '<p id="lis-dictation-status" role="status"></p>'+
    '<div id="lis-dictation-spelling" aria-live="polite" hidden></div>'+
    '<form id="lis-dictation-form"><label for="lis-dictation-input">Bản chép của em</label>'+
    '<textarea id="lis-dictation-input" aria-describedby="lis-dictation-spelling lis-dictation-feedback" aria-keyshortcuts="Tab Enter" rows="3" maxlength="500" enterkeyhint="go" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Type what you hear…"></textarea>'+
    '<div id="lis-dictation-feedback" aria-live="polite"></div><div class="lis-dictation-actions">'+
    btn('lis-dictation-prev','← Câu trước')+
    '<button type="button" id="lis-dictation-hint" disabled>Gợi ý 1 '+(cambridge?'chữ':'từ')+'</button>'+
    '<button class="primary" type="submit" id="lis-dictation-check" disabled>Kiểm tra</button><button type="button" class="primary" id="lis-dictation-next" hidden>Câu tiếp theo →</button></div></form>'+
    '<p class="bw-keys"><kbd>Tab</kbd> nghe lại · <kbd>Enter</kbd> kiểm tra · Đọc bản dịch rồi nhấn <kbd>Enter</kbd> để tiếp tục.</p></div></section>');
   const input=id('input'),feedback=id('feedback'),submit=id('check'),next=id('next'),player=id('player');
   const play=id('play'),replay=id('replay'),help=id('hint'),seek=id('seek'),status=id('status');
   let disposed=false;
   const here=()=>!disposed&&live()&&id('player')===player;
   const enable=()=>{
    submit.disabled=busy||solved||!heard;
    help.disabled=submit.disabled;
   };
   showSpellings(id('spelling'),drill?drill.spelling?.(i):solved?null:review?.spelling?.[n]?.[i]);
   id('counter').textContent='Câu nghe '+(i+1)+'/'+lines.length;
   function syncProgress(){
    id('progress').textContent=progress();
    app.querySelector('.lis-dictation-header progress').value=drill?drill.preview?i+1:drill.done:state.done;
   }
   syncProgress();
   id('prev').hidden=i===0;
   feedback.replaceChildren();
   input.readOnly=help.hidden=submit.hidden=solved;
   next.hidden=!solved||!!drill?.preview&&last;
   enable();
   let hintRequest=0;
   async function showHint(){
    if(!here()||busy||solved||!heard)return;
    if(drill){
     const request=++hintRequest;
     input.focus({preventScroll:true});
     try{
      const hint=await drill.hint(i,input.value);
      if(here()&&request===hintRequest&&!busy)feedback.innerHTML='<p class="bw-word-hint">'+hint+'</p>';
     }catch(e){if(here()&&request===hintRequest)feedback.textContent=e.message}
     return;
    }
    feedback.innerHTML='<p class="bw-word-hint">'+wordHint(line,cambridge?input.value.replace(/é/g,'e'):input.value,esc,cambridge)+'</p>';
    input.focus({preventScroll:true});
   }
   help.onclick=showHint;
   input.style.height='';
   input.value=solved?rawCues[i][2]:d.text;
   function clearHint(){
    hintRequest++;
    if(!solved&&!busy&&feedback.firstChild)feedback.replaceChildren();
   }
   input.onbeforeinput=ev=>{
    // Some on-screen keyboards send a line break without an Enter keydown.
    if(!ev.isComposing&&ev.cancelable&&(ev.inputType==='insertLineBreak'||ev.inputType==='insertParagraph')){
     ev.preventDefault();
     if(solved&&!next.hidden)next.click();else if(!submit.disabled)submit.click();
    }else clearHint();
   };
   input.oncompositionstart=clearHint;
   input.oninput=()=>{
    if(solved||busy)return;
    clearHint();
    d.text=input.value;
    if(drill)drill.save(i,d.text);else save(n,d);
   };
   input.onpaste=input.ondrop=ev=>ev.preventDefault();
   // Question numbers refer to the original test. The numbered buttons and
   // counter both refer to the individual audio cues in that question.
   const question=id('question'),nav=app.querySelector('.lis-dictation-numbers');
   function syncNavigation(){
    const current=pending(),finished=done;
    if(!drill)question.replaceChildren(...nums.map(q=>{
     const complete=!!state.items[q]?.done;
     const option=new Option('Câu '+q+' trong đề'+(complete?' ✓':''),String(q),false,q===n);
     option.disabled=!complete&&q!==current;
     return option;
    }));
    if(!drill)question.disabled=nums.length===1||!state.pending;
    if(nav.childElementCount!==lines.length)nav.replaceChildren(...lines.map((_,index)=>{
     const b=document.createElement('button');
     b.type='button';b.dataset.dictationLine=index+1;return b;
    }));
    for(let index=0;index<lines.length;index++){
     const b=nav.children[index],number=index+1;
     const completed=finished||index<d.answers.length,active=index===i;
     const style=active?'current':completed?'complete':'',text=(completed?'✓ ':'')+number;
     if(b.className!==style){
      b.className=style;
      if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
     }
     if(b.textContent!==text){
      b.textContent=text;
      b.setAttribute('aria-label','Câu nghe '+number+(completed?', đã chép đúng':''));
     }
     const disabled=!finished&&index>d.answers.length;
     if(b.disabled!==disabled)b.disabled=disabled;
    }
    nav.onclick=ev=>{
     const b=ev.target.closest('button[data-dictation-line]');
     if(!b||b.disabled||!here())return;
     const index=Number(b.dataset.dictationLine)-1;
     if(index!==i)render(n,index,index>i);
    };
   }
   if(!drill)question.onchange=()=>{
    const q=Number(question.value);
    if(!busy&&here()&&nums.includes(q)&&(q===pending()||state.items[q]?.done))render(q,undefined,q===pending());
    else question.value=String(n);
   };
   bind('lis-dictation-prev',()=>render(n,i-1));
   function advance(){
    if(here())render(drill||last?pending():n,last?undefined:i+1,true);
   }
   next.onclick=()=>{if(solved&&!busy)advance()};
   function shortcut(ev){
    if(ev.defaultPrevented||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey)return;
    // Limit replay to the answer / continue controls. Shift+Tab and the rest
    // of the page retain normal keyboard navigation. Escape leaves the field.
    if(ev.key==='Tab'&&!replay.disabled){
     ev.preventDefault();
     if(!ev.repeat)replay.click();
    }else if(ev.key==='Escape'&&!replay.disabled){
     ev.preventDefault();replay.focus();
    }else if(ev.key==='Enter'){
     ev.preventDefault();
     if(ev.repeat||busy)return;
     if(solved){if(!next.hidden)next.click()}else if(!submit.disabled)submit.click();
    }
   }
   input.onkeydown=next.onkeydown=shortcut;
   syncNavigation();
   if(drill){
    if(!reuse)app.querySelector('.lis-dictation-meta').append(id('rate').closest('label'));
    const active=nav.children[i];
    nav.scrollLeft+=active.getBoundingClientRect().left-nav.getBoundingClientRect().left-nav.clientWidth/2+active.clientWidth/2;
   }
   function showMeaning(){
    const vi=drill?drill.translation(i):review.translations?.[n]?.[i];
    input.readOnly=help.hidden=submit.hidden=true;
    input.value=rawCues[i][2];
    if(input.scrollHeight>input.clientHeight)input.style.height=input.scrollHeight+input.offsetHeight-input.clientHeight+'px';
    input.scrollTop=0;
    input.labels[0].textContent='Lời thoại';
    next.hidden=!!drill?.preview&&last;
    const final=last&&(drill?drill.done===lines.length:!state.pending);
    next.innerHTML=(final?'Hoàn thành':'Câu tiếp theo')+' <kbd>Enter</kbd> →';
    feedback.innerHTML='<div class="bw-meaning"><strong></strong><p id="lis-dictation-translation" lang="vi"></p></div>';
    feedback.querySelector('strong').textContent=drill?.preview?'Nghĩa tiếng Việt':'✓ Đúng · Nghĩa tiếng Việt';
    id('translation').textContent=vi||'Câu này chưa có bản dịch.';
    (next.hidden?input:next).focus({preventScroll:true});
    const box=feedback.getBoundingClientRect();
    if(box.top<0||(!next.hidden?next:feedback).getBoundingClientRect().bottom>window.innerHeight){
     feedback.scrollIntoView({block:'center'});
    }
   }
   function completed(){
    // Use the existing player and stop exactly here, including the last cue.
    // Only the next action may load or autoplay the following recording.
    solved=true;heard=true;hintRequest++;stop();
    if(drill)d.answers.push(rawCues[i][2]);
    bookmark({n:drill?null:n,i});
    showSpellings(id('spelling'),null);
    enable();syncProgress();syncNavigation();showMeaning();
   }
   if(solved)showMeaning();
   else{
    bookmark(null);
    input.labels[0].textContent='Bản chép của em';
    input.focus({preventScroll:true});
    input.setSelectionRange(input.value.length,input.value.length);
    const box=input.getBoundingClientRect();
    if(box.bottom>window.innerHeight||box.top<0)input.scrollIntoView({block:'center'});
   }
   async function verify(){
    if(!here()||busy||solved||!heard)return;
    stop();
    if(drill){
     hintRequest++;busy=true;enable();input.readOnly=true;
     feedback.textContent='Đang kiểm tra…';
     try{
      const result=await drill.check(i,input.value);
      if(!here())return;
      if(!result.correct){
       feedback.innerHTML='<p class="bw-word-hint">Em sửa lại câu này nhé.</p><p class="cam-solution" lang="en">'+esc(result.line)+'</p>';
       return;
      }
     }catch(e){
      if(here())feedback.textContent=e.message||'Chưa lưu được. Em thử lại nhé.';
      return;
     }finally{
      busy=false;
      if(here()){input.readOnly=false;enable();input.focus({preventScroll:true})}
     }
     completed();return;
    }
    const typed=cambridge?input.value.trim().replace(/é/g,'e'):input.value.trim();
    if(!matches(typed,line)){
     if(cambridge){
      feedback.innerHTML='<p class="bw-word-hint">Em sửa lại câu này nhé.</p><p class="cam-solution" lang="en">'+esc(rawCues[i][2])+'</p>';
      input.focus({preventScroll:true});
     }else showHint();
     return;
    }
    if(!last){
     d.answers.push(typed);d.text='';save(n,d);completed();return;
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
    feedback.textContent='Đang lưu…';
    try{
     const updated=await check(n,text);
     if(!here())return;
     if(!updated?.items?.[n]?.done)throw Error('Bản chép chưa được xác nhận. Em thử lại nhé.');
     state=updated;d.answers.push(typed);save(n,null);
    }catch(err){
     if(here()){
      input.readOnly=false;feedback.textContent='Chưa lưu được. '+(err?.message||'Em bấm Kiểm tra để thử lại.');
      input.focus({preventScroll:true});
     }
     return;
    }finally{busy=false;if(here())enable()}
    completed();
   }
   id('form').onsubmit=ev=>{ev.preventDefault();if(!solved)run(verify)};

   // Use only the original recording, with a hard stop at the line boundary.
   let timer,start=0,end=0,objectUrl=null;
   function releaseClip(){
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=null;
   }
   disposeLine=keepSource=>{
    disposed=true;stop();player.onerror=player.onloadedmetadata=null;
    if(keepSource&&!objectUrl&&player.readyState>=1&&!player.error)return;
    player.removeAttribute('src');player.load();releaseClip();
   };
   function stop(){
    clearTimeout(timer);
    player.pause();play.textContent='▶ Phát';
   }
   function listened(){
    heard=true;enable();
    (solved&&!next.hidden?next:input).focus({preventScroll:true});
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
    bind('lis-dictation-retry',()=>{releaseClip();recording=null;invalidate();prepare(true)});
   }
   async function prepare(playWhenReady){
    stop();id('clip').hidden=true;
    play.disabled=replay.disabled=seek.disabled=true;status.textContent='Đang tải bản gốc…';
    try{
     if(cambridge||!recording)recording=source(n).then(originalAudio);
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
      player.onloadedmetadata=null;
      if(!objectUrl&&!validDuration(player.duration))return invalid();
      start=objectUrl?0:from;end=objectUrl?player.duration:Math.min(to,player.duration);
      if(!Number.isFinite(end)||end<=start)return invalid();
      player.currentTime=start;player.playbackRate=rate;seek.max=end-start;
      id('clip').hidden=false;play.disabled=replay.disabled=seek.disabled=false;
      status.textContent='Bản gốc · Em có thể nghe lại từng câu nhiều lần.';
      update();
      if(playWhenReady)void listen(true);
     };
     // Both Cambridge modes seek within the same Part. A full test can
     // cross a Part boundary, so reuse metadata only for the exact same URL.
     if(cambridge&&!objectUrl&&player.readyState>=1&&!player.error&&player.getAttribute('src')===audio.url)player.onloadedmetadata();
     else player.src=objectUrl||(cambridge?audio.url:audio.url+'#t='+from+','+to);
    }catch{if(here())retry()}
   }
   async function listen(reset){
    if(!here()||busy||play.disabled)return;
    if(!reset&&!player.paused){stop();return}
    stop();
    if(reset||player.currentTime<start||player.currentTime>=end-.08)player.currentTime=start;
    try{
     await player.play();
     if(!here())return;
     listened();guard();update();
     status.textContent='Bản gốc · Em có thể nghe lại từng câu nhiều lần.';
    }catch(err){
     if(here()&&err.name!=='AbortError'){
      status.textContent='Chưa phát được câu nghe. Em nhấn Tab hoặc nút Phát để thử lại.';
      update();
     }
    }
   }
   play.onclick=()=>listen(false);replay.onclick=()=>listen(true);
   id('rate').value=String(rate);
   id('rate').onchange=ev=>{rate=+ev.target.value;player.playbackRate=rate};
   prepare(autoplay);
  }
  function resume(){
   let saved;
   try{if(readingKey)saved=JSON.parse(localStorage.getItem(readingKey))}catch{}
   if(Number.isInteger(saved?.i)&&saved.i>=0){
    const {n,i}=saved;
    if(drill&&i===drill.done-1)return render(pending(),i);
    if(!drill&&nums.includes(n)){
     const cues=evidence.get(n)?.dictation_lines;
     if(validCues(cues)&&i<cues.length&&(state.items[n]?.done||
        (n===pending()&&i===draft(n,cues.map(v=>cambridge?v[2].replace(/é/g,'e'):v[2])).answers.length-1))){
      return render(n,i);
     }
    }
   }
   render(undefined,undefined,cambridge);
  }
  resume();
  return close;
 }
 return mount;
})();
