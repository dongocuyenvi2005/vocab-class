'use strict';
window.BWShadow=(()=>{
  const by=id=>document.getElementById(id), B=window.BWClass;
  const authKey='vocab-class-auth-v1', ownerKey='bandwing-writing-identity-v1';
  // Cut only in the pauses between ideas. The counters are cumulative so
  // the same saved lesson also works for people who heard the whole speech.
  function sections(duration,turns,breaks,lastTitle){
    const plan=duration>300?breaks:[];
    let from=0,first=0;
    return [...plan,[duration,turns,lastTitle]].map(([to,until,title],index)=>{
      if(to<=from||to-from>300||!Number.isInteger(until)||until<=first)
        throw Error('Invalid lesson boundaries');
      const part={from,to,first,until,title,index,size:until-first};
      from=to;first=until;
      return Object.freeze(part);
    });
  }
  function video(id,number,sourceURL,data){
    const parts=sections(data.end,data.total,data.breaks,data.lastTitle);
    const partFor=passed=>parts.find(p=>passed<p.until)||parts.at(-1);
    return {...data,id,number,sourceURL,parts,partFor};
  }
  const videos=[video('heforshe',1,'https://www.youtube.com/watch?v=gkjW9PZBRfk&t=68s',{
    title:'HeForShe',author:'Emma Watson',source:'United Nations',
    end:684.12,total:146,sizes:[6500000,6500000,5765095],
    breaks:[
      [86,19,'Chiến dịch HeForShe'],
      [176,37,'Định kiến từ thuở nhỏ'],
      [246,50,'Quyền bình đẳng của phụ nữ'],
      [312,66,'Những người ủng hộ Emma'],
      [431,88,'Áp lực đối với nam giới'],
      [528,110,'Tự do là chính mình'],
      [599,128,'Vì sao Emma lên tiếng?']
    ],lastTitle:'Lời kêu gọi hành động'
  })];
  if(window.BWMcRaven)videos.push(video('mcraven',2,'https://www.youtube.com/watch?v=3sK3wJAxGfs',window.BWMcRaven));
  // A shared class link takes precedence over any stray query parameters.
  const path=window.location?.pathname||'';
  const slug=path.match(/^\/[^/]+\/shadowing\/([^/]+)\/?$/)?.[1]||
    (/^\/shadowing(?:\.html)?\/?$/.test(path)&&new URLSearchParams(window.location.search).get('lesson'))||'heforshe';
  const selected=videos.find(v=>v.id===slug);
  const {parts,partFor}=selected||videos[0];
  const studentURL=(id,v)=>'/'+BWShort.classToken(id)+'/shadowing/'+v.id;
  const teacherURL=(links,v)=>links.shadowing+(v.id==='heforshe'?'':'&lesson='+v.id);
  function lessonRPC(db,method,v,args){
    const name='bw_shadowing_'+method;
    return v.id==='heforshe'?B.rpc(db,name,args):B.rpc(db,name+'_v2',{...args,p_lesson:v.id});
  }
  const blank=(attempt=1)=>({attempt,played:0,finished:false,passed:0,tries:0});
  const owner=raw=>{try{const v=JSON.parse(raw);return v?.user?.id||v?.code}catch{return null}};
  const notify=text=>{by('problem').textContent=text};
  const must=r=>{if(r.error)throw r.error;return r.data};
  function error(text){
    by('lesson').hidden=true;
    by('gate').hidden=false;
    by('signin').replaceChildren();
    notify(text||'Chưa mở được bài. Hãy kiểm tra kết nối rồi thử lại.');
    by('refresh').hidden=false;
    by('refresh').onclick=()=>location.reload();
  }
  function merge(local,remote){
    if(!local||remote.attempt>local.attempt)return remote;
    if(local.attempt>remote.attempt)return local;
    return {attempt:local.attempt,played:Math.max(local.played,remote.played),finished:local.finished||remote.finished,
      passed:Math.max(local.passed,remote.passed),tries:Math.max(local.tries,remote.tries)};
  }
  function normal(x,attempt,{end,total}){
    const finished=x.finished===true;
    const played=finished?end:Math.max(0,Math.min(end-.001,Math.round((+x.played||0)*1000)/1000));
    const passed=Math.max(0,Math.min(total,Math.floor(+x.passed||0)));
    const tries=Math.max(passed,Math.min(1000000,Math.floor(+x.tries||0)));
    return {attempt,played,finished,passed,tries};
  }
  const same=(a,b)=>a&&b&&a.attempt===b.attempt&&a.played===b.played&&a.passed===b.passed&&a.tries===b.tries&&a.finished===b.finished;
  const valid=x=>Number.isInteger(x?.attempt)&&x.attempt>0&&x.attempt<=1000000;
  // Keep only a pending snapshot per attempt. The server resolves the student
  // from a device code and verifies the class. Never send media or transcripts.
  async function store(db,p,teacher,suspend,v=selected){
    const key=['bw-shadow-v1',teacher?'teacher':'student',p.class_id,p.roster_id||'-',p.id,v.id].join(':');
    const badge=by('sync');
    let local;
    try{local=JSON.parse(localStorage.getItem(key))}catch{}
    let current=valid(local)?normal(local,local.attempt,v):blank();
    let pending=(Array.isArray(local?.pending)?local.pending:[]).filter(valid).map(x=>normal(x,x.attempt,v));
    let saved=true,active=true,writing=false,clock,ack,failures=0;
    const status=(msg,warn=false)=>{badge.textContent=msg;badge.classList.toggle('warn',warn)};
    const persist=()=>{
      try{localStorage.setItem(key,JSON.stringify({...current,pending}));saved=true}
      catch{saved=false;status('Máy chưa lưu được tiến độ',true)}
    };
    const sync=snapshot=>lessonRPC(db,'progress',v,{p_code:p.code,p_class:p.class_id,p_snapshot:snapshot});
    const currentUser=()=>teacher||B.get()?.code===p.code;
    function stopSession(){
      active=false;clearTimeout(clock);suspend();by('report')?.close();by('site-menu')?.close();
      for(const id of ['menu-toggle','guide','snowbtn'])if(by(id))by(id).hidden=true;
      by('lesson').inert=true;
      error('Phiên hoặc tiến độ đã thay đổi. Tải lại để tiếp tục đúng lớp và đúng lượt.');
    }
    function wait(delay){
      if(!active||teacher||!pending.length||writing)return;
      if(clock&&delay>0)return;
      clearTimeout(clock);clock=setTimeout(()=>{clock=null;void flush()},delay);
    }
    function stage(){
      if(teacher||same(ack,current))return;
      const i=pending.findIndex(x=>x.attempt===current.attempt);
      if(i===-1)pending.push(current);else pending[i]=current;
    }
    async function flush(){
      if(writing||!active||teacher||!pending.length)return;
      if(!currentUser())return stopSession();
      if(navigator.onLine===false){status(saved?'Đã lưu trên máy · Chờ mạng':'Chưa lưu được tiến độ',true);return}
      writing=true;
      try{
        while(pending.length&&active&&currentUser()){
          const sent=pending[0];
          const result=await sync({...sent,restart:sent.attempt>1});
          if(!active||!currentUser())return;
          if(!valid(result)||result.attempt<sent.attempt)throw Error('Invalid response');
          if(result.attempt>current.attempt||result.attempt===current.attempt&&
             (result.passed>current.passed||result.finished&&!current.finished))return stopSession();
          ack=result;failures=0;
          pending=pending.filter(x=>x.attempt>result.attempt||
            (x.attempt===result.attempt&&!same(merge(x,result),result)));
          if(result.attempt===current.attempt)current=merge(current,result);
          persist();
          if(pending.length&&pending[0]===sent)throw Error('Unacknowledged progress');
        }
        if(active)status('Đã đồng bộ');
      }catch(e){
        if(e.code==='42501'||/mã cá nhân/i.test(e.message))return stopSession();
        failures++;
        status(saved?'Đã lưu trên máy · Chờ đồng bộ':'Chưa lưu được tiến độ',true);
      }finally{
        writing=false;
        if(active&&pending.length)wait(Math.min(60000,5000*2**Math.min(4,failures)));
      }
    }
    if(teacher)status('Giáo viên · Luyện thử');
    else{
      const remote=await sync(null);
      if(!currentUser()||!valid(remote))throw Error('Profile changed');
      ack=remote;
      current=merge(current,remote);
      pending=pending.filter(x=>x.attempt>remote.attempt||(x.attempt===remote.attempt&&!same(merge(x,remote),remote)));
      stage();persist();
      if(pending.length)wait(0);
      else if(saved&&current.played)status('Đã đồng bộ');
    }
    window.addEventListener('online',()=>wait(0));
    window.addEventListener('pagehide',()=>{if(active)void flush()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)void flush()});
    window.addEventListener('storage',e=>{
      if(e.key!==key||!active)return;
      let other;try{other=JSON.parse(e.newValue)}catch{}
      if(valid(other)&&(other.attempt>current.attempt||other.attempt===current.attempt&&
        (other.passed>current.passed||other.finished&&!current.finished)))stopSession();
    });
    function save(value,urgent=false){
      if(!active||!currentUser())return;
      const next=merge(current,normal(value,current.attempt,v));
      if(same(next,current)){if(urgent)wait(0);return}
      current=next;stage();persist();
      if(!teacher&&pending.length){
        if(saved&&!failures)status('Đã lưu trên máy');
        wait(urgent?0:15000);
      }
    }
    return {
      read:()=>({...current}),write:save,
      canRestart:()=>active&&currentUser(),
      restart(){
        if(!active||!currentUser())return {...current};
        if(!current.played&&!current.finished)return {...current};
        current=blank(current.attempt+1);
        stage();persist();wait(0);
        return {...current};
      }
    };
  }
  function reportStatus(x,{total}){
    if(x.best>=total||x.passed>=total)return 'done';
    return x.tries||x.passed||x.attempt>1?'active':'new';
  }
  function reportPosition(x,v){
    const {total,partFor}=v;
    if(x.passed>=total)return 'Hoàn thành';
    if(reportStatus(x,v)==='new')return 'Chưa luyện nói';
    const part=partFor(x.passed);
    return (x.best>=total?'Ôn lại · ':'')+'Đoạn '+(part.index+1)+' · Câu '+(x.passed-part.first+1);
  }
  function bindStaff(db,room,suspend){
    const report=by('report'),retry=by('reloadReport'),list=by('table'),search=by('findStudent');
    const filters=by('filters'),summary=by('summary'),copy=by('copyLink');
    const groups=[['all','Tất cả'],['new','Chưa luyện'],['active','Đang luyện'],['done','Đã xong']];
    const date=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const key=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim();
    const picker=by('reportLesson'),sharePicker=by('shareLesson');
    let rows=[],status='all',version=0,current=selected;
    for(const select of [picker,sharePicker].filter(Boolean)){
      for(const v of videos){
        const option=document.createElement('option');
        option.value=v.id;option.textContent=v.title;
        select.append(option);
      }
      select.value=selected.id;
    }
    function render(){
      list.replaceChildren();
      const total=current.total;
      const query=key(search.value);
      const result=rows.filter(x=>(status==='all'||reportStatus(x,current)===status)&&key(x.name).includes(query));
      summary.textContent=!rows.length?'Lớp chưa có học sinh đang hoạt động.':!result.length?'Không tìm thấy học sinh phù hợp.':'Hiển thị '+result.length+' / '+rows.length+' học sinh';
      if(!result.length)return;
      const labels=['Học sinh','Vị trí hiện tại','Câu đạt','Lần nói','Lượt học','Tốt nhất','Đồng bộ (giờ VN)'];
      const table=document.createElement('table'),header=table.createTHead().insertRow();
      for(const label of labels){
        const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th);
      }
      const body=table.createTBody();
      for(const x of result){
        const tr=body.insertRow(),pct=Math.floor(x.passed/total*100);
        const values=[x.name,reportPosition(x,current),x.passed+'/'+total+' · '+pct+'%',x.tries,x.played||x.attempt>1||x.tries?x.attempt:'—',x.best+'/'+total,x.synced_at?date.format(new Date(x.synced_at)):'—'];
        values.forEach((value,i)=>{
          const cell=tr.insertCell();cell.dataset.label=labels[i];cell.textContent=value;
          if(i===2){
            const bar=document.createElement('progress');bar.max=total;bar.value=x.passed;
            bar.setAttribute('aria-label','Câu đạt');cell.append(bar);
          }
        });
      }
      list.append(table);
    }
    async function read(){
      const id=++version;
      by('reportTitle').textContent=current.title+' · '+room.name;
      rows=[];retry.disabled=search.disabled=true;list.replaceChildren();filters.replaceChildren();summary.textContent='Đang tải tiến độ…';
      try{
        const data=await lessonRPC(db,'report',current,{p_class:room.id});
        if(id!==version)return;
        rows=data;
        for(const [value,label] of groups){
          const btn=document.createElement('button');
          btn.textContent=label+' ('+(value==='all'?rows.length:rows.filter(x=>reportStatus(x,current)===value).length)+')';
          btn.setAttribute('aria-pressed',String(value===status));
          btn.onclick=()=>{
            status=value;
            for(const item of filters.children)item.setAttribute('aria-pressed',String(item===btn));
            render();
          };
          filters.append(btn);
        }
        search.disabled=false;render();
      }catch{if(id===version)summary.textContent='Chưa đọc được tiến độ lớp. Vui lòng thử lại.'}
      finally{if(id===version)retry.disabled=false}
    }
    const sharedVideo=()=>videos.find(v=>v.id===sharePicker?.value)||selected;
    picker.onchange=()=>{
      current=videos.find(v=>v.id===picker.value)||selected;
      if(sharePicker)sharePicker.value=current.id;
      status='all';void read();
    };
    search.oninput=render;
    retry.onclick=read;
    by('dismiss').onclick=()=>report.close();
    report.onclose=()=>{version++;rows=[];list.replaceChildren();filters.replaceChildren();search.value='';status='all'};
    by('reportBtn').onclick=()=>{
      suspend();current=sharedVideo();picker.value=current.id;
      report.showModal();void read();
    };
    copy.onclick=async()=>{
      const url=new URL(studentURL(room.id,sharedVideo()),location.origin);
      if(await B.copyLink(url)){copy.textContent='Đã sao chép';setTimeout(()=>copy.textContent='Sao chép link lớp',1800)}
    };
    by('staff').hidden=false;
  }
  async function open(suspend,area='shadowing',showLesson){
    const player=area==='shadowing', title=area==='speaking'?'Speaking':'Shadowing';
    if(!selected){error('Chưa mở được video này. Hãy tải lại hoặc chọn bài từ mục Shadowing.');return}
    if(player)showLesson?.(selected);
    const cfg=window.VOCAB_CONFIG;
    const db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:authKey,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
    const params=BWShort.params(),staff=params.get('mode')==='teacher'||params.has('class'),target=B.linkClass();
    if(player&&location.pathname.includes('/shadowing/')&&location.pathname!=='/shadowing/'&&!BWShort.classID(location.pathname.split('/')[1])){
      error('Link lớp chưa đúng. Hãy mở Speaking từ trang chủ Bandwing.');return;
    }
    const fail=()=>{suspend();location.reload()};
    window.addEventListener('storage',e=>{
      if(e.key===null||[authKey,ownerKey].includes(e.key)&&owner(e.oldValue)!==owner(e.newValue))fail();
    });
    window.addEventListener('pageshow',e=>{if(e.persisted)fail()});
    const {session}=must(await db.auth.getSession());
    let p,teacher=false,room;
    if(session){
      const allowed=must(await db.from('ev_admins').select('user_id').eq('user_id',session.user.id).maybeSingle());
      if(!allowed){error('Tài khoản này chưa được cấp quyền giáo viên.');return}
      if(!target&&!params.has('class')){
        const classes=must(await db.from('bw_classes').select('id,name,active').order('name'));
        const host=by('signin'),label=document.createElement('h2');
        label.textContent='Chọn lớp · '+title;host.replaceChildren(label);
        for(const c of classes){
          const a=document.createElement('a');a.className='outline';a.textContent=c.name+(c.active?'':' · Đã ẩn');
          const links=BWTeacher.links(c.id);
          a.href=player?teacherURL(links,selected):links[area];host.append(a);
        }
        return;
      }
      room=await BWTeacher.selected(db,target||params.get('class'));
      if(!room)return;
      p={class_id:room.id,id:session.user.id,class_name:room.name};
      teacher=true;
      BWTeacher.mount(db,room,'speaking');
      if(player)document.title=selected.title+' · '+document.title;
    }else{
      if(staff){location.replace('/?role=teacher');return}
      const cached=B.get();
      if(cached?.code&&B.matchesLinkClass(cached)){
        try{p=await B.profile(db,cached)}catch(e){if(!/mã cá nhân/i.test(e.message||''))throw e}
        if(B.get()?.code!==cached.code)return fail();
      }
      if(!p?.active||!B.matchesLinkClass(p)){
        if(p&&!p.active)B.clear();
        p=await new Promise((resolve,reject)=>B.login(db,by('signin'),resolve,notify,
          target&&target!==cached?.class_id?{}:B.get(),{submitLabel:player?'Vào bài Shadowing':'Vào '+title}).catch(reject));
      }
      if(!p?.id||!p.active||!p.roster_id||!p.class_id||!B.matchesLinkClass(p)||B.get()?.code!==p.code){
        error('Hãy đăng nhập đúng lớp và cho phép trình duyệt lưu phiên.');return;
      }
      by('switch-person').onclick=()=>{suspend();B.clear();location.replace('/')};
    }
    const withinClass=path=>target?B.studentLink(path,p.class_id).href:path;
    const urls=teacher?BWTeacher.links(p.class_id):{
      speaking:withinClass('/speaking'),shadowingCatalog:withinClass('/speaking/shadowing')
    };
    // Only a player opens media. One unavailable progress record must not
    // block the other videos or be displayed as a new attempt.
    const context=player?await store(db,p,teacher,suspend,selected):null;
    let catalog;
    if(area==='shadowingCatalog'){
      const records=await Promise.allSettled(videos.map(v=>store(db,p,teacher,suspend,v)));
      catalog=videos.map((v,i)=>({...v,url:teacher?teacherURL(urls,v):studentURL(p.class_id,v),
        progress:records[i].value?.read()}));
    }
    document.querySelector('[data-side="speaking"]').href=urls.speaking;
    if(teacher)bindStaff(db,room,suspend);
    if(player){
      by('catalogBack').href=urls.shadowingCatalog;
      by('catalogBack').addEventListener('click',suspend);
    }
    by('room').textContent=teacher?p.class_name:p.name+' · '+p.class_name;
    by('gate').hidden=true;by('signin').replaceChildren();by('lesson').hidden=false;by('menu-toggle').hidden=false;
    return player?context:{urls,teacher,catalog};
  }
  return {open,error,parts,partFor};
})();
