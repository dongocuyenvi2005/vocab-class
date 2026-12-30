'use strict';
// Read-only teacher view. The server authorizes the selected class and returns
// roster + progress for that class only. No learner records are cached locally.
window.BWVideoTracking=(()=>{
  const esc=value=>BWClass.esc(value);
  const states={
    not_started:{label:'Chưa bắt đầu',short:'Chưa bắt đầu',style:'idle'},
    watching:{label:'Đang xem video',short:'Đang xem',style:'watching'},
    quiz_pending:{label:'Chờ làm quiz',short:'Chờ quiz',style:'pending'},
    quiz_in_progress:{label:'Đang làm quiz',short:'Đang làm quiz',style:'pending'},
    completed:{label:'Đã nộp quiz bản mới',short:'Đã nộp',style:'done'},
    previously_completed:{label:'Đã nộp bản trước',short:'Đã nộp bản trước',style:'done'}
  };
  const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
  const whole=v=>{const n=finite(v);return n!==null&&n>=0?Math.floor(n):null;};
  const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLocaleLowerCase('vi').trim();
  const pad=n=>String(n).padStart(2,'0');
  const formatDuration=v=>{
    const n=whole(v);
    return n===null?'—':Math.floor(n/60)+':'+pad(n%60);
  };
  const when=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
  const formatTime=v=>v&&Number.isFinite(Date.parse(v))?when.format(new Date(v)):'—';
  const statusOf=(row,previous=null)=>row&&Object.prototype.hasOwnProperty.call(states,row.status)&&row.status!=='not_started'
    ?row.status:row&&(row.quiz_completed||whole(row.score)!==null)?'completed'
    :row&&row.video_completed?'quiz_pending':row?'watching':previous?'previously_completed':'not_started';
  const progressPercent=row=>{
    if(!row)return null;
    const p=finite(row.progress_percent);
    return p===null?null:Math.max(0,Math.min(100,Math.round(p)));
  };
  const chip=(row,short=false,previous=null)=>{
    const meta=states[statusOf(row,previous)];
    return '<span class="tvt-chip tvt-'+meta.style+'">'+meta[short?'short':'label']+'</span>';
  };
  const score=(value,total)=>{
    const s=whole(value),t=whole(total);
    return s===null?'—':String(s)+(t!==null&&t>0?'/'+t:'');
  };
  function buildData(raw){
    const lessons=Array.isArray(raw?.lessons)?raw.lessons.filter(x=>x?.id&&x?.title):[];
    const roster=Array.isArray(raw?.roster)?raw.roster.filter(x=>x?.id&&x?.name):[];
    lessons.forEach((l,i)=>{l={...l,number:pad(i+1)};lessons[i]=l;});
    roster.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
    const byKey=new Map(),allowedStudents=new Set(roster.map(r=>String(r.id))),versions=new Map(lessons.map(l=>[String(l.id),l.version]));
    for(const row of Array.isArray(raw?.progress)?raw.progress:[]){
      if(!row||!allowedStudents.has(String(row.roster_id))||!versions.has(String(row.lesson_id)))continue;
      const v=versions.get(String(row.lesson_id));
      if(v!==undefined&&row.lesson_version!==undefined&&String(v)!==String(row.lesson_version))continue;
      const k=JSON.stringify([String(row.roster_id),String(row.lesson_id)]);
      const old=byKey.get(k);
      if(!old||String(row.updated_at||'')>=String(old.updated_at||''))byKey.set(k,row);
    }
    const previousByKey=new Map();
    for(const row of Array.isArray(raw?.previous_scores)?raw.previous_scores:[]){
      if(!row||!allowedStudents.has(String(row.roster_id))||!versions.has(String(row.lesson_id))
        ||String(versions.get(String(row.lesson_id)))!==String(row.current_version)
        ||String(row.lesson_version)===String(row.current_version)
        ||whole(row.score)===null||whole(row.total)===null||whole(row.total)===0)continue;
      const k=JSON.stringify([String(row.roster_id),String(row.lesson_id)]);
      const old=previousByKey.get(k);
      if(!old||String(row.submitted_at||'')>=String(old.submitted_at||''))previousByKey.set(k,row);
    }
    return {lessons,roster,get:(id,lesson)=>byKey.get(JSON.stringify([String(id),String(lesson)]))||null,
      getPrevious:(id,lesson)=>previousByKey.get(JSON.stringify([String(id),String(lesson)]))||null};
  }
  function detailVideo(row){
    if(!row)return '<span class="tvt-dim">—</span><small>Chưa ghi nhận</small>';
    const pct=progressPercent(row),watched=whole(row.watched_seconds),duration=whole(row.duration_seconds);
    const done=row.video_completed?'Đã tới cuối video':watched===null?'Chưa xác nhận tới cuối':'Chưa tới cuối video';
    return '<div class="tvt-video-progress"><strong>'+esc(pct===null?'—':pct+'%')+'</strong>'+
      (pct===null?'':'<progress max="100" value="'+pct+'" aria-label="Phần video đã xem: '+pct+'%"></progress>')+'</div>'+
      '<small>'+esc(watched===null?'Chưa đo được thời lượng':formatDuration(watched)+(duration===null?' đã xem':' / '+formatDuration(duration)))+'</small>'+
      '<small class="'+(row.video_completed?'tvt-good':'')+'">'+done+'</small>';
  }
  function detailQuiz(row,l,previous){
    const old=previous?'<small>Quiz bản trước: '+esc(score(previous.score,previous.total))+'</small>':'';
    if(!row)return '<span class="tvt-dim">—</span>'+old;
    const t=whole(row.total)??whole(l.word_count);
    const best=whole(row.best_score),current=whole(row.quiz_answered),last=whole(row.score);
    let out=last!==null?'<strong class="tvt-score">'+esc(score(last,t))+'</strong><small>Điểm cao nhất: '+esc(score(best??last,t))+'</small>':'<span class="tvt-dim">—</span>';
    if(statusOf(row)==='quiz_in_progress'&&current!==null)out+='<small>Đang làm: '+esc(score(current,t))+' câu</small>';
    return out+old;
  }
  function summary(data,chosen){
    const lessons=chosen?data.lessons.filter(l=>l.id===chosen):data.lessons;
    const counts={not_started:0,watching:0,quiz_pending:0,quiz_in_progress:0,completed:0,previously_completed:0,total:0,video_completed:0,quiz_completed:0,previous_quiz_completed:0};
    for(const r of data.roster)for(const l of lessons){
      const p=data.get(r.id,l.id),previous=data.getPrevious(r.id,l.id);counts[statusOf(p,previous)]++;counts.total++;
      if(previous)counts.previous_quiz_completed++;
      if(p?.video_completed)counts.video_completed++;
      if(p&&(p.quiz_completed||whole(p.score)!==null))counts.quiz_completed++;
    }
    return counts;
  }
  function matrixCell(row,l,previous){
    const p=progressPercent(row),t=whole(row?.total)??whole(l.word_count),s=whole(row?.score);
    return '<div class="tvt-matrix-item">'+chip(row,true,previous)+(row?
      '<small>Video: '+esc(p===null?'—':p+'%')+(row.video_completed?' · Tới cuối':'')+'</small>'+
      '<small>Quiz: '+esc(s===null?'—':score(s,t))+'</small>'
      :'<small>Video: —</small><small>Quiz: —</small>')+(previous?'<small>Quiz bản trước: '+esc(score(previous.score,previous.total))+'</small>':'')+'</div>';
  }
  async function mount(db,c,app,note){
    if(!BWTeacher.videoTrackingAllowed(c))throw Error('Mục này chỉ bật cho các lớp học sinh đang hoạt động.');
    app.className='t-class tvt-page';
    app.innerHTML='<div class="w-head tvt-head"><div><h1>THEO DÕI VIDEO</h1><p>'+esc(c.name)+' · Học từ qua video &amp; quiz</p></div><div class="w-actions"><a class="tvt-back" href="'+esc(BWTeacher.links(c.id).overview)+'">← Về lớp</a><a class="tvt-back" href="classes.html?view=video-editor">Quản lý video</a><button type="button" id="tvt-refresh">Làm mới</button></div></div>'+
      '<section class="w-panel tvt-report" aria-label="Theo dõi tiến độ"><div id="tvt-loading" role="status">Đang tải tiến độ…</div><div id="tvt-body" hidden>'+
      '<div class="tvt-filters"><label>Video<select id="tvt-lesson" aria-label="Chọn video"></select></label><label>Học sinh<input id="tvt-search" placeholder="Tìm họ tên…" type="search" autocomplete="off"></label><label>Trạng thái<select id="tvt-status"><option value="">Tất cả trạng thái</option>'+
      Object.entries(states).map(([id,s])=>'<option value="'+id+'">'+s.label+'</option>').join('')+'</select></label></div>'+
      '<div id="tvt-metrics" class="tvt-metrics" aria-label="Tổng quan"></div><div class="tvt-table-title"><h2 id="tvt-table-title">Tiến độ từng học sinh</h2><small id="tvt-count" aria-live="polite"></small></div><div id="tvt-table" class="tablewrap" role="region" tabindex="0" aria-label="Bảng tiến độ từng học sinh"></div>'+
      '<p class="tvt-footnote">Tiến độ video là phần thời lượng đã xem được ghi nhận (không tính phần tua). Đã tới cuối video không nhất thiết là xem đủ 100%. “Đã nộp bản mới” là đã nộp ít nhất một lần cho danh sách từ hiện tại. Điểm quiz bản trước giữ nguyên số câu của bản cũ; không tính vào tiến độ bản mới. Dấu — là chưa có dữ liệu; lượt học cũ lưu trên trình duyệt có thể chưa xuất hiện cho tới khi học sinh mở lại bài.</p></div></section>';
    const find=id=>app.querySelector('#'+id),lessonInput=find('tvt-lesson'),search=find('tvt-search'),filter=find('tvt-status'),body=find('tvt-body'),loading=find('tvt-loading'),refreshBtn=find('tvt-refresh'),metrics=find('tvt-metrics'),table=find('tvt-table');
    let data=null,busy=false;
    function render(){
      if(!data)return;
      const chosen=lessonInput.value,lesson=data.lessons.find(l=>String(l.id)===chosen),chosenId=lesson?.id||'';
      const counts=summary(data,chosenId),noun=lesson?'học sinh':'lượt học';
      const matching=data.roster.filter(r=>normalize(r.name).includes(normalize(search.value)));
      // Status is a per-video filter; for the class-wide matrix each learner can
      // have different states for different videos, so disable that filter.
      filter.disabled=!lesson;
      if(!lesson)filter.value='';
      const roster=lesson&&filter.value?matching.filter(r=>statusOf(data.get(r.id,lesson.id),data.getPrevious(r.id,lesson.id))===filter.value):matching;
      metrics.innerHTML=[
        [counts.total,lesson?'Học sinh':'Học sinh × video','neutral'],
        [counts.video_completed,'Đã tới cuối video','watching'],
        [counts.quiz_completed,'Đã nộp bản mới','done'],
        ...(counts.previous_quiz_completed?[[counts.previous_quiz_completed,'Đã nộp bản trước','done']]:[]),
        [counts.quiz_pending+counts.quiz_in_progress,'Chờ / đang làm quiz','pending'],
        [counts.not_started,'Chưa bắt đầu','idle']
      ].map(([n,label,kind])=>'<div class="tvt-metric tvt-metric-'+kind+'"><strong>'+n+'</strong><small>'+label+'</small></div>').join('');
      find('tvt-table-title').textContent=lesson?'Video '+lesson.number+' · '+lesson.title:'Tiến độ các video';
      find('tvt-count').textContent=roster.length+'/'+data.roster.length+' học sinh · '+counts.quiz_completed+'/'+counts.total+' '+noun+' đã nộp bản mới';
      if(!data.lessons.length){table.innerHTML='<p class="tvt-empty">Chưa có video được giao.</p>';return;}
      if(!roster.length){table.innerHTML='<p class="tvt-empty">'+(data.roster.length?'Không tìm thấy học sinh phù hợp.':'Chưa có học sinh đang hoạt động.')+'</p>';return;}
      if(lesson){
        table.innerHTML='<table class="tvt-detail"><thead><tr><th scope="col">Họ và tên</th><th scope="col">Video</th><th scope="col">Từ đã ôn</th><th scope="col">Quiz gần nhất</th><th scope="col">Lượt nộp</th><th scope="col">Trạng thái</th><th scope="col">Cập nhật gần nhất</th></tr></thead><tbody>'+
          roster.map(r=>{
            const row=data.get(r.id,lesson.id),previous=data.getPrevious(r.id,lesson.id);
            const seen=whole(row?.word_count_seen),total=whole(row?.word_count_total)??whole(lesson.word_count),tries=whole(row?.attempts);
            return '<tr><th scope="row">'+esc(r.name)+'</th><td>'+detailVideo(row)+'</td><td>'+esc(seen===null?'—':String(seen)+(total===null?'':'/'+total))+'</td><td>' +detailQuiz(row,lesson,previous)+'</td><td>'+esc(tries===null?'—':tries)+'</td><td>' +chip(row,false,previous)+'</td><td><span>'+esc(formatTime(row?.updated_at))+'</span>'+(row?.submitted_at?'<small>Quiz: '+esc(formatTime(row.submitted_at))+'</small>':'')+'</td></tr>';
          }).join('')+'</tbody></table>';
      }else{
        table.innerHTML='<table class="tvt-matrix"><thead><tr><th scope="col">Họ và tên</th><th scope="col">Đã nộp bản mới</th>'+data.lessons.map((l,i)=>'<th scope="col"><button type="button" class="tvt-video-select" data-video-i="'+i+'" title="'+esc(l.title)+'"><strong>Video '+l.number+'</strong><span>'+esc(l.title)+'</span></button></th>').join('')+'</tr></thead><tbody>'+
          roster.map(r=>{
            const submitted=data.lessons.filter(l=>{const row=data.get(r.id,l.id);return row&&(row.quiz_completed||whole(row.score)!==null);}).length;
            return '<tr><th scope="row">'+esc(r.name)+'</th><td><strong>'+submitted+'/'+data.lessons.length+'</strong></td>'+data.lessons.map(l=>'<td>'+matrixCell(data.get(r.id,l.id),l,data.getPrevious(r.id,l.id))+'</td>').join('')+'</tr>';
          }).join('')+'</tbody></table>';
        table.querySelectorAll('[data-video-i]').forEach(b=>b.onclick=()=>{lessonInput.value=String(data.lessons[Number(b.dataset.videoI)].id);render();lessonInput.focus();});
      }
    }
    async function refresh(){
      if(busy)return;
      busy=true;refreshBtn.disabled=true;note?.();
      const value=lessonInput.value;
      if(!data){loading.hidden=false;loading.textContent='Đang tải tiến độ…';}
      try{
        const payload=await BWClass.rpc(db,'bw_vocab_video_teacher_report',{p_class:c.id});
        if(!app.isConnected)return;
        if(!payload||!Array.isArray(payload.lessons)||!Array.isArray(payload.roster)||!Array.isArray(payload.progress))throw Error('Dữ liệu tiến độ không đúng định dạng.');
        data=buildData(payload);
        lessonInput.innerHTML='<option value="">Tất cả video</option>'+data.lessons.map(l=>'<option value="'+esc(l.id)+'">Video '+l.number+' · '+esc(l.title)+'</option>').join('');
        lessonInput.value=data.lessons.some(l=>String(l.id)===value)?value:'';
        loading.hidden=true;body.hidden=false;render();
      }catch(e){
        if(!data){body.hidden=true;loading.hidden=false;loading.textContent='Chưa tải được tiến độ. Bấm Làm mới để thử lại.';}
        note?.(e.message||String(e),true);
      }finally{busy=false;refreshBtn.disabled=false;}
    }
    lessonInput.onchange=render;search.oninput=render;filter.onchange=render;refreshBtn.onclick=()=>void refresh();
    await refresh();
  }
  return {mount,buildData,statusOf,progressPercent,formatDuration,summary};
})();

