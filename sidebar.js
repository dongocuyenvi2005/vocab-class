'use strict';
(()=>{
  const toggle=document.getElementById('menu-toggle');
  const menu=document.getElementById('site-menu');
  const paths={
    overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    results:'M2 21h20M4 21V10m8 11V3m8 18v-8',
    listening:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z',
    reading:'M12 6Q7 3.5 2 5v15q5-1.5 10 1 5-2.5 10-1V5q-5-1.5-10 1v15',
    speaking:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-3 0h6',
    writing:'M2 22l1-5L17 3a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L7 21zM15 5l4 4m-6 12h9',
    vocab:'M3 8h13v13H3zM6 5h13v13M9 2h13v13M6.5 12h6m-6 4h4',
    foundation:'M1 9l11-6 11 6-11 6zM5 11.5v5Q12 23 19 16.5v-5M22 10v7',
    teacher:'M5 21v-2a7 6 0 0 1 14 0v2M16 6A4 4 0 1 1 8 6a4 4 0 1 1 8 0',
    logout:'M10 3H4v18h6M9 12h13m-5-5 5 5-5 5',
    students:'M2 21v-2q1-5 7-5t7 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 7m1 4q4 1 4 6',
    pick:'M2 5h20v14H2zM6 9h12M6 13h7M12 19v3M8 22h8',
    'video-tracking':'M2 4h20v16H2zM5 16l5-6 4 3 5-6',
    'video-editor':'M2 5h14v14H2zM16 10l6-3v10l-6-3'
  };
  function decorate(){
    for(const item of menu.querySelectorAll('[data-side]')){
      const d=paths[item.dataset.side];
      if(!d||item.querySelector('.rail-icon'))continue;
      item.insertAdjacentHTML('afterbegin','<svg class="rail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>');
    }
  }
  decorate();

  // Read only the selected skill, using the page's already verified class session.
  const results=menu.querySelector('#side-results');
  let session=null,revision=0;
  const panel=document.createElement('div');
  panel.id='side-scores';panel.hidden=true;
  panel.innerHTML='<select aria-label="Xem kết quả theo môn"><option value="">Chọn môn</option><option value="listening">Listening</option><option value="reading">Reading</option><option value="writing">Writing</option><option value="vocab">Từ vựng</option></select><div class="score-list" aria-live="polite"></div>';
  const picker=panel.firstElementChild,list=panel.lastElementChild;
  function closeResults(){
    revision++;panel.hidden=true;
    results?.setAttribute('aria-expanded','false');
    picker.value='';list.replaceChildren();
  }
  function reset(){
    closeResults();session=null;
    if(results)results.hidden=true;
  }
  function student(db,p,code){
    if(!results||!results.isConnected)return;
    if(!p?.active||!p.class_id||!code||BWClass.get()?.code!==code||!BWClass.matchesLinkClass(p)){reset();return}
    if(session?.code!==code)reset();
    session={db,code,classId:p.class_id,id:p.id};results.hidden=false;
  }
  window.BWSidebar={decorate,student,reset};
  const valid=()=>session&&session.code===window.BWClass?.get()?.code&&results?.isConnected;
  function entry(url,name,mark){
    const link=document.createElement('a'),value=document.createElement('strong');
    link.href=url;link.textContent=name;value.textContent=mark;link.append(value);list.append(link);
  }
  picker.onchange=async()=>{
    const rev=++revision,skill=picker.value;
    list.replaceChildren();
    if(!valid()){reset();return}
    if(!skill)return;
    const {db,code,classId,id}=session;
    const rpc=(name,args={})=>BWClass.rpc(db,name,{p_code:code,...args});
    const current=()=>rev===revision&&valid()&&menu.open;
    list.textContent='Đang tải…';
    try{
      const data=await (skill==='writing'?rpc('bw_writing_home'):skill==='vocab'?rpc('bw_class_profile'):rpc('bw_practice_home',{p_skill:skill}));
      if(!current())return;
      list.replaceChildren();
      if(skill==='writing'){
        const titles=new Map(data.assignments.map(a=>[a.id,a.title]));
        const rows=data.submissions.filter(r=>titles.has(r.assignment_id)&&(!r.class_id||r.class_id===classId)&&(!r.student_id||r.student_id===id));
        for(const row of rows.sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))){
          const mark=!row.returned_at?'Chờ chấm':row.overall!=null?'Band '+row.overall:'Đã trả bài';
          entry(BWClass.studentLink('/writing',classId,{assignment:row.assignment_id}),titles.get(row.assignment_id),'Lần '+row.version+' · '+mark);
        }
      }else if(skill==='vocab'){
        if(data.id!==id||data.class_id!==classId||!data.active){reset();return}
        for(const deck of data.decks){
          entry(BWClass.studentLink('/hoc',classId,{set:deck.id}),deck.name,deck.passed===true?'Đã đạt':deck.passed===false?'Chưa đạt':'Mở bộ từ');
        }
      }else{
        for(const row of data.filter(a=>a.submitted_at||a.score!=null).sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))){
          entry(BWClass.studentLink('/practice',classId,{skill,assignment:row.id}),row.title,row.score==null?'Đã nộp':row.score+' / '+row.question_count);
        }
      }
      if(!list.childElementCount)list.textContent=skill==='vocab'?'Chưa có bộ từ.':'Chưa có bài đã nộp.';
      list.scrollTop=0;
    }catch{if(current())list.textContent='Chưa tải được kết quả. Hãy chọn lại môn.'}
  };
  if(results){
    results.after(panel);
    results.setAttribute('aria-controls',panel.id);
    closeResults();
    results.onclick=()=>{
      if(!valid()){reset();return}
      if(!panel.hidden){closeResults();return}
      panel.hidden=false;results.setAttribute('aria-expanded','true');picker.focus();
    };
  }
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key==='bandwing-writing-identity-v1'||e.key==='vocab-class-auth-v1'){
      if(!valid()||e.key==='vocab-class-auth-v1')reset();
    }
  });
  toggle.addEventListener('click',()=>{
    decorate();
    if(!valid())reset();
    for(const el of menu.querySelectorAll('[data-side].active'))el.setAttribute('aria-current','page');
    menu.showModal();menu.scrollTop=0;
    toggle.setAttribute('aria-expanded','true');
  });
  menu.addEventListener('close',()=>{closeResults();toggle.setAttribute('aria-expanded','false')});
  menu.addEventListener('click',event=>{
    if(event.target.closest('#side-results'))return;
    const onBackdrop=event.target===menu && event.clientX>=menu.getBoundingClientRect().right;
    if(onBackdrop || event.target.closest('button,a'))menu.close();
  },true);
  menu.addEventListener('keydown',event=>event.stopPropagation());
  window.addEventListener('pagehide',()=>menu.close());
})();
