'use strict';
(()=>{
  const $=id=>document.getElementById(id), B=window.BWClass;
  const dialog=$('access'), authKey='vocab-class-auth-v1';
  if(!dialog)return;
  const must=r=>{if(r.error)throw r.error;return r.data};
  let db, user=null, staff=false;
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

  const campus=$('campus'), title=$('welcome'), account=$('account');
  const staffForm=$('staff-form'), student=$('student-form'), message=$('access-error');
  const preferStaff=new URLSearchParams(location.search).get('role')==='teacher';
  if(preferStaff)history.replaceState(null,'','/'+location.hash);
  const say=text=>{message.textContent=text||''};
  function show(panel,label){
    say('');
    title.textContent=label;
    for(const name of ['checking','sign-in','account-info','retry'])$(name).hidden=name!==panel;
    $('dismiss').hidden=!user;
    if(!dialog.open)dialog.showModal();
    title.focus({preventScroll:true});
  }
  dialog.addEventListener('cancel',e=>{if(!user)e.preventDefault()});
  $('dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(!user&&!dialog.open)dialog.showModal()});
  function enter(p){
    user=p;
    if(p.teacher){
      const beyond=/^#beyond(?:-(history|(?:reading|watch-and-catch)(?:\/history)?))?$/.exec(location.hash);
      if(beyond){
        location.replace('/beyond'+(beyond[1]?'#'+beyond[1]:''));return;
      }
      const jump=/^#history-(8|10|11)(?:-(video|reading))?$/.exec(location.hash);
      if(jump){location.replace('/history?bai='+jump[1]+(jump[2]?'#'+jump[2]:''));return}
      // Keep the home skill grid locked until the teacher picks a class.
      location.replace('/classes');
      return;
    }
    document.querySelectorAll('[data-guest-beyond]').forEach(a=>a.remove());
    if(p.active&&p.class_id==='65c364b7-5f47-4ca7-9d22-37b1786f294a'){
      const link=document.createElement('a');
      link.href='/beyond';link.dataset.guestBeyond='';link.textContent='Beyond IELTS';
      $('submenu').append(link.cloneNode(true));
      link.className='quiet';
      link.style.cssText='display:inline-flex;margin-top:14px;min-height:40px;color:var(--gold);gap:10px';
      link.textContent='Beyond IELTS · Học Lịch sử bằng tiếng Anh →';
      document.querySelector('.lead .call').after(link);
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
      document.querySelectorAll("[data-guest-beyond]").forEach(a=>a.remove());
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
      document.querySelectorAll("[data-guest-beyond]").forEach(a=>a.remove());
      account.querySelector('span').textContent='Đăng nhập';
      account.removeAttribute('title');account.removeAttribute('aria-label');
      account.classList.remove('online');
      $('checking').textContent='';
      signIn(!!teacher);
    }catch{say('Chưa đăng xuất được. Vui lòng thử lại.')}
    finally{$('leave').disabled=false}
  };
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
