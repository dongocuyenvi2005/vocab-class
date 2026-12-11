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
 const visibleRoster=roster.filter(r=>!r.archived_at),archivedRoster=roster.filter(r=>r.archived_at);
 const assignedV=new Set(vd.map(x=>x.deck_id)),assignedW=new Set(wd.map(x=>x.assignment_id)),claimedSet=new Set(claimed);
 const assignments=(items,assigned,type)=>items.map(x=>'<label class="w-inline" style="padding:7px 0"><input type="checkbox" data-assignment="'+x.id+'" data-kind="'+type+'" '+(assigned.has(x.id)?'checked':'')+'> '+esc(x.name||x.title)+(x.published?'':' (chưa mở)')+'</label>').join('')||'<p class="w-note">Chưa có bài.</p>';
 app.innerHTML=head(c.name,roster.filter(x=>x.active).length+' học sinh đang hoạt động',btn('back','← Danh sách lớp')+btn('toggle',c.active?'Ẩn lớp':'Mở lớp'))+
 '<div class="w-layout"><div class="w-panel"><h2>Danh sách học sinh</h2><form id="roster-add" class="w-form"><label>Thêm hàng loạt (mỗi dòng một họ tên)<textarea name="names" required placeholder="Nguyễn Văn An&#10;Trần Minh Anh"></textarea></label><button class="primary">Thêm học sinh</button></form><p class="w-note">Tên trùng trong cùng lớp cần thêm ký hiệu phân biệt. Học sinh nhập đúng tên này. Không cần mã PIN.</p><div class="tablewrap"><table><thead><tr><th>Họ tên</th><th>Hồ sơ</th><th>Thao tác</th></tr></thead><tbody>'+visibleRoster.map(r=>'<tr><td>'+esc(r.name)+(r.active?'':' (đã ẩn)')+'</td><td>'+(claimedSet.has(r.id)?'Đã mở':'Chưa mở')+'</td><td><button data-roster="'+r.id+'">'+(r.active?'Ẩn':'Mở')+'</button>'+(claimedSet.has(r.id)?' <button data-reset="'+r.id+'">Cấp lại mã</button>':'')+' <button type="button" style="color:#b42345;border-color:#f0ccd5" data-remove-student="'+r.id+'">Xóa</button></td></tr>').join('')+'</tbody></table></div>'+(archivedRoster.length?'<details class="w-section"><summary>Học sinh đã xóa ('+archivedRoster.length+')</summary><div class="w-list" style="margin-top:10px">'+archivedRoster.map(r=>'<div class="w-item"><strong>'+esc(r.name)+'</strong><button type="button" data-restore-student="'+r.id+'">Khôi phục</button></div>').join('')+'</div></details>':'')+'</div>'+
 '<div class="w-panel"><h2>Giao bài cho lớp</h2><p class="w-note">Tích vào bài cần giao; thay đổi lưu ngay. Bộ từ/đề phải được mở ở trang quản lý tương ứng. Có thể giao cùng một bài cho nhiều lớp.</p><h3>Vocabulary</h3>'+assignments(decks,assignedV,'vocab')+'<h3 class="w-section">Writing</h3>'+assignments(writing,assignedW,'writing')+'</div></div>';
 bind('back',()=>run(home));bind('toggle',()=>{if(confirm(c.active?'Ẩn lớp? Học sinh không nhận bài mới.':'Mở lại lớp?'))run(async()=>{must(await db.from('bw_classes').update({active:!c.active}).eq('id',id));await openClass(id)})});
 form('roster-add',async f=>{const names=String(f.get('names')).split(/\r?\n/).map(clean).filter(Boolean);if(names.length>500||names.some(n=>n.length<2||n.length>100))throw Error('Tối đa 500 tên, mỗi tên 2–100 ký tự.');const seen=new Set(roster.map(r=>r.name.toLowerCase())),rows=[];for(const name of names){const k=name.toLowerCase();if(!seen.has(k)){rows.push({class_id:id,name});seen.add(k)}}if(!rows.length)throw Error('Không có tên mới. Nếu tên đã bị xóa, mở mục Học sinh đã xóa để khôi phục.');must(await db.from('bw_class_roster').insert(rows));await openClass(id);note('Đã thêm '+rows.length+' học sinh.')});
 app.querySelectorAll('[data-roster]').forEach(b=>b.onclick=()=>run(async()=>{const r=roster.find(x=>x.id===b.dataset.roster);must(await db.from('bw_class_roster').update({active:!r.active}).eq('id',r.id));await openClass(id)}));
 app.querySelectorAll('[data-remove-student]').forEach(b=>b.onclick=()=>{
 const r=visibleRoster.find(x=>x.id===b.dataset.removeStudent);if(!r)return;
 if(!confirm('Xóa '+r.name+' khỏi lớp '+c.name+'? Học sinh không còn nhận bài mới của lớp. Điểm và bài Writing cũ được giữ lại, có thể khôi phục học sinh sau.'))return;
 run(async()=>{must(await db.from('bw_class_roster').update({active:false,archived_at:new Date().toISOString()}).eq('id',r.id).eq('class_id',id).select('id').single());await openClass(id);note('Đã xóa '+r.name+' khỏi danh sách lớp.')});
 });
 app.querySelectorAll('[data-restore-student]').forEach(b=>b.onclick=()=>{
 const r=archivedRoster.find(x=>x.id===b.dataset.restoreStudent);if(!r||!confirm('Khôi phục '+r.name+' vào lớp?'))return;
 run(async()=>{must(await db.from('bw_class_roster').update({active:true,archived_at:null}).eq('id',r.id).eq('class_id',id).select('id').single());await openClass(id);note('Đã khôi phục '+r.name+'.')});
 });
 app.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{if(!confirm('Cấp lại mã khôi phục? Mã cũ sẽ mất hiệu lực. Chỉ đưa mã mới cho đúng học sinh.'))return;run(async()=>{const code=B.code();await B.rpc(db,'bw_class_reset',{p_roster:b.dataset.reset,p_code:code});showRecovery(roster.find(x=>x.id===b.dataset.reset)?.name||'Học sinh',code)})});
 app.querySelectorAll('[data-assignment]').forEach(b=>b.onchange=()=>run(async()=>{const type=b.dataset.kind,table=type==='vocab'?'bw_class_vocab':'bw_class_writing',col=type==='vocab'?'deck_id':'assignment_id';try{if(b.checked)must(await db.from(table).insert({class_id:id,[col]:b.dataset.assignment}));else must(await db.from(table).delete().eq('class_id',id).eq(col,b.dataset.assignment));note('Đã cập nhật giao bài.')}catch(e){b.checked=!b.checked;throw e}}));
}
(async()=>{try{db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});const ses=must(await db.auth.getSession()).session;if(!ses||!must(await db.from('ev_admins').select('user_id').eq('user_id',ses.user.id).maybeSingle())){app.innerHTML='<div class="w-panel"><h2>Chỉ giáo viên</h2><p>Đăng nhập giáo viên tại trang Vocabulary hoặc Writing.</p><a href="./">Về Vocabulary</a></div>';return}await home()}catch(e){app.innerHTML='<div class="w-panel"><h2>Chưa mở được quản lý lớp</h2><p>Chạy classroom-setup.sql sau writing-setup.sql.</p></div>';note(e.message||String(e),true)}})();
})();