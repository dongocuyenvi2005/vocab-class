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
 async function profile(db,id=get()){foundationVisibility(null);if(!id?.code)return null;const p=await rpc(db,'bw_class_profile',{p_code:id.code});foundationVisibility(p);window.BWSidebar?.student(db,p,id.code);return {...p,code:id.code};}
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
   const classes=await rpc(db,'bw_class_list');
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
  bind('bw-claim-form',async f=>{if(linkClass()&&String(f.get('class'))!==linkClass())throw Error('Link này dành cho lớp khác. Hãy chọn đúng lớp được giao bài.');const enteredName=clean(f.get('name'));const secret=existing?.code&&!existing.roster_id&&clean(existing.name).toLowerCase()===enteredName.toLowerCase()?existing.code:code();const p=await rpc(db,'bw_class_claim',{p_class:String(f.get('class')),p_name:clean(f.get('name')),p_code:secret});const id={...p,code:secret};foundationVisibility(id);if(!save(id))notify('Trình duyệt không lưu được hồ sơ. Lần sau hãy nhập lại tên.');window.BWSidebar?.student(db,id,secret);await onLogin(id)});

 }
 return {loadAssets,get,save,clear,code,profile,login,rpc,esc,clean,foundationAllowed,foundationVisibility,linkClass,matchesLinkClass,studentLink,copyLink};
})();
