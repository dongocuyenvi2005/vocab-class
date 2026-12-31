'use strict';
window.BWClass=(()=>{
 // Templates keep versioned URLs and stylesheet order in each page. A failed
 // asset can be requested again without re-running successful scripts.
 const assets=new WeakMap();
 function loadAsset(source,anchor){
  if(assets.has(source))return assets.get(source);
  const el=document.createElement(source.localName);
  const task=new Promise((resolve,reject)=>{
   el.onload=()=>resolve();
   el.onerror=()=>{
    assets.delete(source);el.remove();
    reject(Error('Không tải được một phần của bài học. Vui lòng thử lại.'));
   };
   if(source.localName==='script'){
    el.async=false;el.src=source.getAttribute('src');
   }else{
    el.rel='stylesheet';el.href=source.getAttribute('href');
   }
   anchor.before(el);
  });
  assets.set(source,task);
  return task;
 }
 function loadAssets(...groups){
  const tasks=[];
  for(const template of document.head.querySelectorAll('template[data-bw-assets]')){
   if(groups.includes(template.dataset.bwAssets)){
    for(const source of template.content.children)tasks.push(loadAsset(source,template));
   }
  }
  return Promise.all(tasks);
 }
 const k='bandwing-writing-identity-v1';
 // This is the persistent class ID of IELTS 13, so renaming another class cannot grant access.
 const foundationClassId='ee1089d3-ad6a-44d3-9004-116e921c601a';
 const foundationAllowed=p=>!!p&&String(typeof p==='string'?p:(p.class_id??p.id))===foundationClassId;
 function foundationVisibility(p){
  const el=document.getElementById('nav-foundation');if(!el)return;
  const show=!!p?.active&&foundationAllowed(p);
  el.hidden=!show;el.style.display=show?'':'none';
 }
 // A changed student session must not leave the previous student's menu visible.
 window.addEventListener('storage',e=>{if(e.key===k||e.key===null)foundationVisibility(null)});
 window.addEventListener('pageshow',e=>{if(e.persisted){const el=document.getElementById('nav-foundation');if(el&&!el.hidden&&!foundationAllowed(get()))foundationVisibility(null)}});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
 // The public class hint identifies a class, never a student or credential.
 const linkClass=()=>((window.BWShort?.params()||new URLSearchParams(location.search)).get('studentClass')||'');
 const matchesLinkClass=p=>!linkClass()||String(p?.class_id||'')===linkClass();
 const studentLink=(path,classId,params={})=>{
  const url=new URL(path,new URL('/',location.origin));url.search='';url.hash='';
  if(classId)url.searchParams.set('studentClass',String(classId));
  for(const [name,value] of Object.entries(params))if(value!=null&&String(value)!=='')url.searchParams.set(name,String(value));
  return url;
 };
 const copyLink=async url=>{
  const value=String(url);try{await navigator.clipboard.writeText(value);return true}
  catch{window.prompt('Sao chép link bài tập:',value);return false}
 };

 const get=()=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const save=v=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const clear=()=>{foundationVisibility(null);window.BWSidebar?.reset();try{localStorage.removeItem(k)}catch{}};
 const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const must=r=>{if(r.error)throw r.error;return r.data};
 const rpc=(db,n,a={})=>db.rpc(n,a).then(must);
 // A tiny persistent outbox, independent of the active card draft. Each
 // entry contains cumulative counters for one attempt rather than deltas.
 const flashProgress=(()=>{
   const prefix='bw-flash-progress-v1:';
   const scope=p=>p?.active&&p.id&&p.roster_id&&p.class_id?prefix+[p.id,p.class_id,p.roster_id].join(':')+':':null;
   let client,owner=null,timer=null,inFlight=false,retryAt=0;
   const last=new Map();
   const notify=()=>window.dispatchEvent(new Event('bw-flash-progress'));
   function entries(p){
     const start=scope(p);if(!start)return [];
     try{
       return Object.keys(localStorage).filter(k=>k.startsWith(start)).flatMap(k=>{
         try{const raw=localStorage.getItem(k),value=JSON.parse(raw);return value?.attempt_id?[{k,raw,value}]:[]}catch{return []}
       });
     }catch{return []}
   }
   function pending(p=get()){return entries(p).length}
   function schedule(delay=15000){
     if(timer!==null||navigator.onLine===false||!client)return;
     if(!pending())return;
     timer=setTimeout(()=>{timer=null;void flush()},Math.max(delay,retryAt-Date.now()));
   }
   function record(p,value){
     const start=scope(p);if(!start||scope(get())!==start||get()?.code!==p.code)return false;
     if(!value?.attempt_id||!value.deck_id||!Number.isInteger(value.cards_total)||value.cards_total<1)return false;
     const k=start+value.deck_id+':'+value.attempt_id;
     try{
       const old=JSON.parse(localStorage.getItem(k)||'null');
       if(old?.cards_total===value.cards_total){
         value={...value,cards_seen:Math.max(old.cards_seen,value.cards_seen),study_seconds:Math.max(old.study_seconds,value.study_seconds),offline_seconds:Math.max(old.offline_seconds,value.offline_seconds)};
       }
       const raw=JSON.stringify(value);
       if(last.get(k)!==raw){localStorage.setItem(k,raw);last.set(k,raw);if(last.size>40)last.delete(last.keys().next().value);notify();}
       schedule();return true;
     }catch{return false}
   }
   async function flush(){
     const p=get(),start=scope(p);
     if(!client||!start||navigator.onLine===false||inFlight)return;
     if(Date.now()<retryAt){schedule();return;}
     if(timer!==null){clearTimeout(timer);timer=null;}
     const list=entries(p).slice(0,50);if(!list.length)return;
     inFlight=true;
     try{
       const ack=await rpc(client,'bw_flashcard_sync',{p_code:p.code,p_entries:list.map(x=>x.value)});
       if(!Array.isArray(ack))throw Error('Invalid flashcard acknowledgement');
       const accepted=new Set(ack);
       let removed=0;
       for(const x of list)if(accepted.has(x.value.attempt_id)&&localStorage.getItem(x.k)===x.raw){localStorage.removeItem(x.k);removed++;}
       retryAt=removed?0:Date.now()+15000;
       notify();
     }catch(e){retryAt=Date.now()+30000;}
     finally{inFlight=false;if(pending())schedule(retryAt?30000:1000);}
   }
   function attach(db){
     if(db)client=db;
     const p=get(),next=scope(p);if(next!==owner){owner=next;retryAt=0;}
     // Recover the last offline draft created before progress sync existed.
     // Its local-only study time is the best available estimate for that draft.
     if(next)try{
       const key='vocab-class-learner-v3:'+p.id+':offline',draft=JSON.parse(localStorage.getItem(key)||'null');
       if(draft?.session?.startsWith('offline:')&&draft.studyWords?.length&&draft.time&&!Number.isFinite(draft.time.offline)){
         const seconds=Math.max(0,Math.floor(Number(draft.time.study)||0));
         if(record(p,{attempt_id:draft.session.slice(8),deck_id:draft.deck,local_attempt:true,cards_seen:new Set(draft.seen||[]).size,cards_total:draft.studyWords.length,study_seconds:seconds,offline_seconds:seconds,started_at:new Date(draft.time.created).toISOString()})){
           draft.time.offline=seconds;localStorage.setItem(key,JSON.stringify(draft));
         }
       }
     }catch{}
     if(pending())schedule(100);
   }
   window.addEventListener('online',()=>{retryAt=0;void flush()});
   window.addEventListener('pageshow',()=>{if(pending())schedule(100)});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pending())schedule(100)});
   return {record,attach,flush,pending};
 })();
 async function profile(db,id=get()){foundationVisibility(null);if(!id?.code)return null;const p=await rpc(db,'bw_class_profile',{p_code:id.code});foundationVisibility(p);window.BWSidebar?.student(db,p,id.code);if(p?.active&&get()?.code===id.code)flashProgress.attach(db);return {...p,code:id.code};}
 // A same-origin public list avoids a separate connection and CORS preflight
 // for each sign-in. Keep direct RPC available on static previews and outages.
 async function classList(db){
  const path=window.VOCAB_CONFIG?.classListPath;
  if(!path||navigator.onLine===false)return rpc(db,'bw_class_list');
  // Keep the first valid result on slow connections. Never cancel a usable
  // response just because a backup lookup has started. Both reads are public.
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),15000);
  async function cached(){
   const res=await fetch(path,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw Error();
   const list=await res.json();
   if(!Array.isArray(list)||!list.every(c=>typeof c?.id==='string'&&typeof c.name==='string')||
     (linkClass()&&!list.some(c=>c.id===linkClass())))throw Error();
   return list;
  }
  const edge=cached();
  let timer;
  const backup=new Promise(resolve=>{
   timer=setTimeout(resolve,5500);
   edge.catch(()=>resolve());
  }).then(()=>rpc(db,'bw_class_list'));
  try{return await Promise.any([edge,backup])}
  catch(err){throw err.errors?.[1]||err}
  finally{clearTimeout(timer);clearTimeout(deadline)}
 }
 async function login(db,host,onLogin,notify,existing=get(),options={}){
  foundationVisibility(null);
  // Sign in on the landing page for ordinary visits. Shared assignments
  // keep their class and lesson target, including the original short URL.
  const plain=/^\/(hoc|practice|writing)(?:\.html)?\/?$/.test(location.pathname)
    && [...new URLSearchParams(location.search).keys()].every(key=>key==='skill');
  if(plain&&!existing?.code){location.replace('/');return}
  // The name field can be used during the initial lookup. Never submit a
  // stale class list or replace an in-progress name when the request finishes.
  host.innerHTML='<div class="head"><h1>Học sinh</h1></div><div class="panel narrow stack"><h2>Chọn lớp và nhập tên</h2><form class="stack" id="bw-claim-form"><label><span class="label">Lớp</span><select required disabled name="class"><option value="">Đang tải lớp…</option></select></label><label><span class="label">Họ và tên</span><input required name="name" maxlength="100" minlength="2" autocomplete="name" value="'+esc(existing?.name||'')+'"></label><button class="primary" type="submit" disabled>Bắt đầu học</button></form><small>Nhập đúng họ tên trong danh sách lớp. Có thể đăng nhập bằng tên trên bất kỳ thiết bị nào.</small></div>';
  const form=host.querySelector('#bw-claim-form'),select=form.elements.namedItem('class'),submit=form.querySelector('button');
  if(options.submitLabel)submit.textContent=options.submitLabel;
  form.onsubmit=e=>e.preventDefault();
  try{
   const classes=await classList(db);
   if(!form.isConnected)return;
   const target=linkClass();
   select.innerHTML='<option value="">Chọn lớp</option>'+classes.map(c=>'<option value="'+esc(c.id)+'"'+(String(c.id)===target?' selected':'')+'>'+esc(c.name)+'</option>').join('');
   select.disabled=false;submit.disabled=false;
  }catch(e){
   if(!form.isConnected)return;
   select.options[0].textContent='Chưa tải được lớp';
   submit.type='button';submit.textContent='Thử lại';submit.disabled=false;
   submit.onclick=()=>{notify('');login(db,host,onLogin,notify,{...existing,name:form.elements.namedItem('name').value},options)};
   notify(e.message||String(e));return;
  }
  const bind=(id,fn)=>{const f=document.getElementById(id);f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');if(b.disabled)return;b.disabled=true;options.busy?.(true);try{await fn(new FormData(f))}catch(x){notify(x.message||String(x))}finally{b.disabled=false;options.busy?.(false)}}};
  bind('bw-claim-form',async f=>{if(linkClass()&&String(f.get('class'))!==linkClass())throw Error('Link này dành cho lớp khác. Hãy chọn đúng lớp được giao bài.');const enteredName=clean(f.get('name'));const secret=existing?.code&&!existing.roster_id&&clean(existing.name).toLowerCase()===enteredName.toLowerCase()?existing.code:code();const p=await rpc(db,'bw_class_claim',{p_class:String(f.get('class')),p_name:clean(f.get('name')),p_code:secret});const id={...p,code:secret};foundationVisibility(id);if(!save(id))notify('Trình duyệt không lưu được hồ sơ. Lần sau hãy nhập lại tên.');window.BWSidebar?.student(db,id,secret);flashProgress.attach(db);await onLogin(id)});

 }
 return {loadAssets,get,save,clear,code,profile,login,rpc,esc,clean,foundationAllowed,foundationVisibility,linkClass,matchesLinkClass,studentLink,copyLink,flashProgress};
})();
