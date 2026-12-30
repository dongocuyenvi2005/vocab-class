'use strict';
window.BWWorkbench=(()=>{
 const esc=window.BWClass.esc,$=id=>document.getElementById(id);
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const labelFor=(s,i,skill)=> (skill==='reading'?'Passage ':'Part ')+(i+1);
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
 const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const remove=k=>{try{localStorage.removeItem(k)}catch{}};
 const display=(v)=>String(v??'');
 function catalog(list,render,empty){
  const number=a=>Number(String(a.title).match(/^Vol\s+(\d+)/i)?.[1]||0);
  const vols=[...new Set(list.map(number))].sort((a,b)=>a-b), collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
  if(!vols.some(Boolean))return '<div class="w-list">'+(list.map(render).join('')||empty)+'</div>';
  const initial=vols.find(Boolean),options=vols.map(v=>'<option value="'+v+'" '+(v===initial?'selected':'')+'>'+(v?'Volume '+v:'Đề riêng')+' ('+list.filter(a=>number(a)===v).length+')</option>').join('');
  return '<div class="wb-catalog"><div class="wb-catalog-bar"><label>Volume <select id="wb-vol">'+options+'</select></label><label>Tìm đề <input id="wb-search" type="search" placeholder="Tên bài hoặc test"></label><span id="wb-catalog-count"></span></div><div class="wb-catalog-grid" id="wb-catalog-grid"></div></div>';
 }
 function bindCatalog(list,render,binder,empty){
  const grid=$('wb-catalog-grid');if(!grid){binder();return}
  const vol=$('wb-vol'),search=$('wb-search'),key='bw-catalog:'+location.pathname+':'+location.search;
  const saved=read(key,null);if(saved!=null&&[...vol.options].some(x=>x.value===String(saved)))vol.value=String(saved);
  const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
  const update=()=>{const q=search.value.trim().toLowerCase(),v=Number(vol.value);
   const filtered=list.filter(a=>q?([a.title,...(a.sections||[]).map(s=>s.title)].join(' ').toLowerCase().includes(q)):Number(String(a.title).match(/^Vol\s+(\d+)/i)?.[1]||0)===v).sort((a,b)=>collator.compare(a.title,b.title));
   $('wb-catalog-count').textContent=filtered.length+' đề · '+filtered.reduce((n,a)=>n+a.question_count,0)+' câu';
   grid.innerHTML=filtered.map(render).join('')||empty;store(key,v);binder();
  };
  let timer;vol.onchange=()=>{search.value='';update()};search.oninput=()=>{clearTimeout(timer);timer=setTimeout(update,120)};update();
 }
 function reportSections(sections,n){
  if(!Array.isArray(sections)||!sections.length||sections.length>10)throw Error('Cần mảng passage/part, tối đa 10 phần.');
  let next=1;
  const validOptions=o=>Array.isArray(o)&&o.length>=2&&o.length<=30&&o.every(x=>x&&typeof x.value==='string'&&x.value.trim()&&typeof x.label==='string')&&new Set(o.map(x=>x.value)).size===o.length;
  for(const s of sections){
   if(typeof s.title!=='string'||!s.title.trim()||s.start!==next||!Number.isInteger(s.end)||s.end<s.start||s.end>n||!Array.isArray(s.paragraphs)||!s.paragraphs.every(x=>typeof x==='string')||!Array.isArray(s.groups)||!s.groups.length)throw Error('Tiêu đề, số câu hoặc nội dung passage không hợp lệ.');
   let i=s.start;
   for(const g of s.groups){
    if(!['multi','matching','tfng','ynng','fill','choice'].includes(g.type)||g.start!==i||!Number.isInteger(g.end)||g.end<i||g.end>s.end||typeof g.instructions!=='string')throw Error('Nhóm câu hỏi không hợp lệ: câu '+i);
    if(g.type==='multi'){if(!validOptions(g.options)||g.options.length<g.end-g.start+1)throw Error('Nhóm nhiều đáp án thiếu lựa chọn.')}
    else{
     if(!Array.isArray(g.questions)||g.questions.length!==g.end-g.start+1)throw Error('Thiếu câu hỏi trong nhóm '+i);
     g.questions.forEach((q,j)=>{if(q.n!==i+j||typeof q.text!=='string')throw Error('Số câu không khớp: '+(i+j));if(['matching','choice'].includes(g.type)&&!validOptions(q.options||g.options))throw Error('Thiếu lựa chọn ở câu '+q.n)});
    }
    i=g.end+1;
   }
   if(i!==s.end+1)throw Error('Passage chưa đủ câu hỏi.');next=s.end+1;
  }
  if(next!==n+1)throw Error('Tổng số câu chưa khớp.');
  return sections;
 }
 function card(a,skill,profile){
  const sections=a.sections||[],done=!!a.submitted_at,base='bw-wb:'+profile.id+':'+a.id;
  if(!sections.length)return '<div class="w-item"><div><h3>'+esc(a.title)+'</h3><p>'+a.question_count+' câu · '+(done?(a.score==null?'Đã nộp · Chờ chấm':'Điểm '+a.score+'/'+a.question_count):'Chưa nộp')+'</p></div><button type="button" class="primary" data-open="'+esc(a.id)+'">'+(done?'Xem bài':'Làm bài')+'</button></div>';
  return '<article class="wb-test"><div class="wb-test-head"><div class="wb-book" aria-hidden="true"><span>'+esc(skill==='reading'?'R':'L')+'</span><small>IELTS</small></div><div><h2>'+esc(a.title)+'</h2><p>'+sections.length+' '+(skill==='reading'?'passage':'part')+' · '+a.question_count+' câu · '+esc(profile.class_name)+'</p></div></div><div class="wb-sections">'+sections.map((s,i)=>{const attempt=read(base+':practice:'+i,null),score=attempt?.review?.score;const status=score!=null?score+'/'+(s.end-s.start+1):attempt?.answers?.some(Boolean)?'Đang luyện':'Chưa làm';return '<button class="wb-section-card" type="button" data-open="'+esc(a.id)+'" data-section="'+i+'"><span class="wb-section-no">'+(i+1)+'</span><span class="wb-section-info"><strong>'+esc(s.title)+'</strong><small>'+esc(labelFor(s,i,skill))+' · Câu '+s.start+'–'+s.end+'</small><span>'+esc((s.types||[]).join(' · '))+'</span></span><span class="wb-section-status">'+status+'</span><span class="wb-arrow" aria-hidden="true">›</span></button>'}).join('')+'</div><div class="wb-test-actions"><span>'+esc(done?(a.score==null?'Đã nộp · Chờ chấm':'Kết quả thi: '+a.score+'/'+a.question_count):'Luyện từng phần hoặc làm trọn đề.')+'</span>'+(/^Vol\s+\d+/i.test(a.title)?'':'<button type="button" data-source="'+esc(a.id)+'">PDF gốc</button>')+'<button type="button" data-open="'+esc(a.id)+'" data-mode="practice">Luyện tập</button><button class="primary" type="button" data-open="'+esc(a.id)+'" data-mode="'+(done?'result':'exam')+'">'+(done?'Xem kết quả':'Thi thử toàn đề')+'</button></div></article>';
 }
 function mount(ctx,a,initial,mode){
  const {app,profile,skill,rpc,back,note,run,onRoute=()=>{}}=ctx;
  const cam=window.BWCambridge, paper=cam?.is(a)?cam.reader(ctx.db,a,profile):null;
  if(!paper)reportSections(a.sections,a.question_count);
  let autoplay=false;
  const base='bw-wb:'+profile.id+':'+a.id;
  let stopped=false,timer=null,section=initial??0,state=null,key='',currentMode='',currentReview=null,highlights=[],size=read('bw-wb-font',19),highlightMode=false,processing=false;
  const setFull=x=>document.body.classList.toggle('wb-active',x);
  const close=()=>{stopped=true;paper?.close();clearInterval(timer);setFull(false);window.removeEventListener('pagehide',persist);if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})};
  const persist=()=>{
   if(!state)return;
   if(ctx.paperReview){
    if(currentMode==='result')store(base+':review-ink',state.highlights);
    else {const original=read(key,null);if(original)store(key,{...original,highlights:state.highlights,flags:state.flags})}
   }else if(currentMode!=='result')store(key,state);
  };
  window.addEventListener('pagehide',persist);
  const goBack=()=>{persist();close();back()};
  const modeMenu=idx=>{
   section=idx;onRoute(section,'');setFull(false);const s=a.sections[idx];
   app.innerHTML='<div class="wb-mode-wrap"><button id="wb-back" type="button">← Danh sách đề</button><div class="wb-mode-intro"><span class="wb-kicker">'+(paper?esc(a.title)+' · ':'')+esc(labelFor(s,idx,skill))+' · Câu '+s.start+'–'+s.end+'</span><h1>'+esc(s.title)+'</h1><p>Chọn chế độ làm bài.</p></div><div class="wb-modes"><button type="button" id="wb-practice-mode"><span class="wb-mode-icon">↗</span><strong>Luyện tập</strong><span>Không giới hạn giờ. Kiểm tra đáp án ngay sau khi làm.</span></button><button type="button" id="wb-time-mode"><span class="wb-mode-icon">◷</span><strong>'+ (skill==='reading'?'Thi thử passage':'Thi thử part')+'</strong><span>'+(skill==='reading'?'20 phút cho phần này.':'10 phút luyện tập có tính giờ.')+' Xem kết quả khi kết thúc.</span></button></div><div class="wb-mode-foot"><button type="button" id="wb-exam-mode" class="primary">'+(a.submitted_at?'Xem bài thi đã nộp':'Thi thử toàn đề')+'</button><span>'+a.question_count+' câu · '+(skill==='reading'?20*a.sections.length:10*a.sections.length)+' phút</span></div></div>';
   $('wb-back').onclick=goBack;$('wb-practice-mode').onclick=()=>start('practice',idx);$('wb-time-mode').onclick=()=>start('timed',idx);$('wb-exam-mode').onclick=()=>start(a.submitted_at?'result':'exam',0);
  };
  function start(m,idx){
   if(stopped)return;clearInterval(timer);currentMode=m;section=idx;onRoute(section,currentMode);key=base+':'+m+((m==='practice'||m==='timed')?':'+idx:'');currentReview=null;
   const saved=read(key,null);
   if(m==='result'){state={answers:[...(a.answers||Array(a.question_count).fill(''))],flags:[],highlights:ctx.paperReview?read(base+':review-ink',{}):{}};currentReview=a.report||null}
   else if(saved&&Array.isArray(saved.answers)&&saved.answers.length===a.question_count){state=saved}
   else state={answers:Array(a.question_count).fill(''),flags:[],highlights:{},started:Date.now(),review:null};
   state.flags=Array.isArray(state.flags)?state.flags:[];state.highlights=state.highlights||{};
   if(m==='timed'||m==='exam'){const minutes=m==='exam'?(skill==='reading'?20*a.sections.length:10*a.sections.length):(skill==='reading'?20:10);state.deadline=state.deadline||Date.now()+minutes*60000}
   if(m==='practice'||m==='timed')currentReview=state.review||null;
   if(ctx.paperReview){
    state={...state,answers:[...state.answers]};
    currentReview=ctx.paperReview;
    for(const v of currentReview.marks)state.answers[v.number-1]=v.answer;
    render();tick();return;
   }
   persist();if(currentReview&&typeof currentReview.blank==='number'){showReport();return}render();
   if(m==='timed'||m==='exam')timer=setInterval(tick,1000);tick();
  }
  const isLocked=()=>!!ctx.paperReview||currentMode==='result'||(currentMode==='timed'&&!!currentReview)||((currentMode==='timed'||currentMode==='exam')&&Date.now()>=state.deadline);
  const activeRange=()=>currentMode==='exam'||currentMode==='result'?range(1,a.question_count):range(a.sections[section].start,a.sections[section].end);
  function fmt(sec){return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
  function tick(){
   const t=$('wb-clock');if(!t||!state)return;
   const timed=currentMode==='exam'||currentMode==='timed',secs=timed?Math.max(0,Math.ceil((state.deadline-Date.now())/1000)):Math.floor((Date.now()-state.started)/1000);
   t.textContent=currentMode==='result'?'Đã nộp':currentMode==='practice'?'Không giới hạn':fmt(secs);
   t.classList.toggle('wb-clock-low',timed&&secs<60);
   if(ctx.paperReview){t.textContent='Đã nộp';t.classList.remove('wb-clock-low');return}
   if(timed&&secs===0&&!processing&&!(currentMode==='timed'&&currentReview)){clearInterval(timer);finish(true)}
  }
  function update(n,v){
   if(isLocked())return;
   const before=state.answers[n-1]||'',after=String(v).slice(0,300);
   state.answers[n-1]=after;
   if(currentMode==='practice'&&currentReview){currentReview=null;state.review=null;document.querySelectorAll('.wb-feedback').forEach(x=>x.remove());const b=$('wb-review-banner');if(b)b.innerHTML=''}
   persist();
   // The progress count ignores whitespace. Navigation tracks any nonempty input.
   if(!!before!==!!after||!!before.trim()!==!!after.trim())paintStatus(n);
  }
  function paintStatus(changed){
   const visible=activeRange(),answered=visible.filter(n=>state.answers[n-1]?.trim()).length;
   const progress=$('wb-progress'),label=answered+'/'+visible.length+' câu';
   if(progress&&progress.textContent!==label)progress.textContent=label;
   const selector=changed==null?'[data-jump]':'[data-jump="'+changed+'"]';
   app.querySelectorAll(selector).forEach(b=>{const n=Number(b.dataset.jump);b.classList.toggle('wb-filled',!!state.answers[n-1]);b.classList.toggle('wb-flagged',state.flags.includes(n));b.setAttribute('aria-label','Câu '+n+(state.answers[n-1]?', đã trả lời':'')+(state.flags.includes(n)?', đánh dấu':''))});
  }
  const simple=(g)=>g.type==='tfng'?['TRUE','FALSE','NOT GIVEN'].map(v=>({value:v,label:v})):['YES','NO','NOT GIVEN'].map(v=>({value:v,label:v}));
  const mark=n=>currentReview?.marks?.find(m=>m.number===n);
  const feedback=n=>{const m=mark(n);return m?'<div class="wb-feedback '+(m.status==='blank'?'wr-status-blank':m.status==='pending'?'wr-status-pending':m.correct?'wb-correct':'wb-wrong')+'">'+(m.status==='blank'?'Bỏ trống':m.status==='pending'?'Chờ chấm':m.correct?'✓ Đúng':'✕ Sai')+(m.expected?' · Đáp án: '+esc(m.expected):'')+'</div>':''};
  const flag=n=>'<button type="button" class="wb-flag'+(state.flags.includes(n)?' wb-flag-on':'')+'" data-flag="'+n+'" aria-label="Đánh dấu câu '+n+'" aria-pressed="'+state.flags.includes(n)+'">⚑</button>';
  const options=(n,opts,locked)=>'<div class="wb-choices">'+opts.map(o=>'<label class="wb-choice"><input type="radio" name="wb-q-'+n+'" data-answer="'+n+'" value="'+esc(o.value)+'" '+(state.answers[n-1]===o.value?'checked ':'')+(locked?'disabled':'')+'><span>'+esc(o.value===o.label?o.label:o.value+'. '+o.label)+'</span></label>').join('')+'</div>';
  const fill=(n,locked)=>'<input class="wb-fill" data-answer="'+n+'" aria-label="Câu '+n+'" maxlength="300" value="'+esc(state.answers[n-1]||'')+'" autocomplete="off" spellcheck="false" '+(locked?'readonly':'')+'>';
  function question(q,g,locked){
   const n=q.n,text=display(q.text),opts=q.options||g.options||[];
   let content;
   if(g.type==='fill')content=text.includes('____')?esc(text.split('____')[0])+fill(n,locked)+esc(text.split('____').slice(1).join('____')):esc(text)+'<div>'+fill(n,locked)+'</div>';
   else if(g.type==='matching')content=esc(text)+'<select class="wb-select" data-answer="'+n+'" aria-label="Câu '+n+'" '+(locked?'disabled':'')+'><option value="">Chọn đáp án</option>'+opts.map(o=>'<option value="'+esc(o.value)+'" '+(state.answers[n-1]===o.value?'selected':'')+'>'+esc(o.value===o.label?o.value:o.value+'. '+o.label)+'</option>').join('')+'</select>';
   else content='<div>'+esc(text)+'</div>'+options(n,['tfng','ynng'].includes(g.type)?simple(g):opts,locked);
   return '<article class="wb-question" id="wb-q-'+n+'"><div class="wb-q-no">'+n+'</div><div class="wb-q-content">'+content+feedback(n)+'</div>'+flag(n)+'</article>';
  }
  function group(g,locked){
   const from=g.start,to=g.end,nums=range(from,to),selected=nums.map(n=>state.answers[n-1]).filter(Boolean);
   const common=g.type==='matching'&&g.options?.some(o=>o.label!==o.value)?'<div class="wb-wordbank">'+g.options.map(o=>'<span><b>'+esc(o.value)+'</b> '+esc(o.label)+'</span>').join('')+'</div>':'';
   return '<section class="wb-group"><h2>Questions '+from+(from!==to?'–'+to:'')+'</h2>'+(g.heading?'<h3>'+esc(g.heading)+'</h3>':'')+'<div class="wb-instructions">'+esc(g.instructions)+'</div>'+common+
   (g.type==='multi'?'<article class="wb-question wb-multiple" id="wb-q-'+from+'" data-multi="'+from+'" data-end="'+to+'"><div class="wb-q-no">'+from+'–'+to+'</div><div class="wb-q-content"><p class="wb-multi-count">'+selected.length+'/'+nums.length+' lựa chọn</p><div class="wb-choices">'+g.options.map(o=>'<label class="wb-choice"><input type="checkbox" data-multi-value value="'+esc(o.value)+'" '+(selected.includes(o.value)?'checked ':'')+(locked?'disabled':'')+'><span>'+esc(o.value+'. '+o.label)+'</span></label>').join('')+'</div>'+nums.map(feedback).join('')+'</div>'+flag(from)+'</article>':g.questions.map(q=>question(q,g,locked)).join(''))+'</section>';
  }
  function paragraph(p,i){
   const spans=(state.highlights[section+':'+i]||[]).slice().sort((a,b)=>a[0]-b[0]);let cursor=0,html='';
   for(const [s,e] of spans){if(s<cursor||e>p.length||s>=e)continue;html+=esc(p.slice(cursor,s))+'<mark>'+esc(p.slice(s,e))+'</mark>';cursor=e}
   return '<p data-para="'+i+'">'+html+esc(p.slice(cursor))+'</p>';
  }
  function audio(){
   if(paper)return cam.playerHTML(a.sections[section]);
   const v=a.audio_link;try{const u=new URL(v);if(u.protocol!=='https:')return '';const drive=u.href.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);return '<div class="wb-audio">'+(drive?'<iframe title="Audio" src="https://drive.google.com/file/d/'+drive[1]+'/preview" allow="autoplay"></iframe>':'<audio controls preload="metadata" src="'+esc(u.href)+'"></audio>')+'</div>'}catch{return ''}
  }
  function render(){
   paper?.stopAudio();
   onRoute(section,currentMode);const s=a.sections[section],full=currentMode==='exam'||currentMode==='result',locked=isLocked(),modeTitle=currentMode==='practice'?'Luyện tập':currentMode==='timed'?'Thi thử từng phần':currentMode==='exam'?'Thi thử toàn đề':'Bài đã nộp';
   setFull(true);app.innerHTML='<div class="wb-shell"><header class="wb-toolbar"><div class="wb-headline"><button type="button" id="wb-back" aria-label="Quay lại">←</button><div><strong>'+esc(a.title)+'</strong><small>'+esc(modeTitle)+'</small></div><span id="wb-clock" class="wb-clock"></span></div><div class="wb-tools"><button type="button" id="wb-highlight" aria-pressed="'+highlightMode+'">Bút tô</button><button type="button" id="wb-clear" title="Xóa tô màu ở phần này">Xóa tô</button><button type="button" id="wb-font" aria-label="Đổi cỡ chữ">Aa '+size+'</button><button type="button" id="wb-full" title="Toàn màn hình">⛶</button><button type="button" id="wb-finish" class="primary">'+(ctx.paperReview?'Chữa bài':currentMode==='result'?'Báo cáo kết quả':currentMode==='exam'?'Nộp bài':currentMode==='timed'&&currentReview?'Làm lại':'Kiểm tra')+'</button></div></header>'+
   '<div class="wb-subbar"><div class="wb-parts">'+(full?a.sections.map((x,i)=>'<button type="button" data-part="'+i+'" class="'+(i===section?'wb-current':'')+'">'+esc(labelFor(x,i,skill))+'</button>').join(''):'<strong>'+esc(labelFor(s,section,skill))+'</strong>')+'</div><span id="wb-progress"></span></div>'+
   '<nav class="wb-question-nav" aria-label="Đi đến câu hỏi">'+range(s.start,s.end).map(n=>'<button type="button" data-jump="'+n+'">'+n+'</button>').join('')+'</nav>'+
   (skill==='listening'?audio():'')+'<div id="wb-review-banner">'+(currentReview?reviewBanner():currentMode==='result'?'<div class="wb-result-banner">'+(a.score==null?'Đã nộp · Chờ chấm':'Điểm: '+a.score+'/'+a.question_count)+'</div>':'')+'</div>'+
   '<div class="wb-columns"><section class="wb-passage" id="wb-passage"><div class="wb-kicker">'+esc(labelFor(s,section,skill))+' · Questions '+s.start+'–'+s.end+'</div><h1>'+esc(s.title)+'</h1><div class="wb-reading" style="font-size:'+size+'px">'+(paper?'':s.paragraphs.map(paragraph).join(''))+'</div></section><section class="wb-questions" id="wb-questions">'+s.groups.map(g=>group(g,locked)).join('')+'</section></div>'+
   '<footer class="wb-footer"><span>✓ Đã trả lời&nbsp;&nbsp; ⚑ Đánh dấu</span><span id="wb-save-note">Tự lưu trên thiết bị</span>'+(full?'<button type="button" id="wb-next">'+(section<a.sections.length-1?'Phần tiếp theo →':'Về phần đầu ↑')+'</button>':'')+'</footer></div>';
   if(paper){
     const shell=app.querySelector('.wb-shell'),pane=$('wb-passage'),answers=$('wb-questions');
     shell.classList.add('cam-shell','ct-sheet','ct-'+skill);
     const page=cam.sheet(s,{answers:state.answers,locked,flag,feedback});
     pane.lang=answers.lang='en';
     if(skill==='listening')pane.remove();
     else{pane.classList.add('ct-prose');pane.innerHTML=page.passage}
     answers.innerHTML=page.questions;
     $('wb-font').outerHTML=cam.zoomBar;
     paper.resize(shell);
     shell.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>paper.resize(shell,Number(b.dataset.zoom)));
     const toggle=cam.markers(shell,page.chunks,state.highlights[section+':text']??={},persist,highlightMode);
     $('wb-highlight').onclick=()=>{highlightMode=!highlightMode;toggle(highlightMode)};
     answers.addEventListener('keydown',e=>{
       if(e.key!=='Enter'||e.isComposing||!e.target.matches('input.ct-fill'))return;
       e.preventDefault();cam.jump(shell,Number(e.target.dataset.answer)+1);
     });
     answers.addEventListener('focusin',e=>{
       const n=Number(e.target.dataset.answer||e.target.closest('[data-multi]')?.dataset.multi);
       shell.querySelectorAll('[data-jump]').forEach(b=>b.classList.toggle('ct-current',+b.dataset.jump===n));
     });
     paper.play(shell,section,currentMode==='exam'&&section<a.sections.length-1?()=>{if(!isLocked()&&!processing){autoplay=true;section++;render();tick()}}:null,autoplay);
     autoplay=false;
   }
   $('wb-back').onclick=()=>{if((currentMode==='exam'||currentMode==='timed')&&!currentReview&&!confirm('Thoát? Đồng hồ vẫn tiếp tục chạy.'))return;goBack()};
   $('wb-full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})};
   if(!paper){
   $('wb-font').onclick=()=>{size=size>=25?17:size+2;store('bw-wb-font',size);app.querySelector('.wb-reading').style.fontSize=size+'px';$('wb-font').textContent='Aa '+size};
   $('wb-highlight').onclick=()=>{highlightMode=!highlightMode;$('wb-highlight').setAttribute('aria-pressed',String(highlightMode));$('wb-passage').classList.toggle('wb-highlight-mode',highlightMode);if(highlightMode)applyHighlight();};
   $('wb-clear').onclick=()=>{if(!confirm('Xóa tất cả phần tô màu ở passage này?'))return;for(const k of Object.keys(state.highlights))if(k.startsWith(section+':'))delete state.highlights[k];persist();refreshPassage()};
   $('wb-passage').classList.toggle('wb-highlight-mode',highlightMode);$('wb-passage').addEventListener('mouseup',()=>{if(highlightMode)applyHighlight()});$('wb-passage').addEventListener('touchend',()=>{if(highlightMode)setTimeout(applyHighlight,100)});
   }
   $('wb-finish').onclick=()=>{if(ctx.paperReview)return goBack();if(currentMode==='result')return showReport();if(currentMode==='timed'&&currentReview){if(confirm('Làm lại phần này?')){remove(key);start('timed',section)}return;}finish(false)};
   app.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{section=Number(b.dataset.part);render();tick()});
   if($('wb-next'))$('wb-next').onclick=()=>{section=(section+1)%a.sections.length;render();tick()};
   app.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{let n=Number(b.dataset.jump);if(paper){cam.jump(app,n);return}const g=s.groups.find(g=>g.type==='multi'&&n>=g.start&&n<=g.end);$('wb-q-'+(g?g.start:n))?.scrollIntoView({behavior:'smooth',block:'center'})});
   app.querySelectorAll('[data-answer]').forEach(el=>el.addEventListener(el.tagName==='INPUT'&&el.type==='text'?'input':el.tagName==='INPUT'&&el.classList.contains('wb-fill')?'input':'change',()=>update(Number(el.dataset.answer),el.value)));
   app.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.flag),i=state.flags.indexOf(n);if(i>=0)state.flags.splice(i,1);else state.flags.push(n);persist();b.classList.toggle('wb-flag-on',i<0);b.setAttribute('aria-pressed',String(i<0));paintStatus()});
   app.querySelectorAll('[data-multi]').forEach(g=>g.querySelectorAll('[data-multi-value]').forEach(c=>c.onchange=()=>{if(isLocked())return;const from=Number(g.dataset.multi),to=Number(g.dataset.end),values=[...g.querySelectorAll('[data-multi-value]:checked')].map(x=>x.value),n=to-from+1;if(values.length>n){c.checked=false;note('Chỉ chọn tối đa '+n+' đáp án.',true);return}for(let i=0;i<n;i++)update(from+i,values[i]||'');g.querySelector('.wb-multi-count').textContent=values.length+'/'+n+' lựa chọn'}));
   paintStatus();
  }
  function refreshPassage(){const e=$('wb-passage');if(!e)return;const scroll=e.scrollTop;e.querySelector('.wb-reading').innerHTML=a.sections[section].paragraphs.map(paragraph).join('');e.scrollTop=scroll;}
  function applyHighlight(){
   const sel=window.getSelection();if(!sel?.rangeCount||sel.isCollapsed)return;
   const r=sel.getRangeAt(0),start=r.startContainer.parentElement?.closest('[data-para]'),end=r.endContainer.parentElement?.closest('[data-para]');
   if(!start||start!==end||!$('wb-passage').contains(start))return;
   const prefix=document.createRange();prefix.selectNodeContents(start);prefix.setEnd(r.startContainer,r.startOffset);const lo=prefix.toString().length,hi=lo+r.toString().length;
   if(hi<=lo)return;const k=section+':'+start.dataset.para,spans=[...(state.highlights[k]||[]),[lo,hi]].sort((a,b)=>a[0]-b[0]),merged=[];for(const span of spans){const last=merged.at(-1);if(last&&last[1]>=span[0])last[1]=Math.max(last[1],span[1]);else merged.push(span)}state.highlights[k]=merged;sel.removeAllRanges();persist();refreshPassage();
  }
  function reviewBanner(){return '<div class="wb-result-banner">'+(currentReview.score==null?'Đề chưa có đáp án để chấm tự động.':'Kết quả: '+currentReview.score+'/'+currentReview.total+(currentReview.wrong!=null?' · Sai '+currentReview.wrong+' · Trống '+currentReview.blank:''))+'</div>'}
  function showReport(){
   if(ctx.onReport&&currentReview){
    paper?.stopAudio();clearInterval(timer);setFull(false);
    ctx.onReport(currentMode==='result'?-1:section,currentMode);return;
   }
   if(!currentReview||typeof currentReview.blank!=='number'){render();return}
   paper?.stopAudio();clearInterval(timer);setFull(false);
   const full=currentMode==='result',sec=a.sections[section],time=full?a.duration_seconds:currentReview.duration_seconds,submitted=full?a.submitted_at:currentReview.submitted_at;
   app.innerHTML='<div class="wr-page"><div class="wr-report-head"><div><div class="wb-kicker">'+esc(skill==='reading'?'Reading':'Listening')+' · '+esc(full?'Thi toàn đề':currentMode==='timed'?'Thi thử từng phần':'Luyện tập')+'</div><h1>Kết quả bài làm</h1><p>'+esc(full?a.title:sec.title)+'</p></div><button id="wb-report-back" type="button">← Danh sách đề</button></div>'+BWReports.summary(currentReview,{duration:time,submitted,sections:full?a.sections:[]})+'<div class="wr-actions"><button id="wb-report-review" type="button" class="primary">'+(currentMode==='practice'?'Xem lại và sửa bài':'Xem lại bài làm')+'</button>'+(currentMode==='timed'?'<button id="wb-report-retry" type="button">Làm lại phần này</button>':'')+'<span>'+ (currentMode==='practice'||currentMode==='timed'?'Kết quả gần nhất đã lưu cho giáo viên.':'Bài thi đã được nộp cho giáo viên.')+'</span></div>'+BWReports.table(currentReview)+'</div>';
   $('wb-report-back').onclick=goBack;$('wb-report-review').onclick=()=>{render();tick()};if($('wb-report-retry'))$('wb-report-retry').onclick=()=>{if(confirm('Làm lại phần này?')){remove(key);start('timed',section)}};BWReports.bind(app);
  }
  function elapsed(){let end=Date.now();if(currentMode==='timed'||currentMode==='exam')end=Math.min(end,state.deadline||end);return Math.min(604800,Math.max(0,Math.round((end-(state.started||end))/1000)))}
  async function finish(expired){
   if(processing||stopped)return;
   const visible=activeRange(),blanks=visible.filter(n=>!state.answers[n-1]?.trim()).length;
   if(ctx.onReport&&currentMode==='practice'&&!confirm((blanks?'Còn '+blanks+' câu trống. ':'')+(skill==='listening'?'Kiểm tra bài và chép lại dẫn chứng các câu sai hoặc bỏ trống?':'Kiểm tra và chữa bài?')))return;
   if(!expired&&currentMode==='exam'&&!confirm((blanks?'Còn '+blanks+' câu trống. ':'')+'Nộp bài chính thức? Sau khi nộp không thể sửa.'))return;
   if(!expired&&currentMode==='timed'&&!confirm((blanks?'Còn '+blanks+' câu trống. ':'')+'Kết thúc phần thi thử?'))return;
   processing=true;const b=$('wb-finish');if(b)b.disabled=true;const shell=app.querySelector('.wb-shell');if(shell)shell.inert=true;
   try{
    if(currentMode==='exam'){
     const result=await rpc('bw_practice_submit_report',{p_code:profile.code,p_assignment:a.id,p_answers:state.answers,p_duration:elapsed()});
     a.answers=result.answers;a.score=result.score;a.submitted_at=result.submitted_at;a.report=result.report;a.duration_seconds=result.duration_seconds;if(ctx.onReport)store(base+':review-ink',state.highlights);remove(key);clearInterval(timer);start('result',section);note('Đã nộp bài thành công.');
    }else{
     const s=a.sections[section];currentReview=await rpc('bw_practice_record_section',{p_code:profile.code,p_assignment:a.id,p_section:section,p_mode:currentMode,p_answers:state.answers.slice(s.start-1,s.end),p_duration:elapsed()});state.review=currentReview;persist();if(currentMode==='timed')clearInterval(timer);showReport();note(expired?'Hết thời gian. Đã kiểm tra bài.':'');
    }
   }catch(e){note(e.message||String(e),true);if(expired){render();note('Hết giờ. Không gửi được kết quả; chọn Kiểm tra/Nộp bài để thử lại.',true)}}
   finally{processing=false;if(shell)shell.inert=false;if($('wb-finish'))$('wb-finish').disabled=false}
  }
  if(mode)start(mode,initial??0);else modeMenu(initial??0);
  return close;
 }
 return {card,catalog,bindCatalog,mount,reportSections};
})();

