import {respond as ideas, follow as nextFollowup} from './respond.mjs?v=7';
import {markedExample} from './develop.mjs?v=7';
import {refine} from './refine.mjs?v=7';
import {recording} from './clips.mjs?v=7';
import { playLine, stopVoice, isPlaying, hasVoice, audiblePrompt } from './player.mjs?v=7';
import { checkMeaning } from './meaning.mjs?v=7';
import { Voice } from './voice.mjs';
import { analyze } from './coach.mjs?v=6';
import { used, wordFor } from './words.mjs?v=7';

import {createCoach, localState, installLocal} from './ai-coach.mjs?v=8';
import {termUsed} from './intelligence.mjs?v=8';

// Enable only after confirming Workers Free and the dedicated Pages binding.
const cloudEnabled=location.hostname==='127.0.0.1'||location.hostname==='localhost';
let useAI=false, aiLevel='auto', coach, install;
const suggestions=(item=current)=>item.ai?.words || ideas(item.round,coachingTurns(item),item.recent);
const usesTerm=(word,text)=>used(word,text)||(word.ai===true && termUsed(word.term,text));
const rounds = [
  { id:'after', name:'Sau giờ học', question:'What do you usually do after school?',
    hint:'Nêu một hoạt động thường làm sau giờ học, rồi nói cảm nhận của em.',
    seedText:'I usually play badminton with my friends.' },
  { id:'weekend', name:'Cuối tuần', question:'How do you usually spend your weekends?',
    hint:'Nói về một thói quen cuối tuần và kể một lần gần đây.',
    seedText:'I usually watch films at home.' },
  { id:'company', name:'Một mình hay cùng bạn', question:'Do you prefer spending your free time alone or with other people?',
    hint:'Chọn một trong hai, rồi giải thích khi nào em thích như vậy.',
    seedText:'I prefer spending my free time on my own.' },
  { id:'childhood', name:'Sở thích hồi nhỏ', question:'What did you enjoy doing in your free time as a child?',
    hint:'Dùng thì quá khứ hoặc “used to” để kể về một trò chơi hồi nhỏ.',
    seedText:'I used to ride my bike around the neighbourhood.' },
  { id:'try', name:'Điều muốn thử', question:'What new activity would you like to try in your free time?',
    hint:'Thử mở đầu bằng “I’d love to…”, rồi giải thích điều gì thu hút em.',
    seedText:'I’d like to learn to play the guitar.' }
];
const steps = ['Quick Response','Follow-up','Vocabulary'];
const details = ['Nghe và trả lời ngay','Hỏi tiếp dựa trên câu vừa nói','Nói lại với từ gợi ý'];
const slots = {what:'Hoạt động', who:'Cùng ai', when:'Thời điểm', frequency:'Tần suất', why:'Lý do', where:'Địa điểm', detail:'Chi tiết'};
const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const esc = str => String(str ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = ms => (ms / 1000).toFixed(1).replace('.',',')+' s';
const clean = s => s.trim().replace(/\s+/g,' ');
const paths = {
  mic:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6"/>',
  sound:'<path fill="currentColor" d="m3 9 4 0 5-5v16l-5-5H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  replay:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  play:'<path d="M7 4 20 12 7 20z" fill="currentColor"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  link:'<path d="m9 15 6-6m-5-3 2-2a5.66 5.66 0 0 1 8 8l-3 3M7 9l-3 3a5.66 5.66 0 1 0 8 8l2-2"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const btn = (action, label, cls='outline', attrs='')=>`<button class="${cls}" data-do="${action}" ${attrs}>${label}</button>`;
const speaker = (text,label='Nghe lại',cls='sound')=>btn('speak',icon('sound'),cls,`aria-label="${esc(label)}" title="${esc(label)}" data-say="${esc(text)}"`);
const wave = (live=false) => `<span class="wave" aria-hidden="true">${[8,13,24,19,36,23,12,7,14,25,38,29,16,9,6,9,18,26,16,10,14,29,38,28,13,8,11,21,13,7].map(n=>`<i style="height:${live?4:n}px"></i>`).join('')}</span>`;
let mode='guided', focus=0, selected=0, screen='home', index=0, step=0;
let session=[], current, prompt, draft, target, options, typing=false;
let epoch=0, toastTimer, recordingStatus='';
const urls = new Set();
const voice = new Voice({
  onLevel: level, onLimit: finish,
  onText: text => {if ($('#interim')) $('#interim').textContent=text;},
  onStatus: text => {recordingStatus=text; if ($('#record-status')) $('#record-status').textContent=text;}
});
let autoText = voice.supportsSTT, pendingCheck, rewrite, ideaTimer;
const round = ()=>rounds[index];
const turns = ()=>current.turns;
const coachingTurns = (item=current)=>item.seedIdea?[{...item.round,answer:item.seedIdea,seed:true}]:item.turns;
const solo = ()=>mode==='solo';
const done = ()=>solo() || index===rounds.length-1;
const nextLabel = ()=>done()?'Xem tổng kết':'Lượt tiếp theo';

// Store only vocabulary labels in this tab, never answers or recordings.
// Each round takes a snapshot so chips, retries and recap remain stable.
const recentKey='bw.free-time.recent-terms.v1';
let recent=[];
try {
  const saved=JSON.parse(sessionStorage.getItem(recentKey));
  if(Array.isArray(saved))recent=saved.filter(term=>wordFor(term)).slice(-12);
}catch{}
function rememberTerms(items){
  if(!items.length)return;
  const terms=items.map(item=>item.term);
  recent=[...recent.filter(term=>!terms.includes(term)),...terms].slice(-12);
  try{sessionStorage.setItem(recentKey,JSON.stringify(recent.filter(t=>wordFor(t))));}catch{}
}

function message(text) {
  const toast=$('#toast');
  toast.textContent=text;
  toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,3900);
}
function hush(){
  stopVoice();
  document.querySelectorAll('audio').forEach(a=>a.pause());
}
function speak(text,button) {
  hush();
  return playLine(text,button);
}
async function preview(b){
  if (isPlaying(b)) return hush();
  const token=epoch;
  const ok=await speak(b.dataset.say,b);
  if(ok===false && token===epoch && b.isConnected) {
    message('Máy chưa phát được giọng tiếng Anh. Em vẫn có thể đọc câu trên màn hình.');
  }
}
function clearSuggestions() {
  clearTimeout(ideaTimer);
  rewrite?.abort();
  rewrite=null;
}
function setView(name,html,scroll=true) {
  clearSuggestions();
  hush();
  screen=name;
  const home=name==='home';
  $('.modes').hidden=!home;
  $('#leave').hidden=home || name==='results';
  stage.innerHTML=html;
  stage.className=name;
  if(scroll){
    window.scrollTo(0,0);
    stage.focus({preventScroll:true});
  }
}
function discard(){
  ++epoch;
  clearSuggestions();
  pendingCheck?.abort();
  coach?.cancel();
  install?.abort();
  hush();
  voice.release();
  urls.forEach(url=>URL.revokeObjectURL(url));
  urls.clear();
  current=prompt=draft=target=options=null;
  session=[];
}
function settings(){
  return `<section class="coach-settings">
    <div class="coach-row">
      <label class="coach-switch"><input type="checkbox" id="ai-coach" aria-describedby="ai-info" ${useAI?'checked':''}> Gợi ý bằng AI</label>
      <label class="coach-level">Mức luyện <select id="ai-level" ${useAI?'':'disabled'}>
      ${['auto','4.0','5.5','6.5','7.5'].map(value=>`<option value="${value}" ${aiLevel===value?'selected':''}>${value==='auto'?'Theo câu trả lời':value==='4.0'?'Cơ bản · 4.0':value+'+'}</option>`).join('')}
      </select></label>
    </div>
    <p id="ai-info">${cloudEnabled?'Ưu tiên AI trên máy. Nếu máy chưa có, phần chữ em xác nhận sẽ được gửi tới Cloudflare khi có lượt miễn phí.':'AI chạy trên máy khi trình duyệt hỗ trợ.'} Đừng nhập thông tin cá nhân.</p>
    <div id="ai-state" role="status"></div>
  </section>`;
}
async function refreshAI(){
  const box=$('#ai-state');
  if(!box)return;
  $('#ai-level').disabled=!useAI;
  box.textContent='';
  if(!useAI)return;
  const state=await localState();
  if(!box.isConnected||!useAI)return;
  if(!cloudEnabled && state!=='available')$('#ai-level').disabled=true;
  if(state==='available')box.textContent='AI trên máy đã sẵn sàng. Gợi ý có thể bằng tiếng Anh.';
  else {
    box.textContent=cloudEnabled?'Khi AI bận, em vẫn luyện tiếp với kho gợi ý của Bandwing.':
      state==='unavailable'?'Trình duyệt này chưa hỗ trợ AI trên máy. Em vẫn luyện được với kho gợi ý của Bandwing.':'Cần tải mô hình một lần để dùng AI. Em có thể luyện ngay với kho gợi ý của Bandwing.';
    if(['downloadable','downloading'].includes(state))box.innerHTML+=' '+btn('install-ai','Tải AI trên máy (vài GB)','text');
  }
}
async function downloadAI(b){
  const task=install=new AbortController();
  b.disabled=true;
  b.textContent='Đang chuẩn bị tải…';
  try{
    await installLocal(task.signal,n=>{if(b.isConnected)b.textContent='Đang tải AI · '+n+'%';});
    if(b.isConnected)refreshAI();
  }catch{
    if(b.isConnected&&!task.signal.aborted){b.disabled=false;b.textContent='Chưa tải được. Thử lại';}
  }
}
function landing() {
  discard();
  for(const b of document.querySelectorAll('.modes button')) b.setAttribute('aria-pressed',String(b.dataset.do===mode));
  const examples=[
    ['What do you do after school?', 'I usually <b>play badminton</b>.'],
    ['Why do you like playing badminton?', 'It helps me <b>relax</b> after class.'],
    ['unwind','It helps me <b>unwind</b> after class.']
  ];
  const cards=examples.map(([q,answer],i)=>`
    <article class="demo s${i} ${solo()&&focus===i?'chosen':''}">
      <div class="heading"><span class="number">0${i+1}</span><div>
        <h2 lang="en">${steps[i]}</h2>
        <p>${details[i]}${i===2&&!solo()?' · Tùy chọn':''}</p>
      </div></div>
      <div class="quote">${speaker(q,i===2?'Nghe từ gợi ý':'Nghe câu hỏi '+(i+1))}
        ${i===2?'<span><strong lang="en">unwind</strong><small>thư giãn</small></span>':`<span lang="en">${q}</span>`}
      </div>
      ${btn('speak',`<span class="play">${icon('play')}</span>${wave()}${i===0?'<span class="pill">3 giây</span>':''}`,'listen',`aria-label="Nghe câu trả lời mẫu ${i+1}" data-say="${esc(answer.replace(/<\/?b>/g,''))}"`)}
      <div class="utter"><span class="bubble">${icon('mic')}</span><span lang="en">${answer}</span></div>
      ${solo()?btn('focus',focus===i?icon('check')+' Đã chọn':'Chọn phần này',focus===i?'solid':'outline',`data-index="${i}" aria-pressed="${i===focus}"`):i<2?`<span class="flow">${icon('next')}</span>`:''}
    </article>`).join('');
  setView('home',`
    <section class="hero">
      <div><div class="eyebrow">IELTS Speaking Part 1</div>
        <h1>Speaking <em>·</em> Free Time</h1>
        <div class="meta">${solo()?'Chọn một phần để luyện tập':'5 lượt · Bắt đầu nói trong 3 giây'} ${btn('share',icon('link')+' Sao chép link','text')}</div>
      </div>
    </section>
    <section class="demos" aria-label="Ba phần luyện nói">${cards}</section>
    <section class="start ${solo()?'separate':'guided'}">
      ${solo()?`<label class="choose">Câu luyện <select id="topic">${rounds.map((r,i)=>`<option value="${i}" ${selected===i?'selected':''}>${i+1}. ${r.name}</option>`).join('')}</select></label>`:''}
      ${settings()}
      <div class="actions">${btn('start','Bắt đầu luyện '+icon('next'),'solid big')}${btn('type-start','Thử bằng chữ','outline')}</div>
      <div class="notice">
        ${voice.supportsSTT?`<label><input type="checkbox" id="autotext" ${autoText?'checked':''}> Tự chép lời tiếng Anh</label><span>Trình duyệt có thể gửi giọng nói tới dịch vụ nhận dạng của hãng.</span>`:'<span>Máy chưa hỗ trợ tự chép lời. Em có thể ghi âm rồi nhập lại câu trả lời.</span>'}
        <span>Bandwing chỉ giữ bản ghi trong buổi luyện này.</span>
      </div>
    </section>`,false);
  if(useAI)refreshAI();
}
function begin(asText) {
  discard();
  coach=useAI && (cloudEnabled||!$('#ai-level')?.disabled)?createCoach({cloud:cloudEnabled}):null;
  typing=asText;
  voice.transcribe=autoText;
  index=solo()?selected:0;
  newRound();
}
function newRound(){
  current={round:round(),turns:[], vocab:null, recent};
  session.push(current);
  if(solo() && focus===2) return vocabulary();
  if(solo() && focus===1) {
    return newSeed();
  }
  ask(0,round());
}
function newSeed(answer=round().seedText){
    step=1;
    setView('seed',frame(`<h2 lang="en">${round().question}</h2>
      <p>Dùng câu mẫu hoặc nhập câu của em để nhận câu hỏi tiếp theo.</p>
      <label class="field">Câu trả lời ban đầu<textarea id="seed" lang="en" maxlength="1200" rows="3">${esc(answer)}</textarea></label>
      <p id="seed-error" class="feedback" role="status"></p>
      <div class="actions">${btn('start-follow','Câu hỏi tiếp theo '+icon('next'),'solid')}</div>`));
    return;
}
async function consult(history,mode,inline=false){
  const token=++epoch;
  const payload={round:round().id,mode,level:aiLevel,recent:current.recent.filter(t=>!(/comfort zone/i.test(t))),
    turns:history.slice(-2).map(({question,answer})=>({question,answer}))};
  const waiting=`<p class="muted" role="status">Đang tìm cách phát triển ý của em…</p>
    <div class="actions">${btn('cancel-ai','Dùng gợi ý có sẵn')}</div>`;
  if(inline)$('#vocab-options').innerHTML=waiting;
  else setView('planning',frame(waiting));
  const result=await coach.suggest(payload);
  if(token!==epoch)return false;
  current.ai=result.words?.length?result:null;
  if(result.notice)message(result.notice);
  return true;
}
function askFollow(follow){
  if(document.hidden||$('#exit').open){
    step=1;
    prompt=typing||follow.ai?follow:audiblePrompt(follow,round());
    return paused('Đã tạm dừng trước câu hỏi tiếp theo.');
  }
  return ask(1,follow);
}
const aiQuestion=()=>current.ai?.follow && {question:current.ai.follow,hint:current.ai.hint,ai:true};
async function startFollow() {
  const answer=clean($('#seed').value);
  if(!answer) return $('#seed').focus();
  const seed={...round(),answer,seed:true};
  if(coach && !await consult([seed],'dialogue'))return;
  const follow=aiQuestion()||nextFollowup(round(),[seed]);
  if(!follow) {
    if(coach)newSeed(answer);
    const info=$('#seed-error');
    info.innerHTML='Câu này đã có nhiều ý. Em có thể đổi câu để luyện hỏi tiếp hoặc '+btn('reset-seed','dùng lại câu mẫu','text')+'.';
    return;
  }
  turns().push(seed);
  askFollow(follow);
}
function frame(body) {
  const n=solo()?'Luyện riêng':`Lượt ${index+1}/${rounds.length}`;
  return `<div class="work s${step}">
    <div class="progress"><span>${n} · ${round().name}</span>${solo()?'':`<div class="track" aria-hidden="true">${rounds.map((_,j)=>`<i class="${j<=index?'filled':''}"></i>`).join('')}</div>`}</div>
    <section class="panel">
      <div class="badges">${steps.map((s,j)=>solo()&&focus!==j?'':`<span ${j===step?'aria-current="step"':''}>${j+1}. ${s}</span>`).join('')}</div>
      ${body}
    </section>
  </div>`;
}
function contextLine() {
  if(!turns().length) return '';
  return `<div class="context"><span>${turns().at(-1).seed?'Câu ban đầu':'Câu vừa trả lời'}</span> <q lang="en">${esc(turns().at(-1).answer)}</q></div>`;
}
// A suggestion is a separate, read-only model. The learner's transcript
// remains editable and is the only thing counted as their answer.
function modelAudio(line) {
  if(recording(line))return speaker(line,'Nghe câu gợi ý');
  try {
    if(window.speechSynthesis?.getVoices().some(v=>v.localService && /^en([-_]|$)/i.test(v.lang))) {
      return btn('speak',icon('sound'),'sound',`aria-label="Nghe câu gợi ý" data-local="true" data-say="${esc(line)}"`);
    }
  }catch{}
  return '';
}
function modelLine(item,canPlay=true) {
  if(!item.example)return "";
  const start=item.ai?item.example.toLowerCase().indexOf(item.term.toLowerCase()):-1;
  const parts=start<0?markedExample(item):[{text:item.example.slice(0,start)},
    {text:item.example.slice(start,start+item.term.length),bold:true},{text:item.example.slice(start+item.term.length)}];
  const text=parts.map(part=>part.bold?'<mark>'+esc(part.text)+'</mark>':esc(part.text)).join('');
  return `<div class="model-line"><span lang="en">${text}</span>${canPlay?modelAudio(item.example):''}</div>`;
}
function basis(item){
  return item.basis?`<div class="basis">Từ ý <q dir="auto">${esc(item.basis)}</q></div>`:'';
}
function guidance(item,canPlay,withTerm){
  const heading=item.optional?'Một hướng nếu đúng với em':item.example?'Cách diễn đạt lại':'Cụm từ cho ý này';
  return `<div class="idea-heading">${heading}</div>
    ${basis(item)}
    ${modelLine(item,canPlay)}
    ${item.detail?`<div class="basis">Chi tiết em bổ sung <q dir="auto">${esc(item.detail)}</q></div>`:''}
    ${withTerm?`<div class="idea-phrase"><b lang="en">${esc(item.term)}</b> · ${esc(item.meaning)} ${canPlay && recording(item.term)?speaker(item.term,"Nghe cụm từ"):""}</div>`:''}
    ${item.cue?`<p class="idea-cue">${esc(item.cue)}</p>`:''}
    ${item.source?`<small class="handout">${esc(item.source)}</small>`:''}`;
}
function coaching(item,canPlay=true){
  if(!item)return '';
  return `<div class="idea">${guidance(item,canPlay,true)}</div>`;
}
function showIdeas(value) {
  const box=$('#development');
  if(!box)return;
  if(coach && turns().length<2){
    box.hidden=!value;
    box.innerHTML='<p class="muted">Kiểm tra lại lời của em rồi bấm Tiếp tục để nhận gợi ý.</p>';
    return;
  }
  const history=value?[...turns(),{...prompt,answer:value}]:turns();
  const list=value?ideas(round(),history,current.recent):[];
  const item=list[0];
  const clarify=value&&!item&&value.length>=3;
  const detail=value.match(/\b(?:because|so that|in order to|vì|để)\s+([^.!?]{3,95})/i)?.[1];
  const ask=detail?'Em vừa nói “'+detail+'”. Em nhớ lần nào cụ thể nhất không?':'Em thử thêm một chi tiết cụ thể về điều vừa nói nhé.';
  box.hidden=!item&&!clarify;
  box.innerHTML=item?coaching(item):clarify?'<p class="muted">'+esc(ask)+'</p>':'';
  if(item)rememberTerms([item]);
}
function question(controls=true) {
  return `${step===1?contextLine():''}
    <div class="question"><h2 lang="en">${esc(prompt.question)}</h2>${(controls && (hasVoice(prompt.question)||!window.Audio))?speaker(prompt.question,'Nghe lại câu hỏi'):''}</div>
    ${step===2?`<div class="word"><strong lang="en">${esc(target.term)}</strong> <span>${esc(target.meaning)}</span></div>`:''}
    ${prompt.ai?`<small class="ai-origin">${esc(current.ai?.provider)} · Câu hỏi theo lời em</small>`:''}
    <details class="hint"><summary>Gợi ý trả lời</summary><p>${esc(prompt.hint)}</p>
      ${step===1&&(!controls||current.ai)?coaching(suggestions()[0],false):''}
      ${step===2&&target?coaching(target,false):''}
    </details>`;
}
function forgetDraft(){
  if(draft?.url) { URL.revokeObjectURL(draft.url); urls.delete(draft.url); }
  draft=null;
}
async function ask(phase,questionData,repeat=false){
  const token=++epoch;
  step=phase;
  prompt=phase===1&&!typing&&!questionData.ai?audiblePrompt(questionData,round()):questionData;
  forgetDraft();
  recordingStatus='';
  if(typing) {
    review();
    if(!repeat && (hasVoice(prompt.question)||!window.Audio)) {
      const ok=await speak(prompt.question);
      if(ok===false && token===epoch && screen==='review') $('#record-status').textContent='Đọc câu hỏi trên màn hình để trả lời.';
    }
    return;
  }
  setView('listen',frame(`<div class="listening">${icon('sound')} <span id="listen-status">Đang mở mic…</span></div>
    ${question(false)}
    <p class="muted">Mic sẽ tự ghi ngay khi câu hỏi kết thúc. Em có tối đa 60 giây để trả lời.</p>
    <div class="actions">${btn('switch-type','Nhập bằng chữ','quiet')}${btn('pause','Tạm dừng','outline')}</div>`));
  try {
    await voice.prepare();
    if(token!==epoch) return;
    $('#listen-status').textContent='Nghe câu hỏi…';
    const played=await speak(prompt.question);
    if(token!==epoch) return;
    if(document.hidden) return paused();
    if(!played) return paused('Máy chưa phát được giọng tiếng Anh. Đọc câu hỏi rồi bấm ghi âm khi em sẵn sàng.');
    await startMic(token);
  } catch(e){if(token===epoch) paused(e.message);}
}
function paused(reason='Đã tạm dừng. Em có thể nghe lại câu hỏi hoặc ghi âm ngay.') {
  ++epoch;
  voice.release();
  setView('paused',frame(`${question()}<p class="feedback">${esc(reason)}</p>
    <div class="actions">${btn('record',icon('mic')+' Ghi âm ngay','solid')}${btn('switch-type','Nhập bằng chữ')}</div>`));
}
async function startMic(token){
  hush();
  try {
    await voice.start();
    if(token!==epoch) return;
    if(document.hidden) return paused();
    const countdown=step===0?'Bắt đầu nói trong 3 giây':'Mời em trả lời';
    setView('live',frame(`${question(false)}
      <div class="recording"><div class="rec-dot"></div> Đang ghi <time id="clock">0:00 / 1:00</time></div>
      <div class="meter">${wave(true)}</div><b id="count" aria-live="polite">${countdown}</b>
      <p id="interim" lang="en"></p><small id="record-status">${esc(recordingStatus)}</small>
      <div class="actions">${btn('stop',icon('stop')+' Trả lời xong','solid')}${btn('pause','Hủy bản ghi','quiet')}</div>`));
  } catch(e) { if(token===epoch) paused(e.message); }
}
function level(value,ms,detected){
  if(screen!=='live')return;
  const seconds=Math.floor(ms/1000);
  $('#clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' / 1:00';
  const count=detected?'Đang nghe em nói…':step!==0?'Mời em trả lời':ms<3000?'Bắt đầu nói trong '+Math.ceil((3000-ms)/1000)+' giây':'Hết 3 giây, em vẫn có thể trả lời.';
  if($('#count').textContent!==count) $('#count').textContent=count;
  const meter=$('.meter .wave');
  const bar=meter.firstElementChild;
  bar.style.height=Math.round(4+value*65)+'px';
  meter.append(bar);
}
async function finish(){
  if(screen!=='live')return;
  const token=++epoch;
  screen='stopping';
  $('#count').textContent='Đang hoàn tất bản ghi…';
  $('.recording').hidden=true;
  $('.actions').querySelectorAll('button').forEach(b=>b.disabled=true);
  try {
    const {blob,...metrics}=await voice.stop();
    if(token!==epoch)return;
    voice.release();
    draft=metrics;
    if(blob){draft.url=URL.createObjectURL(blob); urls.add(draft.url);}
    review();
  } catch(e){if(token===epoch) paused('Chưa đọc được bản ghi. Em hãy thử lại.');}
}

function playback(item){
  return item?.url?`<audio aria-label="Nghe lại câu trả lời" controls preload="metadata" src="${esc(item.url)}"></audio>`:'';
}
function stats(item){
  if(!item?.durationMs) return '';
  const measured=item.latencyMs!=null;
  return `<div class="metrics">
    <span>Phản xạ <b>${measured?fmt(item.latencyMs):'—'}</b></span>
    <span>Bản ghi <b>${fmt(item.durationMs)}</b></span>
    <span>Ngắt ≥ 1 s <b>${measured?item.pauses:'—'}</b></span>
  </div>`;
}
function review() {
  const label=typing?'Câu trả lời của em':'Lời vừa nói';
  const hint=typing?'Nhập câu trả lời bằng tiếng Anh. Nhấn Enter để tiếp tục.':'Nghe lại và chỉnh lời nếu máy chép sai.';
  const warning=recordingStatus || (!typing && !draft?.text?'Nhập lại điều em vừa nói để Bandwing chọn câu tiếp theo.':'');
  setView('review',frame(`
    ${question()}
    ${playback(draft)}${stats(draft)}
    <label class="field">${label}<span>${hint}</span>
      <textarea id="answer" rows="3" lang="en" maxlength="1200" spellcheck="false" placeholder="Type your answer here…">${esc(draft?.text)}</textarea>
    </label>
    <small id="record-status" role="status">${esc(warning)}</small>
    <p class="feedback" id="insight" role="status" hidden></p>
    ${step!==2?'<aside id="development" hidden></aside>':''}
    <div class="actions">
      ${btn('accept',(step===2?nextLabel():'Tiếp tục')+' '+icon('next'),'solid','disabled')}
      ${btn('retry',icon(typing?'mic':'replay')+(typing?' Trả lời bằng mic':' Ghi lại'))}
      ${step===1 && (!solo() || turns().length>1)?btn('skip-follow','Em đã nói ý này','quiet'):''}
      ${step===2 && !solo()?btn('skip-word','Bỏ qua','quiet'):''}
    </div>`));
  inspectAnswer();
  if(typing) $('#answer').focus({preventScroll:true});
}
function inspectAnswer(editing=false){
  const value=clean($('#answer').value);
  const valid=/[a-z]/i.test(value);
  const insight=$('#insight');
  if(step!==2){
    clearTimeout(ideaTimer);
    if(editing && value){
      const panel=$('#development');
      panel.hidden=true;
      ideaTimer=setTimeout(()=>showIdeas(value),350);
    } else showIdeas(value);
  }
  $('[data-do="accept"]').disabled=!valid;
  insight.hidden=!value || (valid && step!==2);
  if(!valid) insight.textContent='Em nhập câu trả lời bằng tiếng Anh nhé.';
  else if(step===2) {
    const match=usesTerm(target,value);
    insight.classList.toggle('success',match);
    insight.textContent=match?'Đã nhận ra “'+target.term+'” trong câu của em.':'Chưa thấy “'+target.term+'”. Em có thể thử lại hoặc tiếp tục.';
  }
}
async function accept() {
  const answer=clean($('#answer').value);
  if(!/[a-z]/i.test(answer))return;
  const item={...prompt,...draft,answer};
  delete item.ai;
  delete item.text;
  draft=null;
  if(step===2){
    current.vocab={...item,target,hit:usesTerm(target,answer)};
    return advance();
  }
  turns().push(item);
  if(coach && turns().length<=2){
    const dialogue=step===0 && !(solo() && focus===0);
    if(!await consult(turns(),dialogue?'dialogue':'summary'))return;
    if(current.ai){
      if(dialogue && aiQuestion())return askFollow(aiQuestion());
      return finishConversation();
    }
    if(step===1 && prompt.ai)return finishConversation();
  }
  if(solo() && focus===0) return advance();
  let follow=nextFollowup(round(),turns());
  if(!coach && follow && globalThis.LanguageModel?.availability) {
    const token=++epoch;
    pendingCheck=new AbortController();
    setView('planning',frame('<p role="status">Đang kiểm tra ý đã trả lời trên thiết bị…</p>'));
    follow=await checkMeaning(round(),turns(),follow,pendingCheck.signal);
    if(token!==epoch) return;
    pendingCheck=null;
  }
  if(follow) return askFollow(follow);
  finishConversation();
}
function finishConversation(){
  if(solo()) advance();
  else vocabulary();
}
async function enableLocalRewrite(){
  const b=$('[data-do="rephrase"]');
  if(!b || !globalThis.LanguageModel?.availability)return;
  try {
    const state=await globalThis.LanguageModel.availability({expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]});
    if(!b.isConnected || state!=='available')return;
    b.hidden=false;
  }catch{}
}
async function rephrase(b) {
  const controller=rewrite=new AbortController();
  b.disabled=true;
  b.textContent='Đang thử cách diễn đạt khác…';
  const line=await refine(round(),coachingTurns(),target.term,controller.signal);
  if(controller.signal.aborted || !b.isConnected)return;
  rewrite=null;
  b.hidden=true;
  if(!line || line===target.example) {
    message('Chưa tìm được cách nói khác đủ sát ý của em.');
    return;
  }
  $('#alternative').innerHTML='<div class="idea-heading">Một cách nói khác</div>'+modelLine({...target,example:line});
}
function vocabCard(){
  return `<div class="word-main"><div><strong lang="en">${esc(target.term)}</strong> ${!target.ai||hasVoice(target.term)?speaker(target.term,'Nghe từ gợi ý'):''}</div>
    ${target.ipa?`<span lang="en" class="ipa">${esc(target.ipa)}</span>`:''}<p>${esc(target.meaning)}</p></div>
    <div class="example personal">
      ${guidance(target,true,false)}
      <div id="alternative"></div>
      ${btn('rephrase','Thử cách diễn đạt khác','text','hidden')}
    </div>
    <p class="muted">${esc(target.tip)}</p>`;
}
function vocabOptions(position=0){
  const skip=solo()?'':btn('skip-word','Bỏ qua '+icon('next'));
  if(!target)return `<p class="muted" role="status">${current.seedIdea?'Em thêm một hoạt động cụ thể hoặc lý do để Bandwing gợi ý sát hơn nhé.':'Nhập ý của em để nhận từ vựng và gợi ý phát triển câu.'}</p>${skip}`;
  return `<div class="choices" role="group" aria-label="Chọn một từ để nói lại">${options.map((w,j)=>btn('word',esc(w.term),'chip',`lang="en" data-index="${j}" aria-pressed="${j===position}"`)).join('')}</div>
    ${vocabCard()}
    <div class="actions">
      ${btn('challenge',(typing?'Viết câu mới':icon('mic')+' '+(solo()?'Bắt đầu nói':'Nói lại')),'solid')}
      ${skip}
    </div>`;
}
function chooseWord(position){
  clearSuggestions();
  hush();
  target=options[position];
  $('#vocab-options').innerHTML=vocabOptions(position);
  if(target&&!target.ai)enableLocalRewrite();
}
async function requestIdea(){
  if(!coach||!current.seedIdea)return $('#seed-idea').focus();
  clearSuggestions();
  const b=$('[data-do="idea-ai"]');
  if(b.disabled)return;
  b.disabled=true;
  if(!await consult(coachingTurns(),'summary',true))return;
  options=suggestions();
  rememberTerms(options);
  chooseWord(0);
  b.disabled=false;
}
function editIdea(now=false){
  clearSuggestions();
  hush();
  const field=$('#seed-idea');
  ++epoch;
  coach?.cancel();
  current.ai=null;
  current.seedIdea=clean(field.value);
  const b=$('[data-do="idea-ai"]');
  if(b)b.disabled=!current.seedIdea;
  target=null;
  options=[];
  const update=()=>{
    options=ideas(round(),coachingTurns(),current.recent);
    rememberTerms(options);
    chooseWord(0);
  };
  if(now || !current.seedIdea)return update();
  $('#vocab-options').innerHTML='<p class="muted" role="status">Đang chọn từ theo ý của em…</p>';
  ideaTimer=setTimeout(update,300);
}
function vocabulary(){
  ++epoch;
  step=2;
  options=suggestions();
  rememberTerms(options);
  target=options[0];
  const info=analyze(round(),turns());
  setView('vocabulary',frame(`
    <h2>${solo()?'Trả lời với từ gợi ý':'Nói lại với từ gợi ý'}</h2>
    ${!solo() && turns().length===1 && info.relevant && info.covered.length>=4?'<p class="success">Em đã nêu nhiều ý nên lượt này không cần hỏi thêm.</p>':''}
    <p class="original" lang="en">${esc(round().question)}</p>
    ${!solo()?`<details class="prior"><summary>Xem lại câu trả lời của em</summary>${turns().map(t=>`<p lang="en">${esc(t.answer)}</p>${playback(t)}`).join('')}</details>`:''}
    ${target?'<details class="adjust"><summary>Muốn diễn đạt ý khác?</summary>':''}
    <label class="field seed-idea">${solo()?'Ý của em':'Em nói rõ hơn một chút nhé'}
      <span>${esc(round().hint)}</span><textarea id="seed-idea" rows="2" maxlength="1200" aria-describedby="seed-help" placeholder="Nhập câu trả lời hoặc vài ý chính…"></textarea></label>
      <div class="muted" id="seed-help">Gợi ý sẽ đổi khi em sửa câu. ${solo()?btn('use-idea','Dùng câu mẫu','text'):'Câu trả lời đã ghi vẫn được giữ nguyên.'}</div>
    ${coach?btn('idea-ai','Gợi ý AI cho ý này','outline','disabled'):''}
    ${target?'</details>':''}
    <div id="vocab-options" aria-live="polite">${vocabOptions()}</div>`));
  if(!target)$('#seed-idea').focus({preventScroll:true});
  else if(!target.ai)enableLocalRewrite();
}
function advance() {
  ++epoch;
  forgetDraft();
  if(done()) return results();
  index++;
  newRound();
}
function advice(item){
  const data=analyze(item.round,coachingTurns(item));
  if(item.vocab && !item.vocab.hit) return 'Chưa nhận ra “'+item.vocab.target.term+'” trong lần nói lại. Em kiểm tra bản ghi chữ nhé.';
  if(item.ai)return (item.vocab?.target||item.ai.words[0]).tip;
  if(item.vocab?.target?.answered)return 'Em đã bổ sung chi tiết cho ý của mình. Thử nối hai ý thành một câu trả lời.';
  if(item.vocab?.target?.source)return item.vocab.target.tip;
  if(!item.turns.length) return 'Dùng lại cụm này với một trải nghiệm thật của em.';
  if(!data.relevant) return 'Thử trả lời trực tiếp bằng một hoạt động hoặc một lựa chọn cụ thể.';
  if(!data.covered.includes('why')) return 'Em đã giải thích lý do cho lựa chọn của mình chưa?';
  if(item.round.id==='childhood') return 'Kiểm tra thì quá khứ của các động từ trong câu chuyện hồi nhỏ.';
  if(!data.covered.includes('detail')) return 'Em đã nêu lý do. Lần tới, thử minh họa bằng một chi tiết cụ thể.';
  return 'Em đã có lý do và chi tiết. Thử gộp các ý thành một câu trả lời liền mạch.';
}
function recap(item,i) {
  const data=analyze(item.round,coachingTurns(item));
  const suggestion=item.vocab?.target||suggestions(item)[0];
  const all=[...item.turns,...(item.vocab?[item.vocab]:[])];
  return `<details class="recap" ${i===0?'open':''}>
    <summary>${i+1}. ${esc(item.round.name)} <small>${all.filter(t=>!t.seed).length} câu trả lời</small></summary>
    <div class="tags">${data.covered.map(key=>`<span>${slots[key]}</span>`).join('')}</div>
    ${all.map(t=>`<article>
      <b lang="en">${esc(t.question)}</b>
      ${t.target?`<p class="target">${t.hit?'Đã dùng':'Chưa nhận ra'} “${esc(t.target.term)}”</p>`:''}
      <p lang="en">${t.seed?'(Câu ban đầu) ':''}${esc(t.answer)}</p>
      ${playback(t)}${stats(t)}
    </article>`).join('')}
    ${coaching(suggestion)}
    <p class="feedback">${esc(advice(item))}</p></details>`;
}
function results(){
  voice.release();
  if(solo() && !current.vocab)rememberTerms(suggestions().slice(0,1));
  const answers=session.flatMap(s=>[...s.turns,...(s.vocab?[s.vocab]:[])]).filter(t=>!t.seed);
  const timed=answers.filter(t=>t.latencyMs!=null);
  const fast=timed.filter(t=>t.latencyMs<=3000).length;
  const attempts=session.filter(s=>s.vocab);
  const hits=attempts.filter(s=>s.vocab.hit).length;
  setView('results',`<div class="work s0"><section class="panel">
    <div class="eyebrow">Speaking · Free Time</div><h1>Hoàn thành ${session.length} lượt</h1>
    <div class="metrics">
      <span>Câu trả lời <b>${answers.length}</b></span>
      ${timed.length?`<span>Phản xạ ≤ 3 s <b>${fast}/${timed.length}</b></span>`:''}
      ${attempts.length?`<span>Dùng từ gợi ý <b>${hits}/${attempts.length}</b></span>`:''}
    </div>
    <p class="muted">${timed.length?'Thời gian tính từ khi mic bắt đầu ghi. Tiếng ồn có thể ảnh hưởng đến kết quả. ':''}Gợi ý dựa trên lời chép của em và có thể sai. Đây không phải điểm IELTS.</p>
    ${session.map(recap).join('')}
    ${answers.some(t=>t.url)?'<p class="muted">Nghe lại trước khi thoát. Bandwing sẽ xóa bản ghi khi em rời buổi luyện.</p>':''}
    <div class="actions">${btn('again',icon('replay')+' Luyện lại','solid')}${btn('home','Về Free Time')}</div>
  </section></div>`);
}
async function share(){
  const url=location.origin+'/speaking/free-time';
  try{await navigator.clipboard.writeText(url);message('Đã sao chép link Free Time.');}
  catch{window.prompt('Sao chép link Free Time',url);}
}
function leave(){
  if(['listen','live'].includes(screen)) paused();
  if(screen==='stopping') return message('Chờ bản ghi hoàn tất rồi thoát nhé.');
  hush();
  $('#exit').returnValue='stay';
  $('#exit').showModal();
}
$('#exit').addEventListener('close',()=>{if($('#exit').returnValue==='exit'){useAI=false;landing();}});
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-do]');
  if(!b||b.disabled)return;
  switch(b.dataset.do) {
    case 'guided': case 'solo': mode=b.dataset.do;landing();break;
    case 'focus': focus=Number(b.dataset.index);landing();$('.start').scrollIntoView({block:'nearest'});break;
    case 'share':share();break;
    case 'install-ai':downloadAI(b);break;
    case 'cancel-ai':coach?.cancel();break;
    case 'idea-ai':requestIdea();break;
    case 'speak':preview(b);break;
    case 'start':case 'type-start':begin(b.dataset.do==='type-start');break;
    case 'start-follow':startFollow();break;
    case 'reset-seed':$('#seed').value=round().seedText;startFollow();break;
    case 'pause':paused();break;
    case 'record':
      setView('listen',frame(`<p>Đang mở mic…</p><div class="actions">${btn('pause','Hủy')}</div>`));
      startMic(++epoch);
      break;
    case 'stop':finish();break;
    case 'retry':typing=false;ask(step,prompt,true);break;
    case 'switch-type':voice.release();typing=true;ask(step,prompt,true);break;
    case 'accept':accept();break;
    case 'skip-follow':forgetDraft();finishConversation();break;
    case 'word':chooseWord(Number(b.dataset.index));break;
    case 'use-idea':$('#seed-idea').value=round().seedText;editIdea(true);break;
    case 'rephrase':rephrase(b);break;
    case 'challenge':ask(2,{...round(),hint:target.tip});break;
    case 'skip-word':advance();break;
    case 'again':begin(typing);break;
    case 'leave':leave();break;
    case 'home':useAI=false;window.scrollTo(0,0);landing();break;
  }
});
document.addEventListener('change',e=>{
  if(e.target.id==='ai-coach'){
    useAI=e.target.checked;
    if(!useAI)install?.abort();
    refreshAI();
  }
  if(e.target.id==='ai-level')aiLevel=e.target.value;
  if(e.target.id==='topic') selected=Number(e.target.value);
  if(e.target.id==='autotext') autoText=e.target.checked;
});
document.addEventListener('input',e=>{
  if(e.target.id==='answer')inspectAnswer(true);
  if(e.target.id==='seed-idea')editIdea();
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='seed-idea' && e.key==='Enter' && !e.shiftKey && !e.isComposing){
    e.preventDefault();
    return coach?requestIdea():editIdea(true);
  }
  if(e.target.id==='answer' && e.key==='Enter' && !e.shiftKey && !e.isComposing){
    e.preventDefault();
    $('[data-do="accept"]').click();
  }
});
document.addEventListener('play',event=>{
  if(event.target.tagName!=='AUDIO')return;
  stopVoice();
  document.querySelectorAll('audio').forEach(a=>{if(a!==event.target)a.pause();});
},true);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(screen==='live') finish();
  else if(screen==='listen') paused();
  else hush();
});
window.addEventListener('pagehide',()=>{discard();stage.replaceChildren();});
window.addEventListener('pageshow',e=>{if(e.persisted)landing();});
window.speechSynthesis?.getVoices();
landing();
