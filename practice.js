'use strict';
(()=>{
 const $=id=>document.getElementById(id),app=$('practice-app'),B=window.BWClass,esc=B.esc,clean=B.clean,cfg=window.VOCAB_CONFIG;
 let Cam;
 async function loadCatalog(){
  await B.loadAssets('bw-catalog');
  Cam=window.BWCambridge;
  if(!Cam||!window.BWWorkbench||!window.BWListening||!window.BWReports)throw Error('Không tải được danh sách đề. Hãy tải lại trang.');
 }
 function lessonAssets(cam){
  const groups=cam?['bw-cam']:[];
  if(skill==='listening'){
   groups.push('bw-dictation');
   if(!cam)groups.push('bw-worksheet');
  }
  return Promise.all([B.loadAssets(...groups),B.loadAssets('bw-cards').catch(()=>{})]);
 }
 const S=window.BWShort, routeParams=()=>S?.params?.()||new URLSearchParams(location.search);
 const params=routeParams(),skill=params.get('skill')==='reading'?'reading':'listening',label=skill==='reading'?'Reading':'Listening';
 document.body.dataset.page=skill;
 document.title='Bandwing IELTS | '+label;
 // Retain the previous full-test records and scores. The new books use one gated lesson per passage.
 const visible=a=>skill!=='reading'||!/^Vol (?:0[1-9]|10) · /i.test(a.title)||BWListening.is(a);
 let db,teacher=false,profile=null,classId=params.get('class')||params.get('studentClass')||'',classInfo=null,busy=false,pdfUrl=null,saveDraft=null,workbenchClose=null,routeCatalog=[];
 const must=r=>{if(r.error)throw r.error;return r.data};
 const note=(s='',bad=false)=>{$('practice-note').textContent=s;$('practice-note').classList.toggle('bad',bad)};
 const button=(id,t,p=false)=>'<button type="button" id="'+id+'"'+(p?' class="primary"':'')+'>'+esc(t)+'</button>';
 const head=(t,s,actions='')=>'<div class="w-head"><div><h1>'+esc(t)+'</h1><p>'+esc(s)+'</p></div><div class="w-actions">'+actions+'</div></div>';
 const bind=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
 const form=(id,fn)=>{$(id).onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);run(()=>fn(f))}};
 async function run(fn){if(busy)return;busy=true;note();try{await fn()}catch(e){note(e.message||String(e),true)}finally{busy=false}}
 function show(html){if(workbenchClose){workbenchClose();workbenchClose=null}if(saveDraft)saveDraft();saveDraft=null;if(pdfUrl){URL.revokeObjectURL(pdfUrl);pdfUrl=null}app.innerHTML=html}
 const date=v=>v?new Date(v).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'';
 const url=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}};
 function previewLink(v){const u=url(v);if(!u)return '';const m=u.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);return m?'https://drive.google.com/file/d/'+m[1]+'/preview':u}
 const rpc=(n,a={})=>B.rpc(db,n,a);
 // Share only a lesson target, never student identity, answers, or individual report IDs.
 const readTarget=()=>{const q=routeParams(),raw=q.get('section'),mode=q.get('mode');return {assignment:q.get('assignment')||'',full:q.get('full')||'',lessonSlug:q.get('lessonSlug')||'',fullSlug:q.get('fullSlug')||'',section:raw===null?null:/^\d+$/.test(raw)?Number(raw):-1,mode:['practice','timed','exam','result'].includes(mode)||skill==='listening'&&mode==='dictation'?mode:''}};
 const targetPresent=t=>!!(t.assignment||t.full||t.lessonSlug||t.fullSlug);
 function targetURL(t={},classKey='',teacherList=false){
  if(!teacherList&&classKey&&S){
   if(t.assignment){
    const row=routeCatalog.find(a=>a.id===t.assignment);
    if(Cam.is(row))return Cam.link(skill,classKey,row,t);
    if(row&&S.lessonURL){const link=S.lessonURL(skill,classKey,row,{section:t.section,mode:t.mode==='result'?'exam':t.mode,rows:routeCatalog});if(link)return new URL(link,location.origin);}
   }else if(t.full){
    const rows=fullRows(routeCatalog.filter(BWListening.is),t.full);
    if(rows&&S.fullURL){const link=S.fullURL(skill,classKey,rows);if(link)return new URL(link,location.origin);}
   }
  }
  const u=new URL('/practice.html',location.origin);u.searchParams.set('skill',skill);
  if(classKey)u.searchParams.set(teacherList?'class':'studentClass',classKey);
  if(t.assignment)u.searchParams.set('assignment',t.assignment);
  else if(t.full)u.searchParams.set('full',t.full);
  if(t.assignment&&t.section!=null&&t.section>=0)u.searchParams.set('section',t.section);
  if(t.assignment&&t.mode)u.searchParams.set('mode',t.mode==='result'?'exam':t.mode);
  return u;
 }
 function setTarget(t={},classKey='',push=false,teacherList=false){
  const u=targetURL(t,classKey,teacherList);
  if(u.href!==location.href)history[push?'pushState':'replaceState'](null,'',u.href);
 }
 async function copyTarget(t){
  const href=targetURL(t,classInfo.id).href;
  try{await navigator.clipboard.writeText(href);note('Đã sao chép link bài tập.')}
  catch{window.prompt('Sao chép link bài tập:',href)}
 }
 async function openDrill(a,section,push){
  if(skill!=='listening'||!Cam.is(a)||!Number.isInteger(section)||!a.sections?.[section]||teacher&&!a.published)return false;
  const target={assignment:a.id,section,mode:'dictation'},cls=teacher?classInfo.id:profile.class_id;
  const back=()=>run(()=>teacher?teacherHome():studentHome());
  const request=(p_action,p_data={})=>{
   if(!teacher&&B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi. Hãy tải lại trang.');
   return rpc('bw_cam_dictation',{p_code:teacher?null:profile.code,p_assignment:a.id,p_section:section,p_action,p_data});
  };
  try{
   const [data]=await Promise.all([request(teacher?'teacher':'open'),B.loadAssets('bw-dictation','bw-drill')]);
   if(!teacher&&B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi. Hãy tải lại trang.');
   workbenchClose=BWCamDrill.mount({app,profile,teacher,back,request,run,head,btn:button,bind,copy:()=>copyTarget(target)},a,section,data);
   setTarget(target,cls,push);
  }catch(e){
   note(e.message||'Không tải được Dictation. Em thử mở lại Part nhé.',true);
  }
  return true;
 }
 // Full links are accepted only if they reproduce one complete authorized test,
 // never an arbitrary assembly of IDs across tests/classes.
 function fullRows(gated,raw){
  const ids=String(raw||'').split(','),expected=skill==='reading'?3:4;
  if(ids.length!==expected||new Set(ids).size!==expected)return null;
  const rows=ids.map(id=>gated.find(a=>a.id===id));if(rows.some(a=>!a))return null;
  const key=a=>a.title.replace(/ · (?:Passage|Part) .+$/,'');
  if(rows.some((a,i)=>key(a)!==key(rows[0])||BWListening.part(a)!==i+1)||rows.reduce((n,a)=>n+Number(a.question_count),0)!==40)return null;
  return rows;
 }
 // A title slug resolves only within the already-authorized class catalog.
 // Require a unique match so similarly named tests never open the wrong exercise.
 function resolveTarget(t,rows,gated,classKey){
  if(!targetPresent(t))return t;
  if(t.assignment||t.full)return t;
  if(t.lessonSlug?.startsWith('cam')&&/^cam\d+test/.test(t.lessonSlug))return Cam.route(skill,t,rows);
  if(t.lessonSlug){
   const found=rows.filter(a=>S?.matchesLesson?.(a,t.lessonSlug,rows));
   return found.length===1?{...t,assignment:found[0].id}:null;
  }
  if(t.fullSlug){
   const groups=new Map();
   for(const a of gated){const key=a.title.replace(/ · (?:Passage|Part) .+$/,'');const g=groups.get(key)||[];g.push(a);groups.set(key,g);}
   const found=[];
   for(const g of groups.values()){
    const sorted=g.slice().sort((a,b)=>BWListening.part(a)-BWListening.part(b));
    const complete=fullRows(gated,sorted.map(a=>a.id).join(','));
    if(!complete)continue;
    const slugMatches=S?.matchesFull?S.matchesFull(complete,t.fullSlug):S?.params?.(S.fullURL(skill,classKey,complete))?.get('fullSlug')===t.fullSlug;
    if(slugMatches)found.push(complete);
   }
   if(found.length===1)return {...t,full:found[0].map(a=>a.id).join(',')};
  }
  return null;
 }
 window.addEventListener('popstate',()=>location.reload());

 async function teacherHome(restore=false){
  if(!classId)return BWTeacher.goHome();
  const [selected,assignments,camSections]=await Promise.all([
   BWTeacher.selected(db,classId),
   db.from('bw_practice_assignments').select('id,title,question_count,published,file_chunks,pdf_link,has_key:answer_key->>0').eq('class_id',classId).eq('skill',skill).order('created_at',{ascending:false}),
   db.from('bw_practice_assignments').select('id,skill,sections').eq('class_id',classId).eq('skill',skill).like('title','Cambridge IELTS %'),
   loadCatalog()
  ]);
  if(!selected)return;
  classInfo=selected;
  const initial=restore?readTarget():{};
  BWTeacher.mount(db,classInfo,skill);
  const list=must(assignments);
  const metadata=new Map(must(camSections).map(a=>[a.id,a]));
  for(const row of list)if(Cam.is(row))Object.assign(row,metadata.get(row.id));
  routeCatalog=list;
  const render=a=>'<div class="w-item"><div><h3>'+esc(a.title)+'</h3><p>'+a.question_count+' câu · '+(a.has_key!=null?'Có đáp án':'Chưa có đáp án')+' · '+(a.published?'Đang mở':'Bản nháp')+'</p></div><div class="w-actions"><button type="button" data-result="'+esc(a.id)+'">Kết quả / Đáp án</button>'+(a.published?'<button type="button" data-share="'+esc(a.id)+'">Sao chép link</button>':'')+'<button type="button" data-publish="'+esc(a.id)+'">'+(a.published?'Ẩn đề':'Mở đề')+'</button></div></div>',empty='<div class="w-panel">Chưa có đề '+label+' cho lớp này.</div>';
  const gated=list.filter(BWListening.is),cam=list.filter(Cam.is),legacy=list.filter(a=>visible(a)&&!BWListening.is(a)&&!Cam.is(a));
  const library=BWListening.catalog(gated,render);
  const collections=Cam.catalog({rows:cam,skill,scope:'teacher:'+skill+':'+classId,profile,teacher:true,vol:library.html+(legacy.length||!gated.length?BWWorkbench.catalog(legacy,render,empty):'')});
  show(head(label,classInfo.name,button('new-test','+ Tạo đề '+label,true))+collections.html);

  bind('new-test',()=>createTest());
  function action(b){
   if(b.dataset.share){const a=list.find(x=>x.id===b.dataset.share&&x.published);if(a)return copyTarget({assignment:a.id});return;}
   if(b.dataset.shareFull){const rows=fullRows(gated.filter(a=>a.published),b.dataset.shareFull);if(rows)return copyTarget({full:rows.map(a=>a.id).join(',')});return;}
   if(b.dataset.result)return run(()=>teacherResults(b.dataset.result,BWListening.is(list.find(a=>a.id===b.dataset.result))));
   run(async()=>{const a=list.find(x=>x.id===b.dataset.publish);if(!a.published&&!BWListening.is(a)){const parts=must(await db.from('bw_practice_documents').select('part').eq('assignment_id',a.id));if(parts.length!==a.file_chunks)throw Error('Đề chưa đủ file.');if(!parts.length&&!a.pdf_link){const meta=must(await db.from('bw_practice_assignments').select('sections').eq('id',a.id).single());if(!meta.sections?.length)throw Error('Đề chưa có nội dung.');}}must(await db.from('bw_practice_assignments').update({published:!a.published}).eq('class_id',classId).eq('id',a.id));await teacherHome()});
  }
  library.bind(app,'teacher:'+skill+':'+classId,action);
  collections.bind((b,a)=>{
   if(b.dataset.mode==='dictation')return run(()=>openDrill(a,Number(b.dataset.section),true));
   if(b.dataset.preview)Cam.preview(db,a,Number(b.dataset.section),copyTarget);else action(b)
  });
  BWWorkbench.bindCatalog(legacy,render,()=>{$('vol-panel').querySelectorAll('[data-result],[data-publish],[data-share]').forEach(b=>{if(!b.closest('.bw-library'))b.onclick=()=>action(b)})},empty);
  if(targetPresent(initial)){
   const resolved=resolveTarget(initial,[...gated,...legacy,...cam],gated,classId);
   const a=list.find(x=>x.id===resolved?.assignment);
   if(a&&resolved.mode==='dictation'){if(await openDrill(a,resolved.section,false))return;}
   else if(a){await teacherResults(a.id,BWListening.is(a),resolved);return;}
   if(resolved?.full){
    const rows=fullRows(gated,resolved.full);
    if(rows){setTarget({full:resolved.full},classId);note('Đã mở link full đề. Chọn từng '+(skill==='reading'?'Passage':'Part')+' để xem kết quả.');return;}
   }
   note('Không tìm thấy đề trong lớp này.',true);
  }
  setTarget({},classId,false,true);collections.activate();
 }
 function parseKey(v,n){const raw=String(v||'').trim();if(!raw)return [];const out=raw.split(/\r?\n/).map(x=>x.replace(/^\s*\d+(?:[.)]\s+|\s+-\s+)/,'').trim()).filter(Boolean);if(out.length!==n||out.some(x=>x.length>300||!x.split('|').every(y=>y.trim())))throw Error('Nhập đúng '+n+' dòng đáp án, mỗi câu một dòng.');return out}
 function parseGroups(v,n){const raw=String(v||'').trim();if(!raw)return [];const seen=new Set();return raw.split(/[,;\n]/).map(x=>{const match=x.trim().match(/^(\d+)\s*-\s*(\d+)$/);if(!match)throw Error('Nhóm câu có dạng 21-23, 24-26.');const a=Number(match[1]),b=Number(match[2]);if(a<1||b>n||a>=b)throw Error('Nhóm câu không hợp lệ.');for(let i=a;i<=b;i++){if(seen.has(i))throw Error('Nhóm câu bị trùng.');seen.add(i)}return [a,b]})}
 function keyFields(key=[],groups=[]){return '<label>Đáp án (tùy chọn, mỗi dòng 1 câu; phương án tương đương cách nhau bằng |)<textarea name="key" rows="8" placeholder="A&#10;TRUE&#10;example | examples">'+esc(key.join('\n'))+'</textarea></label><label>Nhóm câu chấm không phụ thuộc thứ tự (ví dụ 21-23, 24-26)<input name="groups" value="'+esc(groups.map(g=>g.join('-')).join(', '))+'" placeholder="21-23, 24-26"></label>'}
 function sectionsField(sections=[]){return '<details class="wb-import"><summary>Nội dung làm bài trực tiếp (passage / part)</summary><p class="w-note">Dán JSON có cấu trúc passage và câu hỏi. Nếu chưa có JSON, tải PDF để học sinh làm bằng phiếu trả lời như cũ. Có thể nhờ trợ lý chuyển PDF sang JSON rồi dán vào đây.</p><textarea name="sections" rows="8" placeholder="Dán JSON passage ở đây">'+esc(sections.length?JSON.stringify(sections,null,2):'')+'</textarea></details>'}
 function parseSections(v,n){const raw=String(v||'').trim();if(!raw)return [];let x;try{x=JSON.parse(raw)}catch{throw Error('JSON passage không hợp lệ.')}return BWWorkbench.reportSections(x,n)}
 function combinedGroups(sections,groups,n){const multi=sections.flatMap(s=>s.groups.filter(g=>g.type==='multi').map(g=>[g.start,g.end]));const all=[...groups];for(const g of multi){if(!all.some(x=>x[0]===g[0]&&x[1]===g[1]))all.push(g)}return parseGroups(all.map(g=>g.join('-')).join(', '),n)}
 function createTest(){
  show(head('Tạo đề '+label,classInfo.name,button('back','← Danh sách đề'))+'<div class="w-panel"><form class="w-form" id="create-test"><label>Tên đề<input name="title" required maxlength="160" placeholder="Test 1"></label><label>Số câu<input type="number" name="count" min="1" max="100" value="40" required></label><label>File PDF đề (không kèm đáp án; tối đa 10 MB)<input type="file" name="pdf" accept="application/pdf,.pdf"></label><label>Hoặc link PDF/Google Drive mà học sinh được phép xem<input name="pdf_link" type="url" placeholder="https://..."></label>'+(skill==='listening'?'<label>Link audio (MP3 hoặc Google Drive cho phép học sinh nghe)<input name="audio" type="url" required placeholder="https://..."></label>':'')+keyFields()+'<label class="w-inline"><input type="checkbox" name="publish" checked> Mở đề ngay cho lớp '+esc(classInfo.name)+'</label><button class="primary" type="submit">Lưu đề</button></form></div>');
  bind('back',()=>run(teacherHome));
  form('create-test',async f=>{
   const title=clean(f.get('title')),n=Number(f.get('count')),file=f.get('pdf'),pdfLink=url(String(f.get('pdf_link')||'')),audio=url(String(f.get('audio')||''));
   if(!title||!Number.isInteger(n)||n<1||n>100)throw Error('Tên đề hoặc số câu không hợp lệ.');
   const sections=parseSections(f.get('sections'),n);const fileSize=file?.size||0;if(!fileSize&&!pdfLink&&!sections.length)throw Error('Chọn PDF, link đề hoặc nội dung passage.');
   if(fileSize>10*1024*1024)throw Error('PDF tối đa 10 MB.');if(fileSize&&file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf'))throw Error('Chọn file PDF.');
   if(skill==='listening'&&!audio)throw Error('Nhập link audio HTTPS.');
   const key=parseKey(f.get('key'),n),groups=combinedGroups(sections,parseGroups(f.get('groups'),n),n),count=Math.ceil(fileSize/300000);
   const a=must(await db.from('bw_practice_assignments').insert({class_id:classId,skill,title,question_count:n,answer_key:key,unordered_groups:groups,sections,pdf_link:fileSize?'':pdfLink,audio_link:audio,file_chunks:count,published:false}).select('id').single());
   try{
    for(let i=0;i<count;i++){const bytes=new Uint8Array(await file.slice(i*300000,(i+1)*300000).arrayBuffer());const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');await must(await db.from('bw_practice_documents').insert({assignment_id:a.id,part:i,payload:'\\x'+hex}));}
    if(f.get('publish')==='on')must(await db.from('bw_practice_assignments').update({published:true}).eq('class_id',classId).eq('id',a.id));
   }catch(e){try{must(await db.from('bw_practice_assignments').delete().eq('class_id',classId).eq('id',a.id))}catch{}throw Error('Không lưu đủ file đề; vui lòng thử lại. '+(e.message||''))}
   await teacherHome();note('Đã lưu đề cho '+classInfo.name+'.');
  });
 }
 async function teacherResults(id,isUnit,restored=null){
  const [aRes,data,rRes,study]=await Promise.all([db.from('bw_practice_assignments').select('*').eq('id',id).eq('class_id',classId).single(),rpc('bw_practice_teacher_report',{p_assignment:id}),db.from('bw_class_roster').select('id,name').eq('class_id',classId).eq('active',true).order('name'),isUnit?rpc('bw_lis_teacher_progress',{p_assignment:id}):null,
    Cam.is(routeCatalog.find(a=>a.id===id))?B.loadAssets('bw-cam'):null]);
  const a=must(aRes),roster=must(rRes),gated=BWListening.is(a),progress=gated?(study??await rpc('bw_lis_teacher_progress',{p_assignment:id})):[],names=new Map(roster.map(x=>[x.id,x.name])),attempts=[...data.official,...data.sections];
  // The teacher report address is intentionally the same link pupils can open.
  // Refreshing a human-readable report preserves the current section and mode.
  const rawRoute=readTarget();
  const route=restored||resolveTarget(rawRoute,routeCatalog,routeCatalog.filter(BWListening.is),classId)||rawRoute,same=route.assignment===id,selected=same&&route.section!=null&&route.section>=0&&route.section<(a.sections?.length||0)?route.section:null;
  setTarget({assignment:id,section:selected,mode:selected!=null?route.mode:''},classInfo.id,true);
  const share=a.published?button('share-test','Sao chép link bài'):'';
  const shareSections=a.published&&a.sections?.length&&!gated?'<div class="w-panel"><h3>Link từng '+(skill==='reading'?'passage':'part')+'</h3><div class="w-actions">'+a.sections.map((s,i)=>'<button type="button" data-share-section="'+i+'">Sao chép '+(skill==='reading'?'Passage ':'Part ')+(i+1)+'</button>').join(' ')+'</div></div>':'';
  show(head(a.title,classInfo.name+' · '+a.question_count+' câu',button('back','← Danh sách đề')+share+button('refresh-report','Làm mới'))+shareSections+(a.sections?.[0]?.import_review?'<div class="w-panel"><strong>Kiểm tra bản nhập</strong><p>'+esc(a.sections[0].import_review)+'</p></div>':'')+(gated?BWListening.teacherProgress(roster,progress):Cam.is(a)?BWCamCourse.teacher(a,roster,data):'')+BWReports.overview(a,roster,data)+'<details class="w-panel w-section"><summary>Đáp án và cách chấm</summary><form id="key-form" class="w-form">'+(gated?'<p class="w-note">Đáp án '+a.question_count+' dòng tương ứng câu '+(BWListening.offset(a)+1)+'–'+(BWListening.offset(a)+a.question_count)+'.</p>':'')+keyFields(a.answer_key,a.unordered_groups)+(gated||Cam.is(a)?'':sectionsField(a.sections||[]))+'<button class="primary" type="submit">Lưu đáp án & chấm lại</button></form></details>');
  bind('back',()=>run(teacherHome));bind('refresh-report',()=>run(()=>teacherResults(id,gated)));
  bind('share-test',()=>copyTarget({assignment:a.id,section:selected,mode:selected!=null?route.mode:''}));
  app.querySelectorAll('[data-share-section]').forEach(b=>b.onclick=()=>copyTarget({assignment:a.id,section:Number(b.dataset.shareSection)}));
  form('key-form',async f=>{const sections=Cam.is(a)?a.sections:parseSections(f.get('sections'),a.question_count);const key=parseKey(f.get('key'),a.question_count),groups=combinedGroups(Cam.is(a)?[]:sections,parseGroups(f.get('groups'),a.question_count),a.question_count);await rpc('bw_practice_set_key',{p_assignment:a.id,p_key:key,p_groups:groups});if(!Cam.is(a))must(await db.from('bw_practice_assignments').update({sections}).eq('id',a.id));await teacherResults(id,gated);note('Đã cập nhật nội dung, đáp án và điểm.')});
  app.querySelectorAll('[data-attempt]').forEach(b=>b.onclick=()=>{const t=attempts.find(x=>x.id===b.dataset.attempt),detail=$('attempt-detail');if(!t)return;detail.innerHTML='<div class="wr-detail-head"><h2>'+esc(names.get(t.roster_id)||t.student_name||'Học sinh')+' · '+esc(t.section_title||'Thi toàn đề')+'</h2><button id="close-attempt" type="button">Đóng chi tiết</button></div>'+BWReports.summary(t.report,{duration:t.duration_seconds,submitted:t.submitted_at,sections:t.mode?[]:a.sections})+BWReports.table(gated?BWListening.displayReport(t.report,a):t.report);BWReports.bind(detail);bind('close-attempt',()=>{detail.innerHTML=''});detail.scrollIntoView({behavior:'smooth',block:'start'})});
 }
 async function studentHome(restore=false,claimed=null){
  const initial=restore?readTarget():{};
  if(!restore)setTarget();
  const id=B.get();
  const login=()=>B.login(db,app,p=>studentHome(restore,p),e=>note(e,true));
  if(!id?.code){await login();return}
  // For a direct visit to the practice shelf overlap its progress with
  // catalogue loading. Never delay entry into a lesson on a summary request.
  const loadDrills=()=>rpc('bw_cam_dictation',{p_code:id.code,p_action:'summary'});
  let earlySummary=skill==='listening'&&restore&&!targetPresent(initial)&&routeParams().get('series')==='dictation'
   ?loadDrills().then(data=>({data}),error=>({error})):null;
  async function summary(){
   if(!earlySummary)return loadDrills();
   const result=await earlySummary;earlySummary=null;
   if(result.error)throw result.error;
   return result.data;
  }
  const catalog=loadCatalog();
  // Only warm static scripts and styles for a specific shared lesson. Data
  // and audio still wait for the current class and assignment checks below.
  if(restore&&id.active&&B.matchesLinkClass(id)&&!navigator.connection?.saveData){
   const slug=initial.lessonSlug||initial.fullSlug||'';
   if(/^cam\d+test/.test(slug)){
    if(initial.mode==='dictation')void B.loadAssets('bw-dictation','bw-drill').catch(()=>{});
    else void lessonAssets(true).catch(()=>{});
   }else if(/^vol\d+test/.test(slug))void lessonAssets(false).catch(()=>{});
  }
  const [student,home,assets]=await Promise.allSettled([
   claimed?.code===id.code?claimed:B.profile(db,id),
   rpc('bw_practice_home',{p_code:id.code,p_skill:skill}),catalog
  ]);
  if(B.get()?.code!==id.code){await login();return}
  try{if(student.status==='rejected')throw student.reason;profile=student.value}catch(e){if(/mã cá nhân/i.test(e.message||'')){B.clear();await login();return}throw e}
  if(!profile?.active){B.clear();await login();return}
  if(restore&&targetPresent(initial)&&!B.matchesLinkClass(profile)){
   await login();note('Link này dành cho lớp khác. Em chọn đúng lớp và nhập tên để mở bài.',true);return;
  }
  if(home.status==='rejected')throw home.reason;
  if(assets.status==='rejected')throw assets.reason;
  const list=home.value;
  routeCatalog=list;
  const gated=list.filter(BWListening.is),cam=list.filter(Cam.is),legacy=list.filter(a=>visible(a)&&!BWListening.is(a)&&!Cam.is(a));
  function mountVol(panel){
   const render=a=>BWWorkbench.card(a,skill,profile),empty='<div class="w-panel">Chưa có đề '+label+' được giao.</div>';
   const library=BWListening.catalog(gated);
   panel.innerHTML=library.html+(legacy.length||!gated.length?BWWorkbench.catalog(legacy,render,empty):'');
   library.bind(app,'student:'+skill+':'+profile.class_id+':'+profile.id,b=>run(async()=>{
    if(!await openTarget({assignment:b.dataset.lis,full:b.dataset.full},true))note('Bài tập không còn được mở cho lớp này.',true);
   }));
   BWWorkbench.bindCatalog(legacy,render,()=>{$('vol-panel').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>run(async()=>{
    if(!await openTarget({assignment:b.dataset.open,section:b.dataset.section==null?null:Number(b.dataset.section),mode:b.dataset.mode||''},true))note('Bài tập không còn được mở cho lớp này.',true);
   }));app.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{const tab=window.open('about:blank','_blank');if(tab)tab.opener=null;originalPdf(b.dataset.source,tab)});},empty);
  }
  const collections=Cam.catalog({rows:cam,skill,scope:'student:'+skill+':'+profile.id,profile,teacher:false,
   loadDrills:summary,
   mountVol});
  show(head(label,profile.name+' · '+profile.class_name,button('switch','Đổi học sinh'))+collections.html);
  bind('switch',()=>{if(confirm('Đổi học sinh?')){B.clear();run(studentHome)}});
  const back=()=>run(studentHome),ctx={app,profile,rpc,back,note,run,loadWorksheet:()=>lessonAssets(false)};
  async function openTarget(t,push=false){
   t=resolveTarget(t,[...gated,...legacy,...cam],gated,profile.class_id);
   if(!t)return false;
   if(t.mode==='dictation')return openDrill(cam.find(a=>a.id===t.assignment),t.section,push);
   if(t.full&&!t.assignment){
    const rows=fullRows(gated,t.full);if(!rows)return false;
    workbenchClose=await BWListening.fullTest(ctx,rows);
    setTarget({full:rows.map(a=>a.id).join(',')},profile.class_id,push);return true;
   }
   const unit=gated.find(a=>a.id===t.assignment);
   if(unit){
    workbenchClose=await BWListening.mount(ctx,unit);
    setTarget({assignment:unit.id},profile.class_id,push);return true;
   }
   const row=legacy.find(a=>a.id===t.assignment)||cam.find(a=>a.id===t.assignment);if(!row)return false;
   if(!row.sections?.length){await openTest(row.id);setTarget({assignment:row.id},profile.class_id,push);return true;}
   const selected=t.section??0;if(!Number.isInteger(selected)||selected<0||selected>=row.sections.length)return false;
   // Only query status for the chosen assignment in the authorized catalogue.
   // Keep it local to this navigation. Later quiz/review transitions refresh it.
   const args={p_code:profile.code,p_assignment:row.id},isCam=Cam.is(row);
   const [a,initialStatus]=await Promise.all([
    rpc('bw_practice_material',args),
    isCam?rpc('bw_cam_course',{...args,p_section:-1,p_action:'status',p_data:{}}):null,
    isCam?lessonAssets(true):null
   ]);
   if(B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi. Hãy tải lại trang.');
   // Cambridge live reviews use bw_cam_course, legacy workbooks need the old report.
   if(a.submitted_at&&(!isCam||initialStatus.parts.some(p=>!p.live))){
    const info=await rpc('bw_practice_get_report',args);a.report=info.report;a.duration_seconds=info.duration_seconds;
   }
   let mode=t.mode||'';if(mode==='exam'||mode==='result')mode=a.submitted_at?'result':'exam';
   if(Cam.is(a)){
    const controller=await BWCamCourse.mount({...ctx,initialStatus,skill,db,onRoute:(section,mode)=>setTarget({assignment:a.id,section,mode},profile.class_id)},a,selected,mode,push?()=>setTarget({assignment:a.id,section:selected,mode},profile.class_id,true):null);
    workbenchClose=controller;return true;
   }
   // Update after validation, before mounting; the workbench then keeps the part/mode current.
   setTarget({assignment:a.id,section:selected,mode},profile.class_id,push);
   workbenchClose=BWWorkbench.mount({...ctx,skill,db,onRoute:(section,mode)=>setTarget({assignment:a.id,section,mode},profile.class_id)},a,selected,mode);
   return true;
  }
  collections.bind(b=>run(async()=>{
   const {open,section,mode}=b.dataset;
   if(!await openTarget({assignment:open,section:section==null?0:Number(section),mode:mode||''},true))note('Bài này chưa được mở cho lớp.',true);
  }));
  if(restore&&targetPresent(initial)){
   if(!await openTarget(initial))note('Bài tập không tồn tại hoặc chưa được giao cho lớp của em.',true);
  }
 }
 async function originalPdf(id,tab){
  try{const a=await rpc('bw_practice_open',{p_code:profile.code,p_assignment:id});if(a.chunks?.length){const bytes=a.chunks.map(x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)));const href=URL.createObjectURL(new Blob(bytes,{type:'application/pdf'}));if(tab)tab.location.href=href;else{const link=document.createElement('a');link.href=href;link.download=a.title+'.pdf';link.click()}setTimeout(()=>URL.revokeObjectURL(href),60000)}
   else if(url(a.pdf_link)){if(tab)tab.location.href=url(a.pdf_link);else location.href=url(a.pdf_link)}else{tab?.close();note('Đề này không có bản PDF gốc.',true)}
  }catch(e){tab?.close();note(e.message||String(e),true)}
 }
 function localGet(k,n){try{const a=JSON.parse(localStorage.getItem(k)||'null');if(Array.isArray(a)&&a.length===n)return a.map(x=>typeof x==='string'?x:'')}catch{}return Array(n).fill('')}
 function localPut(k,a){try{localStorage.setItem(k,JSON.stringify(a))}catch{}}
 async function openTest(id,viewAnswers=false){
  const a=await rpc('bw_practice_open',{p_code:profile.code,p_assignment:id}),k='bw-practice:'+profile.id+':'+id,done=!!a.submitted_at,answers=done?a.answers:localGet(k,a.question_count);
  if(done&&!viewAnswers){const info=await rpc('bw_practice_get_report',{p_code:profile.code,p_assignment:id});show(head('Kết quả '+label,a.title+' · '+profile.class_name,button('back','← Danh sách')+button('view-pdf','Xem lại đề',true))+BWReports.summary(info.report,{duration:info.duration_seconds,submitted:info.submitted_at})+BWReports.table(info.report));BWReports.bind(app);bind('back',()=>run(studentHome));bind('view-pdf',()=>run(()=>openTest(id,true)));return}
  if(saveDraft)saveDraft();saveDraft=null;if(pdfUrl){URL.revokeObjectURL(pdfUrl);pdfUrl=null}
  if(a.chunks?.length){const buffers=a.chunks.map(chunk=>Uint8Array.from(atob(chunk),x=>x.charCodeAt(0)));pdfUrl=URL.createObjectURL(new Blob(buffers,{type:'application/pdf'}))}
  const src=pdfUrl||previewLink(a.pdf_link),audio=url(a.audio_link),driveAudio=audio&&/https:\/\/drive\.google\.com\/file\/d\//.test(audio);
  const startedKey=k+':started';let started=Date.now();if(!done){try{const saved=Number(localStorage.getItem(startedKey));if(saved>0&&saved<=Date.now())started=saved;else localStorage.setItem(startedKey,String(started))}catch{}}const groups=(a.unordered_groups||[]).map(g=>g.join('-')).join(', ');
  // Do not revoke the fresh object URL before appending the iframe.
  app.innerHTML=head(a.title,profile.class_name+' · '+a.question_count+' câu',button('back','← Danh sách'))+
  (audio?'<div class="w-panel practice-audio"><h2>Audio</h2>'+(driveAudio?'<iframe title="Audio" src="'+esc(previewLink(audio))+'" allow="autoplay"></iframe>':'<audio controls preload="metadata" src="'+esc(audio)+'"></audio>')+'<p><a href="'+esc(audio)+'" target="_blank" rel="noopener">Mở audio ở tab mới</a></p></div>':'')+
  '<div class="practice-grid"><section class="w-panel practice-doc"><div class="w-actions"><h2>Đề bài</h2>'+(src?'<a href="'+esc(src)+'" target="_blank" rel="noopener">Mở đề ở tab mới</a>':'')+'</div>'+(src?'<iframe title="Đề '+label+'" src="'+esc(src)+'" loading="eager"></iframe>':'<p>Không có file đề.</p>')+'</section><section class="w-panel practice-answer"><h2>'+(done?(a.score==null?'Đã nộp · Chờ chấm':'Kết quả: '+a.score+'/'+a.question_count):'Phiếu trả lời')+'</h2>'+(groups?'<p class="w-note">Nhóm '+esc(groups)+': điền từng lựa chọn vào một ô, thứ tự không quan trọng.</p>':'')+'<form id="answer-form"><p class="w-note" id="answer-count"></p><div class="practice-fields">'+answers.map((x,i)=>'<label><span>'+(i+1)+'</span><input data-q="'+i+'" aria-label="Câu '+(i+1)+'" maxlength="300" autocomplete="off" spellcheck="false" value="'+esc(x)+'" '+(done?'readonly':'')+'></label>').join('')+'</div>'+(done?'<p class="w-note">Đã nộp lúc '+esc(date(a.submitted_at))+'</p>':'<div class="w-actions"><button type="submit" class="primary">Nộp bài</button></div>')+'</form></section></div>';
  const count=()=>{$('answer-count').textContent='Đã trả lời '+answers.filter(x=>x.trim()).length+'/'+a.question_count+' câu'};
  count();bind('back',()=>run(studentHome));
  if(!done){
   const fields=[...app.querySelectorAll('[data-q]')];saveDraft=()=>localPut(k,answers);
   fields.forEach(input=>input.addEventListener('input',()=>{answers[Number(input.dataset.q)]=input.value;count();saveDraft?.()}));
   form('answer-form',async()=>{const blanks=answers.filter(x=>!x.trim()).length;if(!confirm(blanks?'Còn '+blanks+' câu trống. Vẫn nộp bài?':'Nộp bài? Sau khi nộp không sửa đáp án được.'))return;await rpc('bw_practice_submit_report',{p_code:profile.code,p_assignment:id,p_answers:answers,p_duration:Math.min(604800,Math.max(0,Math.round((Date.now()-started)/1000)))});saveDraft=null;try{localStorage.removeItem(k);localStorage.removeItem(startedKey)}catch{}await openTest(id);note('Đã nộp bài thành công.')});
  }
 }
 window.addEventListener('pagehide',()=>saveDraft?.());
 (async()=>{try{
  db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});const ses=must(await db.auth.getSession()).session;
  teacher=!!(ses&&must(await db.from('ev_admins').select('user_id').eq('user_id',ses.user.id).maybeSingle()));
  $('practice-'+skill).classList.add('active');$('practice-classes').hidden=!teacher;
  if(teacher){await teacherHome(true);if(params.get('create')==='1'&&classInfo)createTest()}else if(params.has('class')||params.get('mode')==='teacher'){location.replace('/hoc?login=teacher');}else await studentHome(true);
 }catch(e){note(e.message||String(e),true);show('<div class="w-panel">Không thể mở '+label+'. <a href="./">Về trang chủ</a></div>')}})();
})();


