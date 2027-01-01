'use strict';
(()=> {
 const $=id=>document.getElementById(id), identityKey='bandwing-writing-identity-v1';
 const bell='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0"/></svg>';
 const stamp=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
 let owner=null,client=null,timer=0,inflight=null,feed=null,dialog=null,homeButton=null,menuButton=null,lastCheck=0,dirty=false;
 const session=()=>window.BWClass?.get();
 const valid=()=>!!owner&&session()?.code===owner.code&&session()?.id===owner.id;
 const online=()=>navigator.onLine!==false;
 const countLabel=n=>n>99?'99+':String(n);
 function makeButton(id,html){
  const el=document.createElement('button');el.type='button';el.id=id;el.innerHTML=html;
  el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls','bw-notification-dialog');
  el.addEventListener('click',()=>queueMicrotask(open));return el;
 }
 function mount(){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='bw-notification-dialog';dialog.setAttribute('aria-labelledby','bw-notification-title');
   dialog.innerHTML='<div class="bwn-head"><div><h2 id="bw-notification-title">Thông báo</h2><p id="bwn-summary" aria-live="polite"></p></div><button type="button" id="bwn-close" aria-label="Đóng thông báo">×</button></div><div class="bwn-controls"><button type="button" id="bwn-refresh">Làm mới</button><button type="button" id="bwn-all">Đọc tất cả</button></div><div id="bwn-status" role="status"></div><div id="bwn-items"></div>';
   document.body.append(dialog);
   $('bwn-close').onclick=()=>dialog.close();
   $('bwn-refresh').onclick=()=>request();
   $('bwn-all').onclick=()=>{if(feed?.unread&&feed.snapshot_at)request({p_read_before:feed.snapshot_at})};
   dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  }
  const account=$('account');
  if(account&&!homeButton){
   homeButton=makeButton('bw-notification-home',bell+'<span class="bwn-count" hidden></span>');homeButton.className='round';account.before(homeButton);
  }
  const nav=$('site-menu')?.querySelector('.nav');
  if(nav&&!nav.querySelector('#bw-notification-menu')){
   menuButton=makeButton('bw-notification-menu',bell+'<span>Thông báo</span><span class="bwn-count" hidden></span>');menuButton.dataset.side='notifications';
   nav.prepend(menuButton);
  }
  if(homeButton)homeButton.hidden=false;
  if(menuButton)menuButton.hidden=false;
  document.body.classList.add('bw-notification-student');
 }
 function setBadge(){
  const n=feed?.unread||0;
  for(const b of [homeButton,menuButton])if(b){
   b.setAttribute('aria-label',n?'Thông báo, '+n+' chưa đọc':'Thông báo');
   b.title=n?'Thông báo ('+n+' chưa đọc)':'Thông báo';
   const badge=b.querySelector('.bwn-count');badge.hidden=n===0;badge.textContent=n?countLabel(n):'';
  }
  const toggle=$('menu-toggle');
  if(toggle){let badge=toggle.querySelector('.bwn-count');if(!badge){badge=document.createElement('span');badge.className='bwn-count';badge.setAttribute('aria-hidden','true');toggle.append(badge)}
   badge.hidden=n===0;badge.textContent=n?countLabel(n):'';toggle.setAttribute('aria-label',n?'Mở menu · '+n+' thông báo chưa đọc':'Mở menu');}
 }
 function render(message=''){
  if(!dialog||!valid())return;
  setBadge();
  $('bwn-summary').textContent=feed?feed.unread+' chưa đọc': '';
  $('bwn-status').textContent=message;
  $('bwn-refresh').disabled=!!inflight||!online();
  $('bwn-all').disabled=!!inflight||!online()||!feed?.unread;
  const list=$('bwn-items');list.replaceChildren();
  if(!feed)return;
  for(const item of feed.items){
   const row=document.createElement('a');row.className='bwn-item'+(item.is_read?'':' bwn-unread');
   const url=new URL('/writing',location.origin);
   url.searchParams.set('studentClass',owner.class_id);
   url.searchParams.set('assignment',item.assignment_id);
   url.searchParams.set('review',item.id);
   row.href=url.pathname+url.search;
   const icon=document.createElement('span');icon.className='bwn-item-icon';icon.innerHTML=bell;
   const content=document.createElement('span');content.className='bwn-item-content';
   const label=document.createElement('strong');label.textContent='Đã trả bài Writing';
   const title=document.createElement('span');title.textContent=item.title+' · Lần '+item.version;
   const detail=document.createElement('small');detail.textContent=item.rewrite_required?'Cần viết lại · Xem nhận xét':'Xem điểm và nhận xét';
   const when=document.createElement('time');when.dateTime=item.returned_at;when.textContent=stamp.format(new Date(item.returned_at));
   content.append(label,title,detail,when);row.append(icon,content);
   if(!item.is_read){const dot=document.createElement('span');dot.className='bwn-dot';dot.setAttribute('aria-label','Chưa đọc');row.append(dot)}
   list.append(row);
  }
  if(!feed.items.length){const empty=document.createElement('p');empty.className='bwn-empty';empty.textContent='Chưa có thông báo. Bài Writing sẽ xuất hiện ở đây khi giáo viên trả bài.';list.append(empty)}
  if(feed.total>feed.items.length){const info=document.createElement('p');info.className='bwn-empty';info.textContent='Đang hiển thị '+feed.items.length+' thông báo ưu tiên chưa đọc.';list.append(info)}
 }
 function schedule(wait=60000){
  clearTimeout(timer);timer=0;
  if(valid()&&!document.hidden&&online())timer=setTimeout(()=>request(),wait);
 }
 function detach(){
  clearTimeout(timer);timer=0;owner=null;client=null;feed=null;inflight=null;lastCheck=0;dirty=false;
  if(dialog?.open)dialog.close();
  if(homeButton)homeButton.hidden=true;
  if(menuButton)menuButton.hidden=true;
  document.body.classList.remove('bw-notification-student');
  if(dialog){$('bwn-items').replaceChildren();$('bwn-status').textContent='';$('bwn-summary').textContent=''}
  setBadge();
 }
 async function request(args={},force=false){
  if(!valid()){if(owner)detach();return false}
  if(!online()){render('Đang ngoại tuyến. Thông báo sẽ cập nhật khi có mạng.');return false}
  // Serialize acknowledgements behind active reads. Never reuse the old
  // response when a student switches profiles during the request.
  const token=owner,mutating=Object.keys(args).length>0;
  if(inflight){
   if(!force&&!mutating)return inflight;
   await inflight;
   if(owner!==token||!valid())return false;
   return request(args);
  }
  if(!mutating&&document.hidden&&!force)return false;
  clearTimeout(timer);
  const operation=(async()=>{
   try{
    const {data,error}=await client.rpc('bw_student_notifications',{p_code:token.code,...args});
    if(owner!==token||!valid())return false;
    if(error&&(error.code==='42501'||/mã cá nhân/i.test(error.message||''))){detach();return false;}
    if(error||!Array.isArray(data?.items)||typeof data.unread!=='number')throw Error('Feed unavailable');
    feed=data;lastCheck=Date.now();dirty=false;return true;
   }catch{
    if(owner===token&&valid()){dirty=true;render('Chưa tải được thông báo. Bấm Làm mới để thử lại.');}
    return false;
   }
  })();
  inflight=operation;
  if(dialog?.open)render(feed?'':'Đang tải thông báo…');
  const ok=await operation;
  if(owner===token&&inflight===operation){inflight=null;if(valid()){render(ok?'':'Chưa tải được thông báo. Bấm Làm mới để thử lại.');schedule(ok?60000:90000)}}
  return ok;
 }
 function open(){
  if(!valid())return;
  mount();if(!dialog.open)dialog.showModal();
  render(!online()?'Đang ngoại tuyến. Thông báo sẽ cập nhật khi có mạng.':feed?'':'Đang tải thông báo…');
  void request();
 }
 function attach(db,p){
  if(!p?.active||!p.code||!p.id||!p.class_id||session()?.code!==p.code||session()?.id!==p.id||!($('account')||$('site-menu')))return;
  if(owner?.code===p.code&&owner.id===p.id&&owner.class_id===p.class_id){client=db;mount();setBadge();return}
  detach();owner={code:p.code,id:p.id,class_id:p.class_id};client=db;mount();setBadge();schedule(500);
 }
 async function markRead(submission){
  if(!submission?.returned_at||!valid())return;
  if(feed?.items.some(x=>x.id===submission.id&&x.returned_at===submission.returned_at&&x.is_read))return;
  return request({p_read:submission.id,p_returned_at:submission.returned_at},true);
 }
 const resume=()=>{if(!valid()){if(owner)detach();return}if(!document.hidden&&online()&&(dirty||Date.now()-lastCheck>=15000))void request();else schedule()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);timer=0}else resume()});
 window.addEventListener('focus',resume);
 window.addEventListener('online',resume);
 window.addEventListener('offline',()=>{clearTimeout(timer);timer=0;if(dialog?.open)render('Đang ngoại tuyến. Thông báo sẽ cập nhật khi có mạng.')});
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()});
 window.addEventListener('storage',e=>{if((e.key===identityKey||e.key===null)&&!valid())detach();if(e.key==='vocab-class-auth-v1'&&e.newValue)detach()});
 window.BWNotifications={attach,detach,markRead};
})();
