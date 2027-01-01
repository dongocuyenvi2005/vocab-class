'use strict';
(() => {
const $=id=>document.getElementById(id), app=$('w-app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
const cfg=window.VOCAB_CONFIG||{};
const classParams=BWShort.params();let teacherClass=classParams.get('class')||classParams.get('studentClass')||'',teacherClassName='';let restoreAssignment=classParams.get('assignment')||'',restoreSlug=classParams.get('lessonSlug')||'',restoreReview=classParams.get('review')||'';
const get=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
const remove=k=>{try{localStorage.removeItem(k);}catch{}};
const identityKey='bandwing-writing-identity-v1';
let identity=get(identityKey), db, teacher=false, busy=false, studentHome=null, activeAssignment=null, classProfile=null, sharedWriting=new Set();
const B=window.BWClass;
const assignmentLink=(a,school,rows=[])=>BWShort.lessonURL('writing',school,a,{rows});
function lessonURL(a,school,rows=[]){window.history.replaceState(null,'',assignmentLink(a,school,rows));}
function listURL(){const u=BWShort.legacyURL('/writing');if(teacher&&teacherClass){u.searchParams.set('mode','teacher');u.searchParams.set('class',teacherClass)}window.history.replaceState(null,'',u);}

const errorText=e=>e?.message||String(e);
const must=r=>{if(r.error)throw r.error;return r.data;};
function note(text='',bad=false){$('w-notice').textContent=text;$('w-notice').classList.toggle('bad',bad);}
let pendingWrite=null,writeTimer;
function flushWrite(){
 clearTimeout(writeTimer);
 const fn=pendingWrite;pendingWrite=null;
 if(fn)fn();
}
function scheduleWrite(fn){clearTimeout(writeTimer);pendingWrite=fn;writeTimer=setTimeout(flushWrite,200);}
function cancelWrite(){clearTimeout(writeTimer);pendingWrite=null;}
window.addEventListener('pagehide',flushWrite);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushWrite();});
function show(html){
 closeMark();flushWrite();app.innerHTML=html;hydrate(app);note();
 app.querySelectorAll('.w-marked:not(#original) + .w-mark-panel').forEach(panel=>bindMarks(panel.previousElementSibling));
}
function bind(id,fn){const el=$(id);if(el)el.addEventListener('click',fn);}
function form(id,fn){const el=$(id);if(el)el.onsubmit=e=>{e.preventDefault();const f=new FormData(el);run(()=>fn(f));};}
async function run(fn){if(busy)return;busy=true;note();try{flushWrite();await fn();}catch(e){note(errorText(e),true);}finally{busy=false;}}
const rpc=async(name,args)=>must(await db.rpc(name,args));
const button=(id,label,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+esc(label)+'</button>';
const date=v=>v?new Date(v).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'';

const deadlineInput=v=>{if(!v)return '';const d=new Date(v);return Number.isFinite(d.getTime())?new Date(d.getTime()+25200000).toISOString().slice(0,16):'';};
function parseDeadline(value){
 const v=String(value||'').trim();if(!v)return null;
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v))throw Error('Hạn nộp không hợp lệ.');
 const d=new Date(v+':00+07:00');if(!Number.isFinite(d.getTime())||deadlineInput(d)!==v)throw Error('Hạn nộp không hợp lệ.');
 return d.toISOString();
}
const deadlineLabel=a=>a.deadline_at?'Hạn nộp: '+date(a.deadline_at)+' (giờ VN)':'Không có hạn nộp';
const overdue=a=>!!a.deadline_at&&Date.now()>Date.parse(a.deadline_at);
function deadlineStatus(a,versions=[]){
 if(!a.deadline_at)return '';
 const first=versions.find(v=>v.version===1);
 if(first){const late=Date.parse(first.submitted_at)>Date.parse(a.deadline_at);return '<span class="w-tag '+(late?'rewrite':'done')+'">'+(late?'Nộp trễ':'Nộp đúng hạn')+'</span>';}
 return overdue(a)?'<span class="w-tag rewrite">Quá hạn · Chưa nộp</span>':'';
}
const deadlineNote=a=>'<p class="w-note">'+esc(deadlineLabel(a))+'</p>';
function deadlineError(e){if(['42703','PGRST204'].includes(e?.code)&&/deadline_at/i.test(errorText(e)))throw Error('Cần chạy writing-deadline.sql trong Supabase trước khi lưu hạn nộp.');throw e;}
const words=t=>(String(t).trim().match(/\S+/g)||[]).length;
const band=v=>v==null?'—':Number(v).toFixed(1);
const taskLabel=a=>'Task '+a.task;
const taskCriterion=a=>a.task===1?'TA':'TR';
const draftKey=(a,v)=>'bw-writing-draft:'+identity.id+':'+a+':'+v;
const gradeKey=id=>'bw-writing-grade:'+id;
const header=(t,sub,action='')=>'<div class="w-head"><div><h1>'+esc(t)+'</h1><p>'+esc(sub)+'</p></div><div class="w-actions">'+action+'</div></div>';
const stateOf=s=>!s?['Chưa nộp','']:!s.returned_at?[s.version===1?'Đã nộp · Chờ chấm':'Đã nộp lại · Chờ chấm','wait']:s.rewrite_required?['Cần viết lại','rewrite']:['Hoàn thành','done'];
const tag=s=>{const [t,c]=stateOf(s);return '<span class="w-tag '+c+'">'+t+'</span>';};
const validCode=c=>/^[0-9a-f]{32}$/.test(c);
const validImage=s=>typeof s==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
function updateTeacherNav(){if(teacher)return;$('go-teacher').hidden=!teacher;$('go-classes').hidden=!teacher;$('teacher-login').textContent=teacher?'Đăng xuất giáo viên':'Đăng nhập giáo viên';}
async function detectTeacher(){teacher=false;const auth=must(await db.auth.getSession()).session;if(auth){const a=must(await db.from('ev_admins').select('user_id').eq('user_id',auth.user.id).maybeSingle());teacher=!!a;}updateTeacherNav();}
function loginStudent(){
 flushWrite();
 B.login(db,app,async p=>{identity=p;classProfile=p;await studentDashboard(p);},x=>note(x,true),identity);
}
async function studentDashboard(claimed=null){
 identity=B.get();
 if(!identity||!validCode(identity.code)){loginStudent();return;}
 const [profileResult,homeResult]=await Promise.allSettled([
  claimed?.code===identity.code?claimed:B.profile(db,identity),rpc('bw_writing_home',{p_code:identity.code})
 ]);
 if(B.get()?.code!==identity.code){identity=B.get();loginStudent();return;}
 try{if(profileResult.status==='rejected')throw profileResult.reason;classProfile=profileResult.value;}catch(e){if(/Không tìm thấy mã cá nhân|Mã cá nhân không hợp lệ/.test(errorText(e))){B.clear();identity=null;classProfile=null;loginStudent();note('Phiên đăng nhập đã hết hiệu lực. Chọn lớp và nhập lại họ tên.',true);return;}throw e;}
 identity={...classProfile,code:identity.code};B.save(identity);
 if(!B.matchesLinkClass(classProfile)){loginStudent();note('Bài này được giao cho lớp khác. Chọn đúng lớp và nhập họ tên.',true);return;}
 if(homeResult.status==='rejected')throw homeResult.reason;
 const p=homeResult.value;studentHome=p;indexSubmissions(p);
 if(!classProfile.active&&!p.submissions?.length){loginStudent();return;}
 if(restoreAssignment||restoreSlug){
   const rows=p.assignments||[],a=rows.find(x=>restoreAssignment?x.id===restoreAssignment:BWShort.matchesLesson(x,restoreSlug,rows)),id=a?.id,v=myVersions(id)[0];
   if(a){const review=restoreReview;restoreAssignment='';restoreSlug='';restoreReview='';try{if(review)await openReview(id,review);else if((!v&&a.published)||(v?.returned_at&&v.rewrite_required))await openWrite(id);else if(v)await openReview(id);else throw Error('Đề chưa mở.');return}catch(e){renderStudent();note(errorText(e),true);return}}
   restoreAssignment='';restoreSlug='';restoreReview='';renderStudent();note('Không tìm thấy bài được giao hoặc bài đã đóng.',true);return;
 }
 renderStudent();
}
let versionsByAssignment=new Map();
function indexSubmissions(home){
 versionsByAssignment=new Map();
 for(const sub of home?.submissions||[]){
  if(!versionsByAssignment.has(sub.assignment_id))versionsByAssignment.set(sub.assignment_id,[]);
  versionsByAssignment.get(sub.assignment_id).push(sub);
 }
 for(const versions of versionsByAssignment.values())versions.sort((a,b)=>b.version-a.version);
}
function myVersions(a){return versionsByAssignment.get(a)||[];}
function renderStudent(){
 listURL();
 const list=studentHome?.assignments||[];
 show(header('Writing','Xin chào, '+identity.name+(classProfile?.class_name?' · '+classProfile.class_name:' · Hồ sơ cũ'),button('refresh-student','Làm mới')+button('switch-student','Đổi học sinh'))+
 (!classProfile?.active?'<div class="w-panel" style="margin-bottom:16px"><p>Hồ sơ chưa thuộc lớp đang hoạt động. Bài cũ vẫn xem được.</p>'+button('link-class','Chọn lớp',true)+'</div>':'')+

 '<h2 style="margin-bottom:12px">Bài được giao</h2><div class="w-list">'+(list.map(a=>{
   const v=myVersions(a.id),latest=v[0],next=latest?latest.version+1:1,can=!latest&&a.published||latest?.returned_at&&latest.rewrite_required;
   const saved=can&&get(draftKey(a.id,next));
   return '<div class="w-item"><div><h3>'+esc(a.title)+'</h3><p>'+taskLabel(a)+' · '+(a.published?'Đang mở':'Đã ẩn')+(latest?' · Lần '+latest.version:'')+'</p>'+deadlineNote(a)+tag(latest)+' '+deadlineStatus(a,v)+(saved?' <span class="w-tag draft">Có bản nháp</span>':'')+'</div><div class="w-actions">'+(latest?'<button type="button" data-review="'+esc(a.id)+'">Xem bài / nhận xét</button>':'')+(can?'<button class="primary" type="button" data-write="'+esc(a.id)+'">'+(latest?'Viết lại':saved?'Tiếp tục làm':'Làm bài')+'</button>':'')+'</div></div>';
 }).join('')||'<div class="w-panel w-muted">Chưa có đề Writing được mở.</div>')+'</div>');
 bind('link-class',loginStudent);
 bind('refresh-student',()=>run(studentDashboard));
 bind('switch-student',()=>{if(confirm('Đổi học sinh? Bản nháp và bài đã nộp vẫn được giữ.')){B.clear();identity=null;classProfile=null;studentHome=null;loginStudent();}});

 app.querySelectorAll('[data-write]').forEach(b=>b.onclick=()=>run(()=>openWrite(b.dataset.write)));
 app.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>run(()=>openReview(b.dataset.review)));
}
function promptHTML(a,compose=false){
 return '<div class="w-prompt" id="locked-prompt"><div class="w-prompt-title">IELTS WRITING '+taskLabel(a).toUpperCase()+'</div>'+(compose?String(a.prompt||'').split(/(\r?\n)/).map(line=>/^(?:To what extent|Do you agree|Discuss both views|What (?:are|is|can|could|should)|Why (?:do|does|is|are)|Is this a positive|Does this|Do the advantages|Summari[sz]e the information)\b/i.test(line.trim())?'<span class="w-main-question">'+esc(line)+'</span>':esc(line)).join(''):esc(a.prompt))+(validImage(a.image_data)?'<img src="'+esc(a.image_data)+'" alt="Hình ảnh đề bài" draggable="false">':'')+'</div>';
}
function protectPrompt(el){
 for(const evt of ['copy','cut','contextmenu','dragstart','selectstart'])el.addEventListener(evt,e=>e.preventDefault());
}
function lockPrompt(){
 const prompt=$('locked-prompt');if(!prompt)return;
 protectPrompt(prompt);
 const image=prompt.querySelector('img');
 if(!image)return;
 const enable=()=>{
  if(!image.naturalWidth)return;
  const zoom=document.createElement('button');
  zoom.type='button';zoom.className='w-open-image';
  zoom.setAttribute('aria-haspopup','dialog');
  zoom.setAttribute('aria-label','Phóng to hình đề bài');
  zoom.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>Phóng to';
  prompt.querySelector('.w-prompt-title').append(zoom);
  image.classList.add('w-zoomable');
  zoom.onclick=image.onclick=()=>viewPromptImage(image);
 };
 if(image.complete)enable();else image.addEventListener('load',enable,{once:true});
}
function viewPromptImage(source){
 // Keep the original prompt, editor and draft in place under the native dialog.
 const viewer=$('w-zoom-template').content.firstElementChild.cloneNode(true);
 const stage=viewer.querySelector('.w-zoom-stage'),image=source.cloneNode(false);
 const minus=viewer.querySelector('[data-minus]'),plus=viewer.querySelector('[data-plus]');
 const percent=viewer.querySelector('output'),points=new Map();
 let scale=1,x=0,y=0;
 const clamp=(n,limit)=>Math.max(-limit,Math.min(n,limit));
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight;
  const fit=Math.min(w/source.naturalWidth,h/source.naturalHeight)*scale;
  x=clamp(x,Math.max(0,(source.naturalWidth*fit-w)/2));
  y=clamp(y,Math.max(0,(source.naturalHeight*fit-h)/2));
  image.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  stage.classList.toggle('can-pan',scale>1);
  const label=Math.round(scale*100)+'%';
  if(percent.textContent!==label)percent.textContent=label;
  minus.disabled=scale<=1;plus.disabled=scale>=4;
 }
 // Coordinates are relative to the centre of the fitted image. Keep the
 // selected detail under the mouse or the midpoint of the two fingers.
 function zoom(next,from={x:0,y:0},to=from){
  const target=Math.max(1,Math.min(4,next));
  x=to.x+(x-from.x)*target/scale;
  y=to.y+(y-from.y)*target/scale;
  scale=target;draw();
 }
 function position(e){
  const r=stage.getBoundingClientRect();
  return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
 }
 const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const distance=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 stage.onpointerdown=e=>{
  if(e.button!==0||points.size>=2)return;
  stage.setPointerCapture(e.pointerId);
  points.set(e.pointerId,position(e));
 };
 stage.onpointermove=e=>{
  const prev=points.get(e.pointerId);if(!prev)return;
  const next=position(e);
  points.set(e.pointerId,next);
  if(points.size===1){if(scale>1)zoom(scale,prev,next);return;}
  const [a,b]=points.values(),other=a===next?b:a;
  zoom(scale*distance(next,other)/distance(prev,other),middle(prev,other),middle(next,other));
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>points.delete(e.pointerId);
 stage.addEventListener('wheel',e=>{
  e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);
  zoom(scale*Math.exp(-delta*.002),position(e));
 },{passive:false});
 stage.ondblclick=e=>zoom(scale>1?1:2,position(e));
 minus.onclick=()=>zoom(scale-.5);
 plus.onclick=()=>zoom(scale+.5);
 viewer.querySelector('[data-fit]').onclick=()=>zoom(1);
 viewer.querySelector('[data-close]').onclick=()=>viewer.close();
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 viewer.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  switch(e.key){
   case '+':case '=':zoom(scale+.5);break;
   case '-':zoom(scale-.5);break;
   case '0':zoom(1);break;
   case 'ArrowLeft':x+=60;draw();break;
   case 'ArrowRight':x-=60;draw();break;
   case 'ArrowUp':y+=60;draw();break;
   case 'ArrowDown':y-=60;draw();break;
   default:return;
  }
  e.preventDefault();
 };
 protectPrompt(stage);
 stage.append(image);
 document.body.append(viewer);
 const resize=new ResizeObserver(draw);
 viewer.onclose=()=>{resize.disconnect();viewer.remove()};
 viewer.showModal();
 resize.observe(stage);draw();
}
function lockEssay(el){
 const blocked=()=>note('Em cần tự gõ bài viết. Dán văn bản hoặc kéo thả nội dung không được phép.',true);
 for(const evt of ['paste','drop'])el.addEventListener(evt,e=>{e.preventDefault();blocked();});
 el.addEventListener('beforeinput',e=>{if(['insertFromPaste','insertFromPasteAsQuotation','insertFromDrop','insertFromYank'].includes(e.inputType)){e.preventDefault();blocked();}});
 el.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='v'||e.shiftKey&&e.key==='Insert'){e.preventDefault();blocked();}});
}
// The existing RPC validates non-empty, non-overlapping source ranges.
// Carry zero-width edits as metadata, leaving all real ranges untouched.
const compareMarks=(a,b)=>a.start-b.start||a.end-b.end;
function pack(marks){
 const ranges=marks.filter(m=>m.type!=='insert'),adds=marks.filter(m=>m.type==='insert');
 if(!adds.length)return ranges;
 if(!ranges.length)ranges.push({start:0,end:1,type:'comment',carrier:true});
 ranges[0]={...ranges[0],insertions:adds};
 return ranges;
}
function unpack(marks){
 return (marks||[]).flatMap(({insertions,carrier,...m})=>[
  ...(carrier?[]:[m]),...(Array.isArray(insertions)?insertions:[])
 ]).sort(compareMarks);
}
const bucket=()=>db.storage.from('bw-writing-voice');
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
const un64=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
async function uploadClip(blob,seconds){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12)),path=crypto.randomUUID()+'.bin';
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,await blob.arrayBuffer());
 const secret=b64(await crypto.subtle.exportKey('raw',key));
 must(await bucket().upload(path,encrypted,{contentType:'application/octet-stream',upsert:false}));
 return {path,secret,iv:b64(iv),mime:blob.type,seconds};
}
async function downloadClip(v){
 if(!/^[a-f0-9-]{36}\.bin$/.test(v.path)||!/^audio\/(webm|ogg|mp4)$/.test(v.mime))throw Error('Audio');
 const data=must(await bucket().download(v.path));
 const key=await crypto.subtle.importKey('raw',un64(v.secret),'AES-GCM',false,['decrypt']);
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(v.iv)},key,await data.arrayBuffer());
 return new Blob([bytes],{type:v.mime});
}
const players=new WeakMap();
function hydrate(root){
 for(const btn of root.querySelectorAll('[data-clip]')){
  if(players.has(btn))continue;
  const v=JSON.parse(btn.dataset.clip);btn.removeAttribute('data-clip');players.set(btn,v);
  btn.onclick=async()=>{
   btn.disabled=true;btn.textContent='Đang tải…';
   try{
    const blob=await downloadClip(v);
    if(!btn.isConnected)return;
    const audio=document.createElement('audio');
    audio.controls=true;audio.style.maxWidth='100%';audio.src=URL.createObjectURL(blob);
    btn.replaceWith(audio);
    const observer=new MutationObserver(()=>{
     if(!audio.isConnected){URL.revokeObjectURL(audio.src);observer.disconnect();}
    });
    observer.observe(app,{subtree:true,childList:true});
    if(!audio.closest('[hidden]'))audio.play().catch(()=>{});
   }catch{btn.disabled=false;btn.textContent='Không tải được · Thử lại';}
  };
 }
}
function markHTML(s,inline=false){
 const essay=String(s.essay||''),marks=Array.isArray(s.annotations)?s.annotations.slice().sort(compareMarks):[];
 let pos=0,out='';
 for(const [i,m] of marks.entries()){
  if(!Number.isInteger(m.start)||!Number.isInteger(m.end)||m.start<pos||(m.type==='insert'?m.end!==m.start:m.end<=m.start)||m.end>essay.length)continue;
  out+=esc(essay.slice(pos,m.start));
  const raw=esc(essay.slice(m.start,m.end)),attr=' data-i="'+i+'"';
  if(m.type==='insert'||m.type==='replace')out+=(m.type==='replace'?'<del'+attr+'>'+raw+'</del>':'')+'<ins'+attr+'>'+esc(m.replacement||'')+'</ins>';
  else if(m.type==='delete')out+='<del'+attr+'>'+raw+'</del>';
  else if(m.type==='highlight')out+='<mark'+attr+'>'+raw+'</mark>';
  else if(m.type==='underline')out+='<span class="w-under"'+attr+'>'+raw+'</span>';
  else if(m.type==='bold')out+='<strong'+attr+'>'+raw+'</strong>';
  else if(m.type==='italic')out+='<em'+attr+'>'+raw+'</em>';
  else out+='<span class="w-comment"'+attr+'>'+raw+'</span>';
  // Keep badges outside editable text. rangeInfo excludes sup and ins when computing essay offsets.
  out+='<sup'+attr+' contenteditable="false" role="button" tabindex="0" aria-expanded="false" aria-label="Xem chỉnh sửa '+(i+1)+(m.voice?', có ghi âm':'')+'">'+(i+1)+(m.voice?' 🎧':'')+'</sup>';
  pos=m.end;
 }
 out+=esc(essay.slice(pos));return inline?out:'<div class="w-marked">'+out+'</div>';
}
function markPanel(cards='',editable=false){
 return '<aside class="w-mark-panel" hidden role="region" aria-label="Chi tiết chỉnh sửa">'+
  '<div class="w-mark-nav"><strong aria-live="polite"></strong><button type="button" data-step="-1" aria-label="Chỉnh sửa trước">←</button><button type="button" data-step="1" aria-label="Chỉnh sửa tiếp theo">→</button><button type="button" data-close-mark aria-label="Đóng chỉnh sửa">×</button></div>'+
  '<div class="w-mark-cards"'+(editable?' id="grade-marks"':'')+'>'+cards+'</div></aside>';
}
// One viewer for live grading, returned essays and the previous draft in rewrite mode.
let closeMark=()=>{};
function bindMarks(essay,onChoose){
 const panel=essay.nextElementSibling,cards=panel.querySelector('.w-mark-cards');
 const prev=panel.querySelector('[data-step="-1"]'),next=panel.querySelector('[data-step="1"]'),dismiss=panel.querySelector('[data-close-mark]');
 let current=null,frame=0;
 function clear(){
  if(!current)return;
  current.card.querySelectorAll('audio').forEach(a=>a.pause());
  current.card.hidden=true;
  current.badge.setAttribute('aria-expanded','false');
  current.parts.forEach(el=>el.classList.remove('w-current'));
  current=null;
 }
 function close(restore=false){
  if(!current)return;
  const badge=current.badge;
  clear();panel.hidden=true;
  cancelAnimationFrame(frame);frame=0;
  window.removeEventListener('scroll',schedule,true);
  window.removeEventListener('resize',schedule);
  document.removeEventListener('pointerdown',outside,true);
  document.removeEventListener('keydown',escape,true);
  closeMark=()=>{};
  if(restore)badge.focus({preventScroll:true});
 }
 function outside(e){if(!panel.contains(e.target)&&!essay.contains(e.target.closest('[data-i]')))close();}
 function escape(e){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}
 }
 function schedule(e){
  if(panel.contains(e.target)||frame)return;
  frame=requestAnimationFrame(()=>{frame=0;place();});
 }
 function place(){
  if(!current)return;
  const box=essay.getBoundingClientRect(),r=current.anchor.getBoundingClientRect();
  const w=document.documentElement.clientWidth,h=window.innerHeight;
  const top=Math.max(0,box.top,r.top),bottom=Math.min(h,box.bottom,r.bottom);
  if(!essay.isConnected||bottom<=top){close();return;}
  const width=panel.offsetWidth,gap=12;
  // Use the free column on desktop. On small screens stay above or below the selected line.
  const left=box.left-width-gap,right=box.right+gap,side=left>=gap||right+width<=w-gap;
  const above=top>h-bottom;
  panel.style.maxHeight=(side?h-2*gap:Math.max(110,(above?top:h-bottom)-2*gap))+'px';
  const height=panel.offsetHeight;
  const x=side?(left>=gap?left:right):(r.left+r.right-width)/2;
  let y=side?(top+bottom-height)/2:above?top-gap-height:bottom+gap;
  if(!side){
   if(box.bottom+height+2*gap<=h)y=box.bottom+gap;
   else if(box.top>=height+2*gap)y=box.top-height-gap;
  }
  panel.style.left=Math.max(gap,Math.min(x,w-width-gap))+'px';
  panel.style.top=Math.max(gap,Math.min(y,h-height-gap))+'px';
 }
 function open(anchor,move=false,keyboard=false){
  if(!anchor||essay.inert)return;
  const i=Number(anchor.dataset.i),card=cards.children[i];
  const parts=essay.querySelectorAll('[data-i="'+i+'"]'),badge=parts[parts.length-1];
  if(!card||!badge)return;
  if(current)clear();else{
   closeMark();closeMark=close;
   window.addEventListener('scroll',schedule,true);
   window.addEventListener('resize',schedule);
   document.addEventListener('pointerdown',outside,true);
   document.addEventListener('keydown',escape,true);
  }
  current={i,card,parts,badge,anchor};
  if(move){
   const r=anchor.getBoundingClientRect(),box=essay.getBoundingClientRect();
   if(r.top<Math.max(box.top,12)||r.bottom>Math.min(box.bottom,innerHeight-12)){
    anchor.scrollIntoView({block:'center',behavior:'instant'});
   }
  }
  parts.forEach(el=>el.classList.add('w-current'));
  badge.setAttribute('aria-expanded','true');
  panel.querySelector('.w-mark-nav strong').textContent='Chỉnh sửa '+(i+1)+' / '+cards.children.length;
  prev.disabled=i===0;next.disabled=i===cards.children.length-1;
  card.hidden=false;panel.hidden=false;panel.scrollTop=0;
  onChoose?.(i);
  place();
  if(keyboard)dismiss.focus({preventScroll:true});
  else if(essay.isContentEditable&&anchor.tagName!=='INS'&&matchMedia('(pointer:coarse)').matches){
   essay.blur();
  }
 }
 essay.addEventListener('click',e=>{
  const target=e.target.closest('[data-i]');
  if(!target)return;
  const sel=getSelection();
  if(target.tagName!=='SUP'&&!sel.isCollapsed&&essay.contains(sel.anchorNode)){close();return;}
  open(target);
 });
 essay.addEventListener('keydown',e=>{
  if(e.target.matches('sup[data-i]')&&['Enter',' '].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();open(e.target,false,true);
  }
 },true);
 for(const btn of [prev,next])btn.onclick=()=>{
  if(current)open(essay.querySelector('[data-i="'+(current.i+Number(btn.dataset.step))+'"]'),true);
 };
 dismiss.onclick=()=>close(true);
}
const typeName={insert:'Chèn thêm',replace:'Sửa từ/cụm từ',delete:'Gạch bỏ',highlight:'Tô sáng',underline:'Gạch chân',comment:'Nhận xét',bold:'In đậm',italic:'In nghiêng'};
function voicePlayer(data){
 if(data?.path)return '<button type="button" data-clip="'+esc(JSON.stringify(data))+'">▶ Nghe giải thích · '+esc(data.seconds)+' giây</button>';
 if(typeof data!=='string'||!/^data:audio\/(webm|ogg|mp4);base64,[A-Za-z0-9+/]+=*$/.test(data))return '';
 return '<audio controls preload="none" aria-label="Nghe giải thích" style="display:block;width:100%;max-width:360px" src="'+data+'"></audio>';
}
// Optional remediation per annotation. The existing return RPC saves this with the mark.
const foundationTopics=['','Danh từ và đại từ','Động từ','Tính từ và trạng từ','Chủ ngữ và vị ngữ','Be và động từ thường','S + V (+ O)','S + V + C','Hòa hợp chủ vị','Câu thiếu thành phần','Viết câu tổng hợp','Modal + động từ nguyên mẫu'];
function foundationLabel(m,i,editable,submission){
 if(!B.foundationAllowed(teacher?teacherClass:classProfile))return '';
 const u=Number(m.foundation)||0;
 if(!editable)return foundationTopics[u]?'<p><a class="w-link" href="/foundation?work='+encodeURIComponent(submission||'')+'&amp;topic='+u+'">Foundation · '+esc(foundationTopics[u])+' →</a></p>':'';
 return '<label style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px">Foundation<select aria-label="Nhãn lỗi Foundation '+(i+1)+'" style="width:auto;max-width:100%;font-size:14px;padding:5px" data-fdn="'+i+'">'+foundationTopics.map((name,n)=>'<option value="'+n+'"'+(n===u?' selected':'')+'>'+esc(name||'Không giao bài ôn')+'</option>').join('')+'</select></label>';
}
function annotationsHTML(s,editable=false){
 const marks=(Array.isArray(s.annotations)?s.annotations:[]).slice().sort(compareMarks);
 return marks.map((m,i)=>'<div class="w-annotation" hidden><div class="w-actions"><strong>['+(i+1)+'] '+esc(typeName[m.type]||m.type)+'</strong>'+(editable?'<button type="button" data-edit-mark="'+i+'">Sửa / ghi âm</button><button type="button" data-remove-mark="'+i+'">Bỏ</button>':'')+'</div><p>'+(m.type==='insert'?'<strong data-replacement>+ '+esc(m.replacement)+'</strong>':'“'+esc(String(s.essay).slice(m.start,m.end))+'”')+(m.type==='replace'?' → <strong data-replacement>'+esc(m.replacement)+'</strong>':'')+'</p>'+(m.comment?'<p>'+esc(m.comment)+'</p>':'')+voicePlayer(m.voice)+foundationLabel(m,i,editable,s.id)+'</div>').join('');
}
function scoreHTML(s,a){return '<div class="w-scoreboard">'+[[taskCriterion(a),s.ta],['CC',s.cc],['LR',s.lr],['GRA',s.gra],['Overall',s.overall]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+band(v)+'</strong></div>').join('')+'</div>';}
function bandUpgradeHTML(value){
 const content=String(value??'').trim();
 return content?'<section class="w-band-upgrade"><h3>Nâng cấp band</h3><div class="w-band-upgrade-text">'+esc(content)+'</div></section>':'';
}
function feedbackHTML(s,a){s={...s,annotations:unpack(s.annotations)};return s.returned_at?scoreHTML(s,a)+(s.annotations.length?'<p class="w-note">Bấm vào phần được đánh dấu hoặc số bên cạnh để xem từng chỉnh sửa.</p>'+markHTML(s)+markPanel(annotationsHTML(s)):markHTML(s))+'<h3>Nhận xét chung</h3><div class="w-feedback">'+esc(s.feedback||'Không có nhận xét chung.')+'</div>'+bandUpgradeHTML(s.band_upgrade):'<div class="w-marked">'+esc(s.essay)+'</div><p class="w-note">Đang chờ giáo viên chấm.</p>';}
async function openWrite(id){
 const a=await rpc('bw_writing_prompt',{p_code:identity.code,p_assignment:id}),prev=myVersions(id)[0];
 if(prev&&(!prev.returned_at||!prev.rewrite_required))throw Error('Bài này chưa được mở lượt viết lại.');
 if(!prev&&!a.published)throw Error('Đề đã đóng.');
 const version=prev?prev.version+1:1,k=draftKey(id,version),draft=get(k);
 lessonURL({...a,id},classProfile?.class_id,studentHome?.assignments||[]);
 show(header(a.title,taskLabel(a)+' · '+(version===1?'Bài nộp đầu tiên':'Bản viết lại lần '+(version-1)),button('back-student','← Danh sách'))+
 '<div class="w-layout w-compose"><section class="w-panel"><h2>Đề bài <small>'+esc(taskLabel(a))+'</small></h2>'+promptHTML(a,true)+'<p class="w-compose-min">Mục tiêu tối thiểu '+(a.task===1?150:250)+' từ</p><p class="w-note">Đề bài không hỗ trợ sao chép.</p>'+deadlineNote(a)+(!prev&&overdue(a)?'<p class="w-tag rewrite">Đã quá hạn. Em vẫn có thể nộp bài, nhưng sẽ được ghi nhận nộp trễ.</p>':'')+(prev?'<details class="w-revision"><summary style="cursor:pointer;font-weight:700">Xem bài cũ và nhận xét giáo viên</summary>'+feedbackHTML(prev,a)+'</details>':'')+'</section><section class="w-panel"><h2>'+ (prev?'Viết lại bài':'Bài viết của em')+' <small id="word-count">0 / '+(a.task===1?150:250)+' từ</small></h2><form id="essay-form" class="w-form"><textarea class="w-editor" id="essay" name="essay" required maxlength="30000" placeholder="Tự nhập bài viết tại đây…" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">'+esc(draft?.essay||'')+'</textarea><div class="w-meta"><span id="draft-state">Lưu nháp trên thiết bị</span></div><p class="w-note">Không dán văn bản. Mục tiêu tối thiểu '+(a.task===1?150:250)+' từ; số từ chỉ là thông tin tham khảo.</p><button type="submit" id="submit-essay" class="primary">'+(prev?'Nộp bài viết lại':'Nộp bài')+'</button></form></section></div>');
 lockPrompt();const el=$('essay');lockEssay(el);
 const save=()=>{const ok=put(k,{essay:el.value,updated:Date.now()});$('draft-state').textContent=ok?'Đã lưu nháp trên máy':'Không lưu được nháp trên máy';};
 el.addEventListener('input',()=>{$('word-count').textContent=words(el.value)+' / '+(a.task===1?150:250)+' từ';scheduleWrite(save);});$('word-count').textContent=words(el.value)+' / '+(a.task===1?150:250)+' từ';save();
 bind('back-student',()=>run(studentDashboard));
 form('essay-form',async()=>{
  const essay=el.value;if(!essay.trim())throw Error('Em chưa nhập bài viết.');
  if(!confirm('Nộp bài cho giáo viên? Em sẽ không thể sửa bản đã nộp.'))return;
  const btn=$('submit-essay');btn.disabled=true;flushWrite();save();
  try{await rpc('bw_writing_submit',{p_code:identity.code,p_assignment:id,p_version:version,p_essay:essay});cancelWrite();remove(k);restoreAssignment=id;await studentDashboard();note('Đã nộp bài thành công.');}
  finally{btn.disabled=false;}
 });
}
async function openReview(id,reviewId=''){
 const a=await rpc('bw_writing_prompt',{p_code:identity.code,p_assignment:id});const versions=myVersions(id);
 if(!versions.length)throw Error('Chưa có bài đã nộp.');
 const selected=reviewId?versions.find(v=>v.id===reviewId):versions[0];
 if(!selected||(reviewId&&!selected.returned_at))throw Error('Không tìm thấy bài đã trả này.');
 const render=v=>{
  const url=assignmentLink({...a,id},classProfile?.class_id,studentHome?.assignments||[]);
  // Preserve the exact reviewed attempt on reload, even when rewriting is open.
  if(v.returned_at)url.searchParams.set('review',v.id);
  window.history.replaceState(null,'',url);
  show(header(a.title,'Bài đã nộp · '+taskLabel(a),button('back-student','← Danh sách')+(versions[0].returned_at&&versions[0].rewrite_required?button('rewrite-now','Viết lại và nộp',true):''))+
  '<div class="w-layout"><section class="w-panel"><h2>Đề bài</h2>'+promptHTML(a)+deadlineNote(a)+deadlineStatus(a,versions)+'<h3>Các lần nộp</h3><div class="w-history">'+versions.map(x=>'<button type="button" data-version="'+x.version+'"'+(x.version===v.version?' class="primary"':'')+'>Lần '+x.version+' · '+esc(date(x.submitted_at))+' · '+esc(stateOf(x)[0])+'</button>').join('')+'</div></section><section class="w-panel"><div class="w-actions"><h2 style="margin:0">Bài lần '+v.version+'</h2>'+tag(v)+'</div><p class="w-note">'+words(v.essay)+' từ · '+esc(date(v.submitted_at))+'</p>'+feedbackHTML(v,a)+(v.rewrite_required?'<p class="w-note">Bài này cần được viết lại. Chỉ hoàn thành khi giáo viên xác nhận bản viết lại.</p>':'')+'</section></div>');
  lockPrompt();bind('back-student',()=>run(studentDashboard));bind('rewrite-now',()=>run(()=>openWrite(id)));
  app.querySelectorAll('[data-version]').forEach(b=>b.onclick=()=>render(versions.find(x=>x.version===Number(b.dataset.version))));
  if(v.returned_at)void window.BWNotifications?.markRead(v);
 };render(selected);
}
function teacherLogin(){
 if(teacher){if(confirm('Đăng xuất tài khoản giáo viên?'))run(async()=>{must(await db.auth.signOut());teacher=false;updateTeacherNav();await studentDashboard();});return;}
 show(header('Giáo viên','Sử dụng tài khoản giáo viên Bandwing hiện tại.',button('back-student','← Quay lại'))+'<div class="w-panel w-auth"><form id="teacher-form" class="w-form"><label>Email<input name="email" type="email" required autocomplete="username"></label><label>Mật khẩu<input name="password" type="password" required autocomplete="current-password"></label><button class="primary" type="submit">Đăng nhập</button></form></div>');
 bind('back-student',()=>run(studentDashboard));
 form('teacher-form',async f=>{must(await db.auth.signInWithPassword({email:clean(f.get('email')),password:String(f.get('password'))}));await detectTeacher();if(!teacher){await db.auth.signOut();throw Error('Tài khoản chưa được cấp quyền giáo viên.');}B.clear();location.replace('/');});
}
async function allRows(build){let out=[];for(let i=0;;i+=200){const page=must(await build().range(i,i+199));out.push(...page);if(page.length<200)return out;}}
async function teacherDashboard(restore=false){
 if(!teacher){teacherLogin();return;}
 if(!teacherClass)return BWTeacher.goHome();
 listURL();
 const links=must(await db.from('bw_class_writing').select('assignment_id').eq('class_id',teacherClass));
 const ids=links.map(x=>x.assignment_id);
 const items=fields=>ids.length?db.from('bw_writing_assignments').select(fields).in('id',ids).order('created_at',{ascending:false}):Promise.resolve({data:[]});
 const fields='id,title,task,published,created_at';
 let [result,shared]=await Promise.all([items(fields+',deadline_at'),BWTeacher.shared(db,'writing',ids,teacherClass)]);
 const deadlineReady=!result.error;
 if(result.error&&['42703','PGRST204'].includes(result.error.code)&&/deadline_at/i.test(errorText(result.error)))result=await items(fields);
 const list=must(result);
 sharedWriting=shared;
 show(header('Writing',teacherClassName,button('new-assignment','+ Tạo đề Writing',true)+button('assign-classes','Giao đề có sẵn')+button('refresh-teacher','Làm mới'))+
 '<div class="w-list">'+(list.map(a=>'<div class="w-item"><div><h3>'+esc(a.title)+'</h3><p>'+taskLabel(a)+' · '+esc(date(a.created_at))+'</p>'+deadlineNote(a)+(sharedWriting.has(a.id)?'<p class="t-shared">Đề dùng chung · Hạn nộp và trạng thái mở áp dụng cho mọi lớp được giao.</p>':'')+'<span class="w-tag '+(a.published?'done':'')+'">'+(a.published?'Đang mở':'Bản nháp / đã ẩn')+'</span></div><div class="w-actions"><button type="button" data-deadline="'+a.id+'">Sửa hạn nộp</button><button type="button" data-toggle="'+a.id+'">'+(a.published?'Ẩn đề':'Mở đề')+'</button><button type="button" class="primary" data-assignment="'+a.id+'">Xem bài nộp</button>'+(a.published?'<button type="button" data-share-assignment="'+esc(a.id)+'">Sao chép link</button>':'')+BWWritingRemove.button(a)+'</div></div>').join('')||'<div class="w-panel w-muted">Chưa có đề Writing. Bấm Tạo đề Writing để bắt đầu.</div>')+'</div>');
 bindWritingRemoval(list);
 app.querySelectorAll('[data-share-assignment]').forEach(b=>b.onclick=async()=>{if(await B.copyLink(assignmentLink(list.find(a=>a.id===b.dataset.shareAssignment),teacherClass,list)))note('Đã sao chép link bài cho học sinh.');});
 if(!deadlineReady)note('Chạy writing-deadline.sql để kích hoạt hạn nộp. Các chức năng cũ vẫn sử dụng được.');
 app.querySelectorAll('[data-deadline]').forEach(b=>b.onclick=()=>editDeadline(list.find(a=>a.id===b.dataset.deadline),teacherDashboard));
 bind('assign-classes',()=>location.href=BWTeacher.links(teacherClass).writingLibrary);
 bind('refresh-teacher',()=>run(teacherDashboard));bind('new-assignment',()=>{if(teacherClass)createAssignment();else location.href='/classes';});
 app.querySelectorAll('[data-assignment]').forEach(b=>b.onclick=()=>run(()=>teacherAssignment(b.dataset.assignment)));
 app.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>run(async()=>{const a=list.find(x=>x.id===b.dataset.toggle);if(!confirmShared(a))return;must(await db.from('bw_writing_assignments').update({published:!a.published}).eq('id',a.id));await teacherDashboard();}));
 if(restore&&(restoreAssignment||restoreSlug)){
  const a=list.find(x=>restoreAssignment?x.id===restoreAssignment:BWShort.matchesLesson(x,restoreSlug,list));
  restoreAssignment='';restoreSlug='';
  if(a){try{await teacherAssignment(a.id)}catch(e){note(errorText(e),true)}}else note('Không tìm thấy đề trong lớp này.',true);
 }
}
function bindWritingRemoval(items){
 BWWritingRemove.bind(app,db,items,{id:teacherClass,name:teacherClassName},run,teacherDashboard,note);
}
function confirmShared(a){
 return !sharedWriting.has(a.id)||confirm('Đề dùng chung. Áp dụng thay đổi cho tất cả lớp được giao đề này?');
}
function editDeadline(a,back){
 if(!teacher||!a)return;
 show(header('Sửa hạn nộp',a.title,button('cancel-deadline','← Quay lại'))+'<div class="w-panel"><form id="deadline-form" class="w-form"><label>Hạn nộp (giờ Việt Nam)<input type="datetime-local" name="deadline" value="'+esc(deadlineInput(a.deadline_at))+'"></label><p class="w-note">Để trống để bỏ hạn. Hạn dùng chung cho các lớp được giao cùng đề. Đổi hạn cập nhật trạng thái đúng/trễ theo hạn mới. Học sinh vẫn được nộp trễ; hạn này chỉ áp dụng cho lần nộp đầu.</p><div class="w-actions"><button type="submit" class="primary">Lưu hạn nộp</button>'+button('clear-deadline','Bỏ hạn nộp')+'</div></form></div>');
 bind('cancel-deadline',()=>run(back));
 bind('clear-deadline',()=>{$('deadline-form').elements.deadline.value='';});
 form('deadline-form',async f=>{if(!teacher)throw Error('Cần đăng nhập giáo viên.');const deadline_at=parseDeadline(f.get('deadline'));if(!confirmShared(a))return;try{must(await db.from('bw_writing_assignments').update({deadline_at}).eq('id',a.id).select('id').single());}catch(e){deadlineError(e);}await back();note('Đã cập nhật hạn nộp.');});
}
async function imageToJpeg(file){
 if(!file||!file.size)return '';
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>15*1024*1024)throw Error('Chọn ảnh JPG, PNG hoặc WebP dưới 15 MB.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Không đọc được ảnh.'));img.src=url;});let scale=Math.min(1,1400/Math.max(img.width,img.height));let out='';
 for(let i=0;i<7;i++){const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);out=canvas.toDataURL('image/jpeg',.82);if(out.length<=650000)return out;scale*=.78;}
 throw Error('Ảnh vẫn quá lớn sau khi nén. Vui lòng dùng ảnh nhỏ hơn.');
 }finally{URL.revokeObjectURL(url);}
}
function createAssignment(){
 if(!teacherClass){location.href='/classes';return;}
 let imageData='',imageGeneration=0,imagePending=false;
 show(header('Tạo đề Writing',teacherClassName||'Hỗ trợ cả Task 1 và Task 2, có thể kèm ảnh biểu đồ hoặc bản đồ.',button('back-teacher','← Danh sách đề'))+
 '<div class="w-panel"><form id="assignment-form" class="w-form"><label>Tên bài<input name="title" required maxlength="160" placeholder="Ví dụ: Writing Task 1 – Museum visitors"></label><label>Loại bài<select name="task"><option value="1">Task 1</option><option value="2">Task 2</option></select></label><label>Hạn nộp (giờ Việt Nam, tùy chọn)<input type="datetime-local" name="deadline"></label><p class="w-note">Để trống nếu không cần deadline. Quá hạn vẫn nhận bài và đánh dấu nộp trễ.</p><label>Nội dung đề<textarea name="prompt" required maxlength="15000" placeholder="Nhập câu hỏi IELTS Writing…"></textarea></label><div class="w-image-field"><strong>Ảnh đề / biểu đồ (tùy chọn)</strong><div id="image-paste-zone" class="w-image-paste" tabindex="0" role="group" aria-label="Dán ảnh đề bài"><strong>Bấm vào đây rồi dán ảnh</strong><span>Command + V (Mac) / Ctrl + V (Windows)</span><small>Hoặc kéo thả ảnh vào khung này</small><img id="image-preview" alt="Ảnh đề xem trước" hidden></div><div class="w-actions"><label class="w-file-label">Chọn file nếu cần<input type="file" id="assignment-image-file" accept="image/png,image/jpeg,image/webp"></label><button type="button" id="remove-assignment-image" hidden>Xóa ảnh</button></div><p class="w-note" id="image-status" role="status">Có thể copy ảnh từ PDF, Word, Google Docs hoặc ảnh chụp màn hình.</p></div><label class="w-inline" style="display:flex"><input type="checkbox" name="published" checked> Mở đề cho học sinh ngay</label><p class="w-note">Đề được lưu cố định để học sinh làm và viết lại cùng một đề. Có thể ẩn đề để ngừng nhận bài mới; học sinh đã nộp vẫn xem lại được.</p><button class="primary" type="submit">Lưu đề</button></form></div>');
 bind('back-teacher',()=>{location.href=BWTeacher.links(teacherClass).writing;});
 const zone=$('image-paste-zone'),preview=$('image-preview'),status=$('image-status'),fileInput=$('assignment-image-file'),removeImage=$('remove-assignment-image'),submit=$('assignment-form').querySelector('button[type=submit]');
 async function useImage(file){
  if(!file)return;
  const current=++imageGeneration;imagePending=true;submit.disabled=true;status.textContent='Đang xử lý ảnh…';
  try{
   const data=await imageToJpeg(file);
   if(current!==imageGeneration)return;
   imageData=data;preview.src=data;preview.hidden=false;removeImage.hidden=false;zone.classList.add('has-image');
   status.textContent='Đã nhận ảnh. Ảnh sẽ được lưu cùng đề bài.';
  }catch(e){if(current===imageGeneration){status.textContent=errorText(e)+(imageData?' · Giữ ảnh trước đó.':'');}}
  finally{if(current===imageGeneration){imagePending=false;submit.disabled=false;}}
 }
 $('assignment-form').addEventListener('paste',e=>{
  const clip=e.clipboardData;if(!clip)return;
  const item=Array.from(clip.items||[]).find(x=>x.kind==='file'&&x.type.startsWith('image/'));
  const file=item?.getAsFile()||Array.from(clip.files||[]).find(x=>x.type.startsWith('image/'));
  if(file){e.preventDefault();void useImage(file);}
  else if(e.target===zone||zone.contains(e.target)){e.preventDefault();status.textContent='Clipboard chưa có dữ liệu ảnh. Hãy copy hình trực tiếp hoặc chụp ảnh vào clipboard.';}
 });
 zone.addEventListener('click',()=>zone.focus());
 zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('dragging');});
 zone.addEventListener('dragleave',()=>zone.classList.remove('dragging'));
 zone.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('dragging');const file=Array.from(e.dataTransfer?.files||[]).find(x=>x.type.startsWith('image/'));if(file)void useImage(file);else status.textContent='Hãy kéo thả một file ảnh JPG, PNG hoặc WebP.';});
 fileInput.addEventListener('change',()=>{const file=fileInput.files?.[0];if(file)void useImage(file);fileInput.value='';});
 removeImage.onclick=()=>{imageGeneration++;imagePending=false;submit.disabled=false;imageData='';preview.removeAttribute('src');preview.hidden=true;removeImage.hidden=true;zone.classList.remove('has-image');status.textContent='Đã bỏ ảnh. Có thể dán ảnh mới.';};
 form('assignment-form',async f=>{const title=clean(f.get('title')),prompt=String(f.get('prompt')).trim();if(!title||!prompt)throw Error('Nhập tên và nội dung đề.');if(imagePending)throw Error('Ảnh đang được xử lý.');const image_data=imageData,deadline_at=parseDeadline(f.get('deadline'));try{await rpc('bw_create_class_writing',{p_class:teacherClass,p_title:title,p_task:Number(f.get('task')),p_prompt:prompt,p_image:image_data,p_published:f.get('published')==='on',p_deadline:deadline_at});}catch(e){deadlineError(e);}location.href=BWTeacher.links(teacherClass).writing;});
}
async function teacherAssignment(id){
 if(!teacher)throw Error('Cần đăng nhập giáo viên.');
 if(!teacherClass)throw Error('Cần chọn lớp.');
 const linked=must(await db.from('bw_class_writing').select('class_id').eq('class_id',teacherClass).eq('assignment_id',id).maybeSingle());
 if(!linked)throw Error('Đề này chưa được giao cho lớp đang chọn.');
 const [assignmentRes,rosterRes,rows]=await Promise.all([
  db.from('bw_writing_assignments').select('*').eq('id',id).single(),
  db.from('bw_class_roster').select('id,name').eq('class_id',teacherClass).eq('active',true).order('name'),
  allRows(()=>db.from('bw_writing_submissions').select('id,student_id,student_name,version,submitted_at,returned_at,overall,rewrite_required,class_id,roster_id').eq('assignment_id',id).eq('class_id',teacherClass).order('submitted_at',{ascending:false}).order('id'))
 ]);
 const a=must(assignmentRes),roster=must(rosterRes);
 const submitted=new Set(rows.map(x=>x.roster_id));const missing=roster.filter(r=>!submitted.has(r.id));
 const groups=new Map();for(const r of rows){if(!groups.has(r.student_id))groups.set(r.student_id,[]);groups.get(r.student_id).push(r);}
 const students=[...groups.values()].map(v=>v.sort((a,b)=>b.version-a.version)).sort((a,b)=>a[0].student_name.localeCompare(b[0].student_name,'vi'));
 activeAssignment=id;lessonURL({...a,id},teacherClass);
 const count=students.length,waiting=students.filter(v=>!v[0].returned_at).length,done=students.filter(v=>v[0].returned_at&&!v[0].rewrite_required).length;
 show(header(a.title,teacherClassName+' · '+taskLabel(a),button('back-teacher','← Danh sách đề')+button('edit-assignment-deadline','Sửa hạn nộp')+button('refresh-assignment','Làm mới')+(a.published?button('share-assignment','Sao chép link học sinh'):'')+BWWritingRemove.button(a))+
 '<div class="w-panel" style="margin-bottom:14px">'+deadlineNote(a)+'</div>'+
 '<div class="w-counts"><div><strong>'+count+'</strong><small>Đã nộp</small></div><div><strong>'+waiting+'</strong><small>Chờ chấm</small></div><div><strong>'+done+'</strong><small>Hoàn thành</small></div></div>'+
 '<details class="w-panel" style="margin-bottom:18px"><summary style="cursor:pointer;font-weight:700">Xem đề bài</summary>'+promptHTML(a)+'</details>'+
 '<div class="tablewrap"><table><thead><tr><th>Học sinh</th><th>Lớp</th><th>Lần nộp</th><th>Giờ nộp</th><th>Overall lần 1</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>'+
 students.map(v=>{
  const x=v[0],first=v.find(sub=>Number(sub.version)===1);
  return '<tr><td>'+esc(x.student_name)+' <small>('+esc(x.student_id.slice(0,6))+')</small></td><td>'+esc(teacherClassName)+'</td><td>'+x.version+'</td><td>'+esc(date(x.submitted_at))+'</td><td>'+band(first?.overall)+'</td><td>'+tag(x)+' '+deadlineStatus(a,v)+'</td><td><button type="button" data-grade="'+x.id+'">'+(x.returned_at?'Xem nhận xét':'Chấm bài')+'</button>'+(v.length>1?' <button type="button" data-history="'+x.student_id+'">Lịch sử</button>':'')+'</td></tr>';}).join('')+
 missing.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(teacherClassName)+'</td><td>—</td><td>—</td><td>—</td><td><span class="w-tag">Chưa nộp</span>'+deadlineStatus(a)+'</td><td>—</td></tr>').join('')+
 (count||missing.length?'':'<tr><td colspan="7">Chưa có học sinh nộp bài.</td></tr>')+'</tbody></table></div><p class="w-note">Đã nộp tính theo hồ sơ học sinh, không theo số lần nộp. Chưa nộp: '+missing.length+'. Cần viết lại: '+(count-waiting-done)+'.</p><div id="history-list" class="w-section"></div>');
 bind('share-assignment',async()=>{if(await B.copyLink(assignmentLink({...a,id},teacherClass)))note('Đã sao chép link bài cho học sinh.');});
 bind('back-teacher',()=>run(teacherDashboard));bind('refresh-assignment',()=>run(()=>teacherAssignment(id)));bind('edit-assignment-deadline',()=>editDeadline(a,()=>teacherAssignment(id)));
 bindWritingRemoval([a]);
 const gradeButtons=[...app.querySelectorAll('[data-grade]')];
 rpc('bw_review_read',{p_assignment:id}).then(ids=>{
  const ready=new Set(ids);
  for(const b of gradeButtons)if(ready.has(b.dataset.grade))b.textContent='Duyệt nháp AI';
 }).catch(()=>{if($('history-list')&&activeAssignment===id)note('Không tải được trạng thái nháp AI. Vẫn có thể chấm tay.',true);});
 app.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>run(()=>teacherGrade(b.dataset.grade,a)));
 app.querySelectorAll('[data-history]').forEach(b=>b.onclick=()=>{const v=groups.get(b.dataset.history);$('history-list').innerHTML='<div class="w-panel"><h2>'+esc(v[0].student_name)+' · Lịch sử nộp</h2><div class="w-history">'+v.map(x=>'<button type="button" data-history-grade="'+x.id+'">Lần '+x.version+' · '+esc(date(x.submitted_at))+' · '+band(x.overall)+'</button>').join('')+'</div></div>';app.querySelectorAll('[data-history-grade]').forEach(c=>c.onclick=()=>run(()=>teacherGrade(c.dataset.historyGrade,a)));});
}
function scoreSelect(k,label,v){
 const opts=Array.from({length:19},(_,i)=>i/2);
 return '<label>'+label+'<select required id="score-'+k+'" name="'+k+'"><option value="">—</option>'+opts.map(n=>'<option value="'+n+'"'+(v!==null&&v!==undefined&&v!==''&&Number(v)===n?' selected':'')+'>'+n.toFixed(1)+'</option>').join('')+'</select></label>';
}
async function teacherGrade(id,a){
 if(!teacher)throw Error('Cần đăng nhập giáo viên.');
 const s=must(await db.from('bw_writing_submissions').select('*').eq('class_id',teacherClass).eq('assignment_id',a.id).eq('id',id).single());
 if(s.returned_at){show(header(s.student_name,'Lần '+s.version+' · '+a.title,button('back-assignment','← Danh sách bài nộp'))+'<div class="w-layout"><section class="w-panel"><h2>Đề bài</h2>'+promptHTML(a)+'</section><section class="w-panel"><h2>Bài đã trả</h2>'+feedbackHTML(s,a)+'</section></div>');bind('back-assignment',()=>run(()=>teacherAssignment(a.id)));return;}
 const cache=get(gradeKey(id))||{},draft={aiVersion:cache.aiVersion||null,annotations:Array.isArray(cache.annotations)?cache.annotations:[],feedback:cache.feedback||'',bandUpgrade:cache.bandUpgrade||'',bandUpgradeInitialized:cache.bandUpgradeInitialized===true||!!cache.bandUpgrade,aiUpgradeApplied:cache.aiUpgradeApplied===true,ta:cache.ta??'',cc:cache.cc??'',lr:cache.lr??'',gra:cache.gra??'',rewrite:cache.rewrite??(s.version===1)};
 let selection=null,markType='replace';
 show(header(s.student_name,'Lần '+s.version+' · '+a.title+' · '+words(s.essay)+' từ',button('back-assignment','← Danh sách bài nộp'))+
 '<div class="w-layout"><section class="w-panel"><h2>Đề bài</h2>'+promptHTML(a)+'<details class="w-section"><summary style="cursor:pointer;font-weight:700">Bản gốc</summary><div class="w-marked">'+esc(s.essay)+'</div></details></section>'+
 '<section class="w-panel"><h2>Chấm &amp; sửa bài</h2><div id="ai-review" class="w-section"></div><p class="w-note">Đặt con trỏ để chèn, bôi đen rồi gõ để thay thế. Bấm vào phần đánh dấu hoặc số bên cạnh để xem nhận xét. Gõ trên chữ xanh để sửa tiếp. Delete để gạch bỏ.</p><div id="mark-editor"><div class="w-toolbar">'+button('undo-edit','↶ Hoàn tác')+button('redo-edit','↷ Làm lại')+'</div><div class="w-marked" id="original" contenteditable="true" role="textbox" aria-label="Chỉnh sửa bài viết" aria-multiline="true" spellcheck="false"></div>'+markPanel('',true)+'<div class="w-note" id="selected-text">Chưa chọn đoạn.</div><div class="w-actions" style="margin-top:8px">'+button('record-mark','Ghi âm',true)+button('cancel-mark','Hủy')+'<small id="voice-budget"></small></div><div id="mark-status" role="status" style="font-weight:700;margin:6px 0"></div><div id="voice-preview"></div><button type="button" id="clear-voice" hidden>Bỏ ghi âm</button><div class="w-toolbar">'+[['replace','Chèn / thay thế'],['delete','Gạch bỏ'],['highlight','Tô sáng'],['underline','Gạch chân'],['comment','Nhận xét'],['bold','B'],['italic','I']].map(([k,l])=>'<button type="button" data-mark-type="'+k+'"'+(k===markType?' class="active"':'')+'>'+l+'</button>').join('')+'</div>'+
 '<div class="w-grade-form"><label id="replacement-label">Nội dung thay thế<input id="replacement" maxlength="1000" placeholder="Nhập từ hoặc câu đúng"></label><label>Giải thích / nhận xét<textarea id="mark-comment" maxlength="3000" placeholder="Ví dụ: GRA – Sửa cấu trúc câu"></textarea></label>'+button('apply-mark','Áp dụng',true)+'</div></div>'+
 '<form id="grade-form" class="w-form w-section"><h2>Điểm IELTS Writing</h2><div class="w-grade-grid">'+scoreSelect('ta',taskCriterion(a),draft.ta)+scoreSelect('cc','CC',draft.cc)+scoreSelect('lr','LR',draft.lr)+scoreSelect('gra','GRA',draft.gra)+'<div class="w-grade-box">Overall<strong id="overall">—</strong></div></div><p class="w-note">Overall của bài này = trung bình 4 tiêu chí, làm tròn đến 0.5; không phải điểm Writing chính thức của cả hai task.</p><label>Nhận xét chung<textarea id="feedback" name="feedback" maxlength="20000" placeholder="Điểm mạnh, điểm yếu, cách cải thiện…">'+esc(draft.feedback)+'</textarea></label><label class="w-band-upgrade-field">Nâng cấp band<textarea id="band-upgrade" name="band_upgrade" maxlength="20000" rows="24" placeholder="Mục tiêu band và đề xuất cụ thể cho từng tiêu chí TA/TR, CC, LR, GRA, kèm ví dụ…">'+esc(draft.bandUpgrade)+'</textarea></label><label class="w-inline" style="display:flex"><input id="rewrite" type="checkbox" '+(draft.rewrite?'checked ':'')+' > Yêu cầu học sinh viết lại</label><small class="w-note">Bỏ tích nếu bài đã đạt yêu cầu; học sinh sẽ nhận điểm và nhận xét, không cần nộp lại.</small><span class="w-note" id="grade-saved">Lưu bản chấm nháp trên máy.</span><label id="ai-check" hidden><input type="checkbox" id="ai-approved"> Tôi đã kiểm tra điểm, nhận xét, phần nâng cấp band và các chỗ sửa của AI.</label><button id="return-button" class="primary" type="submit">Trả bài cho học sinh</button></form></section></div>');
 bind('back-assignment',()=>run(()=>teacherAssignment(a.id)));
 function saveGrade(){for(const k of ['ta','cc','lr','gra'])draft[k]=$('score-'+k).value;draft.feedback=$('feedback').value;draft.bandUpgrade=$('band-upgrade').value;draft.rewrite=$('rewrite').checked;const values=['ta','cc','lr','gra'].map(k=>draft[k]);$('overall').textContent=values.some(v=>v==='')?'—':band(Math.round(values.reduce((n,v)=>n+Number(v),0)/2)/2);$('grade-saved').textContent=put(gradeKey(id),draft)?'Đã lưu bản chấm nháp trên máy.':'Không lưu được bản chấm nháp.';}
 const original=$('original'),replacement=$('replacement'),comment=$('mark-comment'),mic=$('record-mark');
 let cloud=false,editing=null,voice='',session=null;
 const status=(msg='')=>{$('mark-status').textContent=msg;};
 // jsonb adds whitespace after separators. Reserve space for further text edits.
 function size(marks){
  return new TextEncoder().encode(JSON.stringify(marks)).length+marks.length*18;
 }
 function remaining(){
  return Math.max(0,190000-size(draft.annotations.filter(m=>m!==editing)));
 }
 function setType(type){
  markType=type;
  app.querySelectorAll('[data-mark-type]').forEach(x=>x.classList.toggle('active',x.dataset.markType===type));
  $('replacement-label').style.display=type==='replace'?'':'none';
 }
 function setVoice(data){
  voice=data;
  $('voice-preview').innerHTML=voicePlayer(data);hydrate($('voice-preview'));
  $('clear-voice').hidden=!data;
  $('voice-budget').textContent=cloud?'Storage · còn '+secondsLeft()+' giây':'Bản thu ngắn · còn '+Math.floor(remaining()/1000)+' KB';
 }
 function reset(){
  closeMark();editing=null;selection=null;replacement.value=comment.value='';
  setType('replace');setVoice('');
  $('selected-text').textContent='Chưa chọn đoạn.';status();
 }
 const undo=[],redo=[];
 // Retain discarded recordings for Undo until the teacher returns the essay.
 const uploaded=new Set(draft.annotations.map(m=>m.voice?.path).filter(Boolean));
 function discardUnused(){
  const unused=[...uploaded].filter(path=>!draft.annotations.some(m=>m.voice?.path===path));
  if(unused.length)bucket().remove(unused).catch(()=>{});
 }
 let lastEdit=null,lastTime=0;
 function commit(next,active=null,offset=0,group=false,previous=null){
  if(next.length>250||size(pack(next))>199000){status('Đã hết chỗ cho nhận xét.');return false;}
  if(!group){
   undo.push(draft.annotations);if(undo.length>80)undo.shift();
  }
  redo.length=0;
  const index=previous&&active?draft.annotations.indexOf(previous):-1;
  draft.annotations=next.sort(compareMarks);
  reset();preview(index>=0&&next[index]===active?index:-1);scheduleWrite(saveGrade);
  if(active){
   const ins=original.querySelector('ins[data-i="'+next.indexOf(active)+'"]');
   if(ins?.firstChild){
    if(document.activeElement!==original)original.focus({preventScroll:true});
    window.getSelection().collapse(ins.firstChild,offset);
   }
   lastEdit=active;lastTime=Date.now();
   choose(active);
  }
  return true;
 }
 function historyMove(from,to){
  if(session||!from.length)return;lastEdit=null;
  to.push(draft.annotations);draft.annotations=from.pop();
  reset();preview();saveGrade();original.focus({preventScroll:true});
 }
 bind('undo-edit',()=>historyMove(undo,redo));bind('redo-edit',()=>historyMove(redo,undo));
 function choose(m){
  selection={start:m.start,end:m.end};editing=m;
  replacement.value=m.replacement||'';comment.value=m.comment||'';
  setType(m.type==='insert'?'replace':m.type);setVoice(m.voice||'');
  $('selected-text').textContent=m.type==='insert'?'Chèn “'+m.replacement+'”':'“'+s.essay.slice(m.start,m.end).slice(0,160)+'”';
 }
 bindMarks(original,i=>{
  const m=draft.annotations[i];
  if(editing!==m)choose(m);
 });
 function rangeInfo(){
  const sel=window.getSelection();
  if(!sel.rangeCount)return;
  const r=sel.getRangeAt(0);
  if(!original.contains(r.commonAncestorContainer))return;
  const ins=r.startContainer.parentElement?.closest('ins[data-i]');
  if(ins&&ins.contains(r.endContainer)&&r.startContainer.nodeType===3&&r.endContainer.nodeType===3){
   return {inside:draft.annotations[ins.dataset.i],a:r.startOffset,b:r.endOffset};
  }
  function offset(node,i){
   const before=document.createRange();before.selectNodeContents(original);before.setEnd(node,i);
   const copy=before.cloneContents();copy.querySelectorAll('ins,sup').forEach(n=>n.remove());
   return copy.textContent.length;
  }
  return {start:offset(r.startContainer,r.startOffset),end:offset(r.endContainer,r.endOffset)};
 }
 function select(){
  if(session)return;
  const info=rangeInfo();if(!info)return;
  if(info.inside){choose(info.inside);return;}
  let {start,end}=info;
  const raw=s.essay.slice(start,end);
  if(raw.trim()){start+=raw.length-raw.trimStart().length;end-=raw.length-raw.trimEnd().length;}
  if(selection?.start===start&&selection.end===end)return;
  reset();selection={start,end};
  const match=draft.annotations.find(m=>m.start===start&&m.end===end);
  if(match)choose(match);
  else $('selected-text').textContent=start===end?'Gõ để chèn tại con trỏ':'“'+s.essay.slice(start,end).slice(0,160)+'”';
 }
 function typeInline(text,dir=0,info=rangeInfo()){
  if(!info||session)return;
  if(!text&&!dir)return;
  let {inside:m,a,b,start,end}=info;
  if(!m&&start===end){
   m=draft.annotations.find(x=>x.type==='insert'&&x.start===start);
   if(m)a=b=m.replacement.length;
  }
  if(m){
   if(a===b&&dir<0)a=Math.max(0,a-1);
   if(a===b&&dir>0)b=Math.min(m.replacement.length,b+1);
   const value=m.replacement.slice(0,a)+text+m.replacement.slice(b);
   if(value.length>1000){status('Tối đa 1.000 ký tự.');return;}
   const updated={...m,replacement:value};
   if(!value&&(m.voice||m.comment)){status('Dùng nút Bỏ để xóa cả nhận xét.');return;}
   commit(draft.annotations.flatMap(x=>x!==m?[x]:value?[updated]:[]),value?updated:null,a+text.length,
    m===lastEdit&&Date.now()-lastTime<1300&&!!value,m);
   return;
  }
  if(start===end&&dir){
   if(dir<0)start=Math.max(0,start-1);else end=Math.min(s.essay.length,end+1);
  }
  if(start===end&&!text)return;
  if(start!==end&&text&&s.essay.slice(start,end).trim()){
   const raw=s.essay.slice(start,end);start+=raw.length-raw.trimStart().length;end-=raw.length-raw.trimEnd().length;
  }
  const same=draft.annotations.find(x=>x.start===start&&x.end===end);
  const rest=draft.annotations.filter(x=>x!==same);
  if(rest.some(x=>x.start<end&&x.end>start)){status('Vùng này đã có sửa đổi. Bấm vào chữ xanh để sửa tiếp.');return;}
  if(text.length>1000){status('Tối đa 1.000 ký tự.');return;}
  const mark={...same,start,end,type:start===end?'insert':text?'replace':'delete',replacement:text,comment:same?.comment||''};
  if(commit([...rest,mark],text?mark:null,text.length)&&!text){
   original.focus({preventScroll:true});
   const del=original.querySelector('del[data-i="'+draft.annotations.indexOf(mark)+'"]');
   if(del)window.getSelection().collapse(original,Array.from(original.childNodes).indexOf(del)+(dir<0?0:1));
   choose(mark);
  }
 }
 original.onpointerdown=()=>{lastEdit=null;};
 original.onmouseup=e=>{if(!e.target.closest('[data-i]')||!getSelection().isCollapsed)select();};original.onkeyup=e=>{if(e.key.startsWith('Arrow')||e.key==='Shift')select();};
 original.ontouchend=e=>{if(!e.target.closest('[data-i]'))requestAnimationFrame(select);};
 original.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();if(e.shiftKey||e.key.toLowerCase()==='y')historyMove(redo,undo);else historyMove(undo,redo);
  }else if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();lastEdit=null;
   const info=rangeInfo();
   if(info?.inside)window.getSelection().collapse(original,Array.from(original.childNodes).indexOf(original.querySelector('ins[data-i="'+draft.annotations.indexOf(info.inside)+'"]'))+1);
   status('Đã áp dụng.');
  }
 };
 let composition=null;
 original.oncompositionstart=()=>{composition=rangeInfo();};
 original.oncompositionend=e=>{
  const info=composition;composition=null;preview();if(e.data)typeInline(e.data,0,info);
 };
 original.onbeforeinput=e=>{
  if(e.isComposing)return;
  e.preventDefault();
  if(e.inputType==='insertText'||e.inputType==='insertReplacementText')typeInline(e.data||'');
  else if(e.inputType.startsWith('delete'))typeInline('',e.inputType.includes('Forward')?1:-1);
  else if(e.inputType==='historyUndo')historyMove(undo,redo);
  else if(e.inputType==='historyRedo')historyMove(redo,undo);
 };
 original.oninput=e=>{if(!e.isComposing&&!composition)preview();};
 original.onpaste=e=>{e.preventDefault();typeInline(e.clipboardData.getData('text/plain'));};
 original.ondrop=e=>e.preventDefault();
 original.ondragstart=e=>e.preventDefault();
 function preview(editedIndex=-1){
  $('undo-edit').disabled=!undo.length;$('redo-edit').disabled=!redo.length;
  // Typing into an existing correction only changes its text. Keep the other
  // cards, their controls and any playing recordings mounted.
  if(editedIndex>=0){
   const m=draft.annotations[editedIndex];
   const ins=original.querySelector('ins[data-i="'+editedIndex+'"]');
   const label=$('grade-marks').children[editedIndex]?.querySelector('[data-replacement]');
   if(ins&&label){
    ins.textContent=m.replacement;
    label.textContent=(m.type==='insert'?'+ ':'')+m.replacement;
    return;
   }
  }
  closeMark();draft.annotations.sort(compareMarks);
  const temp={essay:s.essay,annotations:draft.annotations};
  original.innerHTML=markHTML(temp,true);
  $('grade-marks').innerHTML=annotationsHTML(temp,true)||'<p class="w-note">Chưa có chỗ sửa trực tiếp.</p>';
  hydrate($('grade-marks'));
  $('grade-marks').querySelectorAll('[data-fdn]').forEach(el=>el.onchange=()=>{
   const i=Number(el.dataset.fdn),prev=draft.annotations[i];if(!prev)return;
   const next={...prev};if(el.value==='0')delete next.foundation;else next.foundation=Number(el.value);
   if(session||!commit(draft.annotations.map(m=>m===prev?next:m)))el.value=String(prev.foundation||0);
  });
  app.querySelectorAll('[data-remove-mark]').forEach(b=>b.onclick=()=>{
   if(session)return;
   const m=draft.annotations[b.dataset.removeMark];
   if(m.voice&&!confirm('Bỏ cả nhận xét và ghi âm?'))return;
   commit(draft.annotations.filter(x=>x!==m));
  });
  app.querySelectorAll('[data-edit-mark]').forEach(b=>b.onclick=()=>{
   if(session)return;
   const m=draft.annotations[b.dataset.editMark];
   closeMark();if(editing!==m)choose(m);
   (markType==='replace'?replacement:comment).focus({preventScroll:true});
   mic.scrollIntoView({block:'start'});
  });
 }
 function validRange(){
  if(!selection){status('Bôi đen từ hoặc câu trong bài gốc trước.');return false;}
  if(draft.annotations.some(m=>m!==editing&&m.start<selection.end&&m.end>selection.start)){
   status('Vùng này đã được sửa. Chọn “Sửa / ghi âm” ở nhận xét cũ để bổ sung.');return false;
  }
  if(!editing&&draft.annotations.length>=250){status('Đã đủ 250 vùng sửa.');return false;}
  return true;
 }
 function apply(){
  if(session||!validRange())return false;
  const type=selection.start===selection.end?'insert':markType==='replace'&&!replacement.value.trim()&&(voice||comment.value.trim())?'comment':markType;
  if((type==='insert'&&!replacement.value||type==='replace'&&!replacement.value.trim())){status('Nhập nội dung thay thế.');return false;}
  if(type==='comment'&&!comment.value.trim()&&!voice){status('Nhập nhận xét hoặc ghi âm.');return false;}
  const mark={...selection,...(editing?.foundation?{foundation:editing.foundation}:{}),type,replacement:['insert','replace'].includes(type)?replacement.value:'',comment:comment.value,...(voice?{voice}:{})};
  const next=draft.annotations.filter(m=>m!==editing).concat(mark);
  return commit(next);
 }
 replacement.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();apply();}};
 app.querySelectorAll('[data-mark-type]').forEach(b=>b.onclick=()=>{
  setType(b.dataset.markType);
  if(markType==='replace')replacement.focus();
  if(markType==='comment')comment.focus();
 });
 bind('apply-mark',apply);
 bind('clear-voice',()=>setVoice(''));
 function secondsLeft(){
  return Math.max(0,900-draft.annotations.reduce((t,m)=>t+(m===editing?0:Number(m.voice?.seconds)||0),0));
 }
 function finish(r){
  clearInterval(r.timer);r.stream?.getTracks().forEach(t=>t.stop());
  if(session!==r)return;
  session=null;
  original.inert=$('apply-mark').disabled=$('clear-voice').disabled=$('return-button').disabled=false;
  mic.textContent='Ghi âm';mic.disabled=false;
 }
 function cancel(){
  if(session){const r=session;finish(r);}
  reset();original.focus({preventScroll:true});
 }
 bind('cancel-mark',cancel);
 $('mark-editor').addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
 function leave(){if(session)finish(session);observer.disconnect();window.removeEventListener('pagehide',leavePage);}
 function leavePage(){if(session)finish(session);}
 const observer=new MutationObserver(()=>{if(!original.isConnected)leave();});
 observer.observe(app,{childList:true});window.addEventListener('pagehide',leavePage);
 bind('record-mark',async()=>{
  if(session){
   if(session.retry){mic.disabled=true;session.retry();return;}
   if(session.rec?.state==='recording'){mic.disabled=true;session.rec.stop();}
   return;
  }
  if(!validRange())return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status('Trình duyệt chưa hỗ trợ ghi âm. Mở trang HTTPS bằng Chrome hoặc Safari.');return;}
  if(selection.start===selection.end&&!replacement.value){status('Hãy chọn câu hoặc gõ nội dung cần chèn trước.');return;}
  if(cloud&&!secondsLeft()){status('Đã đủ 15 phút ghi âm.');return;}
  if(cloud&&remaining()<800){status('Không còn chỗ để gắn bản thu.');return;}
  if(!cloud&&remaining()<6000){status('Không đủ chỗ ghi âm. Hãy bỏ bớt bản thu.');return;}
  const r=session={cloud};const chunks=[];
  original.inert=$('apply-mark').disabled=$('clear-voice').disabled=$('return-button').disabled=mic.disabled=true;
  status('Đang xin quyền dùng micro…');
  try{
   r.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}});
   if(session!==r){finish(r);return;}
   const mimeType=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
   if(!mimeType)throw Error('format');
   const rec=r.rec=new MediaRecorder(r.stream,{mimeType,audioBitsPerSecond:r.cloud?24000:12000});
   let bytes=0;
   const limit=remaining(),maxSeconds=secondsLeft();
   rec.ondataavailable=e=>{
    if(session!==r||!e.data.size)return;
    chunks.push(e.data);bytes+=e.data.size;
    if((r.cloud?bytes>15500000:bytes*4/3>limit-4000)&&rec.state==='recording')rec.stop();
   };
   rec.onerror=()=>{if(session===r){finish(r);status('Lỗi micro. Hãy thu lại.');}};
   rec.onstop=async()=>{
    if(session!==r)return;
    clearInterval(r.timer);r.stream.getTracks().forEach(t=>t.stop());r.stream=null;
    if(r.cloud){
     mic.disabled=true;status('Đang lưu bản thu…');
     const blob=new Blob(chunks,{type:mimeType.split(';')[0]});
     if(!bytes){finish(r);status('Bản thu trống.');return;}
     const seconds=Math.min(maxSeconds,Math.ceil((Date.now()-start)/1000));
     async function send(){
      try{
       const clip=await uploadClip(blob,seconds);
       if(session!==r){bucket().remove([clip.path]).catch(()=>{});return;}
       uploaded.add(clip.path);finish(r);setVoice(clip);
       if(apply()){flushWrite();status('Đã lưu bản thu trên Storage.');}
      }catch{
       if(session!==r)return;
       status('Tải lên chưa thành công. Bấm Thử lại hoặc Hủy.');
       mic.textContent='Thử lại';mic.disabled=false;r.retry=send;
      }
     }
     await send();return;
    }
    const reader=new FileReader();
    reader.onloadend=()=>{
     if(session!==r)return;
     finish(r);
     if(!reader.result||!bytes||reader.result.length>limit){status('Bản thu trống hoặc quá dài. Hãy thu lại ngắn hơn.');return;}
     setVoice(reader.result);if(apply()){flushWrite();status('Đã gắn ghi âm. Bấm vào số trong bài để nghe lại.');}
    };
    reader.readAsDataURL(new Blob(chunks,{type:mimeType.split(';')[0]}));
   };
   rec.start(500);mic.disabled=false;mic.textContent='■ Dừng và lưu';
   const start=Date.now();
   const tick=()=>{
    const elapsed=Math.floor((Date.now()-start)/1000);
    status('● Đang thu '+elapsed+' giây · còn '+(r.cloud?(maxSeconds-elapsed)+' giây':Math.max(0,Math.floor((limit-bytes*4/3)/1000))+' KB'));
    if(r.cloud&&elapsed>=maxSeconds&&rec.state==='recording')rec.stop();
   };
   tick();r.timer=setInterval(tick,250);
  }catch(e){
   if(session!==r)return;
   finish(r);status(e.name==='NotAllowedError'?'Hãy cho phép trang dùng micro rồi thử lại.':'Không mở được micro. Kiểm tra thiết bị hoặc thử Chrome.');
  }
 });
 setVoice('');
 for(const k of ['ta','cc','lr','gra'])$('score-'+k).addEventListener('change',saveGrade);
 $('feedback').addEventListener('input',()=>scheduleWrite(saveGrade));
  $('band-upgrade').addEventListener('input',()=>{draft.bandUpgradeInitialized=true;scheduleWrite(saveGrade);});
  $('rewrite').addEventListener('change',saveGrade);
 preview();saveGrade();
 const review=$('ai-review'), criteria=['ta','cc','lr','gra'];
 function requireReview(){
  const aiUsed=!!draft.aiVersion||draft.aiUpgradeApplied;
  $('ai-check').style.display=aiUsed?'block':'none';
  $('ai-check').hidden=!aiUsed;
  $('ai-approved').checked=false;
 }
 requireReview();
 rpc('bw_review_read',{p_assignment:a.id,p_submission:id}).then(async ai=>{
  if(!review.isConnected)return;
  if(!ai){review.textContent=draft.aiVersion?'Đang dùng nháp trên máy. Hãy kiểm tra lại với đề hiện tại.':'Chưa có nháp AI cho bài này.';return;}
  if(ai.submission_id!==id)throw Error();
  const supersedes=new Map();
  const marks=ai.edits.map(e=>{
   if(typeof e.quote!=='string'||!e.quote||!['replace','delete','comment'].includes(e.type)||
      !Number.isInteger(e.occurrence??1)||(e.occurrence??1)<1||typeof e.comment!=='string'||
      (e.type==='replace'&&(typeof e.replacement!=='string'||!e.replacement.trim())))throw Error();
   let end=0,start;
   for(let n=0;n<(e.occurrence??1);n++){
    start=s.essay.indexOf(e.quote,end);
    if(start<0)throw Error();
    end=start+e.quote.length;
   }
   const mark={start,end,type:e.type,replacement:e.type==='replace'?e.replacement:'',comment:e.comment};
   if(e.supersedes){
    // A deletion can include the separator after a word or just one of two spaces.
    // Match the original label exactly, even if the new deletion ends one space earlier/later.
    const prior=e.previousQuote??e.quote;
    if(prior!==e.quote&&(e.type!=='delete'||typeof prior!=='string'||!prior||
       (prior!==e.quote+' '&&e.quote!==prior+' ')||!s.essay.startsWith(prior,start)))throw Error();
    supersedes.set(mark,{digest:e.supersedes,end:start+prior.length});
   }
   return mark;
  }).sort(compareMarks);
  if(marks.some((m,i)=>i&&marks[i-1].end>m.start))throw Error();
  // A revision can identify an older AI suggestion without storing its text again.
  // Only refresh an applied, unchanged match. Never re-add rejected suggestions.
  let refreshed=0;
  if(draft.aiVersion&&draft.aiVersion!==ai.created_at&&supersedes.size&&window.crypto?.subtle){
   const previous=draft.annotations;
   const next=await Promise.all(previous.map(async old=>{
    const revision=marks.find(m=>m.start===old.start&&supersedes.get(m)?.end===old.end);
    if(!revision||old.voice||old.foundation)return old;
    if(revision.end>old.end&&previous.some(m=>m!==old&&m.start>=old.end&&m.start<revision.end))return old;
    const data=new TextEncoder().encode(JSON.stringify([old.type,old.replacement,old.comment]));
    const digest=b64(await crypto.subtle.digest('SHA-256',data));
    return digest===supersedes.get(revision).digest?{...old,...revision}:old;
   }));
   if(!review.isConnected)return;
   const count=next.filter((m,i)=>m!==previous[i]).length;
   if(count&&previous===draft.annotations&&!session&&!selection&&commit(next)){
    refreshed=count;
    draft.aiVersion=ai.created_at;
    requireReview();flushWrite();
   }
  }
  const scores=criteria.map(k=>(k==='ta'?taskCriterion(a):k.toUpperCase())+' '+ai[k]).join(' · ');
   const upgrade=typeof ai.band_upgrade==='string'?ai.band_upgrade.trim():'';
   const fillUpgrade=()=>{
    if(!upgrade||draft.bandUpgradeInitialized||$('band-upgrade').value.trim())return false;
    $('band-upgrade').value=upgrade;
    draft.bandUpgradeInitialized=true;
    draft.aiUpgradeApplied=true;
    return true;
   };
  review.innerHTML='<details><summary style="cursor:pointer"><strong>Nháp AI · Chưa trả bài</strong> — Xem đề xuất</summary><p>'+esc(scores)+'</p><div class="w-feedback">'+esc(ai.feedback)+'</div>'+bandUpgradeHTML(upgrade)+(upgrade?'<button type="button" id="use-band-upgrade">Dùng đề xuất nâng cấp band</button>':'')+
    marks.map((m,i)=>'<label style="display:block"><input type="checkbox" checked data-ai-mark="'+i+'"> '+esc(s.essay.slice(m.start,m.end))+' → '+esc(m.type==='delete'?'Xóa':m.type==='comment'?'Nhận xét':m.replacement)+'<br>'+esc(m.comment)+'</label>').join('')+
    '<p class="w-note">Giữ điểm và nhận xét đã nhập, bỏ qua vùng đã sửa. Bỏ tích ở những đề xuất không muốn dùng.</p><button type="button" id="use-ai">Áp dụng vào nháp trên máy</button></details><p class="w-note" id="ai-result"></p>';
  const use=$('use-ai'), result=$('ai-result');
  if(draft.aiVersion===ai.created_at){use.disabled=true;if(fillUpgrade()){requireReview();saveGrade();}result.textContent='Đã áp dụng nháp AI trên máy này.';}
   if(upgrade)bind('use-band-upgrade',()=>{
    const field=$('band-upgrade');
    if(field.value.trim()&&field.value!==upgrade&&!confirm('Thay phần nâng cấp band hiện tại bằng đề xuất AI?'))return;
    field.value=upgrade;draft.bandUpgradeInitialized=true;draft.aiUpgradeApplied=true;
    requireReview();saveGrade();
    result.textContent='Đã đưa đề xuất nâng cấp band vào ô chỉnh sửa.';
   });
  if(refreshed)result.textContent='Đã cập nhật '+refreshed+' chỗ sửa của AI. Đã giữ phần giáo viên chỉnh. Có thể bấm Hoàn tác.';
  use.onclick=()=>{
   if(session||selection){result.textContent='Hãy lưu hoặc hủy phần đang sửa và ghi âm trước.';return;}
   flushWrite();saveGrade();
   const chosen=[...review.querySelectorAll('[data-ai-mark]:checked')].map(el=>marks[Number(el.dataset.aiMark)]);
   const added=chosen.filter(m=>!draft.annotations.some(x=>x.start<m.end&&x.end>m.start));
   const next=draft.annotations.concat(added).sort(compareMarks);
   if(next.length>250||size(pack(next))>190000){result.textContent='Hãy chọn ít đề xuất hơn.';return;}
   if(added.length)commit(next);
   for(const k of criteria)if(!$('score-'+k).value)$('score-'+k).value=String(ai[k]);
   if(!$('feedback').value.trim())$('feedback').value=ai.feedback;
   fillUpgrade();
   draft.aiVersion=ai.created_at;requireReview();saveGrade();use.disabled=true;
   result.textContent='Đã thêm '+added.length+' chỗ sửa, bỏ qua '+(chosen.length-added.length)+' chỗ trùng. Kiểm tra điểm và nhận xét bên dưới trước khi trả bài.';
  };
 }).catch(()=>{review.textContent='Không tải được nháp AI hoặc vùng sửa không khớp. Vẫn có thể chấm tay.';});
 rpc('bw_voice_ready',{}).then(ok=>{if(original.isConnected&&ok){cloud=true;setVoice(voice);}}).catch(()=>{});
 form('grade-form',async()=>{if(session)return;if(selection&&(voice!==(editing?.voice||'')||replacement.value!==(editing?.replacement||'')||comment.value!==(editing?.comment||''))&&!apply())return;flushWrite();saveGrade();if(['ta','cc','lr','gra'].some(k=>draft[k]===''))throw Error('Nhập đủ 4 tiêu chí.');if((draft.aiVersion||draft.aiUpgradeApplied)&&!$('ai-approved').checked)throw Error('Hãy kiểm tra và xác nhận bản chấm AI trước khi trả bài.');if(!confirm('Trả bài và điểm cho học sinh? '+(draft.rewrite?'Học sinh sẽ phải viết lại.':'Bài sẽ được đánh dấu hoàn thành.')))return;const b=$('return-button');b.disabled=true;try{await rpc('bw_writing_return_with_upgrade',{p_submission:id,p_ta:Number(draft.ta),p_cc:Number(draft.cc),p_lr:Number(draft.lr),p_gra:Number(draft.gra),p_feedback:draft.feedback,p_band_upgrade:draft.bandUpgrade,p_annotations:pack(draft.annotations),p_rewrite:draft.rewrite});cancelWrite();discardUnused();remove(gradeKey(id));await teacherAssignment(a.id);note('Đã trả bài và gửi thông báo cho học sinh.');}finally{b.disabled=false;}});
}
$('go-vocab').onclick=()=>{location.href='/hoc';};
$('go-classes').onclick=()=>{location.href='/classes';};
$('go-writing').onclick=()=>{restoreAssignment='';restoreSlug='';restoreReview='';run(teacher?teacherDashboard:studentDashboard)};
$('go-teacher').onclick=()=>run(teacherDashboard);
$('teacher-login').onclick=teacherLogin;
(async()=>{
 try{if(!window.supabase||!cfg.url||!cfg.key)throw Error('Chưa cấu hình Supabase.');db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});await detectTeacher();
 if(teacher){
   const c=await BWTeacher.selected(db,teacherClass);
   if(!c)return;
   teacherClassName=c.name;
   BWTeacher.mount(db,c,'writing');
   if(classParams.get('create')==='1')createAssignment();else await teacherDashboard(true);
 }else if(classParams.get('class')||classParams.get('mode')==='teacher'){location.replace('/hoc?login=teacher');}
 else await studentDashboard();}
 catch(e){show(header('Writing','Chưa thể mở phân hệ Writing.')+'<div class="w-panel"><p>'+esc(errorText(e))+'</p><p class="w-note">Nếu mới triển khai, giáo viên cần chạy writing-setup.sql trong Supabase. Nếu cần đăng nhập lại, chọn lớp và nhập đúng họ tên.</p>'+button('reset-writing','Về màn hình đăng nhập')+'</div>');bind('reset-writing',()=>{identity=null;remove(identityKey);loginStudent();});}
})();
})();

