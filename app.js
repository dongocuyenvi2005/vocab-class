'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
const key=v=>clean(v).toLocaleLowerCase('vi');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const state={admin:false,decks:[],words:[],deck:null,screen:'study',learner:'',session:null,studyWords:[],index:0,seen:new Set(),flipped:false,quiz:[],answers:[],question:0,result:null,reportDeck:'',reports:[],reportRows:[]};
const cfg=window.VOCAB_CONFIG||{};
const icons={
  edit:'<svg class="icon" viewBox="0 0 24 24"><path d="m15 5 4 4M4 20l4-1 12-12-4-4L4 15z"/></svg>',
  trash:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg>',
  audio:'<svg class="icon" viewBox="0 0 24 24"><path d="M4 9h4l4-4v14l-4-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>'
};
let db, busy=false, modalAction=null, generation=0;
// Save only the active learner's session; never store teacher credentials.
const vocabParams=()=>window.BWShort?.params()||new URLSearchParams(location.search);
const classParams=vocabParams();let teacherClass=classParams.get('class')||'',teacherClassName='';
const reportClass=teacherClass;
let classProfile=null,reportClasses=[],reportRoster=[],assignedReportDecks=[],sharedDecks=new Set();
let progressKey='vocab-class-learner-v2';
const B=window.BWClass;
const O=window.BWOfflineCards;
const P=B.flashProgress;
let offlineProfile=false;
const isOffline=()=>offlineProfile||navigator.onLine===false;
const localSession=id=>typeof id==='string'&&id.startsWith('offline:');
function prepareOffline(profile){
  if(!profile?.active||state.admin)return;
  O?.prepare(profile,deck=>B.rpc(db,'bw_class_words',{p_code:profile.code,p_deck:deck}));
}
function offlineStatus(){
  if(!classProfile||state.admin)return '';
  const s=O?.info(classProfile);
  if(isOffline())return 'Đang học offline · Tiến độ sẽ tự đồng bộ khi có mạng.';
  if(P?.pending(classProfile))return 'Đang chờ đồng bộ tiến độ học thẻ…';
  if(!s||!O.supported()||!s.total)return '';
  if(s.loading)return 'Đang tự lưu Flashcard để học offline ('+s.count+'/'+s.total+')';
  if(s.ready&&s.count===s.total)return '✓ Sẵn sàng học offline · '+s.count+'/'+s.total+' bộ';
  if(s.ready&&s.count)return 'Đã lưu '+s.count+'/'+s.total+' bộ để học offline.';
  return s.ready?'Chưa có bộ từ offline.':'Flashcard offline chưa sẵn sàng trên thiết bị này.';
}
function offlineStatusMarkup(){const t=offlineStatus();return '<small id="offline-card-status" role="status" class="offline-card-status"'+(t?'':' hidden')+'>'+esc(t)+'</small>'}
function refreshOfflineStatus(){
  const el=$('offline-card-status');if(el){const t=offlineStatus();if(el.textContent!==t)el.textContent=t;if(el.hidden!==!t)el.hidden=!t;}
  const offline=isOffline();
  const disable=(button,value=offline)=>{if(button&&button.disabled!==value)button.disabled=value};
  disable($('quiz-start'));disable($('submit-q'),offline||state.answers.some(a=>a===null));
  disable($('vv-video'));disable($('change-class-profile'));
  $('app').querySelectorAll('[data-study-mode=quiz]').forEach(b=>disable(b));
}
window.addEventListener('bw-offline-cards',refreshOfflineStatus);
window.addEventListener('bw-flash-progress',refreshOfflineStatus);
window.addEventListener('offline',()=>{tick();saveProgress();refreshOfflineStatus()});
let reconnecting=false;
async function reconnectCards(){
  // Revalidate on reconnect without replacing the student's current card.
  if(state.admin||!classProfile||navigator.onLine===false||reconnecting||busy)return;
  const profile=classProfile;
  if(state.screen==='study'){await run(()=>navigate('study',false,$('vv-cards')?'hub':'cards'));return;}
  reconnecting=true;
  try{
    const p=await B.profile(db,profile);
    if(classProfile!==profile||B.get()?.code!==profile.code)return;
    if(!p?.active||!matchesLinkClass(p)){
      offlineProfile=false;void O?.forget();classProfile=null;state.session=null;renderHome('hub');return;
    }
    classProfile=p;offlineProfile=false;B.save(p);state.decks=p.decks;prepareOffline(p);
    if(['cards','quiz','score'].includes(state.screen)&&!p.decks.some(d=>d.id===state.deck&&d.published)){
      clearProgress(state.session);state.session=null;renderHome('cards');notice('Bộ từ không còn được giao.');return;
    }
    refreshOfflineStatus();void syncTimes();void P?.flush();
  }catch(e){
    if(O?.isDenied(e)&&classProfile===profile){void O.forget();classProfile=null;state.session=null;offlineProfile=false;renderHome('hub');}
  }finally{reconnecting=false;}
}
window.addEventListener('online',()=>{tick();saveProgress();void reconnectCards()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&offlineProfile&&navigator.onLine!==false)void reconnectCards()});
// Public deep links contain only stable lesson and optional class IDs (never identity codes).
function vocabularyTarget(){
  const p=vocabParams();
  const set=p.get('set'),video=p.get('video'),setSlug=p.get('setSlug'),videoSlug=p.get('videoSlug');
  if(!!(set||setSlug)===!!(video||videoSlug))return null;
  const id=set||video||'',slug=setSlug||videoSlug||'';
  if(id.length>140||slug.length>210)return null;
  return {kind:set||setSlug?'set':'video',id,quiz:p.get('study')==='quiz',...(slug?{slug}:{})};
}
function vocabularyMatch(rows,target){
  if(!target)return null;
  if(target.slug){
    const matches=rows.filter(row=>window.BWShort?.matchesLesson(row,target.slug,rows));
    return matches.length===1?matches[0]:null;
  }
  return rows.find(row=>row.id===target.id)||null;
}
function vocabularyUrl(target=null,classId=''){
  const row=target&&(target.row||(target.kind==='set'?deckOf(target.id):null));
  const short=row&&window.BWShort?.lessonURL(target.kind==='set'?'flashcard':'video',classId,row,{rows:target.kind==='set'?state.decks:target.rows});
  const url=short||new URL('/hoc',location.href);
  if(target&&!short){if(classId)url.searchParams.set('studentClass',classId);
    if(target.slug)url.searchParams.set(target.kind==='set'?'setSlug':'videoSlug',target.slug);
    else url.searchParams.set(target.kind,target.id);
  }
  if(target?.kind==='set'&&target.quiz)url.searchParams.set('study','quiz');
  return url;
}
function replaceVocabUrl(url){if(url.href!==location.href)history.replaceState(null,'',url);}
function setVocabularyTarget(target=null,classId=''){replaceVocabUrl(vocabularyUrl(target,classId));}
function matchesLinkClass(p){
  return B.matchesLinkClass?B.matchesLinkClass(p):(!vocabParams().get('studentClass')||String(p?.class_id)===vocabParams().get('studentClass'));
}
async function copyVocabularyLink(target,classId=''){
  const url=vocabularyUrl(target,classId).href;
  try{await navigator.clipboard.writeText(url);notice('Đã sao chép link bài học.');}
  catch{window.prompt('Sao chép link gửi học sinh:',url);}
}
async function loadClassProfile(freshPassProfile=null){
  const requested=B.get();
  offlineProfile=false;
  async function cached(){
    const p=await O?.restore(requested);
    if(B.get()?.code!==requested?.code||!p||!matchesLinkClass(p))return null;
    offlineProfile=true;progressKey='vocab-class-learner-v3:'+p.id;
    B.foundationVisibility?.(null);return p;
  }
  if(navigator.onLine===false){classProfile=await cached();return;}
  try{
    const profile=await B.profile(db);
    // An identity changed during the request must never inherit another student's badges.
    if(B.get()?.code!==requested?.code){classProfile=null;return;}
    classProfile=profile?.active&&matchesLinkClass(profile)?profile:null;
    if(classProfile){B.save(classProfile);progressKey='vocab-class-learner-v3:'+classProfile.id;prepareOffline(classProfile);}
    else{B.foundationVisibility?.(null);if(!profile?.active)void O?.forget();}
  }catch(e){
    const current=B.get();
    // Only a just-confirmed submission may supply a fallback after a refresh failure.
    // It belongs to the same active profile and is not written as a local score cache.
    const same=freshPassProfile?.active&&current?.code===freshPassProfile.code&&
      current?.roster_id===freshPassProfile.roster_id&&current?.class_id===freshPassProfile.class_id;
    const denied=['P0001','42501','28000','PGRST301','PGRST302'].includes(e?.code)||[401,403].includes(e?.status);
    if(denied)void O?.forget();
    if(!denied&&O?.isTransport(e)){classProfile=await cached();if(classProfile)return;if(!freshPassProfile)offlineProfile=true;}
    classProfile=same&&!denied&&matchesLinkClass(freshPassProfile)?freshPassProfile:null;
    if(classProfile)notice('Điểm đã lưu. Chưa tải được danh sách mới nhất.');
  }
}
function studentClassLogin(){B.login(db,$('app'),async p=>{
  offlineProfile=false;
  classProfile=p.active&&matchesLinkClass(p)?p:null;
  if(!classProfile){B.foundationVisibility?.(null);notice('Hãy đăng nhập đúng lớp được giao bài.');return;}
  progressKey='vocab-class-learner-v3:'+p.id;state.deck=null;state.learner=p.name;
  // bw_class_claim already returned this student's server-verified profile.
  if(!Array.isArray(p.decks)||B.get()?.code!==p.code)return navigate('study',false,'hub',null,true);
  state.decks=p.decks;
  prepareOffline(p);
  const target=vocabularyTarget();
  renderHome('hub',!!target);
  if(target)await run(()=>openRequestedVocabulary(target));
},notice);}
let timeState={study:0,quiz:0,offline:0,created:0}, tickAt=performance.now(), wasCounting=false, wasOfflineCounting=false, syncing=false, timeAvailable=true, reportTimeAvailable=true;
function tick(){
  const now=performance.now(), delta=Math.max(0,Math.min(5,(now-tickAt)/1000));
  if(wasCounting&&state.session){
    if(state.screen==='cards'){timeState.study+=delta;if(wasOfflineCounting)timeState.offline+=delta;}
    if(state.screen==='quiz')timeState.quiz+=delta;
  }
  tickAt=now;wasCounting=!document.hidden&&!busy&&['cards','quiz'].includes(state.screen);
  wasOfflineCounting=isOffline();
}
function readStoredProgress(storageKey){
  try{
    const p=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(!p)return null;
    if(!p.session||!p.deck||!p.learner||!p.time||!Number.isFinite(p.time.created)||(!localSession(p.session)&&Date.now()-p.time.created>=86400000)||
       !['cards','quiz','score'].includes(p.screen)||!Array.isArray(p.studyWords)||!p.studyWords.length||
       !Number.isInteger(p.index)||p.index<0||p.index>=p.studyWords.length||
       !Array.isArray(p.seen)||!Array.isArray(p.quiz)||!Array.isArray(p.answers)||
       (p.screen==='quiz'&&(p.quiz.length<4||p.quiz.length>15||p.answers.length!==p.quiz.length||!Number.isInteger(p.question)||p.question<0||p.question>=p.quiz.length))||
       (p.screen==='score'&&typeof p.result?.score!=='number')){
      localStorage.removeItem(storageKey);return null;
    }
    return p;
  }catch{return null;}
}
function readProgress(){
  const online=readStoredProgress(progressKey),local=readStoredProgress(progressKey+':offline');
  if(isOffline())return local||(online?.screen==='cards'?online:null);
  return !online||local?.time.created>online.time.created?local:online;
}
function clearProgress(session){
  clearTimeout(progressTimer);
  try{
    const p=session?{session}:readProgress();
    if(p?.session){
      const k=progressKey+(localSession(p.session)?':offline':'');
      if(readStoredProgress(k)?.session===p.session)localStorage.removeItem(k);
    }
  }catch{}
}
let progressTimer;
function scheduleProgress(){
  clearTimeout(progressTimer);
  progressTimer=setTimeout(saveProgress,150);
}
function saveProgress(){
  clearTimeout(progressTimer);
  if(!state.session||!['cards','quiz','score'].includes(state.screen))return;
  if(state.screen==='score'&&state.result?.score>=passMark(state.quiz.length)){clearProgress(state.session);return;}
  if(state.screen==='cards'&&classProfile&&state.studyWords.length){
    const local=localSession(state.session),attempt=local?state.session.slice(8):state.session;
    if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(attempt)){
      const study=Math.floor(timeState.study),offline=Math.min(study,Math.floor(timeState.offline));
      P?.record(classProfile,{attempt_id:attempt,deck_id:state.deck,local_attempt:local,cards_seen:state.seen.size,cards_total:state.studyWords.length,study_seconds:study,offline_seconds:offline,started_at:new Date(timeState.created).toISOString()});
    }
  }
  try{localStorage.setItem(progressKey+(localSession(state.session)?':offline':''),JSON.stringify({screen:state.screen,deck:state.deck,learner:state.learner,session:state.session,studyWords:state.studyWords,index:state.index,seen:[...state.seen],flipped:state.flipped,quiz:state.quiz,answers:state.answers,question:state.question,result:state.result,time:timeState}));}catch{}
}
function resumeProgress(p){
  if(!classProfile||B.get()?.code!==classProfile.code)return;
  if(!deckOf(p.deck)?.published){notice('Bộ từ không còn mở. Hãy chọn bộ khác.');return;}
  Object.assign(state,{deck:p.deck,learner:p.learner,session:p.session,studyWords:p.studyWords,index:p.index,seen:new Set(p.seen),flipped:p.flipped,quiz:p.quiz,answers:p.answers,question:p.question,result:p.result});
  timeState={study:Math.max(0,Number(p.time.study)||0),quiz:Math.max(0,Number(p.time.quiz)||0),offline:Math.max(0,Number.isFinite(p.time.offline)?p.time.offline:localSession(p.session)?Number(p.time.study)||0:0),created:p.time.created};
  tickAt=performance.now();wasCounting=false;wasOfflineCounting=false;
  if(p.screen==='cards'){vocabActivity('study');renderCards();}else if(p.screen==='quiz')renderQuiz();else renderScore();
}
let timeSave;
async function syncTimes(strict=false){
  if(!db||!state.session||!timeAvailable||localSession(state.session)||isOffline())return;
  const sid=state.session,study=Math.min(86400,Math.floor(timeState.study)),quiz=Math.min(86400,Math.floor(timeState.quiz));
  // Tab switches and navigation can flush the same cumulative counters.
  // Share a pending/confirmed request, but always allow a failed one to retry.
  const key=sid+':'+study+':'+quiz;
  try{
    if(timeSave?.key!==key)timeSave={key,response:Promise.resolve(db.rpc('ev_save_time',{p_session:sid,p_study:study,p_quiz:quiz}))};
    const res=await timeSave.response;
    if(res.error?.code==='PGRST202'){timeAvailable=false;return;}
    requireOK(res);
  }catch(e){if(timeSave?.key===key)timeSave=null;if(strict)throw e;}
}
function duration(n){if(n===null||n===undefined)return '—';return Math.floor(n/60)+'p '+String(n%60).padStart(2,'0')+'s';}
setInterval(()=>{if(document.hidden)return;tick();if(['cards','quiz'].includes(state.screen))saveProgress();},5000);
setInterval(async()=>{if(document.hidden||syncing||busy||!['cards','quiz'].includes(state.screen))return;syncing=true;try{tick();await syncTimes();}finally{syncing=false;}},120000);
document.addEventListener('visibilitychange',()=>{tick();if(document.hidden&&['cards','quiz'].includes(state.screen)){saveProgress();void syncTimes();}});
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
  if(state.admin)return;
  document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===name));
  $('nav-manage').hidden=!state.admin;$('nav-classes').hidden=!state.admin;
  $('teacher-label').textContent=state.admin?'Đăng xuất giáo viên':'Đăng nhập giáo viên';
}
let closeVocabVideo=null;
function leaveVocabVideo(){
  const close=closeVocabVideo;closeVocabVideo=null;close?.();
}
function html(s){leaveVocabVideo();$('app').innerHTML=s;}
// Shared video lessons are available to every active student class, not staff.
function canWatchVocabVideo(p){
  return !state.admin && !!p?.active && !!p.roster_id && !!p.class_id &&
    p.class_id!=='053431ea-dd1b-42ba-b352-c0085224d59c' && !['','teacher','admin'].includes(String(p.class_name??'').trim().toLowerCase());
}
// A catalog number follows the item's original creation / addition time, not its title.
function chronologicalVocab(items){
  return items.map((item,i)=>({item,i,at:Date.parse(item.added_at||item.created_at||'')}))
    .sort((a,b)=>(Number.isFinite(a.at)?a.at:Infinity)-(Number.isFinite(b.at)?b.at:Infinity)||a.i-b.i)
    .map(x=>x.item);
}
const vocabNumber=i=>String(i+1).padStart(2,'0');
function vocabGlyph(video=false){
  return `<span class="vc-glyph vc-glyph-${video?"video":"cards"}" aria-hidden="true"></span>`;
}
function vocabHead(){
  return `<div class="head vc-head"><h1>Học từ!</h1><div class="vc-head-right"><small>${esc(classProfile.name)}, ${esc(classProfile.class_name)}</small>${button('change-class-profile','Đổi học sinh')}</div></div>`;
}
function vocabCatalogTitle(title,detail){
  return `<div class="vc-list-head"><div><h2>${title}</h2><small>${detail}</small></div>${button('vc-back','← Học từ')}</div>`;
}
function switchVocabStudent(){
  if(isOffline()){notice('Kết nối Internet để đổi học sinh.');return;}
  if(!confirm('Đổi học sinh?'))return;
  ++generation;leaveVocabVideo();void O?.forget();B.clear();classProfile=null;state.deck=null;state.learner='';state.decks=[];renderHome('hub',!!vocabularyTarget());
}
function currentVocabVideo(profile,token){
  return token===generation&&classProfile===profile&&canWatchVocabVideo(profile)&&B.get()?.code===profile.code;
}
// Completion belongs to a specific lesson version; a prior version or another
// learner's quiz must not move a card to the completed group.
function vocabVideoCompletionKey(id,version){return JSON.stringify([id,version]);}
async function openVocabVideo(requested=null){
  if(state.screen!=='study'||!canWatchVocabVideo(classProfile))return;
  const profile=classProfile,token=++generation,btn=$('vv-video');
  if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true');}
  let data;
  try{
    [data]=await Promise.all([B.rpc(db,'bw_vocab_video',{p_code:profile.code}),B.loadAssets('bw-video')]);
    if(data?.roster_id!==profile.roster_id||data?.class_id!==profile.class_id||!currentVocabVideo(profile,token))
      throw Error('Hồ sơ đã thay đổi. Vui lòng mở lại mục Học từ.');
    if(!window.BWVocabVideo)throw Error('Không tải được phần học qua video. Hãy tải lại trang.');
  }finally{if(btn?.isConnected){btn.disabled=false;btn.removeAttribute('aria-busy')}}
  if(!currentVocabVideo(profile,token))return;
  const lessons=chronologicalVocab((Array.isArray(data.lessons)?data.lessons:[data.lesson]).filter(l=>l&&typeof l.id==='string'&&typeof l.title==='string'&&Array.isArray(l.words)));
  const completedKeys=new Set((Array.isArray(data.completed_lessons)?data.completed_lessons:[])
    .filter(l=>l&&typeof l.id==='string'&&Number.isInteger(l.version))
    .map(l=>vocabVideoCompletionKey(l.id,l.version)));
  const previousKeys=new Set((Array.isArray(data.previously_completed_lessons)?data.previously_completed_lessons:[])
    .filter(l=>l&&typeof l.id==='string'&&Number.isInteger(l.version))
    .map(l=>vocabVideoCompletionKey(l.id,l.version)));
  if(requested){
    const lesson=vocabularyMatch(lessons,typeof requested==='string'?{id:requested}:requested);
    if(lesson){
      const done=completedKeys.has(vocabVideoCompletionKey(lesson.id,lesson.version))||!!window.BWVocabVideo?.isCompleted?.(lesson,profile.roster_id);
      const review=done&&!window.BWVocabVideo?.hasPendingQuiz?.(lesson,profile.roster_id);
      openVocabVideoLesson(lesson,lessons,profile,token,completedKeys,review,previousKeys);
      return;
    }
  }
  renderVocabVideoCatalog(lessons,profile,token,completedKeys,previousKeys);
  if(requested)notice('Video không còn mở hoặc không có trong danh sách bài học của anh/chị.');
}
function renderVocabVideoCatalog(lessons,profile,token,completedKeys=new Set(),previousKeys=new Set()){
  if(!currentVocabVideo(profile,token))return;
  state.screen='study';navMark('study');setVocabularyTarget();
  // Retain the original chronological index for numbering and navigation. Rebuild
  // the grouping every time the student returns, including unsynced local scores.
  const cards=lessons.map((lesson,i)=>{
    const key=vocabVideoCompletionKey(lesson.id,lesson.version);
    if(window.BWVocabVideo?.isCompleted?.(lesson,profile.roster_id))completedKeys.add(key);
    const done=completedKeys.has(key);
    const previous=!done&&previousKeys.has(key);
    const pending=done&&!!window.BWVocabVideo?.hasPendingQuiz?.(lesson,profile.roster_id);
    const reviewing=done&&!pending&&!!window.BWVocabVideo?.hasPendingReview?.(lesson,profile.roster_id);
    return {lesson,i,done,previous,pending,reviewing};
  });
  const incomplete=cards.filter(c=>!c.done&&!c.previous),previouslyCompleted=cards.filter(c=>c.previous),completed=cards.filter(c=>c.done);
  const ordered=[...incomplete,...previouslyCompleted,...completed];
  html('<section id="wingflix" aria-label="WingFlix"></section>');
  window.BWWingFlix.render($('wingflix'),ordered,profile,vocabNumber,card=>{
    if(!currentVocabVideo(profile,token))return;
    openVocabVideoLesson(card.lesson,lessons,profile,token,completedKeys,card.done&&!card.pending,previousKeys);
  });
  bind('vc-back',()=>renderHome());bind('change-class-profile',switchVocabStudent);
  window.scrollTo(0,0);
}
function openVocabVideoLesson(lesson,lessons,profile,token,completedKeys=new Set(),review=false,previousKeys=new Set()){
  if(!currentVocabVideo(profile,token))return;
  state.screen='video';navMark('study');
  setVocabularyTarget({kind:'video',id:lesson.id,row:lesson,rows:lessons},profile.class_id);
  html('<div class="vv-shell"><div class="vv-top"><button type="button" id="vv-back-list" class="vc-player-back">← Danh sách video</button>'+
    '<div class="vv-profile"><span>'+esc(profile.name)+' · '+esc(profile.class_name)+'</span>'+button('change-class-profile','Đổi học sinh')+'</div></div><div id="vv-lesson"></div></div>');
  bind('vv-back-list',()=>renderVocabVideoCatalog(lessons,profile,token,completedKeys,previousKeys));
  bind('change-class-profile',switchVocabStudent);
  const completed=completedKeys.has(vocabVideoCompletionKey(lesson.id,lesson.version));
  window.BWWingFlix.remember(profile,lesson);
  closeVocabVideo=window.BWVocabVideo.mount($('vv-lesson'),lesson,profile.roster_id,payload=>B.rpc(db,'bw_vocab_video_save',{p_code:profile.code,...payload}),{review,completed});
  window.scrollTo(0,0);
}
window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!=='bandwing-writing-identity-v1')return;
  if(!state.admin&&classProfile&&B.get()?.code!==classProfile.code){
    ++generation;leaveVocabVideo();state.session=null;location.reload();
  }
});
window.addEventListener('pagehide',leaveVocabVideo);
window.addEventListener('pageshow',e=>{
  if(e.persisted&&!state.admin&&(state.screen==='video'||(state.screen==='study'&&classProfile)))location.reload();
});
function button(id,text,primary=false,extra=''){return `<button type="button" id="${id}" ${primary?'class="primary"':''} ${extra}>${text}</button>`;}
function bind(id,fn){const e=$(id);if(e)e.addEventListener('click',fn);}
function modal(title,body,action,submit='Lưu',cancel='Hủy'){
  $('modal-title').textContent=title;$('modal-body').innerHTML=body;$('modal-error').textContent='';
  $('modal-submit').textContent=submit;$('modal-cancel').textContent=cancel;modalAction=action;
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
function speak(text){window.BWCardSpeech?.speak(text,'en-US',notice);}
async function detectAdmin(){
  state.admin=false;
  const session=requireOK(await db.auth.getSession()).session;
  if(session){
    const data=requireOK(await db.from('ev_admins').select('user_id').eq('user_id',session.user.id).maybeSingle());
    state.admin=!!data;
    if(!state.admin)await db.auth.signOut();
  }
}
async function loadDecks(freshPassProfile=null){
  const queryDecks=()=>db.from('ev_decks').select('id,name,published,created_at').order('created_at',{ascending:true}).order('id');
  if(state.screen==='study'){await loadClassProfile(freshPassProfile);state.decks=classProfile?.decks||[];return;}
  if(!state.admin||!teacherClass)throw Error('Chọn lớp trước khi xem bộ từ.');
  const assigned=requireOK(await db.from('bw_class_vocab').select('deck_id').eq('class_id',teacherClass));
  assignedReportDecks=assigned.map(x=>x.deck_id);
  if(state.reportDeck&&!assignedReportDecks.includes(state.reportDeck))state.reportDeck='';
  // Keep PostgREST URLs small even when a class has hundreds of passages.
  const batches=[];
  for(let i=0;i<assignedReportDecks.length;i+=60)batches.push(assignedReportDecks.slice(i,i+60));
  const managing=state.screen==='manage';
  const data=await Promise.all(batches.map(ids=>Promise.all([
    queryDecks().in('id',ids).then(requireOK),
    managing?BWTeacher.shared(db,'vocab',ids,teacherClass):[]
  ])));
  state.decks=data.flatMap(([rows])=>rows).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
  if(managing)sharedDecks=new Set(data.flatMap(([,ids])=>[...ids]));
}
async function loadWords(id){
  if(state.screen==='study'||['cards','quiz','score'].includes(state.screen)){if(!classProfile)throw Error('Chọn lớp và tên trước.');return B.rpc(db,'bw_class_words',{p_code:classProfile.code,p_deck:id});}
  return allRows(()=>db.from('ev_words').select('*').eq('deck_id',id).order('created_at').order('id'));
}
function deckOf(id){return state.decks.find(d=>d.id===id);}
async function navigate(name,confirmLeave=true,view="hub",freshPassProfile=null,followLink=false){
  if(confirmLeave&&['cards','quiz'].includes(state.screen)&&!confirm('Tạm rời lượt học? Tiến độ được lưu trên trình duyệt này.'))return;
  if(['cards','quiz'].includes(state.screen)){tick();saveProgress();void syncTimes();wasCounting=false;}
  if((name==='manage'||name==='results')&&!state.admin)return;
  if(state.screen==='cards')window.BWCardSpeech?.stop();
  leaveVocabVideo();
  if(name==='study'&&!followLink)setVocabularyTarget();
  state.screen=name;navMark(name);const token=++generation;
  await loadDecks(freshPassProfile);if(token!==generation)return;
  if(name==='study'){
    const target=followLink?vocabularyTarget():null;
    renderHome(view,!!target);
    if(target&&classProfile)await openRequestedVocabulary(target);
  }
  if(name==='manage'){
    const target=followLink?vocabularyTarget():null;
    if(target?.kind==='set')state.deck=vocabularyMatch(state.decks,target)?.id||null;
    else if(!deckOf(state.deck))state.deck=state.decks[0]?.id||null;
    state.words=state.deck?await loadWords(state.deck):[];
    if(token===generation){renderManage();if(target?.kind==='set'&&!state.deck)notice('Không tìm thấy bộ từ trong lớp này.');}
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
    B.clear();location.replace('/');
  },'Đăng nhập');
};
// Browser-local activity, isolated by roster entry, independent of grading and drafts.
function vocabActivity(event) {
  const profile=classProfile?.roster_id||classProfile?.id;
  if(!profile)return null;
  const storageKey='bw-vocab-activity:'+profile;
  try {
    const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
    const day=Date.parse(today())/86400000; // Vietnam calendar day, independent of device timezone
    const gap=day-data.day;
    let streak=gap===0||gap===1 ? Number(data.streak)||0 : 0;
    const words=new Set(data.words||[]);
    if(event){
      if(gap!==0)streak++;
      if(event==='submit')state.result.review?.forEach(({chosen,correct},i)=>{
        const q=state.quiz[i];
        if(q&&chosen===correct){
          const en=['en-vi','en-ipa'].includes(q.direction)?q.prompt:q.options[correct];
          if(en)words.add(key(en));
        }
      });
      if(gap!==0||event==='submit')localStorage.setItem(storageKey,JSON.stringify({day,streak,words:[...words]}));
    }
    return {streak,count:words.size};
  } catch {return null;}
}
const classSets='Bài của lớp';
let readingCategory='',readingVolume='',readingTest='',catalogOwner='';
function readingPath(d){
  const match=/^(VOL 0[1-9]|CAM (?:1[5-9]|2[01])) · (Test \d+) · (Passage [123]|Part [1-4](?:–[24])?) · /.exec(d?.name||'');
  return match?[match[1],match[2],match[3],match[1].startsWith('VOL')?'Reading VOL':match[3].startsWith('Part')?'Listening CAM':'Reading CAM']:['','','',classSets];
}
function readingGroups(cards,level){
  const groups=new Map();
  for(const c of cards){
    const label=readingPath(c.d)[level];
    if(!groups.has(label))groups.set(label,[]);
    groups.get(label).push(c);
  }
  if(level===3){
    const order=[classSets,'Reading VOL','Reading CAM','Listening CAM'];
    return [...groups].sort(([a],[b])=>order.indexOf(a)-order.indexOf(b));
  }
  return [...groups].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}));
}
function readingLandscape(index){
  const x=[96,126,76,115,86,132,95,110,78][index%9], y=25+(index*7)%20;
  const moon=x>103?x-47:x+40;
  return `<svg class="rv-land" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" viewBox="0 0 180 100" fill="none">
    <circle cx="${moon}" cy="33" r="17" fill="#ffe2a0" opacity=".09"/>
    <circle cx="${moon}" cy="33" r="11" fill="#ffe2a0"/>
    <path d="M41 42h6m-3-3v6m48-32h5m-2.5-2.5v5M149 48h6m-3-3v6" stroke="#d8f6ff" stroke-linecap="round"/>
    <path d="M0 94 55 48 82 66 128 42 180 75V100H0Z" fill="currentColor" opacity=".24"/>
    <path d="M10 100 54 74 ${x} ${y} 145 71 180 54V100Z" fill="currentColor" opacity=".65"/>
    <path d="M${x} ${y} 145 71 180 54V100H${x-13}L${x+6} ${y+28} ${x-2} ${y+19}Z" fill="#163653" opacity=".7"/>
    <path d="M${x} ${y} ${(x+145)/2} ${(y+71)/2} ${x+5} ${y+12} ${x} ${y+17} ${x-2} ${y+10} ${(54+x)/2} ${(74+y)/2}Z" fill="#e3f5ff"/>
    <path d="M0 100 55 90 92 76 127 87 180 69V100Z" fill="#0b253d"/>
    <path d="M0 97 45 93 93 84 134 92 180 83" stroke="currentColor" opacity=".55"/>
  </svg>`;
}
function readingFolders(cards,level){
  return '<div class="rv-grid">'+readingGroups(cards,level).map(([label,items],i)=>{
    const done=items.filter(c=>c.done).length,total=items.length;
    const tests=new Set(items.map(c=>readingPath(c.d)[1])).size;
    const prefix=level===3?(label===classSets?'Giáo viên giao':label==='Reading VOL'?'VOL 01–09':'CAM 15–21'):level===0?tests+' Test':'';
    const tint=['#85cfef','#85e2cc','#c2baff'][i%3];

    return `<button type="button" class="rv-tile" style="--tint:${tint}" data-reading-group="${esc(label)}">
      ${level?'':readingLandscape(i)}
      <span class="rv-line"><strong>${esc(label)}</strong><span class="rv-go" aria-hidden="true">→</span></span>
      <span class="rv-meta">${prefix?prefix+' · ':''}${done===total?'✓ ':''}${done}/${total} bộ đã đạt</span>
      <span class="rv-track" aria-hidden="true"><span style="width:${100*done/total}%"></span></span>
    </button>`;
  }).join('')+'</div>';
}
function manageReading(decks,d){
  if(!decks.some(x=>readingPath(x)[1]))return {list:decks,menu:''};
  const [vol,test,,category]=readingPath(d||decks[0]);
  const section=decks.filter(x=>readingPath(x)[3]===category);
  const byVol=section.filter(x=>readingPath(x)[0]===vol);
  const select=(rows,level,value,label)=>`<label>${label}<select data-reading-select>${readingGroups(rows.map(d=>({d})),level).map(([name,items])=>`<option value="${esc(items[0].d.id)}" ${name===value?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
  return {menu:select(decks,3,category,'Nhóm bộ từ')+(test?select(section,0,vol,'Quyển')+select(byVol,1,test,'Test'):''),list:byVol.filter(x=>readingPath(x)[1]===test)};
}
function renderHome(view='hub',preserveTarget=false){
  ++generation;state.screen='study';navMark('study');
  if(!preserveTarget)setVocabularyTarget();
  if(!classProfile){
    if(isOffline()){
      html('<div class="panel narrow stack"><h2>Chưa có Flashcard offline trên thiết bị này</h2><p>Kết nối Internet, đăng nhập và mở Học từ để Bandwing tự lưu các bộ từ.</p>'+button('offline-retry','Thử lại',true)+'</div>');
      bind('offline-retry',()=>location.reload());return;
    }
    studentClassLogin();return;
  }
  if(isOffline())view='cards';
  const published=chronologicalVocab(state.decks.filter(d=>d.published)),activity=vocabActivity();
  let saved=readProgress();
  if(saved&&!deckOf(saved.deck)?.published){clearProgress(saved.session);saved=null;}
  const canVideo=canWatchVocabVideo(classProfile);
  const savedMarkup=saved?`<div class="polar-saved"><strong>Lượt học đã lưu</strong><p>${esc(saved.learner)} · ${esc(deckOf(saved.deck)?.name||"Bộ từ")} · ${saved.screen==="cards"?`Đã xem ${saved.seen.length}/${saved.studyWords.length} thẻ`:saved.screen==="quiz"?`Đã trả lời ${saved.answers.filter(x=>x!==null).length}/${saved.quiz.length} câu`:'Chưa đạt'}</p><div class="row">${button('resume-study','Tiếp tục học',true)}${button('discard-study','Bỏ lượt đã lưu')}</div></div>`:'';
  const stats=activity?`<div class="retro-stats vc-stats" aria-label="Thống kê trên trình duyệt này"><div title="Số ngày liên tiếp học thẻ hoặc nộp bài trên trình duyệt này"><strong>${activity.streak}</strong>ngày liên tiếp</div><div title="Số từ khác nhau đã trả lời đúng trên trình duyệt này"><strong>${activity.count}</strong>từ đã thuộc</div></div>`:'';
  // Image metadata is optional. A failed connection must not block study.
  if(view==='cards'){
    void B.loadAssets('bw-cards').catch(()=>{});
    // Keep each set's original chronological number, and put passed sets after the others.
    const cards=published.map((d,i)=>({d,i,done:d.passed===true}));
    const incomplete=cards.filter(c=>!c.done),completed=cards.filter(c=>c.done);
    let ordered=[...incomplete,...completed], folders='',heading='Flashcard';
    const grouped=cards.some(c=>readingPath(c.d)[1]);
    let visible=cards;
    if(grouped){
      if(catalogOwner!==classProfile.class_id||!cards.some(c=>readingPath(c.d)[3]===readingCategory)){
        catalogOwner=classProfile.class_id;
        readingCategory=readingVolume=readingTest='';
      }
      if(readingCategory)visible=cards.filter(c=>readingPath(c.d)[3]===readingCategory);
      if(!visible.some(c=>readingPath(c.d)[0]===readingVolume))readingVolume=readingTest='';
      if(readingVolume)visible=visible.filter(c=>readingPath(c.d)[0]===readingVolume);
      if(!visible.some(c=>readingPath(c.d)[1]===readingTest))readingTest='';
      if(readingTest)visible=visible.filter(c=>readingPath(c.d)[1]===readingTest);
      heading=[readingCategory||'Flashcard',readingVolume,readingTest].filter(Boolean).map(esc).join(' · ');
      if(!readingCategory)folders=readingFolders(cards,3);
      else if(readingCategory!==classSets&&!readingVolume)folders=readingFolders(visible,0);
      else if(readingVolume&&!readingTest)folders=readingFolders(visible,1);
      else {
        ordered=visible.map((c,i)=>({...c,i})).sort((a,b)=>Number(a.done)-Number(b.done)||readingPath(a.d)[2].localeCompare(readingPath(b.d)[2]));
      }
    }
    const summary=visible.filter(c=>c.done).length+'/'+visible.length+' bộ đã đạt';
    const header=grouped?`<div class="rv-bar"><div><h2>${heading}</h2><small>${summary}</small>${offlineStatusMarkup()}</div>${button('vc-back','← Học từ')}</div>`
      :vocabCatalogTitle(heading,`${published.length} bộ từ vựng · ${completed.length} đã đạt`)+offlineStatusMarkup();
    html(vocabHead()+`<section class="vc-catalog${grouped?' rv-shelf':''}" aria-label="Danh sách Flashcard">
      ${header}
      ${savedMarkup}
      ${folders|| (published.length?`<div class="${grouped?'rv-grid':'vc-item-grid'}">${ordered.map(({d,i,done})=>`<article class="vc-item vc-deck-item${grouped?' rv-deck':''}${done?' is-completed':''}">
        <div class="vc-item-top"><span class="${grouped?'rv-passage':'vc-number'}">${grouped&&readingTest?readingPath(d)[2]:vocabNumber(i)}</span>${done?'<span class="vc-complete-badge">✓ Đã đạt</span>':grouped?'':vocabGlyph()}</div>
        <h3 class="vc-item-name">${esc(grouped&&readingTest?d.name.split(' · ').slice(3).join(' · '):d.name)}</h3>
        ${isOffline()&&!O?.words(classProfile,d.id)?'<small>Chưa lưu bộ này · Cần Internet</small>':''}
        <div class="vc-item-actions"><button type="button" class="primary" data-study-deck="${esc(d.id)}" data-study-mode="cards">Học Flashcard</button><button type="button" data-study-deck="${esc(d.id)}" data-study-mode="quiz">Kiểm tra ngay</button></div>
      </article>`).join('')}</div>`:'<p class="vc-empty">Chưa có bộ từ nào được mở.</p>')}
    </section>`);
    if(grouped&&readingCategory)$('vc-back').textContent='← '+(readingTest?readingVolume:readingVolume?readingCategory:'Flashcard');
    $('app').querySelectorAll('[data-reading-group]').forEach(b=>b.onclick=()=>{
      if(!readingCategory)readingCategory=b.dataset.readingGroup;
      else if(readingVolume)readingTest=b.dataset.readingGroup;
      else readingVolume=b.dataset.readingGroup;
      renderHome('cards');
    });
    bind('vc-back',()=>{
      if(!grouped||!readingCategory)return renderHome();
      if(readingTest)readingTest='';else if(readingVolume)readingVolume='';else readingCategory='';
      renderHome('cards');
    });bind('resume-study',()=>{const p=readProgress();if(p)resumeProgress(p);else renderHome('cards');});
    bind('discard-study',()=>{if(confirm('Bỏ tiến độ đã lưu trên thiết bị này? Điểm đã nộp vẫn được giữ.')){clearProgress();renderHome('cards');}});
    $('app').querySelectorAll('[data-study-deck]').forEach(b=>b.onclick=()=>{
      const deck=deckOf(b.dataset.studyDeck);
      if(!deck?.published||!classProfile)return;
      if(readProgress()&&!confirm('Bắt đầu lượt mới và thay thế tiến độ đã lưu trên thiết bị này?'))return;
      run(()=>startStudy(deck.id,clean(classProfile.name),b.dataset.studyMode==='cards'));
    });
  }else{
    html(vocabHead()+`<section class="vc-catalog vc-hub" aria-label="Chọn cách học từ">${offlineStatusMarkup()}<div class="vc-hub-grid">
      <button type="button" id="vv-cards" class="vc-mode vc-mode-cards">${vocabGlyph()}<span class="vc-mode-copy"><strong>Flashcard</strong><small>${published.length} bộ từ vựng${saved?'<br>Có lượt học đã lưu':''}</small></span><span class="vc-mode-arrow" aria-hidden="true">→</span></button>
      ${canVideo?`<button type="button" id="vv-video" class="vc-mode vc-mode-video">${vocabGlyph(true)}<span class="vc-mode-copy"><strong>WingFlix</strong></span><span class="vc-mode-arrow" aria-hidden="true">→</span></button>`:''}
    </div></section>${stats}`);
    bind('vv-cards',()=>renderHome('cards'));bind('vv-video',()=>run(openVocabVideo));
  }
  bind('change-class-profile',switchVocabStudent);
  refreshOfflineStatus();
  window.scrollTo(0,0);
}
// Use the class profile's published catalog before opening any direct link.
async function openRequestedVocabulary(target){
  if(target.kind==='video'){
    if(isOffline()){renderHome('cards');notice('Học qua video cần Internet.');return;}
    if(!canWatchVocabVideo(classProfile)){setVocabularyTarget();notice('Lớp này không được học video.');return;}
    await openVocabVideo(target);return;
  }
  const deck=vocabularyMatch(state.decks,target);
  if(!deck?.published){renderHome('cards');notice('Bộ từ không còn mở hoặc chưa được giao cho lớp này.');return;}
  if(target.quiz&&isOffline()){renderHome('cards');notice('Bài kiểm tra cần Internet. Em có thể ôn Flashcard trước.');return;}
  const saved=readProgress();
  if(saved?.deck===deck.id)return resumeProgress(saved);
  if(saved&&!confirm('Mở bộ từ từ link này sẽ thay thế lượt học đang lưu trên thiết bị. Điểm đã nộp vẫn được giữ. Tiếp tục?')){
    renderHome('cards');return;
  }
  // Stay on the class catalog on failure, with the direct target available on reload.
  renderHome('cards',true);
  await startStudy(deck.id,clean(classProfile.name),!target.quiz);
}
async function startStudy(deck,name,withCards){
  if(name.length<2||name.length>100)throw new Error('Tên phải có 2–100 ký tự.');
  const profile=classProfile,token=generation;
  if(!profile?.active||!deckOf(deck)?.published)throw Error('Bộ từ chưa được giao hoặc đã đóng.');
  const current=()=>classProfile===profile&&token===generation&&B.get()?.code===profile.code;
  async function local(){
    if(!withCards)throw Error('Bài kiểm tra cần Internet.');
    if(!O?.words(profile,deck))await O?.restore(profile);
    const words=O?.words(profile,deck);
    if(!words?.length)throw Error('Bộ từ này chưa lưu offline. Hãy kết nối Internet để tải.');
    if(!current())throw Error('Hồ sơ đã thay đổi.');
    setVocabSession(deck,'offline:'+crypto.randomUUID());state.studyWords=words;state.index=0;state.seen=new Set();
    vocabActivity('study');renderCards();
  }
  if(isOffline())return local();
  let payload;
  try{payload=await B.rpc(db,'bw_class_study',{p_code:profile.code,p_deck:deck,p_quiz:!withCards});}
  catch(e){if(withCards&&!O?.isDenied(e)&&O?.isTransport(e)){offlineProfile=true;return local()}throw e;}
  const {session,words,questions}=payload;
  if(!current())throw Error('Hồ sơ đã thay đổi. Hãy mở lại bài học.');
  if(!validDeckSize(words,deckOf(deck)))throw new Error('Bộ từ chưa đủ số từ hoặc chưa có 4 nghĩa khác nhau.');
  if(!withCards)validateQuiz(questions);
  const prior=readProgress();if(localSession(prior?.session))clearProgress(prior.session);
  void O?.saveDeck(profile,deck,words).catch(()=>{});
  setVocabSession(deck,session);
  state.studyWords=words;state.index=0;state.seen=new Set();
  if(withCards){vocabActivity('study');renderCards()}
  else showQuiz(questions);
}
function setVocabSession(deck,id){
  state.deck=deck;state.learner=classProfile.name;state.session=id;
  state.flipped=false;state.quiz=[];state.answers=[];state.result=null;state.question=0;
  timeState={study:0,quiz:0,offline:0,created:Date.now()};tickAt=performance.now();wasCounting=false;wasOfflineCounting=false;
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
function cardMarkup(w,motion){
  return `<button class="cardflip ${state.flipped?'card-back':'card-front'} ${motion?'motion-'+motion:''}" id="flip" aria-label="Lật thẻ" type="button">${window.BWPhotos?.markup(w)||""}<span class="term">${esc(state.flipped?w.meaning:w.english)}</span>${!state.flipped&&w.ipa?`<span class="ipa">${esc(w.ipa)}</span>`:''}${state.flipped&&(w.synonyms||w.antonyms)?`<span class="lexical-links">${w.synonyms?`<span class="lexical-item"><b>Synonyms · Đồng nghĩa</b><span>${esc(w.synonyms)}</span></span>`:""}${w.antonyms?`<span class="lexical-item opposite"><b>Antonyms · Trái nghĩa</b><span>${esc(w.antonyms)}</span></span>`:""}</span>`:""}</button>`;
}
function bindActiveCard(){
  bind('flip',flipCard);
  const card=$('flip'),word=state.studyWords[state.index],flipped=state.flipped;
  bindCardSwipe(card);
  if(window.BWPhotos){window.BWPhotos.attach(card,word,flipped);return;}
  // A direct link or restored draft can open before the optional photo index.
  B.loadAssets('bw-cards').then(()=>{
    if(!card.isConnected||card.querySelector('.bw-card-photo'))return;
    const photo=window.BWPhotos?.markup(word);
    if(photo){card.insertAdjacentHTML('afterbegin',photo);window.BWPhotos.attach(card,word,flipped);}
  }).catch(()=>{});
}
function renderCards(motion='',autoplay=!motion.startsWith('flip')){
  if(!motion&&state.deck&&classProfile)setVocabularyTarget({kind:'set',id:state.deck},classProfile.class_id);
  tick();state.screen='cards';tick();navMark('study');if(motion)scheduleProgress();else saveProgress();
  const w=state.studyWords[state.index],total=state.studyWords.length,seen=state.seen.size;
  if(!w){notice('Bộ từ trống.');return;}
  if(autoplay)window.BWCardSpeech?.speak(w.english,'en-US');
  if(motion&&$('flip')&&$('card-seen')){
    $('card-seen').textContent=`Đã xem ${seen}/${total} thẻ`;
    const progress=$('card-progress');
    progress.setAttribute('aria-valuenow',seen);
    progress.firstElementChild.style.width=`${seen/total*100}%`;
    $('card-position').textContent=`${state.index+1} / ${total}`;
    $('prev-card').disabled=state.index===0;
    $('next-card').disabled=state.index===total-1;
    $('flip').outerHTML=cardMarkup(w,motion);
    bindActiveCard();
    return;
  }
  html(`<div class="study"><div class="head"><div><h1>Thẻ ghi nhớ</h1><small>${esc(deckOf(state.deck)?.name||'')} · ${esc(state.learner)}</small></div><small id="card-seen">Đã xem ${seen}/${total} thẻ</small></div>
  ${offlineStatusMarkup()}
  <div class="progress" id="card-progress" role="progressbar" aria-label="Thẻ đã xem" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${seen}"><div style="width:${seen/total*100}%"></div></div>
  ${cardMarkup(w,motion)}
  <div class="study-actions"><div class="row">${button('prev-card','←',false,state.index===0?'disabled':'')}${button('speak-card',icons.audio,false,'aria-label="Phát âm"')}<strong id="card-position">${state.index+1} / ${total}</strong>${button('next-card','→',false,state.index===total-1?'disabled':'')}</div>
  ${button('quiz-start','Làm kiểm tra →',true)}</div>
  <small style="display:block;margin-top:12px">Dùng phím ← → hoặc vuốt ngang trên thẻ để chuyển từ. Chạm để lật thẻ; kiểm tra bất cứ lúc nào.</small></div>`);
  bindActiveCard();
  bind('prev-card',()=>moveCard(-1));
  bind('next-card',()=>moveCard(1));
  bind('speak-card',()=>speak(state.studyWords[state.index].english));
  bind('quiz-start',()=>run(beginQuiz));
  refreshOfflineStatus();
}
async function beginQuiz(){
  if(isOffline())throw Error('Kết nối Internet để làm bài kiểm tra.');
  if(localSession(state.session)){
    const old=state.session,deck=state.deck,profile=classProfile;
    tick();saveProgress();void P?.flush();
    const verified=await B.profile(db,profile);
    if(!verified?.active||!verified.decks?.some(d=>d.id===deck&&d.published))throw Error('Bộ từ không còn được giao. Hãy mở lại Học từ.');
    if(state.session!==old||classProfile!==profile||B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi.');
    classProfile=verified;B.save(verified);state.decks=verified.decks;
    await startStudy(deck,verified.name,false);clearProgress(old);return;
  }
  window.BWCardSpeech?.stop();
  tick();saveProgress();
  const session=state.session,profile=classProfile;
  const [questions]=await Promise.all([
    B.rpc(db,'ev_quiz',{p_session:session}),
    timeState.study>=1||timeState.quiz>=1?syncTimes(true):null
  ]);
  if(session!==state.session||!profile||profile!==classProfile||B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi. Hãy mở lại bài học.');
  validateQuiz(questions);
  showQuiz(questions);
}
function passMark(total){return Math.ceil(total*2/3)}
function validDeckSize(words,d){
  return words.length>=(readingPath(d)[3]==='Listening CAM'?4:15)&&new Set(words.map(w=>key(w.meaning))).size>=4;
}
function validateQuiz(questions){
  if(!Array.isArray(questions)||questions.length<4||questions.length>15||questions.some(q=>q.options?.length!==4))throw new Error('Bài kiểm tra không hợp lệ.');
}
function showQuiz(questions){
  window.BWCardSpeech?.stop();
  state.quiz=questions;state.answers=Array(questions.length).fill(null);state.question=0;renderQuiz();
}
async function returnToCards(){
  saveProgress();
  void syncTimes();
  // ev_quiz reuses the session's questions. Keep the cards but start a fresh session.
  const profile=classProfile,deck=state.deck;
  if(!profile)throw Error('Chọn lớp và họ tên trước.');
  const id=await B.rpc(db,'bw_class_start',{p_code:profile.code,p_deck:deck});
  if(profile!==classProfile||deck!==state.deck||B.get()?.code!==profile.code)throw Error('Hồ sơ đã thay đổi. Hãy mở lại bài học.');
  setVocabSession(deck,id);
  vocabActivity('study');
  renderCards();
  $('flip').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function confirmReturnToCards(){
  if(busy||state.screen!=='quiz')return;
  modal('Quay lại flashcard?',
    '<p>Nếu quay lại, bạn sẽ bỏ bài đang làm. Bài này không tính điểm. Lần sau, bạn sẽ làm đề mới từ câu 1.</p>',
    ()=>{void run(returnToCards);},'Quay lại flashcard','Làm tiếp');
}
function renderQuiz(){
  if(state.deck&&classProfile)setVocabularyTarget({kind:'set',id:state.deck,quiz:true},classProfile.class_id);
  tick();state.screen='quiz';tick();navMark('study');saveProgress();
  const total=state.quiz.length,i=state.question,q=state.quiz[i],answered=state.answers.filter(a=>a!==null).length;
  html(`<div class="study"><div class="head quiz-head"><div><h1>Kiểm tra</h1><small>${esc(deckOf(state.deck)?.name||'')} · ${esc(state.learner)}</small></div>
  ${button('back-to-cards','← Quay lại flashcard',false,'aria-haspopup="dialog"')}<strong>${i+1}/${total}</strong></div>
  <div class="progress" id="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answered}"><div style="width:${answered/total*100}%"></div></div>
  <div class="panel"><small>${({'en-vi':'Chọn nghĩa tiếng Việt','vi-en':'Chọn từ tiếng Anh','ipa-en':'Đọc IPA và chọn từ tiếng Anh','en-ipa':'Chọn phiên âm IPA đúng'}[q.direction]||'Chọn đáp án đúng')}</small><h2 style="font-size:clamp(25px,4vw,38px);margin-top:10px;overflow-wrap:anywhere">${esc(q.prompt)}</h2></div>
  <div class="options" role="group" aria-label="Đáp án">${q.options.map((o,j)=>`<button class="option ${state.answers[i]===j?'selected':''}" type="button" data-answer="${j}" aria-pressed="${state.answers[i]===j}"><span class="letter">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
  <div class="study-actions">${button('prev-q','← Câu trước',false,i===0?'disabled':'')}<small id="quiz-answered">Đã trả lời ${answered}/${total}</small>${i===total-1?button('submit-q','Nộp bài',true,answered===total?'':'disabled'):button('next-q','Câu tiếp →',true,state.answers[i]===null?'disabled':'')}</div></div>`);
  const options=[...document.querySelectorAll('[data-answer]')];
  options.forEach(b=>b.onclick=()=>{
    if(busy||state.screen!=='quiz'||state.question!==i)return;
    state.answers[i]=Number(b.dataset.answer);
    const count=state.answers.filter(a=>a!==null).length;
    options.forEach(option=>{
      const chosen=option===b;
      option.classList.toggle('selected',chosen);
      option.setAttribute('aria-pressed',String(chosen));
    });
    const progress=$('quiz-progress');
    progress.setAttribute('aria-valuenow',count);
    progress.firstElementChild.style.width=`${count/total*100}%`;
    $('quiz-answered').textContent=`Đã trả lời ${count}/${total}`;
    if(i===total-1)$('submit-q').disabled=count!==total||isOffline();
    else $('next-q').disabled=false;
    scheduleProgress();
  });
  bind('back-to-cards',confirmReturnToCards);
  bind('prev-q',()=>{if(i>0){state.question--;renderQuiz();}});
  bind('next-q',()=>{if(state.answers[i]!==null&&i<total-1){state.question++;renderQuiz();}});
  bind('submit-q',()=>{if(state.answers.every(a=>a!==null))run(async()=>{
    if(isOffline())throw Error('Kết nối Internet để nộp bài kiểm tra.');
    const profile=classProfile,session=state.session,deckId=state.deck,answers=state.answers;
    const current=()=>!!profile?.active&&classProfile===profile&&B.get()?.code===profile.code&&state.session===session&&state.deck===deckId;
    if(!current())throw Error('Hồ sơ đã thay đổi. Vui lòng mở lại mục Học từ.');
    tick();saveProgress();await syncTimes(true);
    if(!current())throw Error('Hồ sơ đã thay đổi. Vui lòng mở lại mục Học từ.');
    const result=requireOK(await db.rpc('ev_submit',{p_session:session,p_answers:answers}));
    if(!current())throw Error('Hồ sơ đã thay đổi. Vui lòng mở lại mục Học từ.');
    if(typeof result?.score!=='number')throw new Error('Không nhận được điểm.');
    state.result=result;
    const deck=deckOf(deckId);
    // Only a saved, passing result updates the active profile; a retake below the pass mark never undoes a pass.
    if(result.passed&&deck)deck.passed=true;
    vocabActivity('submit');
    renderScore(result.passed&&deck?profile:null);
  });});
  refreshOfflineStatus();
}
function renderScore(freshPassProfile=null){
  if(state.deck&&classProfile)setVocabularyTarget({kind:'set',id:state.deck,quiz:true},classProfile.class_id);
  tick();state.screen='score';tick();navMark('study');saveProgress();
  const r=state.result,total=state.quiz.length,pass=r.score>=passMark(total);
  const review=r.review||[];
  html(`<div class="study"><div class="head"><h1>Kết quả</h1></div><div class="panel resultbox">
  <span class="pill ${pass?'pass':''}">${pass?'ĐẠT':'CHƯA ĐẠT'}</span><div class="score">${r.score}<span style="font-size:.4em;letter-spacing:0">/${total}</span></div>
  <p>${pass?'Đã hoàn thành bài học.':`Cần đúng ít nhất ${passMark(total)}/${total} câu. Hãy học lại hoặc kiểm tra lại.`}</p>
  <small>Điểm đã lưu. · Học: ${duration(Math.floor(timeState.study))} · Kiểm tra: ${duration(Math.floor(timeState.quiz))}</small>
  <div class="row">${pass?button('done','Về bộ từ',true):button('relearn','Học lại')+button('retry','Kiểm tra lại',true)}</div></div>
  ${review.length?`<details style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Xem câu sai (${total-r.score})</summary>${review.map((x,i)=>x.correct===x.chosen?'':`<div class="reviewrow"><strong>${i+1}. ${esc(state.quiz[i].prompt)}</strong><div>Đã chọn: ${esc(state.quiz[i].options[x.chosen])}</div><div><strong>Đáp án:</strong> ${esc(state.quiz[i].options[x.correct])}</div></div>`).join('')}</details>`:''}</div>`);
  bind('done',()=>{clearProgress(state.session);run(()=>navigate('study',false,'cards',freshPassProfile));});
  bind('relearn',()=>run(()=>startStudy(state.deck,state.learner,true)));
  bind('retry',()=>run(()=>startStudy(state.deck,state.learner,false)));
}
function editDeckOK(d){
  return !sharedDecks.has(d.id)||confirm('Bộ từ này được giao cho nhiều lớp. Áp dụng thay đổi cho tất cả lớp đang dùng bộ từ này?');
}
function renderManage(){
  state.screen='manage';navMark('manage');
  const d=deckOf(state.deck),words=state.words;
  const catalog=manageReading(state.decks,d);
  if(d)setVocabularyTarget({kind:'set',id:d.id},teacherClass);
  else replaceVocabUrl(new URL(BWTeacher.links(teacherClass).vocab,new URL('/',location.href)));
  html(`<div class="head"><div><h1>Bộ từ</h1>${teacherClassName?`<small>${esc(teacherClassName)}</small>`:''}</div><div class="row">${button('deck-results','Kết quả')}${button('existing-decks','Giao bộ có sẵn')}${button('new-deck','+ Bộ mới',true)}</div></div>
  <div class="layout"><div id="deck-list" class="stack">${catalog.menu}${catalog.list.map(x=>`<button class="deckbtn ${d?.id===x.id?'active':''}" data-deck="${esc(x.id)}">${esc(x.name)}<small>${x.published?'Đang mở':'Bản nháp'}</small></button>`).join('')||'<small>Chưa có bộ từ.</small>'}</div>
  <div>${d?`<div class="row between"><div><h2>${esc(d.name)}</h2><small>${words.length} từ · ${d.published?'Đang mở':'Bản nháp'}</small></div><div class="row">${d.published?button('copy-deck-link','Sao chép link'):''}${button('rename-deck',icons.edit,false,'aria-label="Đổi tên"')}${button('publish-deck',d.published?'Ẩn bộ':'Mở bộ',!d.published)}${sharedDecks.has(d.id)?button('unassign-deck','Gỡ khỏi lớp'):button('delete-deck','Xóa bộ',false,'style="color:#b42345;border-color:#efc0cb"')}${button('bulk-add','Nhập hàng loạt')}${button('add-word','+ Thêm từ',true)}</div></div>
  ${sharedDecks.has(d.id)?'<p class="t-shared">Bộ từ dùng chung. Sửa nội dung hoặc đóng/mở bộ sẽ ảnh hưởng các lớp được giao.</p>':''}
  <input id="search-words"  placeholder="Tìm từ hoặc nghĩa..." style="margin-top:18px"><div id="word-list" class="wordlist"></div>`:'<p class="muted">Tạo bộ từ để bắt đầu.</p>'}</div></div>`);
  bind('deck-results',()=>location.href=BWTeacher.links(teacherClass).results);
  bind('existing-decks',()=>location.href=BWTeacher.links(teacherClass).vocabLibrary);
  bind('new-deck',()=>{if(!teacherClass){location.href='/classes';return;}modal('Bộ từ mới',field('name','Tên bộ từ','','text','required maxlength="160"'),async f=>{
    const name=clean(f.get('name'));if(!name)throw Error('Nhập tên bộ từ.');
    const id=await B.rpc(db,'bw_create_class_vocab',{p_class:teacherClass,p_name:name});state.deck=id;await navigate('manage',false);notice('Đã tạo và giao bộ từ cho lớp. Hãy nhập từ rồi mở bộ.');
  });});
  document.querySelectorAll('[data-reading-select]').forEach(el=>el.onchange=()=>run(async()=>{
    const id=el.value; state.deck=id;
    const rows=await loadWords(id);
    if(state.deck===id&&state.screen==='manage'){state.words=rows;renderManage();}
  }));
  document.querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>run(async()=>{state.deck=b.dataset.deck;state.words=await loadWords(state.deck);renderManage();}));
  if(!d)return;
  bind('copy-deck-link',()=>void copyVocabularyLink({kind:'set',id:d.id},teacherClass));
  bind('unassign-deck',()=>run(async()=>{
    if(!confirm('Gỡ '+d.name+' khỏi '+teacherClassName+'? Các lớp khác vẫn giữ bộ từ này.'))return;
    requireOK(await db.from('bw_class_vocab').delete().eq('class_id',teacherClass).eq('deck_id',d.id));
    await navigate('manage',false);
  }));
  bind('rename-deck',()=>modal('Đổi tên bộ từ',field('name','Tên bộ từ',d.name,'text','required maxlength="160"'),async f=>{if(!editDeckOK(d))return;requireOK(await db.from('ev_decks').update({name:clean(f.get('name'))}).eq('id',d.id));await navigate('manage',false);}));
  bind('publish-deck',()=>run(async()=>{
    if(!d.published&&(!validDeckSize(words,d)))throw Error('Cần đủ số từ và ít nhất 4 nghĩa khác nhau trước khi mở bộ.');
    if(!editDeckOK(d))return;
    if(!sharedDecks.has(d.id)&&d.published&&!confirm('Ẩn bộ từ khỏi học sinh? Kết quả cũ vẫn được giữ.'))return;
    requireOK(await db.from('ev_decks').update({published:!d.published}).eq('id',d.id));await navigate('manage',false);
  }));
  bind('delete-deck',()=>modal('Xóa bộ từ',`<p>Bộ <strong>${esc(d.name)}</strong>, toàn bộ từ vựng và kết quả học sinh liên quan sẽ bị xóa vĩnh viễn.</p>`,async f=>{
    if(!state.admin)throw Error('Chỉ giáo viên mới có quyền xóa bộ từ.');
    if((await BWTeacher.shared(db,'vocab',[d.id],teacherClass)).size)throw Error('Bộ từ đã được giao cho lớp khác. Tải lại trang để gỡ riêng khỏi lớp này.');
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
    if(!editDeckOK(d))return;
    requireOK(await db.from('ev_words').insert(rows,{defaultToNull:false}));await navigate('manage',false);notice(`Đã thêm ${rows.length} từ.`);
  },'Nhập từ'));
  let searchTimer;
  $('search-words').oninput=e=>{
    const input=e.currentTarget;
    clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{
      if(input.isConnected&&state.screen==='manage'&&state.deck===d.id)renderWordList(input.value,d);
    },100);
  };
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
    if(!editDeckOK(d))return;
    requireOK(await db.from('ev_words').delete().eq('deck_id',d.id).eq('id',w.id));await navigate('manage',false);
  }));
}
function wordModal(d,w){
  modal(w?'Sửa từ':'Thêm từ',field('english','Tiếng Anh',w?.english||'','text','required maxlength="250"')+field('meaning','Nghĩa tiếng Việt',w?.meaning||'','text','required maxlength="500"')+field('ipa','IPA (tùy chọn)',w?.ipa||'','text','maxlength="150"')+field('synonyms','Synonyms – Từ đồng nghĩa',w?.synonyms||'','text','maxlength="500" placeholder="Ví dụ: famous, renowned"')+field('antonyms','Antonyms – Từ trái nghĩa',w?.antonyms||'','text','maxlength="500" placeholder="Ví dụ: unknown"')+field('synonym_group','Nhóm nghĩa (tùy chọn)',w?.synonym_group||'','text','maxlength="100" placeholder="Ví dụ: fame"'),async f=>{
    const row={english:clean(f.get('english')),meaning:clean(f.get('meaning')),ipa:clean(f.get('ipa'))};
    const group=clean(f.get('synonym_group'));if(group||Object.hasOwn(w||{},'synonym_group'))row.synonym_group=group;
    for(const k of ['synonyms','antonyms']){const v=clean(f.get(k));if(v||Object.hasOwn(w||{},k))row[k]=v;}
    if(!row.english||!row.meaning)throw Error('Nhập từ và nghĩa.');
    if(!editDeckOK(d))return;
    if(w)requireOK(await db.from('ev_words').update(row).eq('deck_id',d.id).eq('id',w.id));
    else requireOK(await db.from('ev_words').insert({...row,deck_id:d.id}));
    await navigate('manage',false);
  });
}
async function loadReports(){
  if(!state.admin||!reportClass)throw Error('Chọn lớp trước khi xem kết quả.');
  const metadata=db.from('bw_class_roster').select('id,name').eq('class_id',reportClass).eq('active',true).order('name');
  const load=withTime=>allRows(()=>{
    let q=db.from('ev_sessions').select('id,deck_id,student_name,student_key,study_date,started_at,score,quiz_total,submitted_at,class_id,roster_id'+(withTime?',study_seconds,quiz_seconds':'')).order('started_at').order('id');
    if(state.reportDeck)q=q.eq('deck_id',state.reportDeck);return q.eq('class_id',reportClass);
  });
  const sessions=(async()=>{
    try{return {rows:await load(true),withTime:true};}catch(e){if(!['42703','PGRST204','42501'].includes(e?.code))throw e;return {rows:await load(false),withTime:false};}
  })();
  const progress=allRows(()=>{
    let q=db.from('bw_flashcard_progress').select('roster_id,deck_id,attempt_id,local_attempt,cards_seen,cards_total,study_seconds,offline_seconds,synced_at').eq('class_id',reportClass).order('deck_id').order('roster_id').order('attempt_id');
    if(state.reportDeck)q=q.eq('deck_id',state.reportDeck);return q;
  }).catch(e=>{if(['42P01','PGRST205'].includes(e?.code))return [];throw e});
  const [roster,data,cardProgress]=await Promise.all([metadata,sessions,progress]);
  reportClasses=[{id:reportClass,name:teacherClassName}];reportRoster=requireOK(roster);
  state.reportRows=data.rows;reportTimeAvailable=data.withTime;
  const map=new Map(),classNames=new Map(reportClasses.map(c=>[c.id,c.name])),deckNames=new Map(state.decks.map(d=>[d.id,d.name]));
  for(const row of state.reportRows){
    const k=JSON.stringify([row.deck_id,row.student_key]);let g=map.get(k);
    if(!g){g={className:classNames.get(row.class_id)||'Dữ liệu cũ',rosterId:row.roster_id,deckId:row.deck_id,studentKey:row.student_key,days:new Set(),deck:deckNames.get(row.deck_id)||'Bộ từ',student:row.student_name,started:0,attempts:0,best:null,last:null,lastAt:null,studySeconds:null,quizSeconds:null};map.set(k,g);}
    g.started++;g.student=row.student_name;if(row.study_date)g.days.add(row.study_date);
    if(Number.isInteger(row.study_seconds))g.studySeconds=(g.studySeconds??0)+row.study_seconds;
    if(Number.isInteger(row.quiz_seconds))g.quizSeconds=(g.quizSeconds??0)+row.quiz_seconds;
    if(row.score!==null){
      g.attempts++;if(g.best===null||row.score*g.bestTotal>g.best*row.quiz_total){g.best=row.score;g.bestTotal=row.quiz_total;}
      if(!g.lastAt||row.submitted_at>=g.lastAt){g.last=row.score;g.lastTotal=row.quiz_total;g.lastAt=row.submitted_at;}
    }
  }
  const byAttempt=new Map(state.reportRows.map(r=>[r.id,r]));
  const rosterNames=new Map(reportRoster.map(r=>[r.id,r.name]));
  for(const row of cardProgress){
    if(!rosterNames.has(row.roster_id)||!assignedReportDecks.includes(row.deck_id))continue;
    const studentKey='roster:'+row.roster_id,k=JSON.stringify([row.deck_id,studentKey]);
    let g=map.get(k);
    if(!g){
      g={className:teacherClassName,rosterId:row.roster_id,deckId:row.deck_id,studentKey,days:new Set(),deck:deckNames.get(row.deck_id)||'Bộ từ',student:rosterNames.get(row.roster_id),started:0,attempts:0,best:null,last:null,lastAt:null,studySeconds:null,quizSeconds:null};
      map.set(k,g);
    }
    // Match the original online session, so study time is counted only once.
    const old=!row.local_attempt&&byAttempt.get(row.attempt_id);
    if(!old)g.started++;
    g.studySeconds=(g.studySeconds??0)+Math.max(0,row.study_seconds-(old?.study_seconds||0));
    g.offlineSeconds=(g.offlineSeconds??0)+row.offline_seconds;
    const best=g.cardProgress,ratio=row.cards_seen/row.cards_total;
    if(!best||ratio>best.seen/best.total||ratio===best.seen/best.total&&row.synced_at>=best.at)
      g.cardProgress={seen:row.cards_seen,total:row.cards_total,at:row.synced_at};
    if(!g.cardSyncedAt||row.synced_at>g.cardSyncedAt)g.cardSyncedAt=row.synced_at;
  }
  if(reportRoster.length&&state.reportDeck&&assignedReportDecks.includes(state.reportDeck)){for(const r of reportRoster){const k=JSON.stringify([state.reportDeck,'roster:'+r.id]);if(!map.has(k))map.set(k,{className:reportClasses.find(c=>c.id===reportClass)?.name||'',rosterId:r.id,deckId:state.reportDeck,studentKey:'roster:'+r.id,days:new Set(),deck:deckOf(state.reportDeck)?.name||'Bộ từ',student:r.name,started:0,attempts:0,best:null,last:null,lastAt:null,studySeconds:null,quizSeconds:null});}}
  state.reports=[...map.values()].map(g=>({...g,status:!g.started?'Chưa học':g.best===null?'Chưa kiểm tra':g.best>=passMark(g.bestTotal)?'Đạt':'Chưa đạt'})).sort((a,b)=>a.deck.localeCompare(b.deck,'vi')||a.student.localeCompare(b.student,'vi'));
}
function reportCompletionGroups(roster,rows){
  const byRoster=new Map();
  for(const row of rows){
    if(!row.rosterId)continue;
    const existing=byRoster.get(row.rosterId);
    if(!existing){byRoster.set(row.rosterId,row);continue;}
    byRoster.set(row.rosterId,{...existing,started:existing.started+row.started,attempts:existing.attempts+row.attempts,...(row.best!==null&&(existing.best===null||row.best*existing.bestTotal>existing.best*row.bestTotal)?{best:row.best,bestTotal:row.bestTotal}:{})});
  }
  const done=[],pending=[];
  for(const r of roster){
    const result=byRoster.get(r.id);
    const completed=!!result&&result.attempts>0&&result.best!==null;
    const progress=result?.cardProgress;
    const detail=progress?progress.seen+'/'+progress.total+' thẻ · '+(progress.seen===progress.total?'Đã xem hết':'Đang học')+' · Chưa nộp kiểm tra':result?.started?'Đã mở bộ từ, chưa nộp kiểm tra':'Chưa học';
    const item={name:r.name,detail:completed?result.best+'/'+result.bestTotal+' · '+(result.best>=passMark(result.bestTotal)?'Đạt':'Chưa đạt'):detail,passed:completed&&result.best>=passMark(result.bestTotal)};
    (completed?done:pending).push(item);
  }
  const sort=(a,b)=>a.name.localeCompare(b.name,'vi');
  return {done:done.sort(sort),pending:pending.sort(sort)};
}
function renderCompletionLists(rows){
  if(!state.reportDeck)return '<div class="panel report-completion-note">Chọn một bộ từ để xem danh sách học sinh đã làm và chưa làm.</div>';
  if(!assignedReportDecks.includes(state.reportDeck))return '<div class="panel report-completion-note">Bộ từ này chưa được giao cho lớp đang chọn.</div>';
  const {done,pending}=reportCompletionGroups(reportRoster,rows);
  const group=(items,title,kind,empty)=>`<section class="report-completion-card ${kind}"><h2>${title} <span class="report-completion-count">${items.length}</span></h2>${items.length?`<ol class="report-completion-names">${items.map(x=>`<li><span class="report-student-name">${esc(x.name)}</span><small class="${kind==='done'&&!x.passed?'report-not-passed':''}">${esc(x.detail)}</small></li>`).join('')}</ol>`:`<p class="muted">${empty}</p>`}</section>`;
  return `<div class="report-completion"><div class="report-completion-context"><strong>${esc(reportClasses.find(c=>c.id===reportClass)?.name||'Lớp')} · ${esc(deckOf(state.reportDeck)?.name||'Bộ từ')}</strong><small>${reportRoster.length} học sinh đang hoạt động · Kết quả tích lũy. Đã làm = đã nộp ít nhất một bài kiểm tra, kể cả chưa đạt.</small></div><div class="report-completion-grid">${group(done,'Đã làm','done','Chưa có học sinh nào nộp bài kiểm tra.')}${group(pending,'Chưa làm','pending','Không còn học sinh nào chưa làm.')}</div></div>`;
}
function renderResults(){
  state.screen='results';navMark('results');
  const rows=state.reports;
  const date=v=>v?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'}).format(new Date(v)):'—';
  html(`<div class="head"><div><h1>Kết quả học từ</h1><small>${esc(teacherClassName)}</small></div><div class="row">${button('back-decks','← Bộ từ')}${button('refresh-report','Làm mới')}${button('export-report','Xuất CSV',false,rows.length?'':'disabled')}</div></div>
  <div class="filters"><label><span class="label">Bộ từ</span><select id="report-deck"><option value="">Tất cả bộ từ</option>${state.decks.map(d=>`<option value="${esc(d.id)}" ${d.id===state.reportDeck?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></div>
  ${renderCompletionLists(rows)}
  <div class="tablewrap"><table><thead><tr><th>Họ và tên</th><th>Lớp</th><th>Bộ từ</th><th>Đã xem thẻ</th><th>Học thẻ</th><th>Trong đó offline</th><th>Đồng bộ gần nhất</th><th>Điểm gần nhất</th><th>Điểm cao nhất</th><th>Lần kiểm tra</th><th>Làm bài</th><th>Trạng thái kiểm tra</th><th>Xóa</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${esc(r.student)}</td><td>${esc(r.className)}</td><td>${esc(r.deck)}</td><td>${r.cardProgress?`<div>${r.cardProgress.seen}/${r.cardProgress.total}</div><small>${r.cardProgress.seen===r.cardProgress.total?'✓ Đã xem hết':'Đang học'}</small>`:'—'}</td><td>${duration(r.studySeconds)}</td><td>${duration(r.offlineSeconds)}</td><td>${date(r.cardSyncedAt)}</td><td>${r.last===null?'—':r.last+'/'+r.lastTotal}</td><td>${r.best===null?'—':r.best+'/'+r.bestTotal}</td><td>${r.attempts}</td><td>${duration(r.quizSeconds)}</td><td><span class="pill ${r.status==='Đạt'?'pass':r.best===null?'pending':''}">${r.status}</span></td><td><button type="button" class="iconbtn" style="color:#b42345" data-delete-result="${i}" ${r.days.size?"":"disabled"} aria-label="Xóa kết quả kiểm tra" title="Xóa kết quả kiểm tra">${icons.trash}</button></td></tr>`).join('')||'<tr><td colspan="13" class="muted">Chưa có lượt học.</td></tr>'}</tbody></table></div>
  <small style="display:block;margin-top:12px">Số thẻ là tiến độ cao nhất trong một lượt học đã đồng bộ. Thời gian offline nằm trong tổng thời gian học thẻ (ước tính khi trang hiển thị). Đạt: có một lần đúng ít nhất 2/3 số câu. ${reportTimeAvailable?'—: chưa có dữ liệu thời gian.':'Cần chạy learning-upgrade.sql để lưu thời gian.'}</small>
  ${state.reportRows.some(r=>r.score!==null)?`<details id="report-history" style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Lịch sử từng lượt kiểm tra</summary></details>`:''}`);
  const details=$('report-history');
  if(details){
    let history=null,cursor=0,frame=null,body;
    const names=new Map(state.decks.map(d=>[d.id,d.name]));
    const datetime=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
    const append=()=>{
      frame=null;
      if(!details.isConnected||!details.open||cursor>=history.length)return;
      const end=Math.min(cursor+250,history.length);
      body.insertAdjacentHTML('beforeend',history.slice(cursor,end).map(r=>`<tr><td>${esc(r.student_name)}</td><td>${esc(names.get(r.deck_id)||'')}</td><td>${esc(datetime.format(new Date(r.submitted_at)))}</td><td>${r.score}/${r.quiz_total}</td><td>${duration(r.study_seconds)}</td><td>${duration(r.quiz_seconds)}</td></tr>`).join(''));
      cursor=end;
      if(cursor<history.length)frame=requestAnimationFrame(append);
    };
    details.addEventListener('toggle',()=>{
      if(!details.open){if(frame!==null)cancelAnimationFrame(frame);frame=null;return;}
      if(!history){
        history=state.reportRows.filter(r=>r.score!==null).sort((a,b)=>(b.submitted_at||'').localeCompare(a.submitted_at||''));
        details.insertAdjacentHTML('beforeend',`<div class="tablewrap" style="margin-top:12px"><table><thead><tr><th>Họ và tên</th><th>Bộ từ</th><th>Thời điểm nộp</th><th>Điểm</th><th>Học thẻ</th><th>Làm bài</th></tr></thead><tbody></tbody></table></div>`);
        body=details.querySelector('tbody');
      }
      if(frame===null)append();
    });
  }
  bind('back-decks',()=>location.href=BWTeacher.links(teacherClass).vocab);
  $('report-deck').onchange=()=>{state.reportDeck=$('report-deck').value;run(async()=>{await loadReports();renderResults();});};
  bind('refresh-report',()=>run(async()=>{await loadDecks();await loadReports();renderResults();}));
  document.querySelectorAll('[data-delete-result]').forEach(b=>b.onclick=()=>{
    const r=rows[Number(b.dataset.deleteResult)];
    if(!state.admin||!r)return;
    const days=[...r.days].sort().reverse();
    if(!days.length)return;
    modal('Xóa kết quả học sinh',`<p>Xóa lượt học và điểm của <strong>${esc(r.student)}</strong> trong bộ <strong>${esc(r.deck)}</strong>?</p><label><span class="label">Chọn lượt theo ngày cần xóa</span><select name="day" required><option value="" disabled selected>Chọn ngày xóa kết quả</option>${days.map(d=>`<option value="${esc(d)}">${esc(d.split('-').reverse().join('/'))}</option>`).join('')}</select></label><p class="muted">Chỉ xóa kết quả của ngày được chọn. Không thể hoàn tác.</p>`,async f=>{
      if(!state.admin)throw Error('Chỉ giáo viên mới có quyền xóa kết quả.');
      const day=String(f.get('day')||'');if(!days.includes(day))throw Error('Chọn ngày cần xóa.');
      const res=await db.rpc('ev_delete_student_results',{p_deck:r.deckId,p_day:day,p_student_key:r.studentKey});
      if(res.error?.code==='PGRST202')throw Error('Cần chạy delete-student-results.sql trong Supabase trước.');
      const n=requireOK(res);
      await loadReports();renderResults();notice(n?'Đã xóa '+n+' lượt học của học sinh.':'Không còn kết quả cần xóa.');
    },'Xóa kết quả');
  });
  bind('export-report',exportReport);
}
function exportReport(){
  const cell=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const rows=[['Lớp','Bộ từ','Họ và tên','Số thẻ đã xem','Tổng thẻ của lượt','Học thẻ (giây)','Offline (giây)','Đồng bộ gần nhất','Điểm gần nhất','Số câu lần gần nhất','Điểm cao nhất','Số câu lần tốt nhất','Lần kiểm tra','Làm bài (giây)','Trạng thái kiểm tra'],...state.reports.map(r=>[r.className,r.deck,r.student,r.cardProgress?.seen,r.cardProgress?.total,r.studySeconds,r.offlineSeconds,r.cardSyncedAt,r.last,r.lastTotal,r.best,r.bestTotal,r.attempts,r.quizSeconds,r.status])];
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='ket-qua-'+teacherClassName+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
(async()=>{
  if(!window.supabase||!cfg.url||!cfg.key||cfg.key.includes('YOUR_')||cfg.url.includes('YOUR_')){
    html('<div class="head"><h1>Học từ</h1></div><div class="panel narrow"><strong>Chưa kết nối cơ sở dữ liệu.</strong><p>Giáo viên cần điền URL và Publishable key vào config.js.</p></div>');navMark('study');return;
  }
  try{db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});if(navigator.onLine!==false)await detectAdmin();if(!state.admin)P?.attach(db);
    if(state.admin){
      const direct=vocabularyTarget();
      if(direct?.kind==='video'){
        const url=new URL('/classes',location.href);url.searchParams.set('view','video-editor');
        url.searchParams.set(direct.slug?'videoSlug':'video',direct.slug||direct.id);location.replace(url.href);return;
      }
      if(direct?.kind==='set'){
        teacherClass=teacherClass||classParams.get('studentClass')||'';
        state.deck=direct.id;
      }
      const c=await BWTeacher.selected(db,teacherClass);
      if(!c)return;
      teacherClassName=c.name;
      BWTeacher.mount(db,c,'vocab');
      await navigate(classParams.get('view')==='results'?'results':'manage',false,'hub',null,!!direct);
      if(classParams.get('create')==='1')$('new-deck')?.click();
    }else{
      if(teacherClass||classParams.get('mode')==='teacher'||classParams.get('login')==='teacher'){
        if(!vocabularyTarget()){location.replace('/?role=teacher');return}
        document.documentElement.classList.remove('teacher-loading');history.replaceState(null,'','/hoc');
        $('teacher-btn').click();
      }
      await navigate('study',false,'hub',null,true);
    }
  }
  catch(e){notice('Không thể kết nối: '+err(e));html('<button type="button" onclick="location.reload()">Tải lại</button>');}
})();




