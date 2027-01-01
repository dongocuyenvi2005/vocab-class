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
const T=BWTeacher,params=window.BWShort?.params()||new URLSearchParams(location.search),view=params.get('view');
const arrow='<span class="t-arrow" aria-hidden="true">→</span>';
const deletedNotice='bw-class-deleted';
// Keep the picker usable even if the roster service is slow or unavailable.
async function showCounts(classes,labels){
 if(!classes.length)return;
 const ids=classes.map(c=>c.id), totals=new Map(ids.map(id=>[id,0]));
 let offset=0;
 while(labels[0]?.isConnected){
   const result=await db.from('bw_class_roster').select('class_id',{count:'exact'})
     .eq('active',true).in('class_id',ids).order('class_id').order('id').range(offset,offset+999);
   const rows=must(result);
   if(result.count==null)return;
   for(const row of rows)totals.set(row.class_id,totals.get(row.class_id)+1);
   offset+=rows.length;
   if(offset===result.count){
     labels.forEach((el,i)=>{el.textContent=totals.get(ids[i])+' học sinh'});
     return;
   }
   if(!rows.length||offset>result.count)return;
 }
}
async function home(){
 const hidden=view==='hidden';
 T.mount(db,null,hidden?'hidden':'pick');
 const classes=must(await db.from('bw_classes').select('id,name,active'));
 const cs=classes.filter(c=>c.active===!hidden);
 if(hidden&&!cs.length)return T.goHome();
 cs.sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true}));
 app.className='t-picker';
 const cards=cs.map(c=>'<a class="t-card" href="'+esc(T.links(c.id).overview)+'"><span><strong>'+esc(c.name)+'</strong><small>Mở lớp</small></span>'+arrow+'</a>').join('');
 const hiddenButton=!hidden&&classes.length>cs.length?btn('hidden-classes','Lớp đã ẩn ('+(classes.length-cs.length)+')'):'';
 app.innerHTML='<div class="w-head"><div><h1>'+(hidden?'Lớp đã ẩn':'Chọn lớp')+'</h1></div><div class="w-actions">'+btn('staff-beyond','Beyond IELTS')+btn('video-editor','Quản lý video')+hiddenButton+(hidden?btn('active-classes','← Lớp học'):btn('create-class-btn','+ Tạo lớp',true))+'</div></div>'+
 '<div class="t-classes">'+(cards||'<div class="w-panel">Tạo lớp đầu tiên để thêm học sinh và giao bài.</div>')+'</div>';
 try{
   const name=sessionStorage.getItem(deletedNotice);
   if(name){sessionStorage.removeItem(deletedNotice);note('Đã xóa lớp “'+name+'”.')}
 }catch{}
 showCounts(cs,app.querySelectorAll('.t-card small')).catch(()=>{});
 bind('staff-beyond',()=>location.href='/beyond');
 bind('hidden-classes',()=>location.href='/classes?view=hidden');
 bind('active-classes',()=>location.href='/classes');
 bind('video-editor',()=>location.href='/classes?view=video-editor');
 bind('create-class-btn',()=>{
   app.className='';
   app.innerHTML=head('Tạo lớp','Ví dụ: IELTS 10, IEC',btn('back','← Danh sách lớp'))+'<div class="w-panel w-auth"><form id="create-class" class="w-form"><label>Tên lớp<input name="name" required maxlength="100"></label><button class="primary">Tạo lớp</button></form></div>';
   bind('back',()=>run(home));
   form('create-class',async f=>{
     const name=clean(f.get('name'));
     if(!name)throw Error('Nhập tên lớp.');
     const c=must(await db.from('bw_classes').insert({name}).select('id').single());
     location.href=T.links(c.id).overview;
   });
 });
}
async function library(c,kind){
 const vocab=kind==='vocab',table=vocab?'bw_class_vocab':'bw_class_writing',col=vocab?'deck_id':'assignment_id';
 const [items,assigned]=await Promise.all([
   db.from(vocab?'ev_decks':'bw_writing_assignments').select(vocab?'id,name,published':'id,title,published').order(vocab?'name':'title').then(must),
   db.from(table).select(col).eq('class_id',c.id).then(must)
 ]);
 const ids=new Set(assigned.map(x=>x[col]));
 T.mount(db,c,kind);
 app.innerHTML=head(vocab?'Giao bộ từ':'Giao đề Writing',c.name,btn('back-skill',vocab?'← Học từ':'← Writing'))+
   '<div class="w-panel t-library"><p class="w-note">Chọn bài có sẵn để giao cho '+esc(c.name)+'. Bỏ chọn để gỡ bài khỏi lớp này. Thay đổi được lưu ngay. Nội dung và trạng thái mở của bài dùng chung áp dụng cho mọi lớp được giao.</p>'+
   (items.map(item=>{
     const label='<label><input type="checkbox" data-assignment="'+esc(item.id)+'" '+(ids.has(item.id)?'checked':'')+'><span>'+esc(item.name||item.title)+(item.published?'':' · Chưa mở')+'</span></label>';
     return vocab?label:'<div class="t-writing-row">'+label+BWWritingRemove.button(item)+'</div>';
   }).join('')||'Chưa có bài trong thư viện.')+'</div>';
 if(!vocab)BWWritingRemove.bind(app,db,items,c,run,()=>library(c,kind),note);
 bind('back-skill',()=>location.href=T.links(c.id)[kind]);
 app.querySelectorAll('[data-assignment]').forEach(box=>box.onchange=async()=>{
   const checked=box.checked,id=box.dataset.assignment;
   box.disabled=true;
   try{
     if(checked)must(await db.from(table).insert({class_id:c.id,[col]:id}));
     else must(await db.from(table).delete().eq('class_id',c.id).eq(col,id));
     note(checked?'Đã giao bài cho '+c.name+'.':'Đã gỡ bài khỏi '+c.name+'.');
   }catch(e){box.checked=!checked;note(e.message||String(e),true)}finally{box.disabled=false}
 });
}
function confirmDeleteClass(c,studentCount){
 if(busy||$('delete-class-dialog'))return;
 const dialog=document.createElement('dialog');
 dialog.id='delete-class-dialog';
 dialog.className='w-remove-dialog';
 dialog.setAttribute('aria-labelledby','delete-class-title');
 dialog.setAttribute('aria-describedby','delete-class-impact');
 dialog.innerHTML='<form>'+
   '<h2 id="delete-class-title">Xóa vĩnh viễn lớp “'+esc(c.name)+'”?</h2>'+
   '<div id="delete-class-impact">'+
     '<p>Danh sách lớp ('+studentCount+' học sinh), bài đã nộp, điểm, tiến độ học và bài Reading, Listening riêng của lớp sẽ bị xóa. <strong>Không thể hoàn tác.</strong></p>'+
     '<p>Các lớp khác, bộ từ và đề Writing trong thư viện vẫn được giữ nguyên.</p>'+
     (B.foundationAllowed(c)?'<p><strong>Foundation</strong> gắn với mã lớp hiện tại. Tạo lại lớp cùng tên sẽ không khôi phục quyền học Foundation.</p>':'')+
   '</div>'+
   '<label>Nhập <strong>'+esc(c.name)+'</strong> để xác nhận'+
     '<input type="text" required autocomplete="off" autocapitalize="off" spellcheck="false" autofocus></label>'+
   '<div class="w-notice bad" role="alert"></div>'+
   '<div class="w-actions"><button type="button" data-cancel>Hủy</button>'+
     '<button type="submit" class="w-remove-confirm" disabled>Xóa vĩnh viễn</button></div></form>';
 document.body.append(dialog);
 const f=dialog.querySelector('form'),input=f.querySelector('input'),submit=f.querySelector('[type=submit]');
 const cancel=f.querySelector('[data-cancel]'),error=f.querySelector('[role=alert]');
 const matches=()=>input.value.trim().normalize()===c.name.trim().normalize();
 input.oninput=()=>{submit.disabled=busy||!matches()};
 cancel.onclick=()=>{if(!busy)dialog.close()};
 dialog.oncancel=e=>{if(busy)e.preventDefault()};
 dialog.onclose=()=>dialog.remove();
 f.onsubmit=async e=>{
   e.preventDefault();
   if(busy||!dialog.open||!matches())return;
   busy=true;
   input.disabled=submit.disabled=cancel.disabled=true;
   submit.textContent='Đang xóa…';
   error.textContent='';
   try{
     const deleted=await B.rpc(db,'bw_class_delete',{p_class:c.id,p_name:c.name});
     if(deleted!==true)throw Error();
   }catch(e){
     busy=false;
     input.disabled=cancel.disabled=false;
     submit.textContent='Xóa vĩnh viễn';
     submit.disabled=true;
     input.value='';
     error.textContent=e.code==='42501'?'Tài khoản này không có quyền xóa lớp. Hãy đăng nhập lại bằng tài khoản giáo viên.':
       e.code==='P0001'?e.message:'Chưa xác nhận được kết quả xóa. Hãy tải lại danh sách lớp trước khi thử lại.';
     input.focus();
     return;
   }
   try{sessionStorage.setItem(deletedNotice,c.name)}catch{}
   T.goHome();
 };
 dialog.showModal();
}
async function openClass(id){
 const c=await T.selected(db,id);
 if(!c)return;
 if(view==='writing-library')await B.loadAssets('bw-removal');
 if(view==='vocab-library'||view==='writing-library')return library(c,view.split('-')[0]);
 if(view==='video-tracking'){
   if(!T.videoTrackingAllowed(c)){location.replace(T.links(c.id).overview);return;}
   T.mount(db,c,'video-tracking');
   await B.loadAssets('bw-tracking');
   return BWVideoTracking.mount(db,c,app,note);
 }
 T.mount(db,c,'overview');
 const count=async q=>{const result=await q;must(result);return result.count;};
 const [roster,claimed,vocab,writing,listening,reading]=await Promise.all([
   db.from('bw_class_roster').select('id,name,active,archived_at').eq('class_id',id).order('name').then(must),
   B.rpc(db,'bw_class_claimed',{p_class:id}),
   count(db.from('bw_class_vocab').select('deck_id',{count:'exact',head:true}).eq('class_id',id)),
   count(db.from('bw_class_writing').select('assignment_id',{count:'exact',head:true}).eq('class_id',id)),
   count(db.from('bw_practice_assignments').select('id',{count:'exact',head:true}).eq('class_id',id).eq('skill','listening')),
   count(db.from('bw_practice_assignments').select('id',{count:'exact',head:true}).eq('class_id',id).eq('skill','reading').like('title','% · Passage %'))
 ]);
 const claimedSet=new Set(claimed),links=T.links(id);
 const artwork={
   vocab:'/mascots/vocabulary.webp?v=dd997e57552d',
   writing:'/mascots/writing.webp?v=ec9d52bc1f5c',
   reading:'/mascots/reading.webp?v=1a39870c26cb',
   listening:'/mascots/listening.webp?v=41221d5074bc',
   speaking:'/mascots/speaking.webp?v=38c168678440',
   foundation:'/mascots/foundation.webp?v=d4a5690a4d89'
 };
 const skill=(key,title,detail)=>'<a class="t-skill" href="'+esc(links[key])+'"><span><strong>'+title+'</strong><small>'+detail+'</small>'+arrow+'</span><img alt="" src="'+artwork[key]+'"></a>';
 const skills=skill('vocab','Học từ',vocab+' bộ từ')+skill('writing','Writing',writing+' đề')+skill('reading','Reading',reading+' passage')+skill('listening','Listening',listening+' đề')+skill('speaking','Speaking','Shadowing qua video')+(B.foundationAllowed(c)?skill('foundation','Foundation','Đầu vào · 10 Unit'):'');
 app.className='t-class';
 app.innerHTML=head(c.name,roster.filter(x=>x.active).length+' học sinh'+(c.active?'':' · Đã ẩn'),btn('switch-class','Đổi lớp',true)+(T.videoTrackingAllowed(c)?btn('video-editor','Quản lý video')+btn('video-tracking','Theo dõi video'):'')+btn('rename-class','Đổi tên lớp')+btn('toggle',c.active?'Ẩn lớp':'Mở lớp',!c.active)+
   '<button type="button" id="delete-class" class="w-remove" aria-haspopup="dialog">Xóa lớp</button>')+
 '<div class="t-skills">'+skills+'</div>'+
 '<section class="w-panel t-roster" id="students"><div class="t-roster-top"><h2>Danh sách học sinh</h2><button id="add-students" class="primary" aria-expanded="false" aria-controls="roster-add">+ Thêm học sinh</button></div>'+
 '<form id="roster-add" class="w-form" hidden><label>Họ tên, mỗi dòng một học sinh<textarea name="names" required placeholder="Nguyễn Văn An&#10;Trần Minh Anh"></textarea></label><small>Thêm ký hiệu phân biệt nếu có học sinh trùng tên. Học sinh đăng nhập bằng đúng tên này.</small><div><button class="primary">Lưu danh sách</button></div></form>'+
 '<div class="tablewrap"><table><thead><tr><th>Họ tên</th><th>Hồ sơ</th><th>Thao tác</th></tr></thead><tbody>'+
 (roster.map(r=>'<tr><td>'+esc(r.name)+(r.archived_at?' (đã xóa tạm)':r.active?'':' (đã ẩn)')+'</td><td>'+(claimedSet.has(r.id)?'Đã mở':'Chưa mở')+'</td><td>'+(r.archived_at?'':'<button data-roster="'+esc(r.id)+'">'+(r.active?'Ẩn':'Mở')+'</button>')+' <button type="button" style="color:#a31e32" data-remove-student="'+esc(r.id)+'">Xóa</button></td></tr>').join('')||'<tr><td colspan="3">Chưa có học sinh.</td></tr>')+
 '</tbody></table></div></section>';
 bind('switch-class',()=>location.href='/classes');
 bind('video-tracking',()=>location.href=links.videoTracking);
 bind('video-editor',()=>location.href=links.videoEditor);
 bind('add-students',()=>{
   const row=$('roster-add');row.hidden=!row.hidden;
   $('add-students').setAttribute('aria-expanded',String(!row.hidden));
   $('add-students').textContent=row.hidden?'+ Thêm học sinh':'Đóng';
   if(!row.hidden)row.elements.names.focus();
 });
 if(location.hash==='#students')$('students').scrollIntoView();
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
 bind('toggle',()=>{if(confirm(c.active?'Ẩn lớp? Học sinh không nhận bài mới.':'Mở lại lớp?'))run(async()=>{must(await db.from('bw_classes').update({active:!c.active}).eq('id',id));await openClass(id)})});
 bind('delete-class',()=>confirmDeleteClass(c,roster.length));
 form('roster-add',async f=>{const names=String(f.get('names')).split(/\r?\n/).map(clean).filter(Boolean);if(names.length>500||names.some(n=>n.length<2||n.length>100))throw Error('Tối đa 500 tên, mỗi tên 2–100 ký tự.');const seen=new Set(roster.map(r=>r.name.toLowerCase())),rows=[];for(const name of names){const k=name.toLowerCase();if(!seen.has(k)){rows.push({class_id:id,name});seen.add(k)}}if(!rows.length)throw Error('Không có tên mới.');must(await db.from('bw_class_roster').insert(rows));await openClass(id);note('Đã thêm '+rows.length+' học sinh.')});
 app.querySelectorAll('[data-roster]').forEach(b=>b.onclick=()=>run(async()=>{const r=roster.find(x=>x.id===b.dataset.roster);must(await db.from('bw_class_roster').update({active:!r.active}).eq('class_id',id).eq('id',r.id));await openClass(id)}));
 app.querySelectorAll('[data-remove-student]').forEach(b=>b.onclick=()=>{
 const r=roster.find(x=>x.id===b.dataset.removeStudent);if(!r)return;
 if(!confirm('XÓA VĨNH VIỄN '+r.name+' khỏi lớp '+c.name+'? Hồ sơ, điểm Vocabulary, tiến độ Foundation và toàn bộ bài Writing liên kết sẽ bị xóa. Không thể hoàn tác. Thêm lại tên sẽ tạo hồ sơ mới.'))return;
 run(async()=>{b.disabled=true;try{await B.rpc(db,'bw_class_delete_student',{p_class:id,p_roster:r.id});await openClass(id);note('Đã xóa vĩnh viễn '+r.name+'.')}catch(e){if(e.code==='PGRST202')throw Error('Cần chạy permanent-delete-student.sql trong Supabase trước.');throw e;}finally{b.disabled=false}});
 });
}
(async()=>{
 try{
   db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'vocab-class-auth-v1',persistSession:true,autoRefreshToken:true}});
   const ses=must(await db.auth.getSession()).session;
   if(!ses||!must(await db.from('ev_admins').select('user_id').eq('user_id',ses.user.id).maybeSingle())){
     // A copied URL for an existing video opens the student lesson, not teacher sign-in.
     const video=params.get('video'),slug=params.get('videoSlug');
     if(view==='video-editor'&&slug&&slug.length<=210)location.replace('/video/'+encodeURIComponent(slug));
     else if(view==='video-editor'&&video&&video.length<=140)location.replace('/hoc?video='+encodeURIComponent(video));
     else location.replace('/hoc?login=teacher');
     return;
   }
   if(view==='video-editor'){
     app.className='';T.mount(db,null,'video-editor');
     await B.loadAssets('bw-editor');
     if(!window.BWVideoEditor)throw Error('Không tải được trình quản lý video. Hãy tải lại trang.');
     await window.BWVideoEditor.mount(db,app,note);
   }else{
     const selected=params.get('class');
     if(selected)await openClass(selected);else await home();
   }
 }catch(e){
   app.innerHTML='<div class="w-panel"><h2>Chưa tải được lớp học</h2><a href="/classes">Về danh sách lớp</a></div>';
   note(e.message||String(e),true);
 }
})();
})();

