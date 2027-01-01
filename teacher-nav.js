'use strict';
// The selected class is part of each URL, so two tabs can manage different classes.
window.BWTeacher=(()=>{
  const esc=BWClass.esc;
  // Match the shared student catalog's class eligibility; server checks teachers' access.
  function videoTrackingAllowed(c){return !!c?.active&&!!c.id&&c.id!=='053431ea-dd1b-42ba-b352-c0085224d59c'&&!['','teacher','admin'].includes(String(c.name??'').trim().toLowerCase());}
  function links(id){
    const key=encodeURIComponent(id), overview='/classes?class='+key;
    return {
      overview,students:overview+'#students',
      vocab:'/hoc?mode=teacher&class='+key,
      results:'/hoc?mode=teacher&class='+key+'&view=results',
      videoTracking:overview+'&view=video-tracking',videoEditor:'/classes?view=video-editor',
      writing:'/writing?mode=teacher&class='+key,
      speaking:'/speaking?mode=teacher&class='+key,
      shadowingCatalog:'/speaking/shadowing?mode=teacher&class='+key,
      shadowing:'/shadowing?mode=teacher&class='+key,
      foundation:'/foundation?mode=teacher&class='+key,
      reading:'/practice?skill=reading&class='+key,
      listening:'/practice?skill=listening&class='+key,
      vocabLibrary:overview+'&view=vocab-library',writingLibrary:overview+'&view=writing-library'
    };
  }
  const goHome=()=>location.replace('/classes');
  async function selected(db,id){
    if(!id){goHome();return null;}
    const {data,error}=await db.from('bw_classes').select('id,name,active').eq('id',id).maybeSingle();
    if(error&&error.code!=='22P02')throw error;
    if(!data){goHome();return null;}
    return data;
  }
  function mount(db,c,area){
    const rail=document.querySelector('.sidebar'), home=rail.querySelector('.brand');
    home.href='/classes';home.title='Danh sách lớp';home.setAttribute('aria-label',home.title);
    rail.querySelectorAll('.nav,.sidebottom').forEach(x=>x.remove());
    document.body.classList.add('teacher-mode');
    if(area==='shadowing'||area==='shadowingCatalog')area='speaking';
    if(area==='vocab'&&new URLSearchParams(location.search).get('view')==='results')area='results';
    const link=(href,title,key)=>'<a data-side="'+key+'" href="'+esc(href)+'"'+(key===area?' aria-current="page"':'')+'>'+esc(title)+'</a>';
    const group=title=>'<div class="side-section">'+title+'</div>';
    let nav;
    if(c){
      const url=links(c.id);
      nav=link(url.overview,c.name+(c.active?'':' · Đã ẩn'),'overview')+
        link(url.results,'Kết quả học từ','results')+group('Luyện kỹ năng')+
        link(url.listening,'Listening','listening')+link(url.reading,'Reading','reading')+
        link(url.writing,'Writing','writing')+link(url.speaking,'Speaking','speaking')+
        group('Bổ trợ')+link(url.vocab,'Từ vựng','vocab')+
        (BWClass.foundationAllowed(c)?link(url.foundation,'Foundation','foundation'):'')+
        group('Quản lý')+link('/classes','Đổi lớp','pick')+link(url.students,'Học sinh','students')+
        (videoTrackingAllowed(c)?link(url.videoTracking,'Theo dõi video','video-tracking'):'')+
        link(url.videoEditor,'Quản lý video','video-editor');
      document.title=c.name+' | '+({vocab:'Học từ',results:'Kết quả học từ',writing:'Writing',speaking:'Speaking',reading:'Reading',listening:'Listening',foundation:'Foundation',overview:'Lớp học','video-tracking':'Theo dõi video'}[area]||'Giáo viên')+' · Bandwing IELTS';
    }else{
      nav=link('/classes','Lớp học','pick')+link('/classes?view=video-editor','Quản lý video','video-editor');
      if(area==='video-editor')document.title='Quản lý video · Bandwing IELTS';
    }
    nav+=group('Chỉ giáo viên')+link('/beyond','Beyond IELTS','beyond');
    rail.insertAdjacentHTML('beforeend','<nav class="nav t-nav" aria-label="Quản lý lớp">'+nav+'</nav><div class="sidebottom"><button data-side="logout" id="t-logout" type="button">Đăng xuất giáo viên</button></div>');
    rail.querySelector('[data-side="beyond"]').insertAdjacentHTML('afterbegin','<svg class="rail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 .5M15 9.5l4-.5"/></svg>');
    window.BWSidebar?.decorate();
    const logout=document.getElementById('t-logout');
    logout.onclick=async()=>{
      if(!confirm('Đăng xuất giáo viên?'))return;
      logout.disabled=true;
      try{const {error}=await db.auth.signOut();if(error)throw error;BWClass.clear();location.replace('/?role=teacher');}
      catch(e){logout.disabled=false;alert(e.message||'Không đăng xuất được. Vui lòng thử lại.');}
    };
  }
  // Read only link identifiers when checking whether editing an item affects other classes.
  async function shared(db,kind,ids,classId){
    if(!ids.length)return new Set();
    const [table,col]=kind==='vocab'?['bw_class_vocab','deck_id']:['bw_class_writing','assignment_id'];
    const {data,error}=await db.from(table).select(col).in(col,ids).neq('class_id',classId);
    if(error)throw error;
    return new Set(data.map(row=>row[col]));
  }
  window.addEventListener('pageshow',event=>{
    if(event.persisted && (document.body.classList.contains('teacher-mode')||document.querySelector('#modal[open],#teacher-form')))location.reload();
  });
  return {links,selected,mount,goHome,shared,videoTrackingAllowed};
})();

