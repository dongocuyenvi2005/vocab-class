'use strict';
// The selected class is part of each URL, so two tabs can manage different classes.
window.BWTeacher=(()=>{
  const esc=BWClass.esc;
  // Match the shared student catalog's class eligibility; server checks teachers' access.
  function videoTrackingAllowed(c){return !!c?.active&&!!c.id&&c.id!=='053431ea-dd1b-42ba-b352-c0085224d59c'&&!['','teacher','admin'].includes(String(c.name??'').trim().toLowerCase());}
  function links(id){
    const key=encodeURIComponent(id), overview='classes.html?class='+key;
    return {
      overview,students:overview+'#students',
      vocab:'/hoc?mode=teacher&class='+key,
      results:'/hoc?mode=teacher&class='+key+'&view=results',
      videoTracking:overview+'&view=video-tracking',videoEditor:'classes.html?view=video-editor',
      writing:'writing.html?mode=teacher&class='+key,
      foundation:'foundation.html?mode=teacher&class='+key,
      reading:'practice.html?skill=reading&class='+key,
      listening:'practice.html?skill=listening&class='+key,
      vocabLibrary:overview+'&view=vocab-library',writingLibrary:overview+'&view=writing-library'
    };
  }
  const goHome=()=>location.replace('classes.html');
  async function selected(db,id){
    if(!id){goHome();return null;}
    const {data,error}=await db.from('bw_classes').select('id,name,active').eq('id',id).maybeSingle();
    if(error&&error.code!=='22P02')throw error;
    if(!data){goHome();return null;}
    return data;
  }
  function mount(db,c,area){
    const rail=document.querySelector('.sidebar'), home=rail.querySelector('.brand');
    home.href='classes.html';home.title='Danh sách lớp';home.setAttribute('aria-label',home.title);
    rail.querySelectorAll('.nav,.sidebottom').forEach(x=>x.remove());
    document.body.classList.add('teacher-mode');
    const link=(href,title,key)=>'<a href="'+esc(href)+'"'+(key===area?' aria-current="page"':'')+'>'+esc(title)+'</a>';
    // A voluntary teacher preview. The lesson does not read or modify class records.
    const speakingPreview='<a href="/speaking/free-time" target="_blank" rel="noopener">Speaking · Thử nghiệm</a>';
    let nav;
    if(c){
      const url=links(c.id);
      nav=link('classes.html','← Đổi lớp','pick')+
        '<a class="t-current" href="'+esc(url.overview)+'"'+(area==='overview'?' aria-current="page"':'')+'>'+esc(c.name)+(c.active?'':' · Đã ẩn')+'</a>'+
        link(url.vocab,'Học từ','vocab')+(videoTrackingAllowed(c)?link(url.videoTracking,'Theo dõi video','video-tracking'):'')+link(url.videoEditor,'Quản lý video','video-editor')+link(url.writing,'Writing','writing')+link(url.reading,'Reading','reading')+link(url.listening,'Listening','listening')+speakingPreview+
        (BWClass.foundationAllowed(c)?link(url.foundation,'Foundation','foundation'):'')+link(url.students,'Học sinh','students');
      document.title=c.name+' | '+({vocab:'Học từ',writing:'Writing',reading:'Reading',listening:'Listening',foundation:'Foundation',overview:'Lớp học','video-tracking':'Theo dõi video'}[area]||'Giáo viên')+' · Bandwing IELTS';
    }else{
      nav=link('classes.html','Lớp học','pick')+link('classes.html?view=video-editor','Quản lý video','video-editor')+speakingPreview;
      if(area==='video-editor')document.title='Quản lý video · Bandwing IELTS';
    }
    rail.insertAdjacentHTML('beforeend','<nav class="nav t-nav" aria-label="Quản lý lớp">'+nav+'</nav><div class="sidebottom"><button id="t-logout" type="button">Đăng xuất giáo viên</button></div>');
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

