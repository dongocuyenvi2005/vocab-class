'use strict';
window.BWCamCourse=(()=>{
 const {esc}=BWClass,tag=a=>a.skill==='reading'?'Passage':'Part';
 const btn=(id,text,hot=false)=>'<button type="button" id="'+id+'"'+(hot?' class="primary"':'')+'>'+esc(text)+'</button>';
 const names={practice:'Luyện tập',timed:'Thi thử',result:'Full test'};
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const range=(s,n)=>n>=s.start&&n<=s.end;
 const list=(a,part)=>part===-1?'Full test':tag(a)+' '+(part+1);
 function teacher(a,roster,data){
  const progress=data.cam_progress||[],runs=data.cam_runs||[];
  const study=a.sections.map((s,i)=>'<details><summary>'+list(a,i)+' · '+esc(s.title)+'</summary>'+BWListening.teacherProgress(roster,progress.filter(p=>p.part===i))+'</details>').join('');
  const rows=roster.map(r=>{
   const rr=runs.filter(t=>t.roster_id===r.id);
   return rr.length?rr.map(t=>'<tr><td>'+esc(r.name)+'</td><td>'+list(a,t.part)+' · '+names[t.mode]+'</td><td>'+(t.reviewed?'Đã mở':'Chưa mở')+'</td>'+(a.skill==='listening'?'<td>'+(t.required?t.done+'/'+t.required+(t.pending?' · Đang làm':' · Đã xong'):'Miễn')+'</td>':'')+'</tr>').join(''):'';
  }).join('');
  return '<section class="w-panel cam-track"><h2>Tiến độ Cambridge</h2>'+study+(rows?'<div class="tablewrap"><table class="wr-table"><thead><tr><th>Học sinh</th><th>Phần</th><th>Chữa bài</th>'+(a.skill==='listening'?'<th>Dictation</th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table></div>':'')+'</section>';
 }
 async function mount(ctx,a,initial,mode,onEnter){
  const {app,profile,skill,rpc,back,note,run,onRoute,db}=ctx,reading=skill==='reading',cam=window.BWCambridge;
  const get=id=>app.querySelector('#'+id),bind=(id,fn)=>{const b=get(id);if(b)b.onclick=fn};
  const call=(part,p_action,p_data={})=>rpc('bw_cam_course',{p_assignment:a.id,p_code:profile.code,p_section:part,p_action,p_data});
  let child=null,closed=false,status,stopClip=null,seq=0;
  const off=()=>{child?.();child=null;stopClip?.();stopClip=null};
  const close=()=>{closed=true;seq++;off()};
  const render=html=>{if(!closed){app.innerHTML=html;window.scrollTo(0,0);bind('lis-back',back)}};
  const update=async()=>{status=await call(-1,'status')};
  const action=fn=>()=>run(async()=>{if(!closed)await fn()});
  const track=(idx,m)=>onRoute(Math.max(0,idx),idx===-1?'exam':m);
  const key=(idx,m)=>'bw-wb:'+profile.id+':'+a.id+':'+m+(idx<0?'':':'+idx);
  const attempt=(idx,m)=>status.runs.find(t=>t.part===idx&&(!m||m===t.mode));
  const pending=()=>status.runs.find(t=>t.pending||!t.reviewed);
  const local=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  const examKey=key(-1,'exam'),stateKey=examKey+':prep';
  const remember=idx=>{try{if(idx==null)localStorage.removeItem(stateKey);else localStorage.setItem(stateKey,String(idx))}catch{}};
  const retrying=(idx,m)=>{const saved=local(key(idx,m)),old=attempt(idx,m);return !!saved&&!saved.review&&Array.isArray(saved.answers)&&(!old||saved.retakeOf===old.stamp)};
  let examPart=initial;
  const title=idx=>a.title+' · '+list(a,idx);
  const head=(idx,sub,action='')=>'<div class="w-head"><div><h1>'+esc(title(idx))+'</h1><p>'+esc(sub)+'</p></div><div class="w-actions">'+action+btn('lis-back','← Danh sách')+'</div></div>';
  function nav(idx,stage,runInfo){
   const labels=['Học từ vựng','Khảo 10 câu',reading?'Reading':'Listening','Chữa bài'];
   if(!reading)labels.push('Dictation');
   return '<nav class="lis-steps" aria-label="Quy trình làm bài">'+labels.map((s,i)=>{
    const current=stage===i,locked=(i===3&&!runInfo)||(i===4&&!runInfo?.pending)||(i===2&&runInfo?.pending);
    const done=i<2||i===2&&runInfo||i===3&&runInfo?.reviewed||i===4&&runInfo&&!runInfo.pending;
    return '<button type="button" class="'+(current?'current':done?'complete':'')+'" data-cam-step="'+i+'" '+(current?'aria-current="step" disabled':locked?'disabled':'')+'><b>'+(done&&!current?'✓':i+1)+'</b>'+s+'</button>';
   }).join('')+'</nav>';
  }
  function bindSteps(idx,info,onDict){
   app.querySelectorAll('[data-cam-step]:enabled').forEach(b=>b.onclick=action(async()=>{
    const step=+b.dataset.camStep;
    if(step<2)return idx===-1?hub():study(idx,'',false,step);
    if(step===2)return idx<0?fullPractice():menu(idx);
    if(step===3)return review(idx,info.mode);
    if(step===4)return onDict?onDict():review(idx,info.mode,true);
   }));
  }
  async function study(idx,desired='',full=false,step=null){
   const part=status.parts[idx];
   if(full)remember(idx);track(full?-1:idx,desired);
   const bridge=async(name,p)=>{
    const act=({bw_lis_start:'start',bw_lis_study:'study',bw_lis_quiz:'quiz',bw_lis_quiz_submit:'submit'})[name];
    if(!act)throw Error('Em mở lại bài để tiếp tục nhé.');
    const data=await call(idx,act,act==='study'?{index:p.p_index}:act==='submit'?{answers:p.p_answers}:{});
    if(act==='start'&&data.passed&&!part.passed)part.passed=true;
    return data;
   };
   off();
   child=await BWListening.mount({...ctx,rpc:bridge,camTitle:title(idx),studyOnly:step===0,startQuiz:step===1,
    back:full?action(async()=>{await update();hub()}):back,
    onUnlock:async()=>{
     await update();if(closed)return;
     const t=pending();
     if(t)return review(t.part,t.mode);
     if(full)return hub();
     if(desired)return enter(idx,desired);
     menu(idx);
    }},{...a,id:a.id+':cam:'+idx});
   if(closed)off();
  }
  function hub(){
   if(closed)return;
   off();remember(null);track(-1,'exam');
   const resuming=!!local(examKey)?.deadline;
   const passed=status.parts.filter(p=>p.passed).length,ready=passed===a.sections.length;
   render(head(-1,passed+'/'+a.sections.length+' phần đã đạt bài khảo · '+a.question_count+' câu')+
    '<section class="w-panel cam-steps"><h2>Chuẩn bị thi toàn đề</h2><p>Đạt ít nhất 8/10 ở mỗi '+tag(a)+'. '+(resuming?'Thời gian vẫn đang chạy.':'Thời gian làm bài bắt đầu khi em mở đề.')+'</p>'+
    status.parts.map(p=>'<button data-study="'+p.part+'" type="button"><span><b>'+list(a,p.part)+'</b> · '+esc(a.sections[p.part].title)+'</span><strong>'+(p.passed?'✓ '+p.score+'/10':p.seen+'/'+p.total+' thẻ · '+(p.seen===p.total?'Làm quiz':'Học tiếp'))+'</strong></button>').join('')+
    '<div class="w-actions">'+(ready?btn('cam-full-start',a.submitted_at?'Xem bài đã nộp':resuming?'Tiếp tục full test':'Bắt đầu full test',true):'<span>Còn '+(a.sections.length-passed)+' phần cần hoàn thành.</span>')+'</div></section>');
   app.querySelectorAll('[data-study]').forEach(b=>b.onclick=action(()=>study(+b.dataset.study,'',true,status.parts[+b.dataset.study].passed?0:null)));
   bind('cam-full-start',action(()=>enter(-1,a.submitted_at?'result':'exam',true)));
  }
  function fullPractice(){
   off();track(-1,'result');
   render(head(-1,'Bài thi chính thức đã được lưu')+'<section class="w-panel cam-steps"><h2>Luyện lại từng phần</h2>'+a.sections.map((s,i)=>'<button type="button" data-revise="'+i+'"><b>'+list(a,i)+'</b><span>'+esc(s.title)+'</span></button>').join('')+btn('cam-return','Xem kết quả full test')+'</section>');
   app.querySelectorAll('[data-revise]').forEach(b=>b.onclick=action(()=>enter(+b.dataset.revise,'')));
   bind('cam-return',action(()=>review(-1,'result')));
  }
  function menu(idx){
   if(closed)return;
   if(idx===-1)return hub();
   off();track(idx,'');
   const s=a.sections[idx],info=attempt(idx);
   render(head(idx,s.title+' · Câu '+s.start+'–'+s.end)+nav(idx,2,info)+
    '<div class="wb-mode-wrap cam-choice"><div class="wb-modes">'+['practice','timed'].map((m,i)=>'<button type="button" id="wb-'+(i?'time':'practice')+'-mode"><strong>'+names[m]+'</strong><span>'+(i?(reading?'20':'10')+' phút':'Không giới hạn thời gian')+'</span></button>').join('')+'</div><div class="w-actions">'+btn('wb-exam-mode',a.submitted_at?'Bài thi đã nộp':'Thi thử toàn đề')+
    status.runs.filter(r=>r.part===idx).map(t=>btn('last-'+t.mode,'Chữa bài · '+names[t.mode])).join('')+'</div></div>');
   bindSteps(idx,info);
   for(const m of ['practice','timed']){
    bind('wb-'+(m==='practice'?'practice':'time')+'-mode',action(()=>enter(idx,m)));
    bind('last-'+m,action(()=>review(idx,m)));
   }
   bind('wb-exam-mode',action(()=>enter(-1,a.submitted_at?'result':'exam')));
  }
  async function paper(idx,m,x=null,retry=false,focusN=null){
   const data=await call(idx,'paper');if(closed)return;
   await cam.prepare(a,db,profile,idx,data);
   if(closed)return;
   off();
   if(retry){
    const k=key(idx,m),previous=local(k);
    try{
     localStorage.setItem(k,JSON.stringify({answers:Array(a.question_count).fill(''),flags:[],highlights:previous?.highlights||{},started:Date.now(),review:null,retakeOf:attempt(idx,m)?.stamp||null}));
    }catch{throw Error('Không lưu được lần làm lại. Em kiểm tra dung lượng thiết bị nhé.')}
   }
   const focus=focusN?a.sections.findIndex(s=>range(s,focusN)):idx<0?examPart:idx;
   let mounted;
   const opts={...ctx,onRoute:(s,mode)=>{if(mode==='exam')examPart=s;onRoute(s,mode)},paperReview:x?.report,onReport:(part,mode)=>{
    queueMicrotask(()=>{if(!closed&&child===mounted)review(part,mode).catch(e=>note(e.message,true))});
   },back:x?action(()=>review(idx,m,false,focusN)):action(async()=>{await update();const t=pending();if(t)return review(t.part,t.mode);return idx<0?hub():menu(idx)})};
   mounted=BWWorkbench.mount(opts,a,Math.max(0,focus),m);child=mounted;
   if(focusN)cam.jump(app,focusN);
  }
  async function enter(idx,m,begin=false){
   if(closed)return;
   const t=pending();if(t)return review(t.part,t.mode,!!t.pending&&local(key(t.part,t.mode)+':stage')===t.stamp);
   if(idx<0){
    if(a.submitted_at)return review(-1,'result');
    const active=local(stateKey);
    if(!begin&&Number.isInteger(active)&&status.parts[active]&&!status.parts[active].passed)return study(active,'',true);
    if(!status.parts.every(p=>p.passed)||(!begin&&!local(examKey)?.deadline))return hub();
    remember(null);
    return paper(-1,'exam');
   }
   if(!status.parts[idx].passed)return study(idx,m);
   if(!m)return menu(idx);
   if(attempt(idx,m)&&!retrying(idx,m))return review(idx,m);
   return paper(idx,m);
  }
  function original(n){
   const src=a.sections.find(s=>range(s,n))?.audio;
   if(!src||!cam.playerHTML({audio:src}))throw Error('Chưa có audio gốc của phần này.');
   return src;
  }
  function dictation(x){
   const d=x.dictation,idx=d.part,m=d.mode;
   try{localStorage.setItem(key(idx,m)+':stage',JSON.stringify(d.stamp))}catch{}
   off();
   const set=html=>{
    render(html);
    bind('lis-retake',action(()=>retry(idx,m)));bindSteps(idx,x.dictation);
   };
   child=BWDictation({app,get,bind,set,btn,esc,run,back,cambridge:true,part:idx+1,live:()=>!closed,review:x,
    head:(stage,sub,extra)=>head(idx,sub,extra)+nav(idx,stage,x.dictation),
    draftKey:key(idx,m)+':dict:'+d.stamp+':',showReview:()=>review(idx,m),
    source:async n=>original(n),invalidate(){},
    check:async(number,text)=>{
     const updated=await call(idx,'check',{mode:m,stamp:d.stamp,number,text});
     x.dictation=updated;Object.assign(d,updated);return updated;
    }});
  }
  async function retry(idx,m){
   await update();
   const t=pending();if(t)return review(t.part,t.mode);
   if(idx<0)return fullPractice();
   if(!confirm('Làm lại phần này? Điểm đã nộp vẫn được lưu đến khi em nộp lần mới.'))return;
   return paper(idx,m,null,true);
  }
  function clip(n,lines){
   const el=get('cam-clip'),button=get('cam-play');if(!el||!lines?.length)return;
   const start=lines[0][0],end=lines.at(-1)[1],rate=get('cam-speed');
   let timer;
   const stop=()=>{clearInterval(timer);el.pause();button.textContent='▶ Nghe dẫn chứng'};
   const guard=()=>{if(el.currentTime>=end||el.ended)stop()};
   stopClip=()=>{stop();el.removeAttribute('src');el.load()};
   el.onended=stop;el.ontimeupdate=guard;
   el.onerror=()=>{if(el.getAttribute('src')){stop();note('Không tải được audio gốc. Em thử lại nhé.',true)}};
   rate.onchange=()=>{el.playbackRate=+rate.value};
   button.onclick=async()=>{
    if(!el.paused){stop();return}
    if(!el.src)el.src=original(n)+'#t='+start+','+end;
    el.currentTime=start;el.playbackRate=+rate.value;
    try{await el.play();button.textContent='Ⅱ Dừng';timer=setInterval(guard,35)}
    catch{stop();note('Em nhấn phát để nghe lại.',true)}
   };
  }
  async function review(idx,m,toDict=false,selected=null){
   const token=++seq;
   off();track(idx,m);
   render(head(idx,'Đã lưu bài')+'<section class="w-panel" id="cam-wait" role="status">Đang tải phần chữa bài…</section>');
   let x;
   try{x=await call(idx,'review',{mode:m})}catch(e){
    if(!closed&&token===seq){render(head(idx,'Không tải được phần chữa bài')+btn('cam-again','Thử lại'));bind('cam-again',action(()=>review(idx,m)));note(e.message,true)}
    return;
   }
   if(closed||token!==seq)return;
   const d=x.dictation,r=x.report;
   status.runs=[d,...status.runs.filter(t=>!(t.part===idx&&t.mode===m))];
   if(toDict&&d.pending)return dictation(x);
   try{localStorage.removeItem(key(idx,m)+':stage')}catch{}
   const bad=r.marks.filter(mark=>mark.status!=='correct');
   const chips=r.marks.map(mark=>'<button type="button" data-book-q="'+mark.number+'" class="bw-mark '+(mark.correct?'bw-right':'bw-miss')+'" aria-label="Câu '+mark.number+' '+(mark.correct?'đúng':mark.status==='blank'?'bỏ trống':'sai')+'">'+(mark.correct?'✓ ':mark.status==='blank'?'– ':'× ')+mark.number+'</button>').join('');
   const available=idx===-1?status.parts.every(p=>p.passed):status.parts[idx].passed;
   const assignment=idx===-1?a.title:a.sections[idx].title;
   const next=d.pending?btn('cam-dict',(d.done?'Tiếp tục':'Bắt đầu')+' Dictation · '+d.done+'/'+d.required,true):btn('lis-retake',idx<0?'Luyện lại từng phần':'Làm lại phần này',true);
   render(head(idx,names[m]+' · '+assignment,next)+nav(idx,3,d)+
    (bad.length?'<p class="cam-alert"><strong>Ghi dẫn chứng câu sai vào Read&amp;Fix</strong>'+(d.pending?' · Hoàn thành Dictation cho '+d.required+' câu sai hoặc bỏ trống.':'')+'</p>':'')+
    (!reading&&!d.pending?'<p class="cam-success">'+(d.required?'✓ Đã hoàn thành Dictation.':!bad.length?'✓ Đúng hết, em được miễn Dictation.':'Kết quả đã lưu trước khi áp dụng Dictation.')+'</p>':'')+
    BWReports.summary(r,{duration:x.duration_seconds,submitted:x.submitted_at,sections:idx<0?a.sections:[]})+
    '<section class="w-panel bw-review cam-review"><div class="w-head"><h2>Chữa bài</h2>'+(available?btn('cam-paper','Xem lại trên đề'):'')+'</div><nav aria-label="Chọn câu xem dẫn chứng">'+chips+'</nav><div id="bw-explain"></div></section>'+BWReports.table(r));
   BWReports.bind(app);
   bindSteps(idx,d,()=>dictation(x));
   bind('cam-dict',()=>dictation(x));bind('lis-retake',action(()=>available?retry(idx,m):idx<0?hub():study(idx,'')));
   let current;
   function choose(n){
    stopClip?.();stopClip=null;current=n;
    app.querySelectorAll('[data-book-q]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bookQ===n)));
    const mark=r.marks.find(v=>v.number===n),e=x.review.find(v=>v.number===n),lines=e.dictation_lines,ng=e.key==='NOT GIVEN';
    const audio=lines?.length?'<div class="w-actions">'+btn('cam-play','▶ Nghe dẫn chứng',true)+'<span>'+clock(lines[0][0])+' – '+clock(lines.at(-1)[1])+'</span><label>Tốc độ <select id="cam-speed"><option>0.75</option><option selected>1</option><option>1.25</option></select></label><audio id="cam-clip" preload="none"></audio></div>':'';
    const text=e.evidence||lines?.map(l=>l[2]).join(' ')||'';
    // VOL and Cambridge render exactly the same escaped, marked transcript.
    // The key is mapped per answer on the server, even for unordered pairs.
    const focus=e.focus?.length?e.focus:String(e.key||'').split('|').map(x=>x.trim()).filter(x=>x&&!/^[A-Z]$/.test(x));
    const transcript=reading?esc(text):BWListening.evidenceScript({evidence:text,focus});
    const matching=e.mapping?.length?'<h4>Keyword Mapping</h4><div class="cam-map">'+e.mapping.map(([q,v])=>'<div><strong>'+esc(q)+'</strong> <span aria-hidden="true">→</span> '+esc(v)+'</div>').join('')+'</div>':'';
    get('bw-explain').innerHTML='<div><h3>Câu '+n+(mark.group?' · Nhóm '+esc(mark.group):'')+'</h3><p lang="en">'+esc(e.question||'')+'</p>'+
     '<p>Bài làm <strong>'+esc(mark.answer||'Bỏ trống')+'</strong> · Đáp án <strong>'+esc((mark.expected||'').split('|').join(' / '))+'</strong></p>'+
     (e.choice?'<p lang="en"><b>'+esc(e.key)+'</b> · '+esc(e.choice)+'</p>':'')+
     '<h3>'+(reading?(ng||e.suggested?'Ngữ cảnh đối chiếu':'Dẫn chứng')+(e.para?' · Đoạn '+esc(String(e.para)):''):'Dẫn chứng trong bài nghe')+'</h3>'+audio+
     '<blockquote class="lis-quote" lang="en">'+transcript+'</blockquote>'+matching+(e.explain?'<h4>Giải thích</h4><p>'+esc(e.explain)+'</p>':'')+'</div>';
    if(!reading)clip(n,lines);
   }
   app.querySelectorAll('[data-book-q]').forEach(b=>b.onclick=()=>choose(+b.dataset.bookQ));
   choose(selected||(bad[0]||r.marks[0]).number);
   bind('cam-paper',action(()=>paper(idx,m,x,false,current)));
  }
  if(ctx.initialStatus)status=ctx.initialStatus;else await update();
  if(closed)return close;
  onEnter?.();
  if(status.parts.some(p=>!p.live)){
   await cam.prepare(a,db,profile);
   return BWWorkbench.mount(ctx,a,initial,mode);
  }
  const full=mode==='exam'||mode==='result';
  await enter(full?-1:initial,mode);
  return close;
 }
 return {mount,teacher};
})();
