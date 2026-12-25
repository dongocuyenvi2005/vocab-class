'use strict';
window.BWListening=(()=>{
 const esc=window.BWClass.esc;
 const match=a=>/^Vol 03 · Test (\d+) · Part ([12])(?: · (.*))?$/.exec(a.title||'');
 const is=a=>!!match(a);
 const topic=a=>match(a)?.[3]||'';
 const part=a=>Number(match(a)?.[2]||1),offset=a=>(part(a)-1)*10;
 const displayReport=(r,a)=>({...r,marks:(r?.marks||[]).map(m=>({...m,number:m.number+offset(a),group:m.group?m.group.split('–').map(n=>Number(n)+offset(a)).join('–'):null}))});
 const btn=(id,s,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+esc(s)+'</button>';
 function catalog(list){
  const tests=[...new Set(list.map(a=>Number(match(a)[1])))].sort((a,b)=>a-b);
  return '<section class="lis-catalog"><div class="lis-catalog-top"><h2>Listening · Volume 3</h2><span>'+tests.length+' Test · '+list.length+' Part · '+list.reduce((n,a)=>n+a.question_count,0)+' câu</span></div><div class="lis-cards">'+tests.map(t=>{
   const items=list.filter(a=>Number(match(a)[1])===t).sort((a,b)=>part(a)-part(b)); 
   return '<article class="w-panel lis-card"><div class="lis-card-head"><div class="lis-test-no">'+String(t).padStart(2,'0')+'</div><div><h3>Vol 3 · Test '+t+'</h3><p>'+items.filter(a=>a.submitted_at).length+'/'+items.length+' Part hoàn thành</p></div></div>'+items.map(a=>'<button type="button" class="lis-part" data-lis="'+esc(a.id)+'"><span class="lis-part-number">'+part(a)+'</span><span class="lis-part-info"><strong>'+esc(topic(a)||'Part '+part(a))+'</strong><small>Part '+part(a)+' · Câu '+(offset(a)+1)+'–'+(offset(a)+10)+'</small></span><span class="lis-part-state">'+(a.submitted_at?esc(a.score==null?'Đã nộp':a.score+'/10'):'Bắt đầu')+' →</span></button>').join('')+'</article>';
  }).join('')+'</div></section>';
 }
 function teacherProgress(roster,progress){
  const map=new Map(progress.map(p=>[p.roster_id,p]));
  return '<section class="w-panel lis-teacher"><h2>Tiến độ bắt buộc trước khi nghe</h2><p class="w-note">Đạt ít nhất 8/10 để mở bài nghe.</p><div class="tablewrap"><table class="wr-table"><thead><tr><th>Học sinh</th><th>Thẻ đã xem</th><th>Khảo từ vựng</th><th>Số lần</th><th>Trạng thái</th></tr></thead><tbody>'+roster.map(r=>{const p=map.get(r.id);return '<tr><td>'+esc(r.name)+'</td><td>'+(p?p.seen+'/'+p.total:'Chưa xem')+'</td><td>'+(p?.score!=null?p.score+'/10':'—')+'</td><td>'+(p?.attempts||0)+'</td><td>'+(p?.passed?'Đã mở Listening':p?'Chưa đạt':'Chưa bắt đầu')+'</td></tr>';}).join('')+'</tbody></table></div></section>';
 }
 async function mount(ctx,a){
  const {app,profile,rpc,back,note,run}=ctx;
  let closed=false,urls=[],audioUrl=null,loadingAudio=null;
  const args={p_code:profile.code,p_assignment:a.id},call=(n,x={})=>rpc(n,{...args,...x});
  const get=id=>app.querySelector('#'+id),bind=(id,fn)=>{const e=get(id);if(e)e.onclick=fn};
  const db=await call('bw_lis_start');
  let seen=new Set(db.seen||[]),index=db.vocab.findIndex((_,i)=>!seen.has(i)),flipped=false,quiz=db.quiz,chosen=Array(10).fill(null),material=null;
  if(index<0)index=0;
  const viewed=new Set(seen);let studySync=null,suppressFlipUntil=0;
  // Record viewed cards automatically, one RPC at a time; the quiz still checks server progress.
  function syncStudy(){
   if(studySync)return studySync;
   studySync=(async()=>{for(const i of viewed)if(!seen.has(i)){const v=await call('bw_lis_study',{p_index:i});seen=new Set(v)}})().finally(()=>{studySync=null});
   return studySync;
  }
  const draftKey='bw-lis:'+profile.id+':'+a.id;
  function head(stage,sub,action=''){
   let steps=['Học từ vựng','Khảo 10 câu','Listening','Kết quả'];
   return '<div class="w-head"><div><h1>'+esc('Vol 3 · Test '+db.test+' · Part '+db.part)+'</h1><p>'+esc(db.topic+' · '+sub)+'</p></div><div class="w-actions">'+action+btn('lis-back','← Danh sách')+'</div></div><nav class="lis-steps" aria-label="Quy trình làm bài">'+steps.map((s,i)=>'<span class="'+(i===stage?'current':i<stage?'complete':'')+'"><b>'+(i<stage?'✓':i+1)+'</b>'+esc(s)+'</span>').join('')+'</nav>';
  }
  const set=(html)=>{if(closed)return;app.innerHTML=html;bind('lis-back',back)};
  const safe=fn=>()=>run(async()=>{if(!closed)await fn()});
  function moveCard(delta,focus=false){
   const next=index+delta;if(closed||!get('lis-flip')||next<0||next>=db.vocab.length)return;
   index=next;flipped=false;study(delta>0?'next':'prev',focus);
  }
  function studyKeys(e){
   if(closed||!get('lis-flip')||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;
   if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveCard(e.key==='ArrowLeft'?-1:1,true)}
  }
  function study(motion='',focus=false){
   if(closed)return;
   const word=db.vocab[index],total=db.vocab.length;
   viewed.add(index);
   const done=viewed.size>=total;
   set(head(0,'Học '+total+' từ quan trọng')+'<section class="w-panel lis-study"><div class="lis-progress"><span>Đã xem '+viewed.size+'/'+total+' thẻ</span><progress aria-label="Tiến độ xem thẻ" max="'+total+'" value="'+viewed.size+'"></progress></div><button type="button" class="cardflip lis-study-card '+(flipped?'card-back':'card-front')+(motion?' motion-'+motion:'')+'" id="lis-flip" aria-label="Lật thẻ"><span class="term">'+esc(flipped?word.meaning:word.word)+'</span><span class="hint">Bấm để lật thẻ</span></button><div class="lis-study-actions">'+btn('lis-prev','← Trước')+btn('lis-tts','🔊 Phát âm')+'<strong aria-live="polite">'+(index+1)+' / '+total+'</strong>'+btn('lis-next','Tiếp →')+'</div>'+(db.score!=null&&!db.passed?'<p class="lis-alert">Lần trước: '+db.score+'/10. Cần đạt tối thiểu 8/10.</p>':'')+'<button type="button" class="primary lis-quiz-start" id="lis-quiz-start" '+(done?'':'disabled')+'>Bắt đầu khảo 10 câu</button></section>');
   const card=get('lis-flip');
   bind('lis-flip',()=>{if(Date.now()<suppressFlipUntil)return;flipped=!flipped;study(flipped?'flip-front':'flip-back',true)});
   let touch=null;
   card.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,id:e.touches[0].identifier}:null},{passive:true});
   card.addEventListener('touchmove',e=>{if(!touch||e.touches.length!==1){touch=null;return}const t=e.touches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;if(t.identifier!==touch.id||(Math.abs(dy)>25&&Math.abs(dy)>Math.abs(dx))){touch=null;return}if(Math.abs(dx)>12&&Math.abs(dx)>1.3*Math.abs(dy)&&e.cancelable)e.preventDefault()},{passive:false});
   card.addEventListener('touchend',e=>{const start=touch;touch=null;if(!start)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);if(!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>=45&&Math.abs(dx)>1.35*Math.abs(dy)){suppressFlipUntil=Date.now()+500;if(e.cancelable)e.preventDefault();moveCard(dx<0?1:-1)}},{passive:false});
   card.addEventListener('touchcancel',()=>{touch=null},{passive:true});
   get('lis-prev').disabled=index===0;bind('lis-prev',()=>moveCard(-1));
   get('lis-next').disabled=index===total-1;bind('lis-next',()=>moveCard(1));
   bind('lis-tts',()=>{if('speechSynthesis' in window){speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(word.word);utter.lang='en-GB';speechSynthesis.speak(utter)}else note('Thiết bị không hỗ trợ phát âm.',true)});
   bind('lis-quiz-start',safe(async()=>{if(viewed.size<total)return;await syncStudy();if(closed||!get('lis-flip'))return;quiz=await call('bw_lis_quiz');if(closed)return;chosen=Array(10).fill(null);renderQuiz()}));
   if(focus)card.focus({preventScroll:true});
   if(!studySync&&Array.from(viewed).some(i=>!seen.has(i)))syncStudy().catch(e=>{if(!closed&&get('lis-flip'))note('Chưa lưu được tiến độ. Sẽ thử lại khi chuyển thẻ hoặc bắt đầu khảo.',true)});
  }
  function renderQuiz(){
   set(head(1,'Chọn nghĩa đúng · đạt ít nhất 8/10')+'<section class="w-panel lis-quiz"><form id="lis-quiz-form">'+quiz.map((q,i)=>'<fieldset class="lis-quiz-q"><legend>'+String(i+1)+'. '+esc(q.word)+'</legend><div class="lis-options">'+q.options.map((v,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'" '+(chosen[i]===j?'checked':'')+' required><span>'+esc(v)+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="lis-quiz-footer"><p id="lis-quiz-count"></p><button type="submit" class="primary">Nộp khảo từ vựng</button></div></form></section>');
   const count=()=>get('lis-quiz-count').textContent='Đã trả lời '+chosen.filter(x=>x!==null).length+'/10';
   get('lis-quiz-form').onchange=e=>{const m=e.target.name.match(/^q(\d+)$/);if(m){chosen[Number(m[1])]=Number(e.target.value);count()}};
   count();get('lis-quiz-form').onsubmit=e=>{e.preventDefault();run(async()=>{if(chosen.some(x=>x===null))throw Error('Trả lời đủ 10 câu.');const result=await call('bw_lis_quiz_submit',{p_answers:chosen});db.score=result.score;db.passed=result.passed;quiz=null;if(!result.passed){note('Kết quả '+result.score+'/10. Hãy ôn lại rồi khảo lại.',true);index=0;flipped=false;study();return}note('Đạt '+result.score+'/10. Đã mở bài nghe!');await listening()})};
  }
  const fetchChunk=async(kind,item,no)=>{const b64=await call('bw_lis_asset',{p_kind:kind,p_item:item,p_chunk:no});if(closed)throw Error('Đã đóng bài.');return Uint8Array.from(atob(b64),c=>c.charCodeAt(0))};
  function makeUrl(chunks,type){const url=URL.createObjectURL(new Blob(chunks,{type}));if(closed){URL.revokeObjectURL(url);return ''}urls.push(url);return url}
  async function loadAudio(){
   if(audioUrl)return audioUrl;
   if(!loadingAudio)loadingAudio=(async()=>{if(!material)material=await call('bw_lis_material');const parts=[];for(let i=0;i<material.audio_chunks;i+=3){parts.push(...await Promise.all(Array.from({length:Math.min(3,material.audio_chunks-i)},(_,k)=>fetchChunk('audio',1,i+k))));const status=get('lis-audio-status');if(status)status.textContent='Đang tải audio… '+Math.round(parts.length/material.audio_chunks*100)+'%';}if(!parts.length)throw Error('Chưa có audio.');audioUrl=makeUrl(parts,'audio/mpeg');return audioUrl})().catch(e=>{loadingAudio=null;throw e});
   return loadingAudio;
  }
  async function attachAudio(){
   try{const u=await loadAudio();if(!closed&&get('lis-player')){get('lis-player').src=u;get('lis-audio-status').textContent='Audio sẵn sàng.'}}catch(e){if(!closed&&get('lis-audio-status'))get('lis-audio-status').textContent='Không tải được audio. Bấm Tải lại.';if(!closed)note(e.message||String(e),true)}
  }
  async function listening(){
   material=await call('bw_lis_material');
   if(material.submitted_at)return result();
   let answers=Array(10).fill(''),started=Date.now();
   try{const saved=JSON.parse(localStorage.getItem(draftKey)||'null');if(saved?.answers?.length===10&&saved.answers.every(x=>typeof x==='string')){answers=saved.answers;started=Number(saved.started)||started}}catch{}
   const save=()=>{try{localStorage.setItem(draftKey,JSON.stringify({answers,started}))}catch{}};
   save();
   const first=(db.part-1)*10+1;
   set(head(2,'Câu '+first+'–'+(first+9))+'<section class="w-panel lis-audio"><audio id="lis-player" controls preload="metadata"></audio><div class="lis-audio-foot"><span id="lis-audio-status">Đang tải audio…</span>'+btn('lis-audio-retry','Tải lại')+'</div></section><div class="lis-workbench"><section class="w-panel lis-paper"><div class="lis-paper-title"><h2>Đề bài</h2><span>Chạm trang để phóng to</span></div><div id="lis-pages" class="lis-pages"><p>Đang tải đề gốc…</p></div></section><section class="w-panel lis-answer"><h2>Trả lời</h2><div class="lis-number-strip">'+material.questions.map((q,i)=>'<button type="button" data-lis-nav="'+i+'">'+q.number+'</button>').join('')+'</div><form id="lis-submit"><p id="lis-count"></p><p class="w-note">Đọc câu hỏi và hướng dẫn trong đề bên trái. Chọn chữ cái hoặc điền đúng số từ quy định.</p>'+material.questions.map((q,i)=>'<div class="lis-question" id="lis-q-'+i+'"><label for="lis-field-'+i+'">Câu '+q.number+'</label>'+(q.options.length?'<div class="lis-choice">'+q.options.map(v=>'<button type="button" data-qi="'+i+'" data-val="'+esc(v)+'" '+(answers[i]===v?'class="selected"':'')+' aria-pressed="'+(answers[i]===v)+'">'+esc(v)+'</button>').join('')+'</div>':'<input type="text" id="lis-field-'+i+'" data-qa="'+i+'" aria-label="Câu '+q.number+'" maxlength="300" value="'+esc(answers[i])+'" autocomplete="off" spellcheck="false" placeholder="Nhập đáp án">')+'</div>').join('')+'<button type="submit" class="primary" id="lis-submit-button">Nộp Part '+db.part+'</button></form></section></div>');
   const count=()=>{get('lis-count').textContent='Đã trả lời '+answers.filter(v=>v.trim()).length+'/10 câu';app.querySelectorAll('[data-lis-nav]').forEach((b,i)=>b.classList.toggle('answered',!!answers[i].trim()))};
   app.querySelectorAll('[data-qa]').forEach(e=>e.oninput=()=>{answers[Number(e.dataset.qa)]=e.value;save();count()});
   app.querySelectorAll('[data-qi]').forEach(e=>e.onclick=()=>{const i=Number(e.dataset.qi);answers[i]=answers[i]===e.dataset.val?'':e.dataset.val;app.querySelectorAll('[data-qi="'+i+'"]').forEach(b=>{const on=b.dataset.val===answers[i];b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});save();count()});
   app.querySelectorAll('[data-lis-nav]').forEach(b=>b.onclick=()=>get('lis-q-'+b.dataset.lisNav).scrollIntoView({block:'nearest',behavior:'smooth'}));count();
   if(db.test===1&&db.part===2){for(const i of [6,8])get('lis-q-'+i).insertAdjacentHTML('beforebegin','<p class="w-note">Chọn hai chữ cái khác nhau cho hai câu tiếp theo; thứ tự không quan trọng.</p>')}
   get('lis-submit').onsubmit=e=>{e.preventDefault();run(async()=>{let blanks=answers.filter(v=>!v.trim()).length;if(!confirm(blanks?'Còn '+blanks+' câu bỏ trống. Vẫn nộp?':'Nộp Part '+db.part+'?'))return;await rpc('bw_practice_submit_report',{...args,p_answers:answers,p_duration:Math.min(604800,Math.max(0,Math.round((Date.now()-started)/1000)))});try{localStorage.removeItem(draftKey)}catch{}get('lis-player')?.pause();await result();note('Đã nộp bài.');})};bind('lis-audio-retry',()=>attachAudio());
   const pages=get('lis-pages');(async()=>{try{const images=await Promise.all(Array.from({length:material.page_count},(_,i)=>fetchChunk('page',i+1,0)));if(closed||get('lis-pages')!==pages)return;pages.innerHTML=images.map((im,i)=>{const u=makeUrl([im],'image/jpeg');return '<a href="'+u+'" target="_blank" rel="noopener"><img src="'+u+'" alt="Đề gốc, trang '+(i+1)+'" loading="lazy"></a>'}).join('')}catch(e){if(!closed&&get('lis-pages')===pages)pages.textContent='Không tải được đề. Quay lại danh sách rồi mở lại.'}})();
   attachAudio();
  }
  async function result(){
   const x=await call('bw_lis_review'),r=displayReport(x.report,a),by=new Map(x.review.map(q=>[q.number,q]));
   set(head(3,'Đã hoàn thành Part '+db.part)+BWReports.summary(r,{duration:x.duration_seconds,submitted:x.submitted_at})+BWReports.table(r)+'<section class="w-panel lis-review"><div class="lis-review-top"><h2>Chữa câu sai &amp; bỏ trống</h2>'+btn('lis-relisten','Nghe lại audio')+'</div><div id="lis-review-audio"></div>'+(r.marks.filter(m=>m.status==='wrong'||m.status==='blank').map(m=>{const e=by.get(m.number);return '<article class="lis-evidence"><h3>Câu '+m.number+' · '+(m.status==='blank'?'Bỏ trống':'Sai')+'</h3><p><strong>Đáp án:</strong> '+esc(m.expected||'—')+'</p>'+(e?'<p class="lis-quote" lang="en">'+esc(e.evidence)+'</p><p><strong>Dịch:</strong> '+esc(e.translation)+'</p><p><strong>Paraphrasing:</strong> '+esc(e.paraphrase)+'</p>'+(e.uncertain?'<p class="lis-alert">Cần đối chiếu đoạn nghe gốc: transcript chưa đầy đủ.</p>':''):'<p>Chưa có dẫn chứng cho câu này.</p>')+'</article>'}).join('')||'<p>Tuyệt vời! Không có câu sai hoặc bỏ trống.</p>')+'</section>');
   BWReports.bind(app);bind('lis-relisten',()=>{get('lis-review-audio').innerHTML='<audio id="lis-player" controls preload="metadata"></audio><p id="lis-audio-status">Đang tải…</p>';attachAudio()});
  }
  if(a.submitted_at)await result();else if(db.passed)await listening();else if(quiz)renderQuiz();else study();
  document.addEventListener('keydown',studyKeys);
  return ()=>{closed=true;document.removeEventListener('keydown',studyKeys);get('lis-player')?.pause();if('speechSynthesis' in window)speechSynthesis.cancel();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};
 }
 return {is,part,offset,displayReport,catalog,teacherProgress,mount};
})();
