'use strict';
(()=>{
const $=id=>document.getElementById(id),app=$('class-app'),B=window.BWClass,esc=B.esc,clean=B.clean,cfg=window.VOCAB_CONFIG;let db,busy=false;
const must=r=>{if(r.error)throw r.error;return r.data};
const note=(s='',bad=false)=>{$('class-note').textContent=s;$('class-note').classList.toggle('bad',bad)};
async function run(fn){if(busy)return;busy=true;note();try{await fn()}catch(e){note(e.message||String(e),true)}finally{busy=false}}
const bind=(id,fn)=>{const x=$(id);if(x)x.onclick=fn};
function form(id,fn){$(id).onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);run(()=>fn(f))}}
const head=(t,sub,buttons='')=>'<div class="w-head"><div><h1>'+esc(t)+'</h1><p>'+esc(sub)+'</p></div><div class="w-actions">'+buttons+'</div></div>';
const btn=(id,t,p=false)=>'<button type="button" id="'+id+'"'+(p?' class="primary"':'')+'>'+esc(t)+'</button>';
async function home(){
 const cs=must(await db.from('bw_classes').select('*').order('name'));
 app.innerHTML=head('Lớp học','Tạo lớp, nhập danh sách và giao bài cho đúng lớp.',btn('new-class','+ Tạo lớp',true))+'<div class="w-list">'+(cs.map(c=>'<div class="w-item"><div><h3>'+esc(c.name)+'</h3><p>'+(c.active?'Đang hoạt động':'Đã ẩn')+'</p></div><button data-class="'+c.id+'">Quản lý lớp</button></div>').join('')||'<div class="w-panel">Chưa có lớp nào.</div>')+'</div>';
 bind('new-class',()=>{app.innerHTML=head('Tạo lớp','Ví dụ: IE10, IEC, IELTS 5.0',btn('back','← Danh sách'))+'<div class="w-panel w-auth"><form id="create-class" class="w-form"><label>Tên lớp<input name="name" required maxlength="100"></label><button class="primary">Tạo lớp</button></form></div>';bind('back',()=>run(home));form('create-class',async f=>{const c=must(await db.from('bw_classes').insert({name:clean(f.get('name'))}).select('id').single());await openClass(c.id)})});
 app.querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>run(()=>openClass(b.dataset.class)));
}
function showRecovery(name,code){
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(92vw,480px);max-width:480px;border:1px solid #e2e7ef;border-radius:18px;padding:22px;background:white;color:#26314b;box-shadow:0 18px 60px #19385833';
 dialog.innerHTML='<h2>Mã khôi phục mới</h2><p><strong>'+esc(name)+'</strong></p><p class="w-note">Mã cũ đã hết hiệu lực. Chỉ gửi mã dưới đây cho đúng học sinh. Bài viết và điểm số cũ được giữ nguyên.</p><input id="new-recovery-code" readonly style="width:100%;font:15px monospace" value="'+esc(code)+'"><div class="w-actions" style="margin-top:12px"><button type="button" class="primary" id="copy-new-recovery">Sao chép mã</button><button type="button" id="close-new-recovery">Đóng</button></div><p id="copy-recovery-status" class="w-note" role="status">Học sinh mở trang chủ → Khôi phục hồ sơ → dán mã mới.</p>';
 document.body.appendChild(dialog);
 const input=dialog.querySelector('#new-recovery-code'),status=dialog.querySelector('#copy-recovery-status');
 dialog.querySelector('#copy-new-recovery').onclick=async()=>{try{await navigator.clipboard.writeText(code);status.textContent='Đã sao chép mã. Gửi riêng cho học sinh.';}catch{input.focus();input.select();status.textContent='Đã chọn mã. Nhấn Command + C hoặc Ctrl + C để sao chép.';}};
 dialog.querySelector('#close-new-recovery').onclick=()=>{if(confirm('Anh đã lưu hoặc sao chép mã mới chưa? Mã không được hiển thị lại sau khi đóng.'))dialog.close();};
 dialog.addEventListener('cancel',e=>{e.preventDefault();});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.showModal();input.focus();input.select();
}
async function openClass(id){
 const [c,roster,claimed,decks,writing,vd,wd]=await Promise.all([
 db.from('bw_classes').select('*').eq('id',id).single().then(must),
 db.from('bw_class_roster').select('*').eq('class_id',id).order('name').then(must),
 B.rpc(db,'bw_class_claimed',{p_class:id}),
 db.from('ev_decks').select('id,name,published').order('name').then(must),
 db.from('bw_writing_assignments').select('id,title,published').order('title').then(must),
 db.from('bw_class_vocab').select('deck_id').eq('class_id',id).then(must),
 db.from('bw_class_writing').select('assignment_id').eq('class_id',id).then(must)]);
 const assignedV=new Set(vd.map(x=>x.deck_id)),assignedW=new Set(wd.map(x=>x.assignment_id)),claimedSet=new Set(claimed);
 const assignments=(items,assigned,type)=>items.map(x=>'<label class="w-inline" style="padding:7px 0"><input type="checkbox" data-assignment="'+x.id+'" data-kind="'+type+'" '+(assigned.has(x.id)?'checked':'')+'> '+esc(x.name||x.title)+(x.published?'':' (chưa mở)')+'</label>').join('')||'<p class="w-note">Chưa có bài.</p>';
 app.innerHTML=head(c.name,roster.filter(x=>x.active).length+' học sinh đang hoạt động',btn('back','← Danh sách lớp')+btn('rename-class','Đổi tên lớp')+btn('toggle',c.active?'Ẩn lớp':'Mở lớp'))+
 '<div class="w-layout"><div class="w-panel"><h2>Danh sách học sinh</h2><form id="roster-add" class="w-form"><label>Thêm hàng loạt (mỗi dòng một họ tên)<textarea name="names" required placeholder="Nguyễn Văn An&#10;Trần Minh Anh"></textarea></label><button class="primary">Thêm học sinh</button></form><p class="w-note">Tên trùng trong cùng lớp cần thêm ký hiệu phân biệt. Học sinh nhập đúng tên này. Không cần mã PIN.</p><div class="tablewrap"><table><thead><tr><th>Họ tên</th><th>Hồ sơ</th><th>Thao tác</th></tr></thead><tbody>'+roster.map(r=>'<tr><td>'+esc(r.name)+(r.archived_at?' (đã xóa tạm)':r.active?'':' (đã ẩn)')+'</td><td>'+(claimedSet.has(r.id)?'Đã mở':'Chưa mở')+'</td><td>'+(r.archived_at?'':'<button data-roster="'+r.id+'">'+(r.active?'Ẩn':'Mở')+'</button>'+(claimedSet.has(r.id)?' <button data-reset="'+r.id+'">Cấp lại mã</button>':''))+' <button type="button" style="color:#b42345;border-color:#f0ccd5" data-remove-student="'+r.id+'">Xóa</button></td></tr>').join('')+'</tbody></table></div>'+'</div>'+
 '<div class="w-panel"><h2>Giao bài cho lớp</h2><p class="w-note">Tích vào bài cần giao; thay đổi lưu ngay. Bộ từ/đề phải được mở ở trang quản lý tương ứng. Có thể giao cùng một bài cho nhiều lớp.</p><h3>Vocabulary</h3>'+assignments(decks,assignedV,'vocab')+'<h3 class="w-section">Writing</h3>'+assignments(writing,assignedW,'writing')+'</div></div>';
 bind('rename-class',()=>{
 if(busy)return;
 const dialog=document.createElement('dialog');
 dialog.style.cssText='width:min(92vw,440px);max-width:440px;border:1px solid #e2e7ef;border-radius:18px;padding:22px;background:white;color:#26314b;box-shadow:0 18px 60px #19385833';
 dialog.innerHTML='<h2>Đổi tên lớp</h2><form class="w-form"><label>Tên lớp mới<input name="name" required maxlength="100" autocomplete="off"></label><p class="w-note">Danh sách học sinh, kết quả và bài tập đã giao vẫn được giữ nguyên.</p><p class="w-note" role="alert" style="color:#a8354e"></p><div class="w-actions"><button type="submit" class="primary">Lưu tên mới</button><button type="button" data-cancel>Hủy</button></div></form>';
 document.body.appendChild(dialog);
 const f=dialog.querySelector('form'),input=f.elements.name,save=f.querySelector('[type=submit]'),cancel=f.querySelector('[data-cancel]'),error=f.querySelector('[role=alert]');
 input.value=c.name;
 cancel.onclick=()=>{if(!busy)dialog.close()};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 f.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const name=clean(input.value);if(!name||name.length>100){error.textContent='Tên lớp phải có từ 1 đến 100 ký tự.';return;}
 if(name===c.name){dialog.close();return;}
 busy=true;save.disabled=true;cancel.disabled=true;error.textContent='';
 try{
 must(await db.from('bw_classes').update({name}).eq('id',id).select('id').single());
 dialog.close();
 try{await openClass(id);note('Đã đổi tên lớp thành '+name+'.')}catch(e){note('Đã lưu tên mới. Tải lại trang để cập nhật giao diện.',true);}
 }catch(e){error.textContent=e.code==='23505'?'Tên lớp này đã tồn tại. Chọn tên khác.':(e.message||String(e));}
 finally{busy=false;save.disabled=false;cancel.disabled=false;}
 };
 dialog.showModal();input.focus();input.select();
 });
 bind('back',()=>run(home));bind('toggle',()=>{if(confirm(c.active?'Ẩn lớp? Học sinh không nhận bài mới.':'Mở lại lớp?'))run(async()=>{must(await db.from('bw_classes').update({active:!c.active}).eq('id',id));await openClass(id)})});
 form('roster-add',async f=>{const names=String(f.get('names')).split(/\r?\n/).map(clean).filter(Boolean);if(names.length>500||names.some(n=>n.length<2||n.length>100))throw Error('Tối đa 500 tên, mỗi tên 2–100 ký tự.');const seen=new Set(roster.map(r=>r.name.toLowerCase())),rows=[];for(const name of names){const k=name.toLowerCase();if(!seen.has(k)){rows.push({class_id:id,name});seen.add(k)}}if(!rows.length)throw Error('Không có tên mới.');must(await db.from('bw_class_roster').insert(rows));await openClass(id);note('Đã thêm '+rows.length+' học sinh.')});
 app.querySelectorAll('[data-roster]').forEach(b=>b.onclick=()=>run(async()=>{const r=roster.find(x=>x.id===b.dataset.roster);must(await db.from('bw_class_roster').update({active:!r.active}).eq('id',r.id));await openClass(id)}));
 app.querySelectorAll('[data-remove-student]').forEach(b=>b.onclick=()=>{
 const r=roster.find(x=>x.id===b.dataset.removeStudent);if(!r)return;
 if(!confirm('XÓA VĨNH VIỄN '+r.name+' khỏi lớp '+c.name+'? Hồ sơ, điểm Vocabulary và toàn bộ bài Writing liên kết sẽ bị xóa. Không thể hoàn tác. Thêm lại tên sẽ tạo hồ sơ mới.'))return;
 run(async()=>{b.disabled=true;try{await B.rpc(db,'bw_class_delete_student',{p_class:id,p_roster:r.id});await openClass(id);note('Đã xóa vĩnh viễn '+r.name+'.')}catch(e){if(e.code==='PGRST202')throw Error('Cần chạy permanent-delete-student.sql trong Supabase trước.');throw e;}finally{b.disabled=false}});
 });
 app.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{if(!confirm('Cấp lại mã khôi phục? Mã cũ sẽ mất hiệu lực. Chỉ đưa mã mới cho đúng học sinh.'))return;run(async()=>{const code=B.code();await B.rpc(db,'bw_class_reset',{p_roster:b.dataset.reset,p_code:code});showRecovery(roster.find(x=>x.id===b.dataset.reset)?.name||'Học sinh',code)})});
 app.querySelectorAll('[data-assignment]').forEach(b=>b.onchange=()=>run(async()=>{const type=b.dataset.kind,table=type==='vocab'?'bw_class_vocab':'bw_class_writing',col=type==='vocab'?'deck_id':'assignment_id';try{if(b.checked)must(await db.from(table).insert({class_id:id,[col]:b.dataset.assignment}));else must(await db.from(table).delete().eq('class_id',id).eq(col,b.dataset.assignment));note('Đã cập nhật giao bài.')}catch(e){b.checked=!b.checked;throw e}}));
}
(async()=>{try{db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});const ses=must(await db.auth.getSession()).session;if(!ses||!must(await db.from('ev_admins').select('user_id').eq('user_id',ses.user.id).maybeSingle())){app.innerHTML='<div class="w-panel"><h2>Chỉ giáo viên</h2><p>Đăng nhập giáo viên tại trang Vocabulary hoặc Writing.</p><a href="./">Về Vocabulary</a></div>';return}await home()}catch(e){app.innerHTML='<div class="w-panel"><h2>Chưa mở được quản lý lớp</h2><p>Chạy classroom-setup.sql sau writing-setup.sql.</p></div>';note(e.message||String(e),true)}})();
})();