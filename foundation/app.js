'use strict';
(()=>{
const B=window.BWClass, T=window.BWTeacher, esc=B.esc;
const $=id=>document.getElementById(id), app=$('app'), params=BWShort.params();
const pad=n=>String(n).padStart(2,'0');
const date=s=>new Date(s.length===10?s+'T05:00:00Z':s).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
const btn=(a,l,x='',primary=false,disabled=false)=>`<button type="button" data-act="${esc(a)}" data-x="${esc(x)}"${primary?' class="primary"':''}${disabled?' disabled':''}>${esc(l)}</button>`;
const flag=(text,style='')=>`<span class="flag ${style}">${esc(text)}</span>`;
const bar=(n,d)=>`<div class="track" role="progressbar" aria-label="Tiến độ" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${d}"><i style="width:${100*n/d}%"></i></div>`;
const actions=s=>`<div class="actions">${s}</div>`;
const box=s=>`<section class="panel stack">${s}</section>`;
const head=(label,buttons='')=>`<div class="head"><div><h1>Foundation</h1><small>${esc(label)}</small></div>${actions(buttons)}</div>`;
const row=(l,r)=>`<div class="row">${l}${r}</div>`;
const line=(l,r)=>`<div class="line">${row('<div>'+l+'</div>',r)}</div>`;
const fold=(label,body,open=false)=>`<details${open?' open':''}><summary>${esc(label)}</summary>${body}</details>`;
const titles={mark:'Nhận diện',order:'Xếp câu',gap:'Điền từ',fix:'Sửa lỗi',translate:'Dịch Việt – Anh',build:'Viết theo yêu cầu',free:'Tự viết'};
let db,lessons,profile,cls,home,person,run,unit,view,busy=false,timer,dirty=false,pending=Promise.resolve();
const isUnit=s=>/^u\d+$/.test(s);
const deepSlot=params.get('lesson')||'',deepActivity=params.get('activity')||'';
const publicSlot=s=>isUnit(s)&&+s.slice(1)>=1&&+s.slice(1)<=10?s:s==='test'?'test':s==='daily'||/^d:\d{4}-\d{2}-\d{2}$/.test(s)?'daily':'';
function foundationLink(slot,activity=''){return BWShort.foundationURL(cls?.id||profile?.class_id,slot,activity);}
function lessonURL(slot,activity=''){const safe=publicSlot(slot);if(safe)window.history.replaceState(null,'',foundationLink(safe,activity));}
function homeURL(){const u=BWShort.legacyURL('foundation.html');if(cls){u.searchParams.set('mode','teacher');u.searchParams.set('class',cls.id)}window.history.replaceState(null,'',u);}
async function restoreLesson(){
 if(!deepSlot)return;
 const slot=publicSlot(deepSlot);
 if(!slot){notice('Không tìm thấy bài Foundation này.');return;}
 if(cls){
  if(isUnit(slot)){study(+slot.slice(1));if(deepActivity==='practice'){unit=+slot.slice(1);run=await api('preview',{unit,form:1});showResult(true)}}
  else if(slot==='test'){unit=0;run=await api('preview',{unit,form:0});showResult(true)}
  return;
 }
 if(isUnit(slot)){
  const n=+slot.slice(1);
  study(n);
  if(deepActivity==='practice'){
   if(!unlocked(n)){notice('Hoàn thành các bài trước để mở bài tập này.');return;}
   await openRun('start',{slot});
  }
 }else if(slot==='daily'&&!completedTest(home.runs)){notice('Hoàn thành kiểm tra đầu vào trước khi luyện hằng ngày.');}
 else await openRun('start',{slot});
}

const title=n=>n===11?'Modal + động từ nguyên mẫu':lessons[n-1]?.title||'';
const label=s=>s==='test'?'Kiểm tra đầu vào':isUnit(s)?'Unit '+pad(+s.slice(1))+' · '+title(+s.slice(1)):s.startsWith('w:')?'Writing · '+title(+s.split(':')[2]):'Daily Practice · '+date(s.slice(2));
const unitOf=s=>s.startsWith('w:')?(+s.split(':')[2]===11?2:+s.split(':')[2]):isUnit(s)?+s.slice(1):0;
const latest=s=>home.runs.filter(r=>r.slot===s).sort((a,b)=>b.seq-a.seq)[0];
const completedTest=runs=>runs.filter(r=>r.slot==='test'&&r.finished).sort((a,b)=>b.seq-a.seq)[0];
const passed=n=>home.runs.some(r=>r.slot==='u'+n&&r.passed);
const unlocked=n=>home.upto>=n||!!latest('u'+n)||(n===1?!!completedTest(home.runs):passed(n-1));
const classOpts=()=>cls?{class:cls.id,...(person?{rid:person.id}:{})}:{};
async function api(action,data={}){
 return B.rpc(db,'bw_foundation',{p_action:action,p_code:profile?.code||'',p_data:{...classOpts(),...data}});
}
function notice(msg=''){
 $('notice').textContent=msg;$('notice').hidden=!msg;
 if(msg)$('notice').scrollIntoView({block:'nearest'});
}
function draw(name,html,top=true){
 view=name;app.innerHTML=html;
 if(top)window.scrollTo({top:0,behavior:'instant'});
}
async function act(fn){
 if(busy)return;
 busy=true;notice();app.setAttribute('aria-busy','true');
 try{await fn()}catch(e){notice(e.message||'Chưa kết nối được. Vui lòng thử lại.')}
 finally{busy=false;app.removeAttribute('aria-busy')}
}
const score=(g=[])=>g.filter(n=>n===1).length+'/'+g.length;
const groupSize=r=>r.slot==='test'?10:isUnit(r.slot)?5:0;
function breakdown(r){
 const k=groupSize(r),g=r.grades||[];
 return k?[0,1,2].map(i=>g.slice(i*k,(i+1)*k)):[g];
}
function result(r){
 if(!r.finished)return 'Đang làm · '+r.count+' câu';
 const g=r.grades.slice(0,isUnit(r.slot)?15:r.grades.length);
 return (isUnit(r.slot)?(r.passed?'Đạt · ':'Cần ôn · '):'')+score(g)+(g.includes(-2)?' tạm tính':'');
}
function history(runs,teacher=false){
 return runs.map(r=>line(`${esc(label(r.slot))}${r.previous_test?' · Đề cũ':''} · Lượt ${r.seq}<small>${date(r.finished||r.updated)} · ${esc(result(r))}${r.grades?.some(g=>g<0)?' · Có câu cần duyệt':''}</small>`,
   teacher&&!r.finished?'':btn('read',r.finished?'Xem bài':'Tiếp tục',r.id))).join('')||'<p>Chưa có lượt học.</p>';
}
function errors(runs,tags){
 const groups=lessons.map((l,i)=>({n:i+1,all:0,miss:0,recent:[],open:0,writing:0,last:null}));
 for(const r of runs){
   if(!r.finished)continue;
   r.grades.forEach((g,i)=>{
     const a=groups[r.units[i]-1];
     if(g<0){a.open++;a.last??=r.id;return}
     const missed=g===0||r.assisted.includes(i);
     a.all++;a.miss+=+missed;
     if(missed)a.last??=r.id;
     if(a.recent.length<10)a.recent.push(+missed);
   });
 }
 for(const t of tags)groups[t.topic===11?1:t.topic-1].writing+=t.total;
 for(const a of groups)a.rate=a.recent.length?a.recent.reduce((x,y)=>x+y,0)/a.recent.length:0;
 return groups.filter(a=>a.miss||a.open||a.writing).sort((a,b)=>b.rate-a.rate||b.writing-a.writing||b.miss-a.miss);
}
function notebook(runs,tags,group=false){
 const list=errors(runs,tags);
 return `<div class="stack"><p class="sub">Lỗi gồm câu sai, bỏ qua hoặc cần sửa sau lần kiểm tra đầu. Câu chờ duyệt được tách riêng. ${group?'':'Tỷ lệ gần đây tính trên tối đa 10 câu đã chấm mỗi chủ điểm.'}</p><div>${list.map(a=>line(`<strong>${pad(a.n)} · ${esc(title(a.n))}</strong>
 <small>${a.miss}/${a.all} câu cần sửa${!group&&a.all?' · Gần đây '+Math.round(100*a.rate)+'%':''} · ${a.open} chờ duyệt · ${a.writing} lỗi Writing</small>`,
 group?'':actions((a.last?btn('read','Xem bài',a.last):'')+(!cls?btn('study','Ôn lý thuyết',a.n):'')))).join('')||'Chưa ghi nhận lỗi.'}</div></div>`;
}
function studentHome(){
 const placement=latest('test'),test=completedTest(home.runs)||placement,done=lessons.filter((_,i)=>passed(i+1)).length;
 let next=lessons.findIndex((_,i)=>unlocked(i+1)&&!passed(i+1))+1;
 const draft=home.runs.find(r=>!r.finished&&isUnit(r.slot));
 if(draft)next=unitOf(draft.slot);
 const today=latest('d:'+home.today),due=home.due.filter(t=>t.d<=home.today);
 const entry=!test?.finished,focus=entry?test:latest('u'+next);
 const heading=entry?'Kiểm tra đầu vào':next?label('u'+next):'Đã hoàn thành 10 Unit';
 const info=entry?'30 câu gồm 10 câu nhận diện và điền từ, 10 câu sửa lỗi, 10 câu tự viết. Làm bài trước khi xem đáp án.':next?lessons[next-1].goal:'Tiếp tục ôn lại các chủ điểm em còn hay nhầm.';
 const mainBtn=entry?btn('start',test?'Làm tiếp · '+test.count+'/30':'Bắt đầu kiểm tra','test',true):
  next?btn('study',focus?.finished?'Ôn và làm lại':focus?'Tiếp tục học':'Vào bài học',next,true):btn('start','Ôn hôm nay','daily',true);
 const newTest=test?.previous_test&&test.finished?
   (placement.finished?btn('retry','Làm đề đầu vào mới','test'):btn('start','Tiếp tục đề mới · '+placement.count+'/30','test')):'';
 const path=lessons.map((l,i)=>{
   const n=i+1,r=latest('u'+n),access=unlocked(n),ok=passed(n);
   const state=ok?'Đã đạt':r?result(r):!access?(n===1?'Hoàn tất đầu vào':'Đạt Unit '+pad(i)+' để mở'):n===next?'Bài tiếp theo':'Đã mở';
   return `<button type="button" class="tile ${ok?'done':n===next?'active':''}" data-act="study" data-x="${n}" ${access?'':'disabled'}><span class="digit">${pad(n)}</span><span><strong>${esc(l.title)}</strong><small>${esc(state)}</small></span><span class="step" aria-hidden="true">${ok?'✓':access?'→':''}</span></button>`;
 }).join('');
 const writing=home.tags.map(t=>{const r=latest(t.slot);return line(`${esc(title(t.topic))} · ${date(t.dt)}<small>${t.total} lỗi đã gắn nhãn · ${r?esc(result(r)):'5 câu bổ trợ'}</small>`,actions(btn('study','Ôn bài',unitOf(t.slot))+btn('start',r?.finished?'Xem kết quả':r?'Làm tiếp':'Luyện 5 câu',t.slot,true)))}).join('');
 draw('home',head(profile.class_name+' · '+profile.name,btn('switch','Đổi học sinh'))+`<div class="stack">
 <section class="panel hero"><div class="focus"><div class="meta">Ngữ pháp và cấu trúc câu</div><h2 class="lead">${esc(heading)}</h2><p>${esc(info)}</p>${actions(mainBtn+(test?.finished?btn('read',(test.previous_test?'Đề cũ · ':'Đầu vào · ')+result(test),test.id):'')+newTest)}</div>
 <div class="side stack"><div>${row('<strong>Tiến độ</strong>',flag(done+'/10 Unit'))}${bar(done,10)}</div>
 ${entry?'<p class="sub">Bài đầu vào dùng để xác định phần cần ôn. Nộp đủ bài là mở được Unit 01, không yêu cầu điểm tối thiểu.</p>':
 `<div><strong>Daily Practice · 10 câu</strong><p class="sub">${today?.finished?result(today):due.length?'Đến hạn ôn Unit '+due.map(t=>pad(t.u)).join(', '):home.due.length?'Lượt ôn tiếp theo '+date(home.due[0].d):'Ưu tiên những phần em cần luyện thêm.'}</p></div>${btn('start',today?.finished?'Xem bài hôm nay':today?'Làm tiếp':'Luyện hôm nay','daily')}`}</div></section>
 ${writing?fold('Bài ôn từ Writing · '+home.tags.filter(t=>!latest(t.slot)?.finished).length+' bài chưa xong',writing,true):''}
 ${box(row('<h2>Lộ trình học</h2>',flag('10 Unit'))+'<div class="path">'+path+'</div>')}
 ${fold('Sổ lỗi cá nhân',notebook(home.runs,home.tags))}
 ${fold('Lịch sử làm bài',history(home.runs))}
 ${home.due.length?fold('Lịch ôn sau 1, 3, 7 và 14 ngày',home.due.map(t=>line(esc(label('u'+t.u)),flag(t.d<=home.today?'Đến hạn':date(t.d)))).join('')):''}
 </div>`);
}
async function dashboard(){
 clearTimeout(timer);const [fresh]=await Promise.all([api(cls?'class':'home'),lessons?null:loadLessons()]);
 run=null;person=null;home=fresh;
 if(cls)teacherHome();else studentHome();
 homeURL();
}
function study(n){
 if(!Number.isInteger(n)||n<1||n>lessons.length)throw Error('Không tìm thấy Unit.');
 unit=n;lessonURL('u'+n);
 const l=lessons[n-1],r=latest('u'+n),canStart=unlocked(n),review=!cls&&!canStart;
 const segments=l.parts.map(([part,role],i)=>`<button type="button" aria-pressed="${i===0}" data-act="part" data-x="${i}">${esc(part)}<small>${esc(role)}</small></button>`).join('');
 const footer=cls?actions(btn('preview','Xem bộ A',1,true)+btn('preview','Xem bộ B',2)):review?'<p>Em có thể xem lại lý thuyết. Hoàn thành bài trước để mở bài tập.</p>':
  actions((r?.finished?btn('read','Xem bài gần nhất',r.id):'')+btn(r?.finished?'retry':'start',r?.finished?'Luyện bộ khác':r?'Làm tiếp · '+r.count+'/18':'Bắt đầu luyện tập','u'+n,true));
 draw('study',head('Unit '+pad(n)+' · Lý thuyết',btn('home','← Lộ trình')+btn('share','Sao chép link','u'+n))+`<div class="lesson stack">${box(`<h2>${esc(l.title)}</h2><p>${esc(l.goal)}</p>
 <div class="plain stack"><strong>Chọn từng cụm để xem chức năng</strong><div class="parts tokens">${segments}</div><div class="hint" id="meaning" role="status">${esc(l.parts[0][2])}</div></div>
 <ol>${l.rules.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>
 <div class="hint wrong"><strong>Lỗi thường gặp</strong><br>${esc(l.common)}</div>`)}
 ${box(`<h3>${n===10?'Kiểm tra tổng hợp':'Luyện tập · 15–20 phút'}</h3>
 <p>Nhận diện, xếp câu và điền từ · Sửa lỗi · Dịch và viết theo yêu cầu. Mỗi nhóm cần đúng ít nhất 4/5. Cuối bài, viết thêm 3 câu để giáo viên nhận xét riêng.</p>
 <p class="sub">${n===10?'Bài kiểm tra chỉ hiện đáp án sau khi nộp.':'Khi luyện tập, em có thể kiểm tra trước khi nộp. Hệ thống ghi nhận cả lần thử đầu tiên.'}</p>${footer}`)}</div>`);
}
function teacherHome(){
 const all=home.roster,finished=new Set(home.runs.filter(r=>r.slot==='test'&&r.finished).map(r=>r.rid)).size;
 const rows=all.map(p=>{
   const runs=home.runs.filter(r=>r.rid===p.id),placement=completedTest(runs),g=placement?.grades;
   const done=new Set(runs.filter(r=>r.passed).map(r=>r.slot)).size;
   const counts=runs.reduce((sum,r)=>sum+(r.grades?.filter(x=>x<0).length||0),0);
   const scoreCols=[0,10,20].map(n=>'<td>'+(g?score(g.slice(n,n+10)):'—')+'</td>').join('');
   return `<tr><td><button type="button" data-act="person" data-x="${p.id}">${esc(p.name)}</button></td><td>${g?score(g)+(g.includes(-2)?'*':'')+(placement.previous_test?' · Đề cũ':''):runs.some(r=>r.slot==='test')?'Đang làm':'Chưa làm'}</td>${scoreCols}<td>${done}/10</td><td>${counts}</td></tr>`;
 }).join('');
 draw('teacher',head(cls.name+' · Giáo viên',btn('class','← Lớp học')+btn('home','Làm mới'))+`<div class="stack">${box(
 row('<h2>Bài đầu vào</h2>',flag(finished+'/'+all.length+' đã nộp'))+
 '<div class="tablewrap"><table><thead><tr><th>Học sinh</th><th>Đầu vào</th><th>Nhận diện</th><th>Sửa lỗi</th><th>Tự viết</th><th>Đạt Unit</th><th>Chờ duyệt</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
 '<p class="sub">Điểm đầu vào lấy từ lượt nộp gần nhất. Bấm tên để xem từng lượt, duyệt câu hoặc mở khóa. * Điểm tạm tính khi còn câu khác mẫu. Cột chờ duyệt bao gồm phần viết tự do của mọi lượt.</p>')}
 ${fold('Lỗi theo chủ điểm của lớp',notebook(home.runs,home.tags,true),true)}
 ${fold('Xem nội dung và đáp án',line('Đầu vào · 30 câu',btn('preview','Xem đề',0))+lessons.map((l,i)=>line(esc(label('u'+(i+1))),btn('study','Xem Unit',i+1))).join(''))}</div>`);
}
function detail(id){
 person=home.roster.find(p=>p.id===id);
 const runs=home.runs.filter(r=>r.rid===id),tags=home.tags.filter(t=>t.rid===id);
 draw('detail',head(cls.name+' · '+person.name,btn('home','← Danh sách'))+`<div class="stack">
 ${box('<h2>Tiến độ và bài làm</h2><div>'+history(runs,true)+'</div>')}
 ${fold('Sổ lỗi và bài Writing',notebook(runs,tags)+tags.map(t=>line(esc(title(t.topic))+' · '+date(t.dt),flag(t.total+' lỗi Writing'))).join(''))}
 ${box(`<h3>Mở khóa riêng</h3><p class="sub">Cho phép học đến Unit đã chọn. Thao tác này giữ nguyên kết quả và các bài học sinh đã mở.</p>
 <label>Quyền truy cập<select id="upto">${Array.from({length:11},(_,n)=>`<option value="${n}" ${n===person.upto?'selected':''}>${n?'Mở đến Unit '+pad(n):'Theo tiến độ bình thường'}</option>`).join('')}</select></label>
 ${actions(btn('unlock','Lưu quyền học',id,true)+flag('Đã mở riêng đến '+(person.upto?pad(person.upto):'—'))) }`)}</div>`);
}

// A draft belongs to one roster and attempt. The DB rejects stale writes from a second device.
const localKey=r=>'bw-fdn-v1:'+r.rid+':'+r.id;
function localDraft(){
 if(!run||run.finished||cls)return;
 try{localStorage.setItem(localKey(run),JSON.stringify({rev:run.rev,pos:run.pos,answers:run.answers}))}catch{}
}
function status(t){const el=$('saving');if(el&&el.textContent!==t)el.textContent=t}
function changed(){
 dirty=true;localDraft();status('Đang lưu…');clearTimeout(timer);
 timer=setTimeout(()=>persist('save').catch(e=>status('Chưa đồng bộ · '+e.message)),800);
}
function persist(type){
 clearTimeout(timer);
 const r=run;
 const job=async()=>{
   if(r!==run||r.finished||(!dirty&&type==='save'))return;
   const data={id:r.id,rev:r.rev,pos:r.pos,answers:r.answers.slice()};
   const reply=await api(type,data);
   if(run!==r)return;
   r.rev=reply.rev;
   dirty=r.pos!==data.pos||r.answers.some((v,i)=>v!==data.answers[i]);
   if(!dirty)try{localStorage.removeItem(localKey(r))}catch{}
   else localDraft();
   if(type==='submit'){dirty=false;run=reply;showResult();return}
   if(!dirty)status('Đã lưu tiến độ');
   if(type==='check'&&!dirty){
     const feed=$('feedback');
     feed.className='hint '+(reply.score===1?'good':reply.score===0?'wrong':'pending');
     feed.textContent=reply.score===1?'Đúng. '+(reply.why||''):reply.score===0?
       'Chưa đúng. Hãy đọc lại cả câu và thử lại.':'Câu của em khác đáp án mẫu. Em có thể tự sửa hoặc giữ lại để giáo viên duyệt sau khi nộp.';
   }
 };
 const op=pending.then(job);pending=op.catch(()=>{});return op;
}
async function openRun(action,data){
 const r=await api(action,data);
 if(!r?.questions?.length)throw Error('Chưa có đề cho mục này.');
 run=r;dirty=false;
 if(!cls)lessonURL(run.slot,'practice');
 if(run.finished||cls)return showResult();
 run.answers=run.questions.map((_,i)=>run.answers[i]||'');
 try{
  const draft=JSON.parse(localStorage.getItem(localKey(run)));
  if(draft?.rev===run.rev&&Number.isInteger(draft.pos)&&draft.pos>=0&&draft.pos<run.questions.length&&draft.answers?.length===run.answers.length&&draft.answers.every(a=>typeof a==='string')){
    run.answers=draft.answers;run.pos=draft.pos;changed();
  }
 }catch{}
 question();
}
function section(r,i){
 const n=groupSize(r);
 return !n?titles[r.questions[i].kind]:['Nhận diện và vận dụng','Tìm và sửa lỗi','Dịch và viết câu','Viết tự do'][Math.floor(i/n)];
}
function instruction(q){
 return ({
 mark:'Chọn đủ các từ theo yêu cầu. Bấm lại một từ để bỏ chọn.',
 order:'Bấm từng cụm để xếp câu. Bấm lại để trả cụm về. Không cần thêm dấu câu.',
 gap:'Chỉ nhập phần còn thiếu vào ô trả lời.',
 fix:'Tự tìm lỗi và viết lại câu đúng. Giữ nguyên ý và chỉ thay đổi những gì cần thiết.',
 translate:'Dịch sang tiếng Anh bằng một câu hoàn chỉnh, giữ đủ ý.',
 build:'Viết một câu tiếng Anh hoàn chỉnh theo yêu cầu.',
 free:'Viết câu của riêng em. Giáo viên sẽ xem và nhận xét sau khi nộp.'
 })[q.kind];
}
function question(top=true){
 const i=run.pos,q=run.questions[i],ans=run.answers[i],num=run.questions.length,free=q.kind==='free',input=q.parts?'<div id="pieces" class="stack"></div>':
 `<label class="stack"><span>${q.kind==='fix'?'Câu em sửa':'Câu trả lời của em'}</span><textarea id="response" maxlength="500" rows="${q.kind==='gap'?1:3}" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" placeholder="${q.kind==='gap'?'Điền từ…':q.kind==='fix'?'Viết lại câu đã sửa…':'Nhập tiếng Anh…'}">${esc(ans==='?'?'':ans)}</textarea></label>`;
 const allow=run.slot!=='test'&&run.slot!=='u10'&&!free;
 const total=run.answers.filter(Boolean).length;
 const prior=free&&i>15?'<div class="hint"><small>Câu em vừa viết</small><p>'+run.answers.slice(15,i).filter(Boolean).map(esc).join(' ')+'</p></div>':'';
 const controls=btn('jump','← Trước',i-1,false,!i)+(!free?btn('skip',ans==='?'?'Trả lời lại':'Chưa biết'):'')+(allow?btn('check','Kiểm tra'):'')+
 (i<num-1?btn('jump','Tiếp →',i+1,true):btn('finish','Nộp bài','',true));
 draw('exercise',head(label(run.slot),btn('home','Lưu và thoát'))+`<div class="exercise">
 <section class="panel stack">
 ${row(flag('Câu '+(i+1)+' / '+num),'<strong>'+esc(section(run,i))+'</strong>')}
 <div class="plain stack">
 <div class="meta">${esc(titles[q.kind])}</div><h2 class="prompt">${esc(q.prompt)}</h2><p class="sub">${esc(instruction(q))}</p>
 ${prior}${input}<div id="feedback" class="hint" role="status">${ans==='?'?'Đã chọn chưa biết. Em có thể quay lại trước khi nộp.':''}</div>
 </div>
 ${actions(controls)}
 <div id="saving" class="sub status" role="status">${dirty?'Đang lưu…':'Đã lưu tiến độ'}</div>
 </section><aside class="panel stack sidepanel"><div><strong id="progress">Đã trả lời ${total}/${num}</strong><div id="meter">${bar(total,num)}</div></div>
 <div class="navgrid">${run.questions.map((_,j)=>`<button type="button" data-act="jump" data-x="${j}" aria-label="Câu ${j+1}">${j+1}</button>`).join('')}</div>
 <p class="sub">Xanh lá · đã làm<br>Cam · chưa biết<br>Trắng · còn trống</p>
 ${btn('finish','Nộp bài','',false)}</aside></div>`,top);
 if(q.parts)pieces(q);
 if($('response'))$('response').oninput=e=>answer(e.target.value);
 refreshNav();
}
function refreshNav(){
 const total=run.answers.filter(v=>v.trim()).length;
 $('progress').textContent='Đã trả lời '+total+'/'+run.questions.length;
 $('meter').innerHTML=bar(total,run.questions.length);
 app.querySelectorAll('.navgrid button').forEach((el,i)=>{
   const state=i===run.pos?'current':run.answers[i]==='?'?'skipped':run.answers[i].trim()?'answered':'';
   el.className=state;
   el.setAttribute('aria-label','Câu '+(i+1)+' · '+({current:'đang chọn',skipped:'chưa biết',answered:'đã làm'}[state]||'trống'));
 });
}
function answer(v){
 const answered=!!run.answers[run.pos].trim();
 run.answers[run.pos]=v;
 if($('feedback').textContent)$('feedback').textContent='';
 if(answered!==!!v.trim())refreshNav();
 changed();
}
function selectedPieces(q){
 let rest=run.answers[run.pos].trim(),indices=[];
 while(rest){
  const idx=q.parts.findIndex((w,k)=>!indices.includes(k)&&(rest===w||rest.startsWith(w+' ')));
  if(idx<0)break;
  indices.push(idx);rest=rest.slice(q.parts[idx].length).trim();
 }
 return indices;
}
function pieces(q){
 const selected=selectedPieces(q),order=q.kind==='order';
 const token=(k,pressed=false)=>`<button type="button" data-act="piece" data-x="${k}" aria-pressed="${pressed}">${esc(q.parts[k])}</button>`;
 $('pieces').innerHTML=(order?`<div class="tray tokens">${selected.map(k=>token(k,true)).join('')||'<small>Câu của em</small>'}</div>`:'')+
 `<div class="tokens">${q.parts.map((w,k)=>order&&selected.includes(k)?'':token(k,selected.includes(k))).join('')}</div>`;
}
function togglePiece(k){
 const q=run.questions[run.pos],selected=selectedPieces(q);
 if(selected.includes(k))selected.splice(selected.indexOf(k),1);else selected.push(k);
 if(q.kind==='mark')selected.sort((a,b)=>a-b);
 answer(selected.map(n=>q.parts[n]).join(' '));pieces(q);
}
function move(n){
 if(n<0||n>=run.questions.length)return;
 run.pos=n;changed();question();
}
async function finish(){
 const empty=run.answers.findIndex((a,i)=>!a.trim()||(run.questions[i].kind==='free'&&!/[a-z] +[a-z]/i.test(a.trim())));
 if(empty!==-1){move(empty);$('feedback').textContent=run.questions[empty].kind==='free'?'Viết một câu tiếng Anh hoàn chỉnh trước khi nộp.':'Còn câu trống. Em có thể chọn “Chưa biết” nếu cần.';return}
 const count=run.answers.filter(x=>x==='?').length;
 if(!confirm('Nộp '+run.answers.length+' câu'+(count?' (có '+count+' câu chưa biết)':'')+'? Sau khi nộp em không thể thay đổi câu trả lời của lượt này.'))return;
 const field=$('response');if(field)field.readOnly=true;
 try{await persist('submit')}finally{if(field)field.readOnly=false}
}
function previewTitle(){return unit?label('u'+unit):'Kiểm tra đầu vào'}
const verdict=(g)=>g===1?flag('Đúng','good'):g===-1?flag('Chờ nhận xét','pending'):g===-2?flag('Khác mẫu · Chờ duyệt','pending'):flag('Cần sửa','wrong');
function reviewItem(q,i,preview){
 const g=run.grades?.[i],a=run.answers?.[i],note=run.notes?.[i],first=run.checked?.[i];
 const controls=cls&&!preview&&run.finished?`<div class="gradeRow"><input type="text" aria-label="Nhận xét câu ${i+1}" placeholder="Nhận xét cho học sinh" maxlength="800" value="${esc(note||'')}" id="note${i}">${actions(btn('correct','Đúng',i)+btn('incorrect','Cần sửa',i))}</div>`:'';
 return `<article class="plain stack" id="q${i}">${row('<strong>Câu '+(i+1)+' · '+esc(titles[q.kind])+'</strong>',preview?flag('Unit '+pad(q.unit)):verdict(g))}
 <p>${esc(q.prompt)}</p>${q.parts?'<p class="sub">'+q.parts.map(esc).join(q.kind==='mark'?' ':' / ')+'</p>':''}
 ${preview?'':(first&&first.answer!==a?'<small>Thử lần đầu · '+esc(first.answer)+'</small>':'')+'<div class="answerline">'+esc(a==='?'?'Chưa biết':a||'Chưa trả lời')+'</div>'}
 ${q.model&&(preview||g!==1)?'<p><strong>Câu mẫu</strong> · '+esc(q.model)+'</p>':''}
 ${q.why&&q.kind!=='free'?'<p class="sub">'+esc(q.why)+'</p>':''}
 ${note?'<div class="hint"><strong>Giáo viên</strong> · '+esc(note)+'</div>':''}
 ${controls}</article>`;
}
function showResult(preview=false,stay=false){
 if(preview)lessonURL(unit?'u'+unit:'test','practice');
 const r=run,group=groupSize(r),isTest=r.slot==='test',isLesson=isUnit(r.slot),groups=breakdown(r);
 const pendingN=r.grades?.filter(g=>g===-2).length||0,freeN=r.grades?.filter(g=>g===-1).length||0;
 const back=btn(person?'back-person':preview&&unit?'study':'home',person?'← Học sinh':preview&&unit?'← Unit':'← Lộ trình',unit);
 const groupInfo=groups.map((g,i)=>flag((group?['Nhận diện','Sửa lỗi','Tự viết có kiểm soát'][i]:'Kết quả')+' · '+score(g),isLesson?(g.filter(s=>s===1).length>=4?'good':'pending'):'')).join('');
 let summary='';
 if(!preview){
   const topicSet=Array.from(new Set(r.questions.filter((q,i)=>r.grades[i]!==1&&q.kind!=='free').map(q=>q.unit)));
   const focus=isTest&&topicSet.length?'<p>Chủ điểm cần xem lại hoặc chờ đối chiếu</p>'+actions(topicSet.map(n=>cls?flag(title(n)):btn('study',pad(n)+' · '+title(n),n)).join('')):'';
   const next=unitOf(r.slot)+1;
   summary=box(`<h2>${esc(result(r))}</h2><div class="pills">${groupInfo}</div>
   ${pendingN?'<p>'+pendingN+' câu khác mẫu đang chờ giáo viên duyệt. Điểm hiện chỉ tính các câu đã được xác nhận đúng.</p>':''}
   ${freeN?'<p>'+freeN+' câu viết tự do chờ nhận xét riêng, không tính vào ngưỡng 4/5.</p>':''}
   ${isLesson&&!r.passed?'<p>Để đạt Unit, mỗi nhóm cần ít nhất 4/5. Em có thể xem lại phần chưa đạt và thử bộ câu khác.</p>':''}
   ${focus}
   ${cls?actions(btn('filter','Chỉ xem câu chờ duyệt')+btn('all','Xem tất cả')):
   actions((isTest?btn('lesson-next','Vào Unit 01',1,true):isLesson?btn('lesson-next','Ôn lý thuyết',next-1)+
   (r.passed&&next<=10?btn('lesson-next','Unit '+pad(next)+' →',next,true):btn('retry','Luyện bộ khác',r.slot,true)):'')+btn('home','Về lộ trình'))}`);
 }
 draw(preview?'preview':'review',head((preview?'Xem đề · '+previewTitle():(person?person.name+' · ':'')+label(r.slot)),back+(preview?btn('share','Sao chép link',unit?'u'+unit:'test'):''))+
 `<div class="stack">${summary}<div id="review-list" class="stack">${r.questions.map((q,i)=>reviewItem(q,i,preview)).join('')}</div>${box(actions(back))}</div>`,!stay);
}
async function grade(i,score){
 const note=$('note'+i).value;
 const y=window.scrollY,prev=run;
 const saved=await api('grade',{id:run.id,rev:run.rev,pos:i,note,score});
 const other=Array.from(app.querySelectorAll('.gradeRow input')).filter(e=>e.id!=='note'+i).map(e=>[e.id,e.value]);
 const filtered=app.querySelector('#review-list>article[hidden]');
 run=saved;
 const summary=home.runs.find(r=>r.id===prev.id);
 if(summary){summary.grades=saved.grades;summary.passed=saved.passed}
 showResult(false,true);
 for(const [id,v] of other)if($(id))$(id).value=v;
 if(filtered&&saved.grades.some(g=>g<0))filterReview(true);
 window.scrollTo(0,y);
}
function filterReview(only){
 app.querySelectorAll('#review-list>article').forEach((el,i)=>el.hidden=only&&run.grades[i]>=0);
 if(only&&!run.grades.some(g=>g<0))notice('Đã duyệt hết các câu trong bài này.');
}
async function login(switching=false){
 if(switching)B.clear();
 profile=null;run=null;
 if(!deepSlot&&!params.has('topic')&&!B.linkClass()){location.replace('/hoc');return;}
 await B.login(db,app,async p=>{
   if(!p.active||!B.foundationAllowed(p)||!B.matchesLinkClass(p)){notice('Foundation chỉ mở cho IELTS 13. Hãy chọn đúng lớp.');return;}
   profile=p;await dashboard();await restoreLesson();
   if(!deepSlot&&params.has('topic')){const match=home.tags.find(t=>t.slot==='w:'+params.get('work')+':'+params.get('topic'));if(match)await openRun('start',{slot:match.slot});}
 },notice,B.get());
}
async function loadLessons(){
 const response=await fetch('foundation/lessons.json?v=1');
 if(!response.ok)throw Error('Không tải được bài học.');
 lessons=await response.json();
}
async function school(){
 if(!window.supabase)throw Error('Không tải được kết nối. Vui lòng tải lại trang.');
 const cfg=window.VOCAB_CONFIG;
 db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});
 const session=await db.auth.getSession();
 const auth=session.data?.session;
 if(auth){
   const admin=await db.from('ev_admins').select('user_id').eq('user_id',auth.user.id).maybeSingle();
   if(admin.error)throw admin.error;
   if(admin.data){
     cls=await T.selected(db,params.get('class')||params.get('studentClass'));
     if(!cls)return;
     if(!B.foundationAllowed(cls)){location.replace(T.links(cls.id).overview);return;}
     T.mount(db,cls,'foundation');await dashboard();await restoreLesson();return;
   }
 }
 if(params.has('class')||params.get('mode')==='teacher'){location.replace('/hoc?login=teacher');return}
 if(B.get()?.code){
   try{profile=await B.profile(db)}catch(e){if(!/mã cá nhân/i.test(e.message))throw e}
 }
 if(!profile?.active||!B.foundationAllowed(profile)||!B.matchesLinkClass(profile)){await login();return}
 await dashboard();await restoreLesson();
 if(!deepSlot&&params.has('topic')){
   const match=home.tags.find(t=>t.slot==='w:'+params.get('work')+':'+params.get('topic'));
   if(match)await openRun('start',{slot:match.slot});
 }
}
async function dispatch(a,x,el){
 switch(a){
 case 'reload':location.reload();break;
 case 'class':location.href=T.links(cls.id).overview;break;
 case 'switch':await login(true);break;
 case 'share':if(await B.copyLink(foundationLink(x,view==='preview'?'practice':'')))notice('Đã sao chép link bài.');break;
 case 'home':if(view==='exercise')await persist('save');await dashboard();break;
 case 'study':if(view==='review'&&!cls)await dashboard();study(+x);break;
 case 'lesson-next':await dashboard();study(+x);break;
 case 'part':
  app.querySelectorAll('[data-act="part"]').forEach(e=>e.setAttribute('aria-pressed',String(el===e)));
  $('meaning').textContent=lessons[unit-1].parts[+x][2];break;
 case 'retry':case 'start':await openRun('start',{slot:x,again:a==='retry'});break;
 case 'read':await openRun(cls?'inspect':'read',{id:x});break;
 case 'jump':move(+x);break;
 case 'piece':togglePiece(+x);break;
 case 'skip':{
   const i=run.pos;
   if(run.answers[i]==='?'){answer('');question(false);break}
   answer('?');if(i<run.questions.length-1)move(i+1);else question(false);break;
 }
 case 'check':{
   if(!run.answers[run.pos]?.trim()||run.answers[run.pos]==='?'){$('feedback').textContent='Nhập hoặc chọn câu trả lời trước.';break}
   await persist('check');break;
 }
 case 'finish':await finish();break;
 case 'person':detail(x);break;
 case 'back-person':detail(person.id);break;
 case 'unlock':{
  const upto=+$('upto').value;
  await api('unlock',{upto});person.upto=upto;detail(person.id);
  $('upto').scrollIntoView({block:'nearest'});break;
 }
 case 'preview':if(!+x)unit=0;run=await api('preview',{unit,form:+x});showResult(true);break;
 case 'correct':case 'incorrect':await grade(+x,+(a==='correct'));break;
 case 'filter':case 'all':filterReview(a==='filter');break;
 }
}
app.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(el&&!el.disabled)act(()=>dispatch(el.dataset.act,el.dataset.x,el));
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('pagehide',()=>{if(dirty)localDraft()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&dirty&&view==='exercise')persist('save').catch(()=>{});
 if(!document.hidden&&profile&&B.get()?.code!==profile.code)location.reload();
});
act(async()=>{try{await school()}catch(e){
 draw('error',head('Chưa thể vào bài')+box(actions(btn('reload','Tải lại')+(!cls?btn('switch','Đổi học sinh'):''))));throw e
}});
})();

