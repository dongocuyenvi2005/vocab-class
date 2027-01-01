'use strict';
(()=>{
  const $=id=>document.getElementById(id), B=window.BWClass;
  const dialog=$('access'), authKey='vocab-class-auth-v1';
  if(!dialog)return;
  const must=r=>{if(r.error)throw r.error;return r.data};
  let db, user=null, staff=false, version=0;
  function client(){
    const cfg=window.VOCAB_CONFIG;
    return window.supabase.createClient(cfg.url,cfg.key,{auth:{
      storageKey:authKey,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false
    }});
  }
  async function verify(){
    const {session}=must(await db.auth.getSession());
    if(session){
      const allowed=must(await db.from('ev_admins').select('user_id').eq('user_id',session.user.id).maybeSingle());
      if(allowed)return {teacher:true,id:session.user.id,name:'Giáo viên',detail:session.user.email};
      must(await db.auth.signOut({scope:'local'}));
      throw Error('Tài khoản chưa được cấp quyền giáo viên.');
    }
    const id=B.get();
    if(!id?.code)return null;
    let profile;
    try{profile=await B.profile(db,id)}
    catch(e){if(!/mã cá nhân/i.test(e.message||''))throw e}
    if(B.get()?.code!==id.code)return null;
    if(!profile?.active){B.clear();return null}
    return profile;
  }
  // Discard stale account UI on browser Back and on account changes in other tabs.
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key==='bandwing-writing-identity-v1'||e.key===authKey){
      const owner=v=>{try{const x=JSON.parse(v);return x?.user?.id||x?.code}catch{return null}};
      if(e.key===null||owner(e.oldValue)!==owner(e.newValue))location.reload();
    }
  });

  const campus=$('campus'), title=$('welcome'), account=$('account'), choice=$('class-choice');
  const staffForm=$('staff-form'), student=$('student-form'), message=$('access-error');
  const preferStaff=new URLSearchParams(location.search).get('role')==='teacher';
  if(preferStaff)history.replaceState(null,'','/'+location.hash);
  const say=text=>{message.textContent=text||''};
  function show(panel,label){
    version++;
    say('');
    title.textContent=label;
    for(const name of ['checking','sign-in','account-info','class-choice','retry'])$(name).hidden=name!==panel;
    $('dismiss').hidden=!user;
    if(!dialog.open)dialog.showModal();
    title.focus({preventScroll:true});
  }
  dialog.addEventListener('cancel',e=>{if(!user)e.preventDefault()});
  $('dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{version++;if(!user&&!dialog.open)dialog.showModal()});
  function enter(p){
    user=p;
    $('staff-beyond')?.remove();
    if(p.teacher){
      const beyond=/^#beyond(?:-(history|(?:reading|watch-and-catch)(?:\/history)?))?$/.exec(location.hash);
      if(beyond){
        location.replace('/beyond'+(beyond[1]?'#'+beyond[1]:''));return;
      }
      const jump=/^#history-(8|10|11)(?:-(video|reading))?$/.exec(location.hash);
      if(jump){location.replace('/history?bai='+jump[1]+(jump[2]?'#'+jump[2]:''));return}
      const link=document.createElement('a');
      link.id='staff-beyond';link.href='/beyond';
      link.textContent='Beyond IELTS';
      $('nav').insertBefore(link,$('nav').querySelector('[data-dialog="help"]'));
    }
    staffForm.reset();
    student.replaceChildren();
    $('account-info').querySelector('a').hidden=$('manage').hidden=!p.teacher;
    const name=p.name.trim(), short=p.teacher?name:name.split(/\s+/).pop();
    const full=p.teacher?name:name+' · '+p.class_name;
    account.querySelector('span').textContent=short;
    if(!p.teacher){
      const group=document.createElement('span');
      group.className='group';
      group.textContent=' · '+p.class_name;
      account.querySelector('span').append(group);
    }
    account.title=full;
    account.setAttribute('aria-label','Tài khoản '+full);
    account.classList.add('online');
    $('leave').textContent=p.teacher?'Đăng xuất':'Đổi học sinh / Đăng xuất';
    document.querySelector('[data-dialog="base"]').hidden=!p.teacher&&!B.foundationAllowed(p);
    campus.inert=false;
    dialog.close();
  }
  function role(teacher){
    staff=teacher;
    say('');
    $('teacher-tab').setAttribute('aria-pressed',String(staff));
    $('student-tab').setAttribute('aria-pressed',String(!staff));
    student.hidden=staff;
    staffForm.hidden=!staff;
    if(!staff&&!student.childElementCount){
      B.login(db,student,async p=>{
        if(!p.active||B.get()?.code!==p.code)throw Error('Chưa lưu được phiên. Hãy kiểm tra lớp và bật lưu trữ của trình duyệt.');
        enter(p);
      },text=>{if(!staff)say(text)},B.get(),{
        submitLabel:'Đăng nhập',busy:value=>{$('teacher-tab').disabled=value}
      });
    }
  }
  function signIn(teacher){
    $('staff-beyond')?.remove();
    user=null;
    campus.inert=true;
    show('sign-in','Đăng nhập Bandwing');
    role(teacher);
  }
  $('student-tab').onclick=()=>role(false);
  $('teacher-tab').onclick=()=>role(true);
  staffForm.onsubmit=async e=>{
    e.preventDefault();
    const button=staffForm.querySelector('button'),data=new FormData(staffForm);
    if(button.disabled)return;
    button.disabled=$('student-tab').disabled=true;
    try{
      must(await db.auth.signInWithPassword({email:data.get('email').trim(),password:data.get('password')}));
      const p=await verify();
      if(!p?.teacher)throw Error('Không xác nhận được tài khoản giáo viên.');
      B.clear();
      enter(p);
    }catch(err){
      say(err.code==='invalid_credentials'?'Email hoặc mật khẩu chưa đúng.':err.message||'Không đăng nhập được. Vui lòng thử lại.');
    }finally{button.disabled=$('student-tab').disabled=false}
  };
  account.onclick=()=>{
    if(!user)return;
    show('account-info',user.name);
    $('checking').hidden=false;
    $('checking').textContent=user.teacher?user.detail:user.class_name;
  };
  $('leave').onclick=async()=>{
    const teacher=user.teacher;
    $('leave').disabled=true;
    try{
      if(teacher)must(await db.auth.signOut({scope:'local'}));
      B.clear();
      account.querySelector('span').textContent='Đăng nhập';
      account.removeAttribute('title');account.removeAttribute('aria-label');
      account.classList.remove('online');
      $('checking').textContent='';
      choice.replaceChildren();
      signIn(!!teacher);
    }catch{say('Chưa đăng xuất được. Vui lòng thử lại.')}
    finally{$('leave').disabled=false}
  };
  // Teacher dashboards require a class in the URL. Keep the selected skill
  // while choosing it instead of sending every link to the classes dashboard.
  document.addEventListener('click',async e=>{
    const a=e.target.closest('a');
    if(!user?.teacher||!a||a.origin!==location.origin||!['/practice','/writing','/speaking','/hoc','/foundation'].includes(a.pathname)||a.closest('#class-choice'))return;
    e.preventDefault();
    if($('sheet').open)$('sheet').close();
    const url=new URL(a.href);
    const label=url.searchParams.get('skill')||{'/writing':'Writing','/speaking':'Speaking','/hoc':'Học từ','/foundation':'Foundation'}[a.pathname];
    show('class-choice','Chọn lớp · '+label[0].toUpperCase()+label.slice(1));
    const token=version;
    choice.textContent='Đang tải lớp…';
    try{
      const rows=must(await db.from('bw_classes').select('id,name,active').order('name'));
      if(version!==token)return;
      choice.replaceChildren();
      for(const c of rows){
        if(a.pathname==='/foundation'&&!B.foundationAllowed(c))continue;
        const link=document.createElement('a');
        url.searchParams.set('class',c.id);url.searchParams.set('mode','teacher');
        link.href=url.href;link.className='entry';link.textContent=c.name+(c.active?'':' · Đã ẩn');
        choice.append(link);
      }
      if(!choice.childElementCount)choice.textContent='Chưa có lớp phù hợp.';
    }catch{if(version===token)choice.textContent='Chưa tải được lớp. Hãy đóng và chọn lại kỹ năng.'}
  });
  async function start(){
    show('checking','Bandwing IELTS');
    try{
      db=client();
      const p=await verify();
      if(p&&(!preferStaff||p.teacher))enter(p);
      else signIn(preferStaff);
    }catch(err){
      show('retry','Chưa xác nhận được phiên');
      say(err.message||'Kiểm tra kết nối và thử lại.');
    }
  }
  $('retry').onclick=()=>location.reload();
  start();
})();
