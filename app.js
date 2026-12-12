'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
const key=v=>clean(v).toLocaleLowerCase('vi');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const state={admin:false,decks:[],words:[],deck:null,screen:'study',learner:'',session:null,studyWords:[],index:0,seen:new Set(),flipped:false,quiz:[],answers:[],question:0,result:null,reportDate:today(),reportDeck:'',reports:[],reportRows:[]};
const cfg=window.VOCAB_CONFIG||{};
const icons={
  edit:'<svg class="icon" viewBox="0 0 24 24"><path d="m15 5 4 4M4 20l4-1 12-12-4-4L4 15z"/></svg>',
  trash:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg>',
  audio:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 9h4l4-4v14l-4-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>'
};
let db, busy=false, modalAction=null, generation=0;
// Save only the active learner's session; never store teacher credentials.
let classProfile=null,reportClasses=[],reportRoster=[],reportClass='',assignedReportDecks=[];
let progressKey='vocab-class-learner-v2';
const B=window.BWClass;
async function loadClassProfile(){try{classProfile=await B.profile(db);if(classProfile?.active){B.save(classProfile);progressKey='vocab-class-learner-v3:'+classProfile.id;}else classProfile=null;}catch(e){classProfile=null;}}
function studentClassLogin(){B.login(db,$('app'),async p=>{classProfile=p.active?p:null;if(!classProfile){notice('Lớp hoặc học sinh đã bị ẩn.');return;}progressKey='vocab-class-learner-v3:'+p.id;state.deck=null;state.learner=p.name;await navigate('study',false);},notice);}
let timeState={study:0,quiz:0,created:0}, tickAt=performance.now(), wasCounting=false, syncing=false, timeAvailable=true, reportTimeAvailable=true;
function tick(){
  const now=performance.now(), delta=Math.max(0,Math.min(5,(now-tickAt)/1000));
  if(wasCounting&&state.session){
    if(state.screen==='cards')timeState.study+=delta;
    if(state.screen==='quiz')timeState.quiz+=delta;
  }
  tickAt=now;wasCounting=!document.hidden&&!busy&&['cards','quiz'].includes(state.screen);
}
function readProgress(){
  try{
    const p=JSON.parse(localStorage.getItem(progressKey)||'null');
    if(!p)return null;
    if(!p.session||!p.deck||!p.learner||!p.time||!Number.isFinite(p.time.created)||Date.now()-p.time.created>=86400000||
       !['cards','quiz','score'].includes(p.screen)||!Array.isArray(p.studyWords)||!p.studyWords.length||
       !Number.isInteger(p.index)||p.index<0||p.index>=p.studyWords.length||
       !Array.isArray(p.seen)||!Array.isArray(p.quiz)||!Array.isArray(p.answers)||
       (p.screen==='quiz'&&(p.quiz.length!==15||p.answers.length!==15||!Number.isInteger(p.question)||p.question<0||p.question>14))||
       (p.screen==='score'&&typeof p.result?.score!=='number')){
      localStorage.removeItem(progressKey);return null;
    }
    return p;
  }catch{return null;}
}
function clearProgress(session){
  try{const p=readProgress();if(!session||p?.session===session)localStorage.removeItem(progressKey);}catch{}
}
function saveProgress(){
  if(!state.session||!['cards','quiz','score'].includes(state.screen))return;
  if(state.screen==='score'&&state.result?.score>=10){clearProgress(state.session);return;}
  try{localStorage.setItem(progressKey,JSON.stringify({screen:state.screen,deck:state.deck,learner:state.learner,session:state.session,studyWords:state.studyWords,index:state.index,seen:[...state.seen],flipped:state.flipped,quiz:state.quiz,answers:state.answers,question:state.question,result:state.result,time:timeState}));}catch{}
}
function resumeProgress(p){
  if(!deckOf(p.deck)?.published){notice('Bộ từ không còn mở. Hãy chọn bộ khác.');return;}
  Object.assign(state,{deck:p.deck,learner:p.learner,session:p.session,studyWords:p.studyWords,index:p.index,seen:new Set(p.seen),flipped:p.flipped,quiz:p.quiz,answers:p.answers,question:p.question,result:p.result});
  timeState={study:Math.max(0,Number(p.time.study)||0),quiz:Math.max(0,Number(p.time.quiz)||0),created:p.time.created};
  tickAt=performance.now();wasCounting=false;
  if(p.screen==='cards')renderCards();else if(p.screen==='quiz')renderQuiz();else renderScore();
}
async function syncTimes(strict=false){
  if(!db||!state.session||!timeAvailable)return;
  const sid=state.session,study=Math.min(86400,Math.floor(timeState.study)),quiz=Math.min(86400,Math.floor(timeState.quiz));
  try{
    const res=await db.rpc('ev_save_time',{p_session:sid,p_study:study,p_quiz:quiz});
    if(res.error?.code==='PGRST202'){timeAvailable=false;return;}
    requireOK(res);
  }catch(e){if(strict)throw e;}
}
function duration(n){if(n===null||n===undefined)return '—';return Math.floor(n/60)+'p '+String(n%60).padStart(2,'0')+'s';}
setInterval(()=>{tick();if(['cards','quiz'].includes(state.screen))saveProgress();},5000);
setInterval(async()=>{if(document.hidden||syncing||busy||!['cards','quiz'].includes(state.screen))return;syncing=true;try{tick();await syncTimes();}finally{syncing=false;}},30000);
document.addEventListener('visibilitychange',()=>{tick();saveProgress();if(document.hidden&&['cards','quiz'].includes(state.screen))void syncTimes();});
window.addEventListener('pagehide',()=>{tick();saveProgress();});
function notice(msg=''){$('notice').textContent=msg;}
function err(e){return e?.message||String(e);}
function requireOK(res){if(res.error)throw res.error;return res.data;}
async function allRows(build){
  let all=[];
  for(let n=0;;n+=500){
    const rows=requireOK(await build().range(n,n+499));
    all.push(...rows);
    if(rows.length<500)return all;
  }
}
function setBusy(on){tick();busy=on;tick();$('app').classList.toggle('loading',on);}
async function run(fn){
  if(busy)return;
  notice();setBusy(true);
  try{await fn();}catch(e){notice(err(e));}finally{setBusy(false);}
}
function navMark(name){
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===name));
  $('nav-manage').hidden=!state.admin;$('nav-results').hidden=!state.admin;$('nav-classes').hidden=!state.admin;
  $('teacher-label').textContent=state.admin?'Đăng xuất':'Giáo viên';
}
function html(s){$('app').innerHTML=s;}
function button(id,text,primary=false,extra=''){return `<button type="button" id="${id}" ${primary?'class="primary"':''} ${extra}>${text}</button>`;}
function bind(id,fn){const e=$(id);if(e)e.addEventListener('click',fn);}
function modal(title,body,action,submit='Lưu'){
  $('modal-title').textContent=title;$('modal-body').innerHTML=body;$('modal-error').textContent='';
  $('modal-submit').textContent=submit;modalAction=action;
  if(!$('modal').open)$('modal').showModal();
  setTimeout(()=>$('modal-body').querySelector('input,textarea,select')?.focus(),0);
}
function closeModal(){$('modal').close();modalAction=null;}
$('modal-close').onclick=closeModal;$('modal-cancel').onclick=closeModal;
$('modal-form').onsubmit=async e=>{
  e.preventDefault();if(!modalAction||$('modal-submit').disabled)return;
  $('modal-submit').disabled=true;$('modal-error').textContent='';
  try{await modalAction(new FormData(e.currentTarget));closeModal();}
  catch(ex){$('modal-error').textContent=err(ex);}
  finally{$('modal-submit').disabled=false;}
};
function field(name,label,value='',type='text',extra=''){
  return `<label><span class="label">${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
}
function speak(text){if(!window.speechSynthesis){notice('Trình duyệt không hỗ trợ phát âm.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';speechSynthesis.speak(u);}
async function detectAdmin(){
  state.admin=false;
  const session=requireOK(await db.auth.getSession()).session;
  if(session){
    const data=requireOK(await db.from('ev_admins').select('user_id').eq('user_id',session.user.id).maybeSingle());
    state.admin=!!data;
    if(!state.admin)await db.auth.signOut();
  }
}
async function loadDecks(){
  let q=db.from('ev_decks').select('id,name,published,created_at').order('created_at',{ascending:true}).order('id');
  if(state.screen==='study'){await loadClassProfile();state.decks=classProfile?.decks||[];return;}
  if(!state.admin){state.decks=[];return;}
  state.decks=requireOK(await q);
}
async function loadWords(id){
  if(state.screen==='study'||['cards','quiz','score'].includes(state.screen)){if(!classProfile)throw Error('Chọn lớp và tên trước.');return B.rpc(db,'bw_class_words',{p_code:classProfile.code,p_deck:id});}
  return allRows(()=>db.from('ev_words').select('*').eq('deck_id',id).order('created_at').order('id'));
}
function deckOf(id){return state.decks.find(d=>d.id===id);}
async function navigate(name,confirmLeave=true){
  if(confirmLeave&&['cards','quiz'].includes(state.screen)&&!confirm('Tạm rời lượt học? Tiến độ được lưu trên trình duyệt này.'))return;
  if(['cards','quiz'].includes(state.screen)){tick();saveProgress();void syncTimes();wasCounting=false;}
  if((name==='manage'||name==='results')&&!state.admin)return;
  state.screen=name;navMark(name);const token=++generation;
  await loadDecks();if(token!==generation)return;
  if(name==='study'){renderHome();}
  if(name==='manage'){
    if(!deckOf(state.deck))state.deck=state.decks[0]?.id||null;
    state.words=state.deck?await loadWords(state.deck):[];
    if(token===generation)renderManage();
  }
  if(name==='results'){await loadReports();if(token===generation)renderResults();}
}
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{if(!db){notice('Chưa cấu hình Supabase.');return;}run(()=>navigate(b.dataset.nav));});
$('teacher-btn').onclick=()=>{
  if(busy)return;
  if(state.admin){if(confirm('Đăng xuất giáo viên?'))run(async()=>{requireOK(await db.auth.signOut());state.admin=false;state.deck=null;await navigate('study',false);});return;}
  if(!db){notice('Chưa cấu hình Supabase.');return;}
  modal('Đăng nhập giáo viên',field('email','Email','','email','required autocomplete="username"')+field('password','Mật khẩu','','password','required autocomplete="current-password"'),async f=>{
    requireOK(await db.auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))}));
    await detectAdmin();
    if(!state.admin)throw new Error('Tài khoản này không có quyền giáo viên.');
    await navigate('manage',false);
  },'Đăng nhập');
};
function renderHome(){
  state.screen='study';navMark('study');
  if(!classProfile){studentClassLogin();return;}
  const published=state.decks.filter(d=>d.published),saved=readProgress();
  html(`<div class="polar-home">
    <header class="polar-welcome">
      <div><p class="polar-eyebrow">BANDWING IELTS · LEARNING STUDIO</p><h1>Chào mừng trở lại,<span>${esc(classProfile.name)}!</span></h1><p class="polar-tagline">Small steps across the ice. Big progress ahead.</p></div>
      <div class="polar-profile"><span class="polar-profile-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21v-3a8 8 0 0 1 16 0v3z" fill="currentColor"/></svg></span><span>${esc(classProfile.class_name)} · ${esc(classProfile.name)}</span>${button("change-class-profile","Đổi học sinh")}</div>
    </header>
    <div class="polar-grid">
      <section class="polar-tile polar-vocab" aria-labelledby="polar-vocab-title">
        <div class="polar-tile-heading"><div class="polar-illustration polar-books"><svg viewBox="0 0 140 116" aria-hidden="true" focusable="false"><g stroke="#244563" stroke-width="2.8" stroke-linejoin="round"><path d="M19 81 95 68l31 15-1 21-76 10L19 99z" fill="#4e7ca5"/><path d="m50 92 71-10v17l-71 10z" fill="#fbf7eb"/><path d="m19 81 76-13 31 15-76 11z" fill="#75a2c8"/><path d="M12 50 91 38l35 15v20L48 86 12 70z" fill="#e4a744"/><path d="m48 65 74-12v16L48 81z" fill="#fff8e7"/><path d="m12 50 79-12 35 15-78 12z" fill="#ffd37b"/><path d="M23 20 101 7l29 15v21L54 55 23 41z" fill="#2d557c"/><path d="m54 34 72-11v16L54 50z" fill="#fff9ed"/><path d="m23 20 78-13 29 15-76 12z" fill="#456e96"/></g><g stroke="#d4e4ef" stroke-width="2.3" fill="none" stroke-linecap="round"><path d="m62 18 22 6 22-7m-22 7 0 5"/></g><g stroke="#d6c9b3" stroke-width="1" opacity=".75"><path d="m60 40 58-9m-64 41 61-10m-57 39 57-8"/></g></svg></div><div><h2 id="polar-vocab-title">Vocabulary</h2><p>Học từ vựng theo chủ đề, kiểm tra và củng cố kiến thức.</p></div></div>
        ${published.length?`<form id="start-form" class="stack polar-study-form"><input type="hidden" name="name" value="${esc(classProfile.name)}">
        <label><span class="label">Bộ từ</span><select name="deck" id="study-deck" required><option value="" disabled ${deckOf(state.deck)?.published?'':'selected'}>Chọn bộ từ</option>${published.map(d=>`<option value="${esc(d.id)}" ${d.id===state.deck?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label>
        <div class="row"><button type="submit" class="primary" name="mode" value="cards">Bắt đầu học →</button><button type="submit" name="mode" value="quiz">Kiểm tra ngay</button></div>
        <small>Đã thuộc từ? Có thể làm bài kiểm tra ngay.</small></form>`:'<p class="muted">Chưa có bộ từ nào được mở.</p>'}
      </section>
      <section class="polar-tile polar-writing" aria-labelledby="polar-writing-title"><div class="polar-tile-heading"><div class="polar-illustration"><svg viewBox="0 0 94 94" aria-hidden="true" focusable="false"><g transform="rotate(-9 42 46)"><rect x="12" y="10" width="57" height="74" rx="7" fill="#fcfdff" stroke="#254764" stroke-width="3"/><path d="M23 27h9" stroke="#d9aa58" stroke-width="5" stroke-linecap="round"/><path d="M23 40h33M23 51h29M23 62h24" stroke="#8eb2d1" stroke-width="3" stroke-linecap="round"/></g><g transform="rotate(29 69 52)" stroke="#264661" stroke-width="2.6"><rect x="63" y="22" width="12" height="50" rx="5" fill="#3d79a6"/><path d="m63 72 6 12 6-12z" fill="#f2c16c"/><path d="M63 32h12" stroke="#c6ddf1"/></g></svg></div><div><h2 id="polar-writing-title">Writing</h2><p>Nộp bài, nhận nhận xét và cải thiện kỹ năng viết.</p></div></div><a class="polar-tile-link" href="writing.html">Vào Writing →</a></section>
      <section class="polar-tile polar-quiz" aria-labelledby="polar-quiz-title"><div class="polar-illustration"><svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><g transform="rotate(8 40 40)" stroke="#294b67" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><rect x="15" y="12" width="50" height="61" rx="6" fill="#fff"/><path d="M29 12v-4h22v4l5 7H24z" fill="#c9dff0"/><path d="m25 33 4 4 7-9m-11 22 4 4 7-9m-11 21 4 3 7-9" fill="none"/><path d="M43 34h11M43 51h11M43 65h11" stroke="#88a9c4"/></g></svg></div><h2 id="polar-quiz-title">Kiểm tra nhanh</h2><p>Thử sức với 15 câu từ vựng.</p>${published.length?'<button type="submit" form="start-form" name="mode" value="quiz" class="polar-small-action">Làm bài →</button>':'<small>Chưa có bộ từ.</small>'}</section>
      <section class="polar-tile polar-progress" aria-labelledby="polar-progress-title"><div class="polar-illustration"><svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><rect x="12" y="46" width="13" height="22" rx="3" fill="#7fa9cd"/><rect x="32" y="34" width="13" height="34" rx="3" fill="#466b92"/><rect x="52" y="21" width="13" height="47" rx="3" fill="#7fa9cd"/><path d="m11 34 20-17 15 7L67 8m-14 0 14 0-2 13" stroke="#d79a3b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></div><h2 id="polar-progress-title">Lượt học của em</h2>${saved?`<p>${esc(deckOf(saved.deck)?.name||"Bộ từ")} · ${saved.screen==="cards"?`Đã xem ${saved.seen.length}/${saved.studyWords.length} thẻ`:saved.screen==="quiz"?`Đã trả lời ${saved.answers.filter(x=>x!==null).length}/15 câu`:"Chưa đạt"}</p><div class="row">${button("resume-study","Tiếp tục học",true)}${button("discard-study","Bỏ lượt đã lưu")}</div>`:'<p>Chưa có lượt học đang lưu trên thiết bị này.</p>'}</section>
    </div>
    <div class="polar-shore"><img src="polar-penguin.svg" alt="" aria-hidden="true" width="340" height="300"><span>Give your band wings.</span></div>
  </div>`);
  bind('change-class-profile',()=>{if(confirm('Đổi học sinh?')){B.clear();classProfile=null;state.deck=null;state.learner='';state.decks=[];renderHome();}});
  bind('resume-study',()=>{const p=readProgress();if(p)resumeProgress(p);else renderHome();});
  bind('discard-study',()=>{if(confirm('Bỏ tiến độ đã lưu trên thiết bị này? Điểm đã nộp vẫn được giữ.')){clearProgress();renderHome();}});
  if($('start-form'))$('start-form').onsubmit=e=>{
    e.preventDefault();if(readProgress()&&!confirm('Bắt đầu lượt mới và thay thế tiến độ đã lưu trên thiết bị này?'))return;const f=new FormData(e.currentTarget);const withCards=e.submitter?.value!=='quiz';run(()=>startStudy(String(f.get('deck')),clean(f.get('name')),withCards));
  };
}
async function startStudy(deck,name,withCards){
  if(name.length<2||name.length>100)throw new Error('Tên phải có 2–100 ký tự.');
  const words=await loadWords(deck);
  if(words.length<15||new Set(words.map(w=>key(w.meaning))).size<4)throw new Error('Bộ từ chưa đủ 15 từ và 4 nghĩa khác nhau.');
  if(!classProfile)throw Error('Chọn lớp và họ tên trước.');
  const id=await B.rpc(db,'bw_class_start',{p_code:classProfile.code,p_deck:deck});name=classProfile.name;
  state.deck=deck;state.learner=name;state.session=id;state.studyWords=words;state.index=0;state.seen=new Set();state.flipped=false;state.quiz=[];state.answers=[];state.result=null;state.question=0;
  timeState={study:0,quiz:0,created:Date.now()};tickAt=performance.now();wasCounting=false;
  renderCards();if(!withCards)await beginQuiz();
}
let cardMotionBusy=false;
function canAnimateCard(){return !busy&&!cardMotionBusy&&state.screen==='cards'&&!$('modal')?.open&&!!$('flip');}
function reducedCardMotion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
async function animateCardChange(kind,apply,focus=false){
  if(!canAnimateCard())return false;
  const card=$('flip'),session=state.session;
  cardMotionBusy=true;
  try{
    if(!reducedCardMotion()&&typeof card.animate==='function'){
      const outgoing=kind==='next'?'translateX(-105px) rotate(-4deg) scale(.94)':kind==='prev'?'translateX(105px) rotate(4deg) scale(.94)':kind==='flip-back'?'perspective(1000px) rotateY(-88deg) scale(.98)':'perspective(1000px) rotateY(88deg) scale(.98)';
      const flip=kind.startsWith('flip');
      try{await card.animate([{transform:'none',opacity:1},{transform:outgoing,opacity:flip?.78:0}],{duration:flip?175:145,easing:'cubic-bezier(.45,0,.8,.45)',fill:'forwards'}).finished;}catch{}
    }
    if(state.screen!=='cards'||state.session!==session||$('flip')!==card||busy||$('modal')?.open)return false;
    apply();renderCards(kind);
    if(focus)$('flip')?.focus({preventScroll:true});
    return true;
  }finally{cardMotionBusy=false;}
}
function moveCard(delta,focus=false){
  if(!canAnimateCard())return false;
  const next=state.index+delta;
  if(next<0||next>=state.studyWords.length)return false;
  void animateCardChange(delta>0?'next':'prev',()=>{state.index=next;state.flipped=false;},focus);
  return true;
}
function flipCard(){
  if(!canAnimateCard())return;
  void animateCardChange(state.flipped?'flip-back':'flip-front',()=>{
    state.flipped=!state.flipped;if(state.flipped)state.seen.add(state.index);
  },true);
}
document.addEventListener('keydown',e=>{
  if(state.screen!=='cards'||busy||$('modal')?.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;
  if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();moveCard(e.key==='ArrowLeft'?-1:1,true);
  }
});
function bindCardSwipe(card){
  let start=null,suppressClickUntil=0;
  card.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){start=null;return;}
    const t=e.touches[0];start={x:t.clientX,y:t.clientY,id:t.identifier};
  },{passive:true});
  card.addEventListener('touchmove',e=>{
    if(!start||e.touches.length!==1){start=null;return;}
    const t=e.touches[0];if(t.identifier!==start.id){start=null;return;}
    const dx=t.clientX-start.x,dy=t.clientY-start.y;
    if(Math.abs(dx)>12&&Math.abs(dx)>1.3*Math.abs(dy)&&e.cancelable)e.preventDefault();
    if(Math.abs(dy)>25&&Math.abs(dy)>Math.abs(dx))start=null;
  },{passive:false});
  card.addEventListener('touchend',e=>{
    if(!start)return;
    const t=Array.from(e.changedTouches).find(x=>x.identifier===start.id);
    const origin=start;start=null;if(!t)return;
    const dx=t.clientX-origin.x,dy=t.clientY-origin.y;
    if(Math.abs(dx)>=45&&Math.abs(dx)>1.35*Math.abs(dy)){
      suppressClickUntil=Date.now()+650;
      if(e.cancelable)e.preventDefault();
      moveCard(dx<0?1:-1);
    }
  },{passive:false});
  card.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  card.addEventListener('click',e=>{
    if(Date.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}
  },true);
}
function renderCards(motion=''){
  tick();state.screen='cards';tick();navMark('study');saveProgress();
  const w=state.studyWords[state.index],total=state.studyWords.length,seen=state.seen.size;
  if(!w){notice('Bộ từ trống.');return;}
  html(`<div class="study"><div class="head"><div><h1>Thẻ ghi nhớ</h1><small>${esc(deckOf(state.deck)?.name||'')} · ${esc(state.learner)}</small></div><small>Đã xem ${seen}/${total} thẻ</small></div>
  <div class="progress" role="progressbar" aria-label="Thẻ đã xem" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${seen}"><div style="width:${seen/total*100}%"></div></div>
  <button class="cardflip ${state.flipped?'card-back':'card-front'} ${motion?'motion-'+motion:''}" id="flip" aria-label="Lật thẻ" type="button"><span class="term">${esc(state.flipped?w.meaning:w.english)}</span>${!state.flipped&&w.ipa?`<span class="ipa">${esc(w.ipa)}</span>`:''}${state.flipped&&(w.synonyms||w.antonyms)?`<span class="lexical-links">${w.synonyms?`<span class="lexical-item"><b>Synonyms · Đồng nghĩa</b><span>${esc(w.synonyms)}</span></span>`:""}${w.antonyms?`<span class="lexical-item opposite"><b>Antonyms · Trái nghĩa</b><span>${esc(w.antonyms)}</span></span>`:""}</span>`:""}<span class="hint">Bấm để lật thẻ</span></button>
  <div class="study-actions"><div class="row">${button('prev-card','←',false,state.index===0?'disabled':'')}${button('speak-card',icons.audio,false,'aria-label="Phát âm"')}<strong>${state.index+1} / ${total}</strong>${button('next-card','→',false,state.index===total-1?'disabled':'')}</div>
  ${button('quiz-start','Làm kiểm tra →',true)}</div>
  <small style="display:block;margin-top:12px">Dùng phím ← → hoặc vuốt ngang trên thẻ để chuyển từ. Chạm để lật thẻ; kiểm tra bất cứ lúc nào.</small></div>`);
  bind('flip',flipCard);
  bind('prev-card',()=>moveCard(-1));
  bind('next-card',()=>moveCard(1));
  bindCardSwipe($('flip'));
  bind('speak-card',()=>speak(w.english));
  bind('quiz-start',()=>run(beginQuiz));
}
async function beginQuiz(){
  tick();saveProgress();await syncTimes(true);
  const questions=requireOK(await db.rpc('ev_quiz',{p_session:state.session}));
  if(!Array.isArray(questions)||questions.length!==15||questions.some(q=>q.options?.length!==4))throw new Error('Bài kiểm tra không hợp lệ.');
  state.quiz=questions;state.answers=Array(15).fill(null);state.question=0;renderQuiz();
}
function renderQuiz(){
  tick();state.screen='quiz';tick();navMark('study');saveProgress();
  const i=state.question,q=state.quiz[i],answered=state.answers.filter(a=>a!==null).length;
  html(`<div class="study"><div class="head"><div><h1>Kiểm tra</h1><small>${esc(deckOf(state.deck)?.name||'')} · ${esc(state.learner)}</small></div><strong>${i+1}/15</strong></div>
  <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="15" aria-valuenow="${answered}"><div style="width:${answered/15*100}%"></div></div>
  <div class="panel"><small>${q.direction==='en-vi'?'Chọn nghĩa tiếng Việt':'Chọn từ tiếng Anh'}</small><h2 style="font-size:clamp(25px,4vw,38px);margin-top:10px;overflow-wrap:anywhere">${esc(q.prompt)}</h2></div>
  <div class="options" role="group" aria-label="Đáp án">${q.options.map((o,j)=>`<button class="option ${state.answers[i]===j?'selected':''}" type="button" data-answer="${j}" aria-pressed="${state.answers[i]===j}"><span class="letter">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
  <div class="study-actions">${button('prev-q','← Câu trước',false,i===0?'disabled':'')}<small>Đã trả lời ${answered}/15</small>${i===14?button('submit-q','Nộp bài',true,answered===15?'':'disabled'):button('next-q','Câu tiếp →',true,state.answers[i]===null?'disabled':'')}</div></div>`);
  document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{state.answers[i]=Number(b.dataset.answer);renderQuiz();});
  bind('prev-q',()=>{if(i>0){state.question--;renderQuiz();}});
  bind('next-q',()=>{if(state.answers[i]!==null&&i<14){state.question++;renderQuiz();}});
  bind('submit-q',()=>{if(answered===15)run(async()=>{
    tick();saveProgress();await syncTimes(true);
    state.result=requireOK(await db.rpc('ev_submit',{p_session:state.session,p_answers:state.answers}));
    if(typeof state.result?.score!=='number')throw new Error('Không nhận được điểm.');
    renderScore();
  });});
}
function renderScore(){
  tick();state.screen='score';tick();navMark('study');saveProgress();
  const r=state.result,pass=r.score>=10;
  const review=r.review||[];
  html(`<div class="study"><div class="head"><h1>Kết quả</h1></div><div class="panel resultbox">
  <span class="pill ${pass?'pass':''}">${pass?'ĐẠT':'CHƯA ĐẠT'}</span><div class="score">${r.score}<span style="font-size:.4em;letter-spacing:0">/15</span></div>
  <p>${pass?'Đã hoàn thành bài học.':'Cần đúng ít nhất 10/15 câu. Hãy học lại hoặc kiểm tra lại.'}</p>
  <small>Điểm đã lưu. · Học: ${duration(Math.floor(timeState.study))} · Kiểm tra: ${duration(Math.floor(timeState.quiz))}</small>
  <div class="row">${pass?button('done','Về bộ từ',true):button('relearn','Học lại')+button('retry','Kiểm tra lại',true)}</div></div>
  ${review.length?`<details style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Xem câu sai (${15-r.score})</summary>${review.map((x,i)=>x.correct===x.chosen?'':`<div class="reviewrow"><strong>${i+1}. ${esc(state.quiz[i].prompt)}</strong><div>Đã chọn: ${esc(state.quiz[i].options[x.chosen])}</div><div><strong>Đáp án:</strong> ${esc(state.quiz[i].options[x.correct])}</div></div>`).join('')}</details>`:''}</div>`);
  bind('done',()=>{clearProgress(state.session);run(()=>navigate('study',false));});
  bind('relearn',()=>run(()=>startStudy(state.deck,state.learner,true)));
  bind('retry',()=>run(()=>startStudy(state.deck,state.learner,false)));
}
function renderManage(){
  state.screen='manage';navMark('manage');
  const d=deckOf(state.deck),words=state.words;
  html(`<div class="head"><h1>Bộ từ</h1>${button('new-deck','+ Bộ mới',true)}</div>
  <div class="layout"><div id="deck-list" class="stack">${state.decks.map(x=>`<button class="deckbtn ${d?.id===x.id?'active':''}" data-deck="${esc(x.id)}">${esc(x.name)}<small>${x.published?'Đang mở':'Bản nháp'}</small></button>`).join('')||'<small>Chưa có bộ từ.</small>'}</div>
  <div>${d?`<div class="row between"><div><h2>${esc(d.name)}</h2><small>${words.length} từ · ${d.published?'Đang mở':'Bản nháp'}</small></div><div class="row">${button('rename-deck',icons.edit,false,'aria-label="Đổi tên"')}${button('publish-deck',d.published?'Ẩn bộ':'Mở bộ',!d.published)}${button('delete-deck','Xóa bộ',false,'style="color:#b42345;border-color:#efc0cb"')}${button('bulk-add','Nhập hàng loạt')}${button('add-word','+ Thêm từ',true)}</div></div>
  <input id="search-words" placeholder="Tìm từ hoặc nghĩa..." style="margin-top:18px"><div id="word-list" class="wordlist"></div>`:'<p class="muted">Tạo bộ từ để bắt đầu.</p>'}</div></div>`);
  bind('new-deck',()=>modal('Bộ từ mới',field('name','Tên bộ từ','','text','required maxlength="160"'),async f=>{
    const name=clean(f.get('name'));if(!name)throw Error('Nhập tên bộ từ.');
    const data=requireOK(await db.from('ev_decks').insert({name}).select('id').single());state.deck=data.id;await navigate('manage',false);
  }));
  document.querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>run(async()=>{state.deck=b.dataset.deck;state.words=await loadWords(state.deck);renderManage();}));
  if(!d)return;
  bind('rename-deck',()=>modal('Đổi tên bộ từ',field('name','Tên bộ từ',d.name,'text','required maxlength="160"'),async f=>{requireOK(await db.from('ev_decks').update({name:clean(f.get('name'))}).eq('id',d.id));await navigate('manage',false);}));
  bind('publish-deck',()=>run(async()=>{
    if(!d.published&&(words.length<15||new Set(words.map(w=>key(w.meaning))).size<4))throw Error('Cần ít nhất 15 từ và 4 nghĩa khác nhau trước khi mở bộ.');
    if(d.published&&!confirm('Ẩn bộ từ khỏi học sinh? Kết quả cũ vẫn được giữ.'))return;
    requireOK(await db.from('ev_decks').update({published:!d.published}).eq('id',d.id));await navigate('manage',false);
  }));
  bind('delete-deck',()=>modal('Xóa bộ từ',`<p>Bộ <strong>${esc(d.name)}</strong>, toàn bộ từ vựng và kết quả học sinh liên quan sẽ bị xóa vĩnh viễn.</p>`,async f=>{
    if(!state.admin)throw Error('Chỉ giáo viên mới có quyền xóa bộ từ.');
    const res=await db.rpc('ev_delete_deck',{p_deck:d.id});
    if(res.error?.code==='PGRST202')throw Error('Cần chạy delete-deck.sql trong Supabase trước khi xóa.');
    requireOK(res);
    state.deck=null;if(state.reportDeck===d.id)state.reportDeck='';
    await navigate('manage',false);notice('Đã xóa bộ từ và kết quả liên quan.');
  },'Xóa vĩnh viễn'));
  bind('add-word',()=>wordModal(d,null));
  bind('bulk-add',()=>modal('Nhập hàng loạt',`<label><span class="label">Tiếng Anh → Nghĩa → IPA → Synonyms → Antonyms → Nhóm nghĩa (tùy chọn)</span><textarea name="text" required placeholder="reliable&#9;đáng tin cậy&#9;/rɪˈlaɪəbəl/&#9;dependable, trustworthy&#9;unreliable&#9;reliability"></textarea></label><small>Mỗi dòng một từ, phân cách bằng Tab. Để trống mục không có; phân cách các từ đồng nghĩa/trái nghĩa bằng dấu phẩy. Format cũ 2–4 cột vẫn dùng được (4 cột: cột cuối là nhóm nghĩa). Format mới dùng 5–6 cột. Từ trùng được bỏ qua; muốn bổ sung vào từ cũ, dùng nút Sửa.</small>`,async f=>{
    const existing=new Set(words.map(w=>key(w.english)));const rows=[];let invalid=0;
    for(const line of String(f.get('text')).split(/\r?\n/)){
      if(!line.trim())continue;
      const cols=line.split('\t').map(s=>s.trim());
      const [en,vi,ipa='']=cols;
      const [syn='',ant='',group='']=cols.length>=5?cols.slice(3):['','',cols[3]||''];
      if(!en||!vi||en.length>250||vi.length>500||ipa.length>150||group.length>100||syn.length>500||ant.length>500||cols.length>6){invalid++;continue;}
      if(existing.has(key(en)))continue;existing.add(key(en));
      rows.push({deck_id:d.id,english:en,meaning:vi,ipa,...(group?{synonym_group:group}:{}),...(syn?{synonyms:syn}:{}),...(ant?{antonyms:ant}:{})});
    }
    if(invalid)throw Error(`${invalid} dòng sai định dạng hoặc quá dài. Sửa trước khi lưu.`);
    if(!rows.length)throw Error('Không có từ mới hợp lệ.');
    if(rows.length>500)throw Error('Nhập tối đa 500 từ một lần.');
    requireOK(await db.from('ev_words').insert(rows,{defaultToNull:false}));await navigate('manage',false);notice(`Đã thêm ${rows.length} từ.`);
  },'Nhập từ'));
  $('search-words').oninput=()=>renderWordList($('search-words').value,d);
  renderWordList('',d);
}
function renderWordList(query,d){
  const term=key(query),words=state.words.filter(w=>!term||key(`${w.english} ${w.meaning} ${w.ipa} ${w.synonyms||''} ${w.antonyms||''}`).includes(term));
  $('word-list').innerHTML=words.map(w=>`<div class="word"><div class="wordtext"><strong>${esc(w.english)}</strong>${w.ipa?`<small>${esc(w.ipa)}</small> · `:''}<span>${esc(w.meaning)}</span>${w.synonym_group?` <small>· Nhóm: ${esc(w.synonym_group)}</small>`:''}${w.synonyms?`<small class="word-lex syn">Synonyms: ${esc(w.synonyms)}</small>`:''}${w.antonyms?`<small class="word-lex ant">Antonyms: ${esc(w.antonyms)}</small>`:''}</div><div class="word-actions"><button class="iconbtn" data-speak="${esc(w.id)}" aria-label="Phát âm">${icons.audio}</button><button class="iconbtn" data-edit="${esc(w.id)}" aria-label="Sửa">${icons.edit}</button><button class="iconbtn" data-delete="${esc(w.id)}" aria-label="Xóa">${icons.trash}</button></div></div>`).join('')||'<div class="word"><small>Không có từ.</small></div>';
  const find=id=>state.words.find(w=>w.id===id);
  document.querySelectorAll('[data-speak]').forEach(b=>b.onclick=()=>speak(find(b.dataset.speak).english));
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>wordModal(d,find(b.dataset.edit)));
  document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>run(async()=>{
    const w=find(b.dataset.delete);if(!confirm(`Xóa "${w.english}"?`))return;
    requireOK(await db.from('ev_words').delete().eq('id',w.id));await navigate('manage',false);
  }));
}
function wordModal(d,w){
  modal(w?'Sửa từ':'Thêm từ',field('english','Tiếng Anh',w?.english||'','text','required maxlength="250"')+field('meaning','Nghĩa tiếng Việt',w?.meaning||'','text','required maxlength="500"')+field('ipa','IPA (tùy chọn)',w?.ipa||'','text','maxlength="150"')+field('synonyms','Synonyms – Từ đồng nghĩa',w?.synonyms||'','text','maxlength="500" placeholder="Ví dụ: famous, renowned"')+field('antonyms','Antonyms – Từ trái nghĩa',w?.antonyms||'','text','maxlength="500" placeholder="Ví dụ: unknown"')+field('synonym_group','Nhóm nghĩa (tùy chọn)',w?.synonym_group||'','text','maxlength="100" placeholder="Ví dụ: fame"'),async f=>{
    const row={english:clean(f.get('english')),meaning:clean(f.get('meaning')),ipa:clean(f.get('ipa'))};
    const group=clean(f.get('synonym_group'));if(group||Object.hasOwn(w||{},'synonym_group'))row.synonym_group=group;
    for(const k of ['synonyms','antonyms']){const v=clean(f.get(k));if(v||Object.hasOwn(w||{},k))row[k]=v;}
    if(!row.english||!row.meaning)throw Error('Nhập từ và nghĩa.');
    if(w)requireOK(await db.from('ev_words').update(row).eq('id',w.id));
    else requireOK(await db.from('ev_words').insert({...row,deck_id:d.id}));
    await navigate('manage',false);
  });
}
async function loadReports(){
  if(!state.admin)return;
  reportClasses=requireOK(await db.from('bw_classes').select('id,name').order('name'));
  reportRoster=reportClass&&reportClass!=='legacy'?requireOK(await db.from('bw_class_roster').select('id,name').eq('class_id',reportClass).eq('active',true).order('name')):[];
  assignedReportDecks=reportClass&&reportClass!=='legacy'?requireOK(await db.from('bw_class_vocab').select('deck_id').eq('class_id',reportClass)).map(x=>x.deck_id):[];
  const load=withTime=>allRows(()=>{
    let q=db.from('ev_sessions').select('id,deck_id,student_name,student_key,study_date,started_at,score,submitted_at,class_id,roster_id'+(withTime?',study_seconds,quiz_seconds':'')).eq('study_date',state.reportDate).order('started_at').order('id');
    if(state.reportDeck)q=q.eq('deck_id',state.reportDeck);if(reportClass==='legacy')q=q.is('class_id',null);else if(reportClass)q=q.eq('class_id',reportClass);return q;
  });
  try{state.reportRows=await load(true);reportTimeAvailable=true;}catch(e){if(!['42703','PGRST204','42501'].includes(e?.code))throw e;state.reportRows=await load(false);reportTimeAvailable=false;}
  const map=new Map();
  for(const row of state.reportRows){
    const k=JSON.stringify([row.deck_id,row.student_key]);let g=map.get(k);
    if(!g){g={className:reportClasses.find(c=>c.id===row.class_id)?.name||'Dữ liệu cũ',rosterId:row.roster_id,deckId:row.deck_id,studentKey:row.student_key,day:row.study_date,deck:deckOf(row.deck_id)?.name||'Bộ từ',student:row.student_name,started:0,attempts:0,best:null,last:null,lastAt:null,studySeconds:null,quizSeconds:null};map.set(k,g);}
    g.started++;g.student=row.student_name;
    if(Number.isInteger(row.study_seconds))g.studySeconds=(g.studySeconds??0)+row.study_seconds;
    if(Number.isInteger(row.quiz_seconds))g.quizSeconds=(g.quizSeconds??0)+row.quiz_seconds;
    if(row.score!==null){
      g.attempts++;g.best=g.best===null?row.score:Math.max(g.best,row.score);
      if(!g.lastAt||row.submitted_at>=g.lastAt){g.last=row.score;g.lastAt=row.submitted_at;}
    }
  }
  if(reportRoster.length&&state.reportDeck&&assignedReportDecks.includes(state.reportDeck)){for(const r of reportRoster){const k=JSON.stringify([state.reportDeck,'roster:'+r.id]);if(!map.has(k))map.set(k,{className:reportClasses.find(c=>c.id===reportClass)?.name||'',rosterId:r.id,deckId:state.reportDeck,studentKey:'roster:'+r.id,day:state.reportDate,deck:deckOf(state.reportDeck)?.name||'Bộ từ',student:r.name,started:0,attempts:0,best:null,last:null,lastAt:null,studySeconds:null,quizSeconds:null});}}
  state.reports=[...map.values()].map(g=>({...g,status:!g.started?'Chưa học':g.best===null?'Chưa kiểm tra':g.best>=10?'Đạt':'Chưa đạt'})).sort((a,b)=>a.deck.localeCompare(b.deck,'vi')||a.student.localeCompare(b.student,'vi'));
}
function renderResults(){
  state.screen='results';navMark('results');
  const rows=state.reports,passed=rows.filter(r=>r.status==='Đạt').length,failed=rows.filter(r=>r.status==='Chưa đạt').length;
  html(`<div class="head"><h1>Kết quả</h1><div class="row">${button('refresh-report','Làm mới')}${button('export-report','Xuất CSV',false,rows.length?'':'disabled')}</div></div>
  <div class="filters"><label><span class="label">Lớp</span><select id="report-class"><option value="">Tất cả lớp</option><option value="legacy" ${reportClass==="legacy"?"selected":""}>Dữ liệu cũ chưa phân lớp</option>${reportClasses.map(c=>`<option value="${esc(c.id)}" ${reportClass===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></label><label><span class="label">Ngày học</span><input id="report-date" type="date" value="${esc(state.reportDate)}"></label><label><span class="label">Bộ từ</span><select id="report-deck"><option value="">Tất cả bộ từ</option>${state.decks.map(d=>`<option value="${esc(d.id)}" ${d.id===state.reportDeck?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></div>
  <div class="metrics"><div class="metric"><strong>${passed}</strong><small>Đạt</small></div><div class="metric"><strong>${failed}</strong><small>Chưa đạt</small></div><div class="metric"><strong>${rows.length-passed-failed}</strong><small>Chưa kiểm tra / chưa học</small></div></div>
  <div class="tablewrap"><table><thead><tr><th>Họ và tên</th><th>Lớp</th><th>Bộ từ</th><th>Điểm gần nhất</th><th>Điểm cao nhất</th><th>Lần kiểm tra</th><th>Học thẻ</th><th>Làm bài</th><th>Trạng thái</th><th>Xóa</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${esc(r.student)}</td><td>${esc(r.className)}</td><td>${esc(r.deck)}</td><td>${r.last===null?'—':r.last+'/15'}</td><td>${r.best===null?'—':r.best+'/15'}</td><td>${r.attempts}</td><td>${duration(r.studySeconds)}</td><td>${duration(r.quizSeconds)}</td><td><span class="pill ${r.status==='Đạt'?'pass':r.best===null?'pending':''}">${r.status}</span></td><td><button type="button" class="iconbtn" style="color:#b42345" data-delete-result="${i}" ${r.started?"":"disabled"} aria-label="Xóa kết quả" title="Xóa kết quả">${icons.trash}</button></td></tr>`).join('')||'<tr><td colspan="10" class="muted">Chưa có lượt học trong ngày.</td></tr>'}</tbody></table></div>
  <small style="display:block;margin-top:12px">Đạt: có ít nhất một lần đúng 10/15 câu. Ngày tính theo giờ Việt Nam. Thời gian cộng các lượt trong ngày, ước tính khi trang hiển thị. ${reportTimeAvailable?'—: chưa có dữ liệu thời gian.':'Cần chạy learning-upgrade.sql để lưu thời gian.'}</small>
  ${state.reportRows.some(r=>r.score!==null)?`<details style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Lịch sử từng lượt kiểm tra</summary><div class="tablewrap" style="margin-top:12px"><table><thead><tr><th>Họ và tên</th><th>Bộ từ</th><th>Giờ nộp</th><th>Điểm</th><th>Học thẻ</th><th>Làm bài</th></tr></thead><tbody>${state.reportRows.filter(r=>r.score!==null).sort((a,b)=>b.submitted_at.localeCompare(a.submitted_at)).map(r=>`<tr><td>${esc(r.student_name)}</td><td>${esc(deckOf(r.deck_id)?.name||'')}</td><td>${esc(new Date(r.submitted_at).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}))}</td><td>${r.score}/15</td><td>${duration(r.study_seconds)}</td><td>${duration(r.quiz_seconds)}</td></tr>`).join('')}</tbody></table></div></details>`:''}`);
  $('report-class').onchange=()=>{reportClass=$('report-class').value;run(async()=>{await loadReports();renderResults();});};
  $('report-date').onchange=()=>{if($('report-date').value){state.reportDate=$('report-date').value;run(async()=>{await loadReports();renderResults();});}};
  $('report-deck').onchange=()=>{state.reportDeck=$('report-deck').value;run(async()=>{await loadReports();renderResults();});};
  bind('refresh-report',()=>run(async()=>{await loadDecks();await loadReports();renderResults();}));
  document.querySelectorAll('[data-delete-result]').forEach(b=>b.onclick=()=>{
    const r=rows[Number(b.dataset.deleteResult)];
    if(!state.admin||!r)return;
    modal('Xóa kết quả học sinh',`<p>Xóa toàn bộ lượt học và điểm của <strong>${esc(r.student)}</strong> trong bộ <strong>${esc(r.deck)}</strong> ngày <strong>${esc(r.day.split('-').reverse().join('/'))}</strong>?</p><p class="muted">Không ảnh hưởng đến bộ từ, học sinh khác hoặc ngày khác. Không thể hoàn tác.</p>`,async()=>{
      if(!state.admin)throw Error('Chỉ giáo viên mới có quyền xóa kết quả.');
      const res=await db.rpc('ev_delete_student_results',{p_deck:r.deckId,p_day:r.day,p_student_key:r.studentKey});
      if(res.error?.code==='PGRST202')throw Error('Cần chạy delete-student-results.sql trong Supabase trước.');
      const n=requireOK(res);
      await loadReports();renderResults();notice(n?'Đã xóa '+n+' lượt học của học sinh.':'Không còn kết quả cần xóa.');
    },'Xóa kết quả');
  });
  bind('export-report',exportReport);
}
function exportReport(){
  const cell=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const rows=[['Ngày','Lớp','Bộ từ','Họ và tên','Điểm gần nhất /15','Điểm cao nhất /15','Lần kiểm tra','Học thẻ (giây)','Làm bài (giây)','Trạng thái'],...state.reports.map(r=>[state.reportDate,r.className,r.deck,r.student,r.last,r.best,r.attempts,r.studySeconds,r.quizSeconds,r.status])];
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=`vocab-class-${state.reportDate}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
(async()=>{
  if(!window.supabase||!cfg.url||!cfg.key||cfg.key.includes('YOUR_')||cfg.url.includes('YOUR_')){
    html('<div class="head"><h1>Học từ</h1></div><div class="panel narrow"><strong>Chưa kết nối cơ sở dữ liệu.</strong><p>Giáo viên cần điền URL và Publishable key vào config.js.</p></div>');navMark('study');return;
  }
  try{db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});await detectAdmin();await navigate('study',false);}
  catch(e){notice('Không thể kết nối: '+err(e));html('<button type="button" onclick="location.reload()">Tải lại</button>');}
})();
