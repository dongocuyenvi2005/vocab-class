'use strict';
window.BWVocabVideo=(()=>{
  const esc=window.BWClass.esc;
  const MAX_VIDEO_SECONDS=300;
  const control=(a,label,primary=false)=>'<button type="button" data-vv="'+a+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const shuffle=list=>{
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  // Completion is independent of the current watch/quiz draft. Scope it to the
  // same learner, video and lesson version as the existing resume state.
  const completionMemory=new Map();
  const cacheKey=(lesson,roster)=>'bw-video:'+roster+':'+lesson.id+':'+lesson.version;
  function readJSON(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
  function validSaved(raw,n){
    const key=i=>Number.isInteger(i)&&i>=0&&i<n;
    return !!(raw&&['watch','quiz','score'].includes(raw.phase)&&Number.isFinite(raw.at)&&raw.at>=0&&raw.at<=MAX_VIDEO_SECONDS&&
      Array.isArray(raw.seen)&&raw.seen.every(key)&&new Set(raw.seen).size===raw.seen.length&&
      (raw.focus===null||key(raw.focus))&&Number.isInteger(raw.attempt)&&raw.attempt>=0&&
      Array.isArray(raw.questions)&&Array.isArray(raw.answers)&&raw.answers.length<=raw.questions.length&&
      (raw.phase==='watch'||(n>=2&&raw.questions.length===n&&
        raw.questions.every(q=>q&&key(q.i)&&typeof q.reverse==='boolean'&&Array.isArray(q.opts)&&q.opts.length===Math.min(4,n)&&
          q.opts.every(key)&&new Set(q.opts).size===Math.min(4,n)&&q.opts.includes(q.i))&&
        new Set(raw.questions.map(q=>q.i)).size===n&&raw.answers.every((a,i)=>raw.questions[i].opts.includes(a))&&
        (raw.phase!=='score'||raw.answers.length===n))));
  }
  const validResult=(raw,n)=>validSaved(raw,n)&&raw.phase==='score';
  function completion(cache,n){
    const record=readJSON(cache+':completed'),memory=completionMemory.get(cache);
    return {
      completed:record?.completed===true||memory?.completed===true,
      result:validResult(record?.result,n)?record.result:validResult(memory?.result,n)?memory.result:null
    };
  }
  function markCompleted(cache,n,result=null){
    const old=completion(cache,n);
    const record={completed:true,result:validResult(result,n)?result:old.result};
    completionMemory.set(cache,record);
    try{localStorage.setItem(cache+':completed',JSON.stringify(record))}catch{}
    return record;
  }
  function isCompleted(lesson,roster){
    const cache=cacheKey(lesson,roster),n=lesson.words.length;
    if(completion(cache,n).completed)return true;
    // Upgrade saved score screens from the previous player, but do not treat an
    // unfinished quiz or a completed watch as a completed quiz.
    const raw=readJSON(cache);
    if(validResult(raw,n)){markCompleted(cache,n,raw);return true;}
    return false;
  }
  function hasLocalResult(lesson,roster){
    const cache=cacheKey(lesson,roster),n=lesson.words.length;
    return !!completion(cache,n).result||validResult(readJSON(cache),n);
  }
  function hasPendingQuiz(lesson,roster){
    const raw=readJSON(cacheKey(lesson,roster)),n=lesson.words.length;
    return validSaved(raw,n)&&raw.phase==='quiz'&&raw.answers.length<n;
  }
  function hasPendingReview(lesson,roster){
    const raw=readJSON(cacheKey(lesson,roster)),n=lesson.words.length;
    return validSaved(raw,n)&&raw.phase==='watch'&&raw.reviewing===true&&raw.reviewFinished!==true;
  }
  let apiWait;
  function youtube(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(apiWait)return apiWait;
    apiWait=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const old=window.onYouTubeIframeAPIReady;
      const timer=setTimeout(fail,20000);
      function fail(){
        clearTimeout(timer);script.remove();apiWait=null;
        if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=old;
        reject(Error('Không kết nối được với YouTube.'));
      }
      function ready(){
        clearTimeout(timer);script.onerror=null;window.onYouTubeIframeAPIReady=old;
        resolve(window.YT);if(typeof old==='function')old();
      }
      window.onYouTubeIframeAPIReady=ready;
      script.onerror=fail;script.async=true;script.src='https://www.youtube.com/iframe_api';
      document.head.append(script);
    });
    return apiWait;
  }
  function mount(host,lesson,roster,report,options={}){
    const {id,title,words:spoken}=lesson;
    // Keep the exact dialogue for caption anchoring. Every learner-facing
    // flashcard, quiz and result uses the corresponding study form by index.
    const words=spoken.map(w=>typeof w.study==='string'&&w.study.trim()?{...w,en:w.study.trim()}:w);
    function offset(c){
      const w=spoken[c.word];
      if(!w?.en||typeof c.en!=='string')return -1;
      const literal=w.en.toLowerCase();
      if(w.at==null)return c.en.toLowerCase().indexOf(literal);
      return Number.isInteger(w.at)&&w.at>=0&&c.en.slice(w.at,w.at+w.en.length).toLowerCase()===literal?w.at:-1;
    }
    // The catalog's stable lesson ID scopes progress, independent of its YouTube source.
    const source=lesson.youtubeId??id;
    const mediaId=typeof source==='string'&&/^[A-Za-z0-9_-]{11}$/.test(source)?source:null;
    const indices=words.map((_,i)=>i);
    // Only enable captions and word stops after the source audio has been checked.
    // wordStart/wordEnd refer to the spoken expression, not the subtitle cue.
    const proposed=Array.isArray(lesson.cues)?lesson.cues:[];
    const measured=proposed.filter(c=>Number.isInteger(c.word)&&Number.isFinite(c.wordEnd));
    const verified=lesson.transcriptVerified===true&&lesson.timingVerified===true&&proposed.length>0&&
      proposed.every((c,i)=>Number.isFinite(c.start)&&Number.isFinite(c.end)&&c.start>=0&&c.end>c.start&&
        (!i||proposed[i-1].end<=c.start)&&typeof c.en==='string'&&!!c.en.trim()&&typeof c.vi==='string'&&!!c.vi.trim()&&
        (c.word==null||(indices.includes(c.word)&&offset(c)>=0))&&
        (c.wordEnd==null||(indices.includes(c.word)&&Number.isFinite(c.wordStart)&&c.wordStart>=c.start&&c.wordEnd>c.wordStart&&c.wordEnd<=c.end)))&&
      measured.length===words.length&&new Set(measured.map(c=>c.word)).size===words.length&&
      measured.every((c,i)=>!i||measured[i-1].wordEnd<c.wordEnd);
    // A catalog row holds one timed term. Contiguous rows with the same
    // bilingual text can share one caption and replay start, but keep their
    // individual stops. Only join distinct terms in spoken order.
    const cues=[],stops=[];
    if(verified)for(const c of proposed){
      const prev=cues.at(-1),timed=Number.isFinite(c.wordEnd);
      const term=c.word==null?'':spoken[c.word].en;
      const at=term?offset(c):-1;
      const join=timed&&prev?.end===c.start&&Number.isFinite(prev.wordEnd)&&
        prev.en===c.en&&prev.vi===c.vi&&prev.marks.length>0&&at>=prev.marks.at(-1).end;
      const line=join?prev:{...c,marks:[]};
      if(join)line.end=c.end;else cues.push(line);
      if(at>=0)line.marks.push({word:c.word,at,end:at+term.length});
      if(timed)stops.push({...c,start:line.start,stop:c.wordEnd,marks:line.marks});
    }
    // Keep the full last sentence, even if the last vocabulary stop is earlier.
    // Without verified captions, rely on YouTube's ENDED event.
    const lessonEnd=cues[cues.length-1]?.end??Infinity;
    const byWord=i=>stops.find(c=>c.word===i);
    const manualWords=verified?stops.map(c=>c.word):indices;
    const cache=cacheKey(lesson,roster);
    const empty=()=>({seen:[],at:0,focus:null,phase:'watch',questions:[],answers:[],attempt:0,reviewing:false,reviewFinished:false,reviewManual:false});
    let saved=empty();
    const raw=readJSON(cache);
    if(validSaved(raw,words.length))saved=raw;
    // Mark confirmed server completion without fabricating a local score. An old
    // local score will be assigned its durable tracking UUID before archiving.
    let completed=isCompleted(lesson,roster)||options.completed===true;
    if(completed)markCompleted(cache,words.length);
    const lastResult=()=>completion(cache,words.length).result;
    if(!verified&&saved.phase==='watch')saved.focus=null;
    // Keep the existing local lesson state and resume position. Tracking adds only
    // measurement metadata and a separate durable outbox; no profile code is stored here.
    const trackingCache=cache+':sync';
    const trackingEnabled=typeof report==='function';
    const activityWasLocal=saved.at>0||saved.seen.length>0||saved.phase!=='watch';
    const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    function newAttemptId(){
      if(window.crypto?.randomUUID)return window.crypto.randomUUID();
      const bytes=new Uint8Array(16);
      if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);
      else for(let n=0;n<16;n++)bytes[n]=Math.floor(Math.random()*256);
      bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
      const h=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
    }
    function mergeRanges(ranges){
      const merged=[];
      for(const [a,b] of ranges.filter(r=>Array.isArray(r)&&r.length===2&&
        Number.isFinite(r[0])&&Number.isFinite(r[1])&&r[0]>=0&&r[1]>r[0]&&r[1]<=MAX_VIDEO_SECONDS).sort((x,y)=>x[0]-y[0])){
        const last=merged[merged.length-1];
        if(last&&a<=last[1]+1e-6)last[1]=Math.max(last[1],b);else merged.push([a,b]);
      }
      return merged;
    }
    const oldTrack=saved.tracking&&typeof saved.tracking==='object'?saved.tracking:null;
    const maxSeen=Number.isInteger(oldTrack?.maxSeen)&&oldTrack.maxSeen>=0&&oldTrack.maxSeen<=words.length?oldTrack.maxSeen:0;
    const track={
      maxSeen:Math.max(maxSeen,saved.seen.length),
      ranges:mergeRanges(Array.isArray(oldTrack?.ranges)?oldTrack.ranges:[]),
      duration:Number.isFinite(oldTrack?.duration)&&oldTrack.duration>0&&oldTrack.duration<=MAX_VIDEO_SECONDS?oldTrack.duration:0,
      ended:oldTrack?.ended===true,
      attemptId:uuidPattern.test(oldTrack?.attemptId||'')?oldTrack.attemptId:null,
      attemptLegacy:oldTrack?.attemptLegacy===true||(!oldTrack&&saved.phase!=='watch'),
      legacyWatch:oldTrack?.legacyWatch===true||(!oldTrack&&activityWasLocal)
    };
    if(saved.phase!=='watch'&&!track.attemptId)track.attemptId=newAttemptId();
    saved.tracking=track;
    const get=s=>host.querySelector(s);
    const alive=()=>!closed&&host.isConnected;
    let closed=false,player,ready=false,playing=false,serial=0,clock,deadline,bufferWatch,speechSeq=0;
    let current=null,last=0,stamp=-1,focus=null,manual=false,manualIndex=0,loadedAt=0,replayEnd=null,seekDeadline=0,pendingSpeech=null,pauseTimer,lastTick=0;
    // Flush at useful events and at most once per ~8s of ordinary playback.
    // If offline or unmounted during transmission, the unsent state stays in this
    // roster/lesson/version's outbox and resumes automatically on the next visit.
    let syncBusy=false,syncTimer=null,lastSync=0,queueMemory={pending:[],acked:{}};
    function readQueue(){
      try{
        const q=JSON.parse(localStorage.getItem(trackingCache)||'null');
        if(q&&Array.isArray(q.pending)&&q.acked&&typeof q.acked==='object')queueMemory=q;
      }catch{}
      return queueMemory;
    }
    function writeQueue(q){
      queueMemory=q;
      try{localStorage.setItem(trackingCache,JSON.stringify(q))}catch{}
    }
    function snapshot(){
      if(!trackingEnabled)return null;
      if(!track.ranges.length&&!track.maxSeen&&!track.ended&&!saved.at&&saved.phase==='watch')return null;
      const watched=track.ranges.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,track.duration||MAX_VIDEO_SECONDS)-a),0);
      const quizPhase=saved.phase!=='watch';
      if(quizPhase&&!track.attemptId)track.attemptId=newAttemptId();
      return {
        p_lesson_id:id,p_lesson_version:lesson.version,p_seen:track.maxSeen,
        p_watched_seconds:track.ranges.length?Math.round(watched*100)/100:null,
        p_duration_seconds:track.duration,
        p_watch_completed:track.ended,p_phase:saved.phase,
        p_quiz_answered:quizPhase?saved.answers.length:0,
        p_quiz_score:saved.phase==='score'?saved.questions.reduce((sum,q,i)=>sum+Number(saved.answers[i]===q.i),0):null,
        p_attempt_id:quizPhase?track.attemptId:null,
        p_legacy:quizPhase?track.attemptLegacy:track.legacyWatch
      };
    }
    function enqueue(payload){
      if(!payload)return;
      const key=payload.p_attempt_id||'watch',sig=JSON.stringify(payload),q=readQueue();
      const previous=q.pending.findIndex(item=>item.key===key);
      if(previous>=0){
        if(q.pending[previous].sig===sig)return;
        q.pending[previous]={key,sig,payload};
      }else{
        if(q.acked[key]===sig)return;
        q.pending.push({key,sig,payload});
      }
      writeQueue(q);
    }
    function syncNotice(show){
      if(!alive())return;
      let notice=get('[data-vv-sync]');
      if(!show){notice?.remove();return;}
      if(!notice){
        notice=document.createElement('small');notice.dataset.vvSync='';
        notice.setAttribute('role','status');notice.textContent='Tiến độ đã lưu trên thiết bị, sẽ tự đồng bộ khi kết nối lại.';
        host.append(notice);
      }
    }
    async function flush(){
      if(!trackingEnabled||syncBusy)return;
      clearTimeout(syncTimer);syncTimer=null;syncBusy=true;
      let failed=false;
      try{
        while(true){
          const item=readQueue().pending[0];if(!item)break;
          await report(item.payload);
          const q=readQueue();
          const same=q.pending.findIndex(other=>other.key===item.key&&other.sig===item.sig);
          if(same>=0)q.pending.splice(same,1);
          q.acked[item.key]=item.sig;
          const keys=Object.keys(q.acked);
          // Keep a modest cache: the DB deduplicates UUIDs if an older attempt resyncs.
          if(keys.length>50)for(const k of keys.slice(0,keys.length-50))delete q.acked[k];
          writeQueue(q);
        }
        syncNotice(false);
      }catch{failed=true;syncNotice(true)}
      finally{
        syncBusy=false;lastSync=Date.now();
        if(!closed&&readQueue().pending.length)
          syncTimer=setTimeout(flush,failed?15000:0);
      }
    }
    function scheduleSync(immediate=false){
      if(!trackingEnabled||!readQueue().pending.length)return;
      if(immediate){clearTimeout(syncTimer);syncTimer=null;void flush();return;}
      if(syncTimer===null&&!syncBusy)syncTimer=setTimeout(flush,Math.max(200,8000-(Date.now()-lastSync)));
    }
    function save(immediate=false){
      track.maxSeen=Math.max(track.maxSeen,saved.seen.length);
      saved.tracking=track;
      const payload=snapshot();
      try{localStorage.setItem(cache,JSON.stringify(saved))}catch{}
      // Keep the latest completed result even if another quiz draft/review later
      // replaces the resume screen. Preserve its attempt UUID for offline retry.
      if(validResult(saved,words.length)){
        completed=true;
        const archive={...saved,reviewing:false,reviewFinished:false,
          questions:saved.questions.map(q=>({...q,opts:q.opts.slice()})),answers:saved.answers.slice(),
          seen:saved.seen.slice(),tracking:{attemptId:track.attemptId,attemptLegacy:track.attemptLegacy}};
        markCompleted(cache,words.length,archive);
      }
      enqueue(payload);scheduleSync(immediate);
    }
    function updateDuration(){
      if(track.duration)return;
      try{
        const d=player?.getDuration?.();
        if(Number.isFinite(d)&&d>0&&d<=MAX_VIDEO_SECONDS)track.duration=d;
        // The student catalog carries the verified cues, not the teacher's duration field.
        else if(Number.isFinite(d)&&d>MAX_VIDEO_SECONDS&&verified&&lessonEnd<=MAX_VIDEO_SECONDS)track.duration=lessonEnd;
      }catch{}
    }
    function recordRange(a,b){
      // A range comes only from continuous, visible YouTube PLAYING ticks;
      // seeking, replaying an already-covered interval and manual review do not
      // inflate unique coverage. Clip duration is confirmed by the player.
      if(document.hidden||!Number.isFinite(a)||!Number.isFinite(b)||b<=a)return;
      updateDuration();
      a=Math.max(a,0);b=Math.min(b,track.duration||MAX_VIDEO_SECONDS);
      if(b<=a)return;
      const ranges=track.ranges,lastRange=ranges[ranges.length-1];
      if(lastRange&&a>=lastRange[0]&&a<=lastRange[1]+1e-6)lastRange[1]=Math.max(lastRange[1],b);
      else track.ranges=mergeRanges([...ranges,[a,b]]);
      track.legacyWatch=false;
    }
    function quiet(){pendingSpeech=null;clearTimeout(pauseTimer);speechSeq++;window.speechSynthesis?.cancel()}
    function unlockPauseControls(){
      host.querySelectorAll('[data-vv=speak],[data-vv=repeat],[data-vv=continue]').forEach(b=>b.disabled=false);
    }
    function finishPause(){
      if(!alive()||focus===null||manual)return;
      const term=pendingSpeech;
      pendingSpeech=null;clearTimeout(pauseTimer);
      unlockPauseControls();
      if(term===focus&&!document.hidden)say(term);
    }
    function requestPauseSpeech(i){
      if(!ready)return;
      quiet();pendingSpeech=i;
      if([0,2].includes(player.getPlayerState?.())){finishPause();return}
      host.querySelectorAll('[data-vv=speak],[data-vv=repeat],[data-vv=continue]').forEach(b=>b.disabled=true);
      pauseTimer=setTimeout(()=>{
        if(!alive()||focus===null)return;
        if([0,2].includes(player.getPlayerState?.())){finishPause();return}
        pendingSpeech=null;unlockPauseControls();
        const info=get('[data-voice]');if(info)info.textContent='Trình phát chưa xác nhận đã dừng. Bấm Nghe lại để thử dừng video và nghe từ.';
      },2500);
      player.pauseVideo();
    }
    function say(i){
      quiet();
      const n=speechSeq,info=get('[data-voice]');
      if(info)info.textContent='';
      const fallback=()=>{
        if(n===speechSeq&&alive()&&info?.isConnected)info.textContent='Chưa phát được giọng Anh. Bấm Nghe lại hoặc bật giọng tiếng Anh trên thiết bị.';
      };
      try{
        if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fallback();
        const synth=window.speechSynthesis;
        const text=words[i].en.replace(/\bsth\b\.?/gi,'something').replace(/\bsb\b\.?/gi,'somebody');
        const u=new SpeechSynthesisUtterance(text);
        u.lang='en-US';u.rate=.88;
        const voices=synth.getVoices?.()||[];
        const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang)&&v.localService)||voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices.find(v=>/^en[-_]/i.test(v.lang));
        if(voice)u.voice=voice;
        u.onerror=fallback;
        synth.resume?.();synth.speak(u);
      }catch{fallback()}
    }
    function destroyPlayer(){
      serial++;clearInterval(clock);clearTimeout(deadline);clearTimeout(bufferWatch);
      quiet();ready=playing=false;
      const p=player;player=null;try{p?.destroy()}catch{}
    }
    function highlight(c){
      let html='',offset=0;
      for(const {word,at,end} of c.marks){
        html+=esc(c.en.slice(offset,at))+'<button type="button" class="vv-focus" data-term="'+word+'">'+esc(c.en.slice(at,end))+'</button>';
        offset=end;
      }
      return html+esc(c.en.slice(offset));
    }
    function caption(c){
      if(!verified||current===c)return;
      current=c;
      const box=get('.vv-caption');if(!box)return;
      box.innerHTML=c?'<div class="vv-en" lang="en">'+highlight(c)+'</div><div class="vv-vi">'+esc(c.vi)+'</div>':'';
    }
    function notebook(){
      const panel=get('.vv-notes');if(!panel)return;
      const done=saved.seen.length;
      panel.innerHTML='<div class="vv-count"><h3>'+(verified?'Từ đã gặp':'Từ đã ôn')+'</h3><strong>'+done+' / '+words.length+'</strong></div>'+
        '<progress max="'+words.length+'" value="'+done+'" aria-label="Số từ đã ôn"></progress>'+
        (done?'<div class="vv-records">'+saved.seen.slice().sort((a,b)=>b-a).map(i=>'<button type="button" data-review="'+i+'"><span lang="en">'+esc(words[i].en)+'</span>'+(verified?'<small>'+time(byWord(i).wordStart)+'</small>':'')+'</button>').join('')+'</div>':
        (verified?'<p>Video sẽ dừng ở cuối từ hoặc cụm từ gạch chân. Nghe phát âm rồi bấm <b>Xem tiếp</b>.</p>':'<p>Ôn từ vựng trong bài và làm quiz khi xem xong.</p>'))+
        (!verified&&!manual?'<div class="vv-replay">'+control('manual','Ôn từ & làm quiz',true)+'</div>':'');
    }
    function resetFocus(){
      quiet();focus=null;saved.focus=null;
      const box=get('.vv-term');if(box){box.hidden=true;box.innerHTML=''}
      const layer=get('.vv-term-layer');if(layer)layer.hidden=true;
    }
    function reveal(i,context=byWord(i),speakNow=true){
      if(!alive()||saved.phase!=='watch')return;
      clearTimeout(bufferWatch);quiet();
      playing=false;replayEnd=null;seekDeadline=0;
      focus=i;saved.focus=i;
      if(!saved.seen.includes(i))saved.seen.push(i);
      if(speakNow)track.legacyWatch=false;
      save(true);caption(context);notebook();
      const w=words[i],box=get('.vv-term');
      const layer=get('.vv-term-layer');if(layer)layer.hidden=false;
      box.hidden=false;
      box.innerHTML='<div class="vv-definition"><strong lang="en">'+esc(w.en)+'</strong>'+
        '<span class="vv-ipa" lang="en">'+esc(w.ipa)+'</span><b>'+esc(w.vi)+'</b><p>'+esc(w.note)+'</p></div>'+
        '<div class="vv-term-actions"><div class="vv-replay">'+control('speak','Nghe lại')+(!manual&&verified?control('repeat','Nghe lại câu'):'')+'</div>'+
        '<small data-voice role="status"></small>'+
        control(manual?'step':'continue',manual?(manualIndex===manualWords.length-1?'Làm quiz →':'Từ tiếp theo →'):'Xem tiếp →',true)+'</div>';
      if(!ready&&!manual)box.querySelectorAll('[data-vv=repeat],[data-vv=continue]').forEach(b=>b.disabled=true);
      if(!manual&&ready){
        if(speakNow)requestPauseSpeech(i);else player.pauseVideo();
      }else if(speakNow)say(i);
      if(speakNow&&window.innerWidth<=880)(get('.vv-player')||box).scrollIntoView({block:'nearest',behavior:'instant'});
    }
    function finishWatch(){
      updateDuration();track.ended=true;track.legacyWatch=false;
      if(saved.reviewing===true)reviewComplete();else startQuiz();
    }
    function tick(){
      if(!alive()||manual||!ready||!playing||focus!==null||saved.phase!=='watch')return;
      const t=player.getCurrentTime();if(!Number.isFinite(t)||t<0)return;
      // A PLAYING event can precede YouTube's seek. Ignore the old playhead.
      if(replayEnd&&seekDeadline){
        if(t>=replayEnd.start-.8&&t<replayEnd.stop){seekDeadline=0;last=t;lastTick=performance.now();}
        else if(performance.now()<seekDeadline)return;
        else{const item=replayEnd;reveal(item.word,item,false);showFailure('Chưa tua về đúng câu. Hãy thử lại.');return}
      }
      const now=performance.now(),before=last;
      const rate=player.getPlaybackRate?.()||1;
      const continuous=t>=before&&t-before<=Math.max(.42,(now-lastTick)*rate/1000+.24);
      if(continuous)recordRange(before,t);
      // A late tick or a seek into the outro must not invalidate the saved quiz.
      last=t;lastTick=now;saved.at=Math.min(t,lessonEnd,MAX_VIDEO_SECONDS);
      if(Math.floor(t)!==stamp){stamp=Math.floor(t);save()}
      if(replayEnd!==null&&continuous&&before<replayEnd.stop&&t>=replayEnd.stop){const item=replayEnd;reveal(item.word,item);return}
      if(replayEnd===null&&continuous){
        const pause=stops.find(c=>!saved.seen.includes(c.word)&&before<c.stop&&t>=c.stop);
        if(pause){reveal(pause.word,pause);return}
      }
      if(replayEnd===null&&t>=lessonEnd){finishWatch();return}
      caption(cues.find(c=>t>=c.start&&t<c.end)||null);
    }
    function playFrom(t,until=null){
      if(!ready||manual)return;
      resetFocus();replayEnd=until;seekDeadline=until?performance.now()+4000:0;
      if(t!=null){
        last=saved.at=Math.max(0,t);lastTick=performance.now();stamp=-1;playing=false;
        player.seekTo(last,true);
      }
      save();player.playVideo();
      if(!player)return; // Resuming at the cutoff can finish the lesson immediately.
      if(window.innerWidth<=880)get('.vv-stage').scrollIntoView({block:'nearest',behavior:'instant'});
      if(player.getPlayerState?.()===1)playing=true;
    }
    function showFailure(msg){
      if(!alive()||saved.phase!=='watch'||manual)return;
      const el=get('.vv-error');if(!el)return;
      el.hidden=false;
      el.innerHTML='<p>'+esc(msg)+'</p><div>'+control('retry','Thử lại')+
        (mediaId?'<a href="https://www.youtube.com/watch?v='+encodeURIComponent(mediaId)+'" rel="noopener noreferrer" target="_blank">Mở trên YouTube ↗</a>':'')+
        control('manual','Ôn từ & làm quiz')+'</div>';
    }
    function bufferTimer(){
      clearTimeout(bufferWatch);
      bufferWatch=setTimeout(()=>showFailure('Video đang tải quá lâu. Kiểm tra đường truyền hoặc mở clip trên YouTube.'),24000);
    }
    async function watch(){
      destroyPlayer();manual=false;replayEnd=null;current=undefined;stamp=-1;
      const token=serial;const valid=()=>token===serial&&alive()&&saved.phase==='watch';
      focus=null;loadedAt=Math.max(0,saved.at-0.3);last=loadedAt;lastTick=performance.now();
      host.innerHTML='<section class="vv-watch"><div class="vv-stage"><div class="vv-bar"><h1>'+esc(title)+'</h1>'+
        '<div>'+control('restart','Xem từ đầu')+(completed&&lastResult()?control('last-result','Kết quả gần nhất'):'')+'</div></div>'+
        '<div class="vv-player"><div id="vv-youtube"></div><div class="vv-term-layer" hidden><div class="vv-term" aria-live="polite" hidden></div></div></div><div class="vv-error" role="status" hidden></div>'+
        '<div class="vv-caption"><div class="vv-en">'+(saved.at>2?'Tiếp tục từ '+time(saved.at):'Bấm phát để bắt đầu')+'</div>'+
        '<div class="vv-vi">'+(verified?'Phụ đề học tập Anh – Việt · '+words.length+' từ và cụm từ':'Đang đối chiếu phụ đề với âm thanh gốc. Tạm ẩn phụ đề và điểm tự dừng.')+'</div></div></div>'+
        '<aside class="vv-aside"><div class="vv-notes"></div></aside></section>';
      notebook();
      if(verified&&saved.focus!==null)reveal(saved.focus,byWord(saved.focus),false);
      if(!mediaId){showFailure('Chưa có đường dẫn YouTube hợp lệ cho bài học này.');return;}
      try{
        const yt=await youtube();if(!valid())return;
        deadline=setTimeout(()=>showFailure('Chưa mở được trình phát YouTube.'),20000);
        player=new yt.Player('vv-youtube',{
          videoId:mediaId,width:'100%',height:'100%',
          playerVars:{origin:location.origin,playsinline:1,rel:0,fs:0,start:Math.floor(loadedAt),hl:'vi',cc_lang_pref:'en'},
          events:{
            onReady:e=>{
              if(!valid())return;clearTimeout(deadline);ready=true;updateDuration();
              const frame=e.target.getIframe();frame.title=title;
              get('.vv-error').hidden=true;
              host.querySelectorAll('[data-vv=repeat],[data-vv=continue]').forEach(b=>b.disabled=false);
              clock=setInterval(tick,40);
            },
            onStateChange:e=>{
              if(!valid())return;
              clearTimeout(bufferWatch);
              if(e.data===0){
                if(playing)tick();
                if(!valid())return; // The last tick may already have opened the quiz.
                if(focus!==null){finishPause();return}
                finishWatch();return;
              }
              playing=e.data===1;
              if(e.data===2){finishPause();save(true);return}
              if(playing){
                if(focus!==null)resetFocus();
                last=player.getCurrentTime();lastTick=performance.now();
                get('.vv-error').hidden=true;tick();
              }else if(e.data===3){
                if(seekDeadline)seekDeadline=performance.now()+4000;
                bufferTimer();
              }
            },
            onAutoplayBlocked:()=>{if(valid())showFailure('Trình duyệt đang chặn tự phát. Bấm nút phát trong video để tiếp tục.')},
            onError:e=>{
              if(!valid())return;clearTimeout(deadline);clearTimeout(bufferWatch);quiet();unlockPauseControls();
              showFailure([101,150].includes(e.data)?'YouTube đã tắt phát nhúng cho clip này.':'YouTube chưa phát được clip trên thiết bị này.');
            }
          }
        });
      }catch(e){if(valid())showFailure('Không kết nối được với trình phát YouTube.')}
    }
    function fallback(){
      destroyPlayer();manual=true;current=null;manualIndex=0;
      host.innerHTML='<section class="vv-watch"><div class="vv-stage"><div class="vv-bar"><h1>Ôn từ vựng</h1>'+control('retry','Quay lại video')+'</div>'+
        '<div class="vv-caption">'+(verified?'':'<div class="vv-en">Ôn '+words.length+' từ và cụm từ</div><div class="vv-vi">Phụ đề đang được đối chiếu với âm thanh gốc.</div>')+'</div></div><aside class="vv-aside"><div class="vv-term" aria-live="polite"></div><div class="vv-notes"></div></aside></section>';
      reveal(manualWords[0]);
    }
    // Review is explicit and starts from the first frame. It preserves the last
    // completed result and the teacher's cumulative coverage/attempt accounting.
    // At replay end, offer a new quiz instead of creating one automatically.
    function beginReview(){
      save(true);
      const attempt=saved.attempt;
      saved=empty();saved.attempt=attempt;saved.reviewing=completed;
      track.attemptId=null;track.attemptLegacy=false;track.legacyWatch=false;
      save(true);watch();
    }
    function reviewComplete(){
      const wasManual=manual||saved.reviewManual===true;saved.reviewManual=wasManual;
      destroyPlayer();saved.phase='watch';saved.focus=null;saved.reviewing=true;
      saved.reviewFinished=true;save(true);
      host.innerHTML='<section class="vv-test"><div class="vv-bar"><h1>'+(wasManual?'Đã ôn lại từ vựng':'Đã xem lại video')+'</h1></div>'+
        '<p>Kết quả quiz trước vẫn được giữ lại. Em có thể xem lại hoặc làm quiz thêm lần nữa.</p>'+
        '<div class="vv-result-actions">'+control('again','Làm lại quiz',true)+control('restart','Xem lại video')+
        (lastResult()?control('last-result','Kết quả gần nhất'):'')+'</div></section>';
    }
    function showLastResult(){
      const archive=lastResult();if(!archive)return;
      save(true);destroyPlayer();
      // Restore the completed attempt without generating a fresh submission.
      // Metrics from the watch review remain in the current aggregated track.
      const attempt=Math.max(saved.attempt,archive.attempt);
      saved={...archive,attempt,reviewing:false,reviewFinished:false,
        questions:archive.questions.map(q=>({...q,opts:q.opts.slice()})),answers:archive.answers.slice(),
        seen:archive.seen.slice()};
      track.attemptId=uuidPattern.test(archive.tracking?.attemptId||'')?archive.tracking.attemptId:newAttemptId();
      track.attemptLegacy=archive.tracking?.attemptLegacy===true||!archive.tracking?.attemptId;result();
    }
    function startQuiz(){
      destroyPlayer();saved.phase='quiz';saved.focus=null;saved.reviewing=false;saved.reviewFinished=false;saved.reviewManual=false;
      const order=shuffle(indices);
      const previous=saved.questions.length?saved.questions:(lastResult()?.questions||[]);
      saved.questions=order.map((i,index)=>{
        const reverse=previous.length?!previous.find(q=>q.i===i).reverse:index%2===1;
        const opts=shuffle([i,...shuffle(indices.filter(v=>v!==i)).slice(0,3)]);
        return {i,reverse,opts};
      });
      saved.answers=[];saved.attempt++;
      track.attemptId=newAttemptId();track.attemptLegacy=false;
      save(true);quiz();
      window.scrollTo(0,0);
    }
    function quiz(){
      const pos=saved.answers.length,q=saved.questions[pos];
      if(!q){result();return}
      const from=q.reverse?'vi':'en',to=q.reverse?'en':'vi';
      host.innerHTML='<section class="vv-test"><div class="vv-bar"><h1>Kiểm tra từ vựng</h1><strong>Câu '+(pos+1)+' / '+words.length+'</strong></div>'+
        '<progress max="'+words.length+'" value="'+pos+'" aria-label="Số câu đã trả lời"></progress>'+
        '<form id="vv-question"><fieldset><legend><small>'+(q.reverse?'Chọn từ tiếng Anh':'Chọn nghĩa tiếng Việt')+'</small>'+
        '<span lang="'+from+'">'+esc(words[q.i][from])+'</span></legend>'+
        '<div class="vv-options">'+q.opts.map((v,n)=>'<label><input type="radio" name="choice" value="'+v+'" required><b>'+'ABCD'[n]+'</b><span lang="'+to+'">'+esc(words[v][to])+'</span></label>').join('')+
        '</div></fieldset><div class="vv-send"><button class="primary" type="submit" disabled>'+(pos===words.length-1?'Nộp bài':'Câu tiếp theo →')+'</button></div></form></section>';
      const form=get('#vv-question');form.onchange=()=>{form.querySelector('[type=submit]').disabled=false};
      form.onsubmit=e=>{
        e.preventDefault();if(!form.isConnected||saved.answers.length!==pos)return;
        const selected=form.querySelector('input:checked');if(!selected)return;
        saved.answers.push(Number(selected.value));track.attemptLegacy=false;save();quiz();
      };
    }
    function result(){
      saved.phase='score';saved.reviewing=false;saved.reviewFinished=false;completed=true;save(true);
      const score=saved.questions.reduce((total,q,i)=>total+Number(saved.answers[i]===q.i),0);
      host.innerHTML='<section class="vv-test"><div class="vv-bar"><h1>Kết quả</h1><strong>'+score+' / '+words.length+' câu đúng</strong></div>'+
        '<div class="vv-result-actions">'+control('again','Làm lại · Đảo chiều',true)+control('restart','Xem lại video')+'</div>'+
        '<div class="vv-list">'+saved.questions.map((q,i)=>{
          const w=words[q.i],answer=saved.answers[i],ok=answer===q.i;
          return '<div class="vv-row '+(ok?'is-right':'is-wrong')+'"><span class="vv-mark" aria-label="'+(ok?'Đúng':'Sai')+'">'+(ok?'✓':'✗')+'</span>'+
            '<div><strong lang="en">'+esc(w.en)+'</strong> <span class="vv-ipa" lang="en">'+esc(w.ipa)+'</span><div>'+esc(w.vi)+'</div>'+
            (ok?'':'<small>Em chọn “'+esc(words[answer][q.reverse?'en':'vi'])+'”</small>')+'</div>'+
            '<button type="button" data-pronounce="'+q.i+'" aria-label="Nghe '+esc(w.en)+'">Nghe</button></div>';
        }).join('')+'</div><small data-voice role="status"></small></section>';
    }
    function click(e){
      const b=e.target.closest('button');if(!b||!host.contains(b))return;
      const d=b.dataset;
      if(d.pronounce!=null){say(+d.pronounce);return}
      if(d.term!=null||d.review!=null){
        const i=Number(d.term??d.review);
        if(manual)manualIndex=manualWords.indexOf(i);
        reveal(i,d.term!=null&&current?.word===i?current:byWord(i));return;
      }
      switch(d.vv){
        case 'retry':watch();break;
        case 'manual':fallback();break;
        case 'step':if(++manualIndex===manualWords.length){if(saved.reviewing===true)reviewComplete();else startQuiz()}else reveal(manualWords[manualIndex]);break;
        case 'restart':beginReview();break;
        case 'last-result':showLastResult();break;
        case 'speak':if(focus!==null){if(manual)say(focus);else requestPauseSpeech(focus)}break;
        case 'repeat':if(verified&&focus!==null){const c=byWord(focus);playFrom(c.start,c)}break;
        case 'continue':
          // A word can stop playback exactly at the end of the last sentence.
          if(saved.at>=lessonEnd||player.getPlayerState?.()===0)finishWatch();
          else playFrom();
          break;
        case 'again':startQuiz();break;
      }
    }
    function visibility(){
      if(document.hidden&&alive()){
        if(saved.phase==='watch'){quiet();if(playing&&ready)player.pauseVideo();}
        save(true);
      }
    }
    const online=()=>scheduleSync(true);
    host.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);
    window.addEventListener('online',online);
    if(activityWasLocal||track.maxSeen||track.ranges.length||track.ended||readQueue().pending.length)save(true);
    if(options.review===true&&saved.phase==='watch'&&saved.reviewing===true&&saved.reviewFinished!==true)watch();
    else if(options.review===true&&saved.phase==='quiz'&&saved.answers.length<words.length)quiz();
    else if(options.review===true)beginReview();
    else if(options.result===true&&lastResult())showLastResult();
    else if(saved.phase==='score')result();
    else if(saved.phase==='quiz')quiz();
    else if(saved.reviewing===true&&saved.reviewFinished===true)reviewComplete();
    else watch();
    return ()=>{save(true);closed=true;clearTimeout(syncTimer);destroyPlayer();
      host.removeEventListener('click',click);document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('online',online);};
  }
  // The catalogue only needs a read-only summary, never answers or sync data.
  function resumeInfo(lesson,roster){
    const raw=readJSON(cacheKey(lesson,roster)),n=lesson.words.length;
    if(!validSaved(raw,n)||raw.phase==='score'||raw.reviewFinished)return null;
    if(raw.phase==='quiz')return {quiz:true,ratio:raw.answers.length/n};
    if(!raw.at&&!raw.seen.length&&!raw.reviewing)return null;
    const end=lesson.cues?.[lesson.cues.length-1]?.end||raw.tracking?.duration;
    const ratio=Number.isFinite(end)&&end>0?raw.at/end:raw.seen.length/(n||1);
    return {quiz:false,ratio:Math.min(1,ratio)};
  }
  return Object.freeze({mount,resumeInfo,isCompleted,hasLocalResult,hasPendingQuiz,hasPendingReview});
})();
