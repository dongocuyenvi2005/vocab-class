'use strict';
window.BWClass=(()=>{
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
 const clear=()=>{foundationVisibility(null);try{localStorage.removeItem(k)}catch{}};
 const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const must=r=>{if(r.error)throw r.error;return r.data};
 const rpc=(db,n,a={})=>db.rpc(n,a).then(must);
 async function profile(db,id=get()){foundationVisibility(null);if(!id?.code)return null;const p=await rpc(db,'bw_class_profile',{p_code:id.code});foundationVisibility(p);return {...p,code:id.code};}
 async function login(db,host,onLogin,notify,existing=get()){
  foundationVisibility(null);
  let classes;
  try{classes=await rpc(db,'bw_class_list')}catch(e){host.innerHTML='<div class="panel narrow"><h2>Quản lý lớp chưa được kích hoạt</h2><p>Giáo viên cần chạy classroom-setup.sql trên Supabase.</p></div>';notify(e.message||String(e));return}
  host.innerHTML='<div class="head"><h1>Học sinh</h1></div><div class="panel narrow stack"><h2>Chọn lớp và nhập tên</h2><form class="stack" id="bw-claim-form"><label><span class="label">Lớp</span><select required name="class"><option value="">Chọn lớp</option>'+classes.map(c=>'<option value="'+esc(c.id)+'"'+(String(c.id)===linkClass()?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><label><span class="label">Họ và tên</span><input required name="name" maxlength="100" minlength="2" autocomplete="name" value="'+esc(existing?.name||'')+'"></label><button class="primary" type="submit">Bắt đầu học</button></form><small>Nhập đúng họ tên trong danh sách lớp. Có thể đăng nhập bằng tên trên bất kỳ thiết bị nào.</small>'+'</div>';
  const bind=(id,fn)=>{const f=document.getElementById(id);f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');if(b.disabled)return;b.disabled=true;try{await fn(new FormData(f))}catch(x){notify(x.message||String(x))}finally{b.disabled=false}}};
  bind('bw-claim-form',async f=>{if(linkClass()&&String(f.get('class'))!==linkClass())throw Error('Link này dành cho lớp khác. Hãy chọn đúng lớp được giao bài.');const enteredName=clean(f.get('name'));const secret=existing?.code&&!existing.roster_id&&clean(existing.name).toLowerCase()===enteredName.toLowerCase()?existing.code:code();const p=await rpc(db,'bw_class_claim',{p_class:String(f.get('class')),p_name:clean(f.get('name')),p_code:secret});const id={...p,code:secret};foundationVisibility(id);if(!save(id))notify('Trình duyệt không lưu được hồ sơ. Lần sau hãy nhập lại tên.');await onLogin(id)});

 }
 return {get,save,clear,code,profile,login,rpc,esc,clean,foundationAllowed,foundationVisibility,linkClass,matchesLinkClass,studentLink,copyLink};
})();
