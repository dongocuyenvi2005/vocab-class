'use strict';
window.BWClass=(()=>{
 const k='bandwing-writing-identity-v1';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
 const get=()=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const save=v=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const clear=()=>{try{localStorage.removeItem(k)}catch{}};
 const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const must=r=>{if(r.error)throw r.error;return r.data};
 const rpc=(db,n,a={})=>db.rpc(n,a).then(must);
 async function profile(db,id=get()){if(!id?.code)return null;const p=await rpc(db,'bw_class_profile',{p_code:id.code});return {...p,code:id.code};}
 async function login(db,host,onLogin,notify,existing=get()){
  let classes;
  try{classes=await rpc(db,'bw_class_list')}catch(e){host.innerHTML='<div class="panel narrow"><h2>Quản lý lớp chưa được kích hoạt</h2><p>Giáo viên cần chạy classroom-setup.sql trên Supabase.</p></div>';notify(e.message||String(e));return}
  host.innerHTML='<div class="head"><h1>Học sinh</h1></div><div class="panel narrow stack"><h2>Chọn lớp và nhập tên</h2><form class="stack" id="bw-claim-form"><label><span class="label">Lớp</span><select required name="class"><option value="">Chọn lớp</option>'+classes.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select></label><label><span class="label">Họ và tên</span><input required name="name" maxlength="100" minlength="2" autocomplete="name" value="'+esc(existing?.name||'')+'"></label><button class="primary" type="submit">Bắt đầu học</button></form><small>Nhập đúng họ tên trong danh sách lớp. Có thể đăng nhập bằng tên trên bất kỳ thiết bị nào.</small>'+'</div>';
  const bind=(id,fn)=>{const f=document.getElementById(id);f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');if(b.disabled)return;b.disabled=true;try{await fn(new FormData(f))}catch(x){notify(x.message||String(x))}finally{b.disabled=false}}};
  bind('bw-claim-form',async f=>{const enteredName=clean(f.get('name'));const secret=existing?.code&&!existing.roster_id&&clean(existing.name).toLowerCase()===enteredName.toLowerCase()?existing.code:code();const p=await rpc(db,'bw_class_claim',{p_class:String(f.get('class')),p_name:clean(f.get('name')),p_code:secret});const id={...p,code:secret};if(!save(id))notify('Trình duyệt không lưu được hồ sơ. Lần sau hãy nhập lại tên.');await onLogin(id)});

 }
 return {get,save,clear,code,profile,login,rpc,esc,clean};
})();