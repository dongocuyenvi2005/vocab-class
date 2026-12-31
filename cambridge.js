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
 function listeningMenu(){
   const option=(id,title,detail)=>'<button type="button" id="'+id+'" aria-label="'+title+'">'+
     '<span class="lis-choice-art" aria-hidden="true"></span><strong>'+title+'</strong><small>'+detail+'</small>'+
     '<span class="lis-choice-arrow" aria-hidden="true">→</span></button>';
   return '<nav id="listening-menu" aria-label="Chọn mục Listening" hidden>'+
     option('lis-exams','Làm đề','VOL và Cambridge IELTS')+
     option('lis-drills','Dictation','Nghe và chép từng câu trong Cambridge IELTS')+'</nav>';
 }
 function catalog({rows,skill,scope,profile,vol='',mountVol,teacher,loadDrills}){
   const query=BWShort.params(),series=query.get('series');
   const slug=query.get('lessonSlug')||query.get('fullSlug')||'';
   const m=/^cam(1[5-9]|2[01])test/.exec(slug)||match(rows.find(a=>a.id===query.get('assignment')));
   const listening=skill==='listening';
   // Returning from a shared lesson should land in its own shelf, not the picker.
   const lesson=slug||query.get('assignment')||query.get('full');
   let initial=listening?'menu':'vol';
   if(lesson){
     initial=m?'cambridge':'vol';
     if(m&&listening&&query.get('mode')==='dictation')initial='dictation';
   }else if(series==='cambridge'||series==='vol'||(listening&&series==='dictation'))initial=series;
   const state=memory.get(scope)||{
     view:initial,book:Number(m?.[1]||query.get('book'))||15,q:'',
     get drill(){return this.view==='dictation'},
     get cam(){return this.view==='cambridge'||this.drill}
   };
   const progress=new Map();
   let loading=false,loaded=false;
   memory.set(scope,state);
   const books=Array.from(new Set(rows.map(a=>Number(match(a)[1])))).sort((a,b)=>a-b);
   if(!books.includes(state.book))state.book=books[0]||15;
   const html=(listening?listeningMenu():'')+
     '<div class="cam-tabs" role="group" aria-label="Bộ đề"><button type="button" aria-controls="vol-panel" id="tab-vol">VOL</button><button type="button" aria-controls="cam-panel" id="tab-cam">CAMBRIDGE IELTS</button></div>'+
     '<section id="vol-panel" aria-labelledby="tab-vol">'+vol+'</section>'+
     '<section id="cam-panel" aria-labelledby="tab-cam" hidden>'+
     (listening?'<p id="cam-drill-intro" hidden><strong id="cam-drill-title">Cambridge IELTS</strong>Nghe và chép từng câu. Bài tự luyện không tính điểm Listening.</p>':'')+
     '<div class="cam-tools"><div id="cam-books">'+
     books.map(b=>'<button type="button" data-book="'+b+'">CAM '+b+'</button>').join('')+
     '</div><input type="search" id="cam-search" aria-label="Tìm đề Cambridge" placeholder="Tìm bài trong tất cả sách…" value="'+esc(state.q)+'"></div>'+
     '<div id="cam-tests" class="bw-grid"></div></section>';
   function activate(push=false){
     const menu=state.view==='menu';
     $('tab-vol').setAttribute('aria-pressed',String(state.view==='vol'));
     $('tab-cam').setAttribute('aria-pressed',String(state.view==='cambridge'));
     if(listening){
       const title=menu?'Listening':state.drill?'Dictation':'Làm đề';
       $('practice-app').querySelector('.w-head h1').textContent=title;
       $('listening-menu').hidden=!menu;
       $('listening-up').hidden=menu;
       $('tab-vol').parentElement.hidden=menu||state.drill;
       $('cam-drill-intro').hidden=!state.drill;
       $('cam-panel').setAttribute('aria-labelledby',state.drill?'cam-drill-title':'tab-cam');
       if(state.drill)void refreshDrills();
     }
     $('vol-panel').hidden=state.view!=='vol';$('cam-panel').hidden=!state.cam;
     if(state.view==='vol'&&mountVol){mountVol($('vol-panel'));mountVol=null}
     const u=new URL(location.href);
     if(!/^\/practice(?:\.html)?\/?$/.test(u.pathname))return;
     if(state.cam||listening&&!menu)u.searchParams.set('series',state.view);
     else u.searchParams.delete('series');
     if(state.cam)u.searchParams.set('book',state.book);else u.searchParams.delete('book');
     if(location.href!==u.href)history[push?'pushState':'replaceState'](null,'',u.href);
   }
   async function refreshDrills(){
     if(teacher||!loadDrills||loading||loaded||!/^\/practice(?:\.html)?\/?$/.test(location.pathname))return;
     const grid=$('cam-tests');
     loading=true;
     try{
       const data=await loadDrills();
       if(!grid.isConnected)return;
       for(const row of data)progress.set(row.assignment_id+':'+row.part,row);
       loaded=true;
       // Preserve the selected book, keyboard focus and controls when the
       // network response arrives. Only the small status labels change.
       if(state.drill)for(const unit of grid.querySelectorAll('[data-mode="dictation"]')){
         const {complete,status}=drillState(unit.dataset.open,unit.dataset.section);
         unit.classList.toggle('done',complete);
         unit.querySelector('.bw-state').textContent=status;
       }
     }catch{
       if(grid.isConnected&&state.drill)$('cam-drill-intro').append(' Chưa tải được tiến độ. Mở Part để đồng bộ lại.');
     }finally{loading=false}
   }
   function drillState(id,i){
     const p=progress.get(id+':'+i),complete=!!p&&p.done===p.total;
     return {complete,status:teacher?'Xem tiến độ':complete?'✓ Đã xong':p?'Tiếp tục · '+p.done+'/'+p.total:loaded?'Chưa luyện':''};
   }
   function part(a,s,i){
     const tag=name(skill)+' '+(i+1),id=esc(a.id);
     if(state.drill){
       const {complete,status}=drillState(a.id,i);
       return '<button class="bw-unit'+(complete?' done':'')+'" type="button" data-open="'+id+'" data-mode="dictation" data-section="'+i+'"><span class="bw-n bw-n'+(i+1)+'">'+(i+1)+'</span><span class="bw-name"><small>Dictation · '+tag+'</small><b>'+esc(s.title)+'</b></span><span class="bw-state">'+esc(status)+'</span><span class="bw-enter">→</span></button>';
     }
     let status='';
     if(!teacher){
       const key='bw-wb:'+profile.id+':'+a.id+':';
       const local=['practice','timed'].map(mode=>get(key+mode+':'+i,null)).filter(Boolean);
       const last=local.map(v=>v.review).filter(Boolean).sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))[0];
       if(a.course?.some(c=>c.pending&&(c.part===i||c.part===-1)))status='Dictation';
       else if(last)status=last.score+'/'+last.total;
       else if(local.some(v=>v.answers?.some(Boolean)))status='Đang làm';
       else {const c=a.course?.find(c=>c.part===i);if(c)status=c.passed?'Đã mở đề':c.score!=null?'Ôn lại':c.seen+' thẻ'}
     }
     return '<button class="bw-unit'+(status.includes('/')?' done':'')+'" type="button" '+(teacher?'data-preview':'data-open')+'="'+id+'" data-section="'+i+'"><span class="bw-n bw-n'+(i+1)+'">'+(i+1)+'</span><span class="bw-name"><small>'+tag+' · Câu '+s.start+'–'+s.end+'</small><b>'+esc(s.title)+'</b></span><span class="bw-state">'+(teacher?'Xem đề':esc(status))+'</span><span class="bw-enter">→</span></button>';
   }
   function card(a){
     const [,b,t]=match(a),id=esc(a.id);
     const head=teacher?'<button data-publish="'+id+'">'+(a.published?'Ẩn đề':'Mở đề')+'</button>':
       '<button class="cam-full" data-open="'+id+'" data-mode="exam">'+(a.submitted_at?'Xem điểm · '+(a.score??'–')+'/40':'Làm full đề →')+'</button>';
     const footer=teacher?'<div class="cam-actions"><button data-result="'+id+'">Kết quả / Đáp án</button>'+(a.published?'<button data-share="'+id+'">Sao chép link full đề</button>':'<strong>Đang ẩn</strong>')+'</div>':'';
     return '<article class="bw-test"><header><h3><i aria-hidden="true">'+b+'</i>CAM '+b+' · Test '+t+'</h3>'+(state.drill?'':head)+'</header>'+a.sections.map((s,i)=>part(a,s,i)).join('')+(state.drill?'':footer)+'</article>';
   }
   const sorted=rows.slice().sort((a,b)=>a.title.localeCompare(b.title));
   const index=new Map();
   function matches(a,q){
     const [,b,t]=match(a);
     if(!q)return Number(b)===state.book;
     if(!index.has(a))index.set(a,a.sections.flatMap((s,i)=>[
       norm('cam'+b+'test'+t+name(skill)+(i+1)+' '+s.title),norm('cam'+b+'t'+t+'p'+(i+1))
     ]));
     return index.get(a).some(label=>label.includes(q));
   }
   let previous=null,shelf=null;
   function draw(searching=false){
     const q=norm(state.q);
     $('cam-books').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(!q&&Number(b.dataset.book)===state.book)));
     const results=sorted.filter(a=>(!state.drill||!teacher||a.published)&&matches(a,q));
     // Reuse identical results while typing. Reopening a book still refreshes its drafts.
     if(searching&&previous?.length===results.length&&previous.every((a,i)=>a===results[i])){shelf?.(!!q);return;}
     $('cam-tests').innerHTML=results.map(card).join('')||'<p class="w-panel">'+(rows.length?'Không tìm thấy đề phù hợp.':'Chưa có đề Cambridge IELTS đang mở cho lớp này.')+'</p>';
     previous=results;shelf?.(!!q);
   }
   function bind(action){
     const search=$('cam-search');
     if(!teacher)shelf=window.BWBookShelf?.mount($('cam-tests'),$('cam-books'),scope+':cam',name(skill),()=>{state.q=search.value='';draw()});
     let timer;
     const choose=view=>{
       clearTimeout(timer);
       const enter=state.view==='menu',previousView=state.view;
       state.view=view;
       if(enter)state.q=search.value='';
       const changeLevel=enter||view==='menu';
       activate(changeLevel);if(state.cam)draw();
       if(changeLevel){
         const focus=view==='menu'?$(previousView==='dictation'?'lis-drills':'lis-exams'):$('listening-up');
         focus.focus({preventScroll:true});window.scrollTo(0,0);
       }
     };
     $('tab-vol').onclick=()=>choose('vol');
     $('tab-cam').onclick=()=>choose('cambridge');
     if(listening){
       const up=document.createElement('button');
       up.type='button';up.id='listening-up';up.textContent='← Listening';
       up.onclick=()=>choose('menu');
       $('practice-app').querySelector('.w-head .w-actions').prepend(up);
       $('lis-exams').onclick=()=>choose('vol');
       $('lis-drills').onclick=()=>choose('dictation');
     }
     $('cam-books').onclick=e=>{const b=e.target.closest('[data-book]');if(!b)return;clearTimeout(timer);state.book=Number(b.dataset.book);state.q=search.value='';activate();draw()};
     search.oninput=()=>{
       clearTimeout(timer);state.q=search.value;
       if(!state.q)return draw(true);
       timer=setTimeout(()=>{if(search.isConnected&&state.cam)draw(true)},120);
     };
     $('cam-tests').onclick=e=>{
       const button=e.target.closest('button');if(!button)return;
       const d=button.dataset, row=rows.find(a=>a.id===(d.open||d.result||d.share||d.publish||d.preview));
       if(!row)return;
       state.book=Number(match(row)[1]);action(button,row);
     };
     activate();if(state.cam)draw();
   }
   return {html,bind,activate};
 }

 // Only load the selected test after checking the class and assignment.
 async function prepare(a,db,profile,part=-1,loaded=null){
   const {data,error}=loaded?{data:loaded}:await db.rpc('bw_cambridge_text',{p_assignment:a.id,p_code:profile?.code||null});
   if(error||!Array.isArray(data)||data.length!==(part<0?a.sections.length:1))throw Error('Không tải được nội dung đề. Vui lòng mở lại bài.');
   let next=1;
   a.sections=a.sections.map((s,i)=>{
     if(part>=0&&part!==i){next=s.end+1;return s}
     const v=data[part>=0?0:i],numbers=[];
     if(!v?.blocks?.length||s.start!==next||a.skill==='reading'&&!v.paragraphs?.length)throw Error('Thiếu nội dung phần '+(i+1));
     for(const b of v.blocks){
       if(b.choice)numbers.push(...b.choice);
       else for(const t of (typeof b==='string'?[b]:b.rows?.flat()||[])){
         for(const m of t.matchAll(/\[\[(\d+)\]\]/g))numbers.push(+m[1]);
       }
     }
     if(numbers.length!==s.end-s.start+1||numbers.some((n,j)=>n!==s.start+j))throw Error('Không khớp số câu trong phần '+(i+1));
     next=s.end+1;
     return {...s,blocks:v.blocks,options:v.options||{},paragraphs:v.paragraphs||[],groups:[]};
   });
   if(next!==a.question_count+1)throw Error('Thiếu câu hỏi trong đề.');
 }
 const letter=i=>String.fromCharCode(65+i);
 // Each [[n]] is replaced in situ. The same fields back practice, exam and review.
 function sheet(s,view={}){
   const {answers=[],flag=()=>'',feedback=()=>'',locked=true,preview=false}=view;
   const value=n=>String(answers[n-1]??'');
   const result=n=>feedback(n).replace('<div ','<span ').replace('</div>','</span>');
   const active=locked?' disabled':'';
   const chunks=[];
   function words(t){
     if(!t.trim())return t;
     const i=chunks.push(t)-1;
     return '<span data-wording="'+i+'">'+esc(t)+'</span>';
   }
   function field(n){
     const opts=s.options[n],v=value(n);
     let input;
     const attrs='data-answer="'+n+'" aria-label="Câu '+n+'" autocomplete="off"';
     if(opts){
       const items=Array.from(opts);
       const selected=items.find(o=>o.toUpperCase()===v.trim().toUpperCase());
       input='<select class="ct-select'+(items.some(x=>x.length>3)?' ct-long':'')+'" '+attrs+active+'><option value="">—</option>'+
         (v&&!selected?'<option selected value="'+esc(v)+'">'+esc(v)+'</option>':'')+
         items.map(o=>'<option value="'+esc(o)+'"'+(o===selected?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
     }else{
       input='<input class="ct-fill" type="text" '+attrs+' value="'+esc(v)+'" maxlength="300" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="next"'+(locked?' readonly':'')+'>';
     }
     return '<span class="ct-slot" id="wb-q-'+n+'"><b class="ct-index">'+n+'</b>'+input+flag(n)+'</span>'+result(n);
   }
   const inline=str=>str.split(/(\[\[\d+\]\])/).map(t=>/^\[\[\d+\]\]$/.test(t)?field(+t.slice(2,-2)):words(t)).join('');
   function statementGuide(i){
     const first=/^\[\[(\d+)\]\]/.exec(s.blocks[i+1]);
     const opts=first&&s.options[first[1]];
     if(!Array.isArray(opts)||!opts.includes('NOT GIVEN'))return '';
     const claims=opts.includes('YES');
     const source=claims?'the writer’s view':'the information in the passage';
     const definitions=[
       [claims?'YES':'TRUE','The statement agrees with '+source+'.'],
       [claims?'NO':'FALSE','The statement contradicts '+source+'.'],
       ['NOT GIVEN',claims?'The writer gives no view on this.':'The passage neither confirms nor contradicts the statement.']
     ];
     return '<dl class="ct-guide">'+definitions.map(([label,text])=>'<dt>'+label+'</dt><dd>'+text+'</dd>').join('')+'</dl>';
   }
   function block(b,i){
     if(typeof b==='string'){
       if(b.startsWith('# '))return '<h2>'+inline(b.slice(2))+'</h2>';
       if(b.startsWith('## '))return '<h3>'+inline(b.slice(3))+'</h3>';
       if(b==='↓')return '<div class="ct-arrow">↓</div>';
       const item=/^[•-] /.test(b),cls=item?(b.startsWith('-')?'ct-item ct-sub':'ct-item'):
         /^(Write |Choose |Label |Complete |Do the following|Look at the |Which (section|paragraph)|Reading Passage )/.test(b)?'ct-instruction':'';
       const guide=b.startsWith('Do the following statements agree')?statementGuide(i):'';
       return '<p class="'+cls+'">'+inline(item?b.slice(2):b)+'</p>'+guide;
     }
     if(b.image){
       const pins=b.image==='16-4-R-1-1'?[[1,23,6],[2,92,5],[3,72,95]]:b.image==='16-4-R-1-2'?[[4,86,5],[5,79,95],[6,17,94]]:[];
       return '<figure class="ct-figure"><img alt="'+esc(b.alt)+'" src="data:image/webp;base64,'+esc(b.src)+'">'+pins.map(([n,x,y])=>'<b style="left:'+x+'%;top:'+y+'%">'+n+'</b>').join('')+'</figure>';
     }
     if(b.bank)return '<div class="ct-bank">'+b.bank.map((s,i)=>'<span><b>'+letter(i)+'</b> '+words(s)+'</span>').join('')+'</div>';
     if(b.rows){
       const labels=b.header?b.rows[0]:[];
       return '<table class="ct-table'+(b.rows[0].length>=3?' ct-wide':'')+'">'+b.rows.map((r,i)=>{
         const head=!i&&b.header;
         return '<tr>'+r.map((x,j)=>head?'<th scope="col">'+inline(x)+'</th>':
           '<td'+(labels[j]?' data-col="'+esc(labels[j])+'"':'')+(x?'':' class="ct-empty"')+'>'+inline(x)+'</td>').join('')+'</tr>';
       }).join('')+'</table>';
     }
     const ns=b.choice,n=ns[0],multi=ns.length>1,selected=ns.map(q=>value(q).trim().toUpperCase()).filter(Boolean);
     return '<fieldset class="ct-choice" id="wb-q-'+n+'"'+(multi?' data-multi="'+n+'" data-end="'+ns.at(-1)+'"':'')+'>'+
       '<legend><b class="ct-index">'+ns.join('–')+'</b> '+words(b.prompt)+'</legend>'+
       (preview?'':'<div class="ct-choice-tools">'+(multi?'<span class="wb-multi-count">'+selected.length+'/'+ns.length+' lựa chọn</span>':'')+ns.map(flag).join('')+'</div>')+
       b.items.map((s,i)=>'<label><input '+(multi?'type="checkbox" data-multi-value':'type="radio" name="wb-q-'+n+'" data-answer="'+n+'"')+' value="'+letter(i)+'"'+(selected.includes(letter(i))?' checked':'')+active+'><b>'+letter(i)+'</b><span>'+words(s)+'</span></label>').join('')+
       ns.map(feedback).join('')+'</fieldset>';
   }
   // The line beginning "By far" is part of paragraph 4 on the printed page.
   // Keep its own highlight chunk so previous selections remain in place.
   const joined=s.edition==='93f217016ddda336'&&s.paragraphs[4]?.startsWith('By far');
   const passage=s.paragraphs.map((t,i)=>t.startsWith('## ')?'<h3>'+words(t.slice(3))+'</h3>':(joined&&i===4?' ':'<p>')+words(t)+(joined&&i===3?'':'</p>')).join('');
   const questions=s.blocks.map(block).join('');
   const title='<h1>'+esc(s.title)+'</h1>';
   return {passage:passage?title+passage:'',questions:'<div class="ct-body">'+(passage?'':title)+questions+'</div>',chunks};
 }
 function jump(root,n){
   const target=root.querySelector('#wb-q-'+n+', [data-multi][data-end="'+n+'"]');
   if(!target)return;
   const field=target.querySelector('input:checked')||target.querySelector('input,select');
   field?.focus({preventScroll:true});
   target.scrollIntoView({block:'center',inline:'nearest'});
 }
 // Selection marks are saved as text offsets, so they survive zoom and reflow.
 function markers(shell,chunks,marks,save,enabled){
   const container=shell.querySelector('.wb-columns');
   const words=Array.from(container.querySelectorAll('[data-wording]'));
   function draw(el){
     const i=el.dataset.wording,str=chunks[i];
     let offset=0,html='';
     for(const [a,b] of marks[i]||[]){
       if(a<offset||b>str.length||a>=b)continue;
       html+=esc(str.slice(offset,a))+'<mark>'+esc(str.slice(a,b))+'</mark>';offset=b;
     }
     el.innerHTML=html+esc(str.slice(offset));
   }
   words.forEach(el=>{if(marks[el.dataset.wording])draw(el)});
   function apply(){
     const selection=getSelection();
     if(!enabled||!selection?.rangeCount||selection.isCollapsed)return;
     const r=selection.getRangeAt(0);
     if(!container.contains(r.commonAncestorContainer))return;
     const changed=[];
     for(const el of words){
       if(!r.intersectsNode(el))continue;
       const cut=r.cloneRange();
       if(!el.contains(r.startContainer))cut.setStart(el,0);
       if(!el.contains(r.endContainer))cut.setEnd(el,el.childNodes.length);
       if(!cut.toString().trim())continue;
       const prefix=document.createRange();prefix.selectNodeContents(el);prefix.setEnd(cut.startContainer,cut.startOffset);
       const a=prefix.toString().length,b=a+cut.toString().length,i=el.dataset.wording;
       const spans=[...(marks[i]||[]),[a,b]].sort((x,y)=>x[0]-y[0]);
       marks[i]=[];
       for(const span of spans){
         const prev=marks[i].at(-1);
         if(prev&&prev[1]>=span[0])prev[1]=Math.max(prev[1],span[1]);
         else marks[i].push(span);
       }
       changed.push(el);
     }
     if(changed.length){selection.removeAllRanges();changed.forEach(draw);save()}
   }
   function toggle(active){
     enabled=active;
     container.classList.toggle('ct-mark',active);
     shell.querySelector('#wb-highlight').setAttribute('aria-pressed',String(active));
     if(active)apply();
   }
   toggle(enabled);
   container.addEventListener('pointerup',()=>setTimeout(()=>{if(container.isConnected)apply()},20));
   shell.querySelector('#wb-clear').onclick=()=>{
     if(!Object.keys(marks).length||!confirm('Xóa phần đã tô ở mục này?'))return;
     for(const i of Object.keys(marks))delete marks[i];
     words.forEach(draw);save();
   };
   return toggle;
 }
 const playerHTML=s=>{
   if(!s.audio)return '';
   const u=new URL(s.audio);
   if(u.protocol!=='https:'||u.hostname!=='ieltsxuanphi.edu.vn')return '';
   return '<div class="wb-audio cam-audio"><audio aria-label="Audio bài nghe" controls preload="metadata" src="'+esc(u.href)+'"></audio><a target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">Mở audio ↗</a></div>';
 };
 function reader(db,a,profile){
   const audioAt=new Map();
   let closed=false,player=null,zoom=get('bw-cam-text-zoom',100);
   function resize(root,step){
     if(step!==undefined){zoom=step?Math.min(160,Math.max(80,zoom+step)):100;try{localStorage.setItem('bw-cam-text-zoom',zoom)}catch{}}
     root.style.setProperty('--ct-size',Math.round(19*zoom/100)+'px');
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
   return {resize,play,stopAudio,close(){closed=true;stopAudio()}};
 }
 const zoomBar='<span class="cam-zoom"><button type="button" data-zoom="-10" aria-label="Thu nhỏ">−</button><button type="button" data-zoom="0" title="Đặt lại kích thước">100%</button><button type="button" data-zoom="10" aria-label="Phóng to">+</button></span>';
 async function preview(db,a,i,copy){
   const paper=reader(db,a),d=document.createElement('dialog');
   d.className='cam-preview ct-sheet';
   d.innerHTML='<header><strong>'+esc(a.title)+' · '+name(a.skill)+' '+(i+1)+'</strong>'+zoomBar+(a.published?'<button data-copy>Sao chép link</button>':'')+'<button data-close>Đóng</button></header>'+playerHTML(a.sections[i])+'<div class="ct-preview-body" lang="en">Đang tải đề…</div>';
   d.onclose=()=>{paper.close();d.remove()};
   d.querySelector('[data-close]').onclick=()=>d.close();
   d.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>paper.resize(d,+b.dataset.zoom));
   if(a.published)d.querySelector('[data-copy]').onclick=async e=>{const b=e.currentTarget;await copy({assignment:a.id,section:i});b.textContent='Đã sao chép'};
   document.body.append(d);d.showModal();
   const body=d.querySelector('.ct-preview-body');
   try{
     const test={...a,question_count:a.question_count||40};
     await prepare(test,db);
     if(!d.open)return;
     const page=sheet(test.sections[i],{preview:true});
     body.innerHTML=(page.passage?'<div class="ct-prose">'+page.passage+'</div>':'')+page.questions;
     paper.resize(d);paper.play(d,i);
   }catch(e){body.textContent=e.message}
 }
 return {is,link,route,catalog,prepare,reader,sheet,jump,markers,playerHTML,zoomBar,preview};
})();
