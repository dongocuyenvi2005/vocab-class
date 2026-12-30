'use strict';
window.BWCambridge=(()=>{
 const {esc}=BWClass, $=id=>document.getElementById(id);
 const match=row=>/^Cambridge IELTS (1[5-9]|2[01]) · Test ([1-4])$/.exec(row?.title||'');
 const is=row=>!!match(row);
 const name=skill=>skill==='reading'?'Passage':'Part';
 const get=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}};
 const norm=str=>str.normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/gi,'d').toLowerCase()
   .replace(/cambridge\s*(ielts)?/g,'cam').replace(/[^a-z0-9]/g,'');
 function link(skill,cls,row,t){
   const m=match(row),unit=t.section!=null&&t.mode!=='exam'&&t.mode!=='result';
   const slug='cam'+m[1]+'test'+m[2]+(unit?name(skill).toLowerCase()+(Number(t.section)+1):'');
   const u=new URL('/'+BWShort.classToken(cls)+'/'+skill+'/'+slug,location.origin);
   if(unit&&t.mode)u.searchParams.set('mode',t.mode);
   if(!unit&&t.section>0)u.searchParams.set('section',t.section);
   return u;
 }
 function route(skill,t,rows){
   const m=/^cam(1[5-9]|2[01])test([1-4])(?:(passage|part)([1-4]))?$/.exec(t.lessonSlug);
   if(!m||m[3]&&(m[3]!==name(skill).toLowerCase()||m[3]==='passage'&&m[4]>3))return null;
   const found=rows.filter(a=>a.title==='Cambridge IELTS '+m[1]+' · Test '+m[2]);
   if(found.length!==1)return null;
   return {...t,assignment:found[0].id,section:m[4]?Number(m[4])-1:t.section??0,mode:m[4]?t.mode:'exam'};
 }
 // Persist the collection in the catalogue URL. Shared lesson paths never contain a profile.
 const memory=new Map();
 function catalog({rows,skill,scope,profile,vol,teacher}){
   const query=new URLSearchParams(location.search);
   const slug=BWShort.params().get('lessonSlug')||'';
   const m=/^cam(1[5-9]|2[01])test/.exec(slug);
   const state=memory.get(scope)||{cam:query.get('series')==='cambridge'||!!m,book:Number(m?.[1]||query.get('book'))||15,q:''};
   memory.set(scope,state);
   const books=Array.from(new Set(rows.map(a=>Number(match(a)[1])))).sort((a,b)=>a-b);
   if(!books.includes(state.book))state.book=books[0]||15;
   const html='<div class="cam-tabs" role="group" aria-label="Bộ đề"><button type="button" aria-controls="vol-panel" id="tab-vol">VOL</button><button type="button" aria-controls="cam-panel" id="tab-cam">CAMBRIDGE IELTS</button></div>'+
     '<section id="vol-panel" aria-labelledby="tab-vol">'+vol+'</section>'+
     '<section id="cam-panel" aria-labelledby="tab-cam" hidden><div class="cam-tools"><div id="cam-books">'+
     books.map(b=>'<button type="button" data-book="'+b+'">CAM '+b+'</button>').join('')+
     '</div><input type="search" id="cam-search" aria-label="Tìm đề Cambridge" placeholder="Tìm bài trong tất cả sách…" value="'+esc(state.q)+'"></div>'+
     '<div id="cam-tests" class="bw-grid"></div></section>';
   function activate(){
     $('tab-vol').setAttribute('aria-pressed',String(!state.cam));
     $('tab-cam').setAttribute('aria-pressed',String(state.cam));
     $('vol-panel').hidden=state.cam;$('cam-panel').hidden=!state.cam;
     const u=new URL(location.href);
     if(!/^\/practice(?:\.html)?\/?$/.test(u.pathname))return;
     if(state.cam){u.searchParams.set('series','cambridge');u.searchParams.set('book',state.book)}
     else{u.searchParams.delete('series');u.searchParams.delete('book')}
     if(location.href!==u.href)history.replaceState(null,'',u.href);
   }
   function part(a,s,i){
     const tag=name(skill)+' '+(i+1),id=esc(a.id);
     let status='';
     if(!teacher){
       const key='bw-wb:'+profile.id+':'+a.id+':';
       const local=['practice','timed'].map(mode=>get(key+mode+':'+i,null)).filter(Boolean);
       const last=local.map(v=>v.review).filter(Boolean).sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))[0];
       if(last)status=last.score+'/'+last.total;
       else if(local.some(v=>v.answers?.some(Boolean)))status='Đang làm';
     }
     return '<button class="bw-unit'+(status.includes('/')?' done':'')+'" type="button" '+(teacher?'data-preview':'data-open')+'="'+id+'" data-section="'+i+'"><span class="bw-n bw-n'+(i+1)+'">'+(i+1)+'</span><span class="bw-name"><small>'+tag+' · Câu '+s.start+'–'+s.end+'</small><b>'+esc(s.title)+'</b></span><span class="bw-state">'+(teacher?'Xem đề':esc(status))+'</span><span class="bw-enter">→</span></button>';
   }
   function card(a){
     const [,b,t]=match(a),id=esc(a.id);
     const head=teacher?'<button data-publish="'+id+'">'+(a.published?'Ẩn đề':'Mở đề')+'</button>':
       '<button class="cam-full" data-open="'+id+'" data-mode="exam">'+(a.submitted_at?'Xem điểm · '+(a.score??'–')+'/40':'Làm full đề →')+'</button>';
     const footer=teacher?'<div class="cam-actions"><button data-result="'+id+'">Kết quả / Đáp án</button>'+(a.published?'<button data-share="'+id+'">Sao chép link full đề</button>':'<strong>Đang ẩn</strong>')+'</div>':'';
     return '<article class="bw-test"><header><h3><i aria-hidden="true">'+b+'</i>CAM '+b+' · Test '+t+'</h3>'+head+'</header>'+a.sections.map((s,i)=>part(a,s,i)).join('')+footer+'</article>';
   }
   const sorted=rows.slice().sort((a,b)=>a.title.localeCompare(b.title));
   function draw(){
     const q=norm(state.q);
     $('cam-books').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(!q&&Number(b.dataset.book)===state.book)));
     $('cam-tests').innerHTML=sorted.filter(a=>{
       const [,b,t]=match(a);
       return q?a.sections.some((s,i)=>norm('cam'+b+'test'+t+name(skill)+(i+1)+' '+s.title).includes(q)||norm('cam'+b+'t'+t+'p'+(i+1)).includes(q)):Number(b)===state.book;
     }).map(card).join('')||'<p class="w-panel">'+(rows.length?'Không tìm thấy đề phù hợp.':'Chưa có đề Cambridge IELTS đang mở cho lớp này.')+'</p>';
   }
   function bind(action){
     $('tab-vol').onclick=()=>{state.cam=false;activate()};
     $('tab-cam').onclick=()=>{state.cam=true;activate();draw()};
     $('cam-books').onclick=e=>{const b=e.target.closest('[data-book]');if(!b)return;state.book=Number(b.dataset.book);state.q=$('cam-search').value='';activate();draw()};
     $('cam-search').oninput=e=>{state.q=e.target.value;draw()};
     $('cam-tests').onclick=e=>{
       const button=e.target.closest('button');if(!button)return;
       const d=button.dataset, row=rows.find(a=>a.id===(d.open||d.result||d.share||d.publish||d.preview));
       if(!row)return;
       state.book=Number(match(row)[1]);state.cam=true;action(button,row);
     };
     activate();if(state.cam)draw();
   }
   return {html,bind,activate};
 }

 // The database sends only the format of each response, never the answer key.
 function prepare(a){
   for(const s of a.sections){
     if(!s.pages?.length||s.formats?.length!==s.end-s.start+1)throw Error('Thiếu dữ liệu trang đề.');
     s.paragraphs=[];s.groups=[];
     for(let i=0;i<s.formats.length;i++){
       const f=s.formats[i],n=s.start+i;
       const g={start:n,end:n,type:f==='-'?'fill':'matching',instructions:'',questions:[{n,text:'____'}]};
       if(g.type==='matching'){
         g.questions[0].text='';
         g.options=(f==='T'?['TRUE','FALSE','NOT GIVEN']:['YES','NO','NOT GIVEN']).map(value=>({value,label:value}));
       }
       s.groups.push(g);
     }
   }
 }
 const playerHTML=s=>{
   if(!s.audio)return '';
   const u=new URL(s.audio);
   if(u.protocol!=='https:'||u.hostname!=='ieltsxuanphi.edu.vn')return '';
   return '<div class="wb-audio cam-audio"><audio aria-label="Audio bài nghe" controls preload="metadata" src="'+esc(u.href)+'"></audio><a target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">Mở audio ↗</a></div>';
 };
 // Each private file contains a sequence of big-endian lengths followed by WebP pages.
 function reader(db,a,profile){
   const pending=new Map(),blobs=[],audioAt=new Map();
   let closed=false,zoom=100,player=null;
   async function fetchPaper(i){
     const s=a.sections[i];
     const {data,error}=await db.functions.invoke('bw-cambridge',{body:{assignment:a.id,section:i,code:profile?.code}});
     if(error||!data?.url)throw Error('Không tải được đề.');
     const r=await fetch(data.url,{referrerPolicy:'no-referrer'});
     if(!r.ok)throw Error('Không tải được trang.');
     const bytes=await r.arrayBuffer(),view=new DataView(bytes);
     let pos=0;
     if(closed)return [];
     const pages=s.pages.map(([w,h])=>{
       const size=view.getUint32(pos);pos+=4;
       if(!size||pos+size>bytes.byteLength)throw Error('Tệp không đầy đủ.');
       const src=URL.createObjectURL(new Blob([new Uint8Array(bytes,pos,size)],{type:'image/webp'}));
       blobs.push(src);pos+=size;return {src,w,h};
     });
     if(pos!==bytes.byteLength)throw Error('Số trang không khớp.');
     return pages;
   }
   async function display(container,i,ink=[],save=()=>{}){
     if(closed)return;
     container.innerHTML='<p role="status" class="cam-loading">Đang tải đề…</p>';
     if(!pending.has(i))pending.set(i,fetchPaper(i));
     try{
       const pages=await pending.get(i);
       if(closed||!container.isConnected)return;
       container.innerHTML=pages.map(({src,w,h},j)=>'<div class="cam-page" style="width:'+zoom+'%"><img draggable="false" width="'+w+'" height="'+h+'" src="'+esc(src)+'" alt="'+esc(a.sections[i].title)+' · Trang '+(j+1)+'"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"></svg></div>').join('');
       // Offer a jump to the first printed line on scans with a tall blank margin.
       const first=container.querySelector('img');
       first.onload=()=>{
         if(closed||!first.isConnected||container.scrollTop||container.classList.contains('cam-second'))return;
         const canvas=document.createElement('canvas');canvas.width=240;canvas.height=320;
         const ctx=canvas.getContext('2d');ctx.drawImage(first,0,0,240,320);
         const pixels=ctx.getImageData(0,0,240,90).data;
         for(let y=0;y<90;y++){
           let ink=0;
           for(let x=0;x<240;x++)if(pixels[4*(240*y+x)]<190)ink++;
           if(ink>4){if(y>18)container.scrollTop=first.height*(y-8)/320;break}
         }
       };
       container.querySelectorAll('svg').forEach((svg,j)=>{
         const draw=points=>{
           const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
           line.setAttribute('points',points.join(' '));svg.append(line);return line;
         };
         for(const mark of ink)if(mark.page===j)draw(mark.points);
         let stroke=null,line=null;
         const point=e=>{const box=svg.getBoundingClientRect();return [Math.round(1000*(e.clientX-box.left)/box.width),Math.round(1000*(e.clientY-box.top)/box.height)]};
         svg.onpointerdown=e=>{
           if(!e.isPrimary||e.button!==0||ink.length>=500)return;
           svg.setPointerCapture(e.pointerId);stroke=[point(e)];line=draw(stroke);
         };
         svg.onpointermove=e=>{
           if(!stroke||!svg.hasPointerCapture(e.pointerId)||stroke.length>=800)return;
           const p=point(e),last=stroke.at(-1);
           if(Math.abs(last[0]-p[0])+Math.abs(last[1]-p[1])<2)return;
           stroke.push(p);line.setAttribute('points',stroke.join(' '));
         };
         svg.onlostpointercapture=()=>{if(stroke?.length>1){
           ink.push({page:j,points:stroke});save();
           const pane=container.parentElement;
           for(const other of pane.querySelectorAll('.cam-scroll'))if(other!==container)other.querySelectorAll('svg')[j]?.append(line.cloneNode(true));
         }stroke=null};
       });
     }catch{
       if(closed||!container.isConnected)return;
       pending.delete(i);
       container.innerHTML='<p class="cam-loading">Chưa tải được đề. <button type="button">Thử lại</button></p>';
       container.querySelector('button').onclick=()=>display(container,i,ink,save);
     }
   }
   function controls(shell,i,ink,save){
     const pane=shell.querySelector('#wb-passage'),first=pane.firstElementChild;
     const count=a.sections[i].pages.length;
     const bar=document.createElement('div');bar.className='cam-jumps';
     const jump=(container,n)=>{
       const page=container.children[n];
       if(page?.classList.contains('cam-page'))container.scrollTop+=page.getBoundingClientRect().top-container.getBoundingClientRect().top;
     };
     if(count>1){
       bar.innerHTML='<span>Trang</span>'+Array.from({length:count},(_,j)=>'<button type="button" data-page-index="'+j+'">'+(j+1)+'</button>').join('')+
         (a.skill==='reading'?'<button class="cam-split" type="button" aria-pressed="false">Xem song song</button>':'');
       shell.querySelector('.wb-question-nav').append(bar);
       bar.querySelectorAll('[data-page-index]').forEach(b=>b.onclick=()=>jump(pane.lastElementChild,+b.dataset.pageIndex));
       const split=bar.querySelector('.cam-split');
       if(split)split.onclick=async()=>{
         if(pane.children.length>1){
           pane.lastElementChild.remove();split.setAttribute('aria-pressed','false');return;
         }
         const other=document.createElement('div');
         other.className='cam-scroll cam-second';pane.append(other);
         split.setAttribute('aria-pressed','true');
         await display(other,i,ink,save);
         if(other.isConnected)jump(other,Math.floor(count/2));
       };
     }
     display(first,i,ink,save);
   }
   function resize(root,step){
     zoom=step?Math.min(250,Math.max(75,zoom+step)):100;
     root.querySelectorAll('.cam-page').forEach(el=>el.style.width=zoom+'%');
     root.querySelector('[data-zoom="0"]').textContent=zoom+'%';
   }
   function stopAudio(){
     if(!player)return;
     const {i,el}=player;
     audioAt.set(i,el.ended?0:el.currentTime);el.pause();el.onended=null;el.removeAttribute('src');el.load();player=null;
   }
   function play(root,i,next,autoplay){
     const el=root.querySelector('audio');if(!el)return;
     player={el,i};
     if(audioAt.get(i))el.currentTime=audioAt.get(i);
     el.onended=()=>{if(!closed&&next)next()};
     if(autoplay)el.play().catch(()=>{});
   }
   function close(){
     closed=true;stopAudio();blobs.forEach(src=>URL.revokeObjectURL(src));pending.clear();
   }
   return {display,controls,resize,play,stopAudio,close};
 }
 const zoomBar='<span class="cam-zoom"><button type="button" data-zoom="-25" aria-label="Thu nhỏ">−</button><button type="button" data-zoom="0" title="Đặt lại kích thước">100%</button><button type="button" data-zoom="25" aria-label="Phóng to">+</button></span>';
 function preview(db,a,i,copy){
   const paper=reader(db,a),s=a.sections[i],d=document.createElement('dialog');
   d.className='cam-preview';
   d.innerHTML='<header><strong>'+esc(a.title)+' · '+name(a.skill)+' '+(i+1)+'</strong>'+zoomBar+(a.published?'<button data-copy>Sao chép link</button>':'')+'<button data-close>Đóng</button></header>'+playerHTML(s)+'<div class="cam-scroll"></div>';
   d.onclose=()=>{paper.close();d.remove()};
   d.querySelector('[data-close]').onclick=()=>d.close();
   d.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>paper.resize(d,+b.dataset.zoom));
   if(a.published)d.querySelector('[data-copy]').onclick=async e=>{const b=e.currentTarget;await copy({assignment:a.id,section:i});b.textContent='Đã sao chép'};
   document.body.append(d);d.showModal();
   paper.display(d.querySelector('.cam-scroll'),i);paper.play(d,i);
 }
 return {is,link,route,catalog,prepare,reader,playerHTML,zoomBar,preview};
})();
