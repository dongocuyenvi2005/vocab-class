/* Student shelf view, driven exclusively by the existing authorised catalogue.
   The original action buttons remain the single entry point to lessons/results. */
window.BWBookShelf=(()=>{
 const memory=new Map();
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const choice=(text,active,fn)=>{const b=make('button','',text);b.type='button';b.setAttribute('aria-pressed',String(active));b.onclick=fn;return b};
 function mount(grid,books,scope,partName,onShelf){
  if(!grid||!books)return ()=>{};
  const m=memory.get(scope)||{mode:'shelf',test:'',part:''};memory.set(scope,m);
  const panel=make('div','bw-shelf'),head=make('div','bw-shelf-head'),title=make('h2','','Chọn bộ đề'),modes=make('div','bw-shelf-modes');
  modes.setAttribute('role','group');modes.setAttribute('aria-label','Cách chọn bài');
  head.append(title,modes);books.closest('.cam-tools').before(head);
  const stages=make('div','bw-shelf-stages');panel.append(stages);grid.before(panel);
  books.classList.add('bw-shelf-books');
  for(const b of books.querySelectorAll('button')){
   const label=b.textContent.trim().split(/\s+/),n=label.pop();
   const cap=make('span','bw-book-label',label.join(' ')+' '),num=make('b','bw-book-number',n);
   num.dataset.display=String(n).padStart(2,'0');b.replaceChildren(cap,num);
  }
  let across=false;
  const cards=()=>Array.from(grid.children).filter(e=>e.matches('.bw-test'));
  const unitButtons=c=>Array.from(c.querySelectorAll('.bw-unit')).filter(b=>b.matches('[data-lis],[data-open]'));
  const fullButton=c=>c.querySelector('[data-full],[data-open][data-mode=exam]');
  const rowKey=b=>b?.dataset.lis||b?.dataset.open&&b.dataset.open+':'+(b.dataset.section??'full')||'';
  const selectedBook=()=>books.querySelector('[aria-pressed=true]')?.textContent.trim()||'';
  const cardKey=c=>c.querySelector('h3')?.textContent.trim()||'';
  function paint(focusType){
   if(!grid.isConnected)return;
   const list=m.mode==='list'||across,all=cards();
   modes.replaceChildren(choice('Kệ sách',!list,()=>{m.mode='shelf';if(across){onShelf?.()}else paint('mode')}),choice('Danh sách',list,()=>{m.mode='list';paint('mode')}));
   grid.classList.toggle('bw-shelf-view',!list&&all.length>0);
   panel.hidden=list||!all.length;
   for(const c of all){c.removeAttribute('data-shelf-card');c.classList.remove('bw-shelf-full');for(const b of unitButtons(c))b.removeAttribute('data-shelf-part');}
   if(panel.hidden){stages.replaceChildren();return}
   const c=all.find(x=>cardKey(x)===m.test)||all[0];m.test=cardKey(c);
   const units=unitButtons(c),full=fullButton(c);
   const target=m.part==='full'&&full?full:units.find(b=>rowKey(b)===m.part)||units[0]||full;
   m.part=target===full?'full':rowKey(target);
   c.dataset.shelfCard='true';if(target&&target!==full)target.dataset.shelfPart='true';
   c.classList.toggle('bw-shelf-full',target===full);
   const book=make('h3','',selectedBook()),tests=make('div','bw-shelf-tests'),parts=make('div','bw-shelf-parts');
   tests.setAttribute('role','group');tests.setAttribute('aria-label','Chọn Test');parts.setAttribute('role','group');parts.setAttribute('aria-label','Chọn '+partName);
   for(const item of all){
    const name=cardKey(item).split('·').pop().trim();
    tests.append(choice(name,item===c,()=>{m.test=cardKey(item);m.part='';paint('test')}));
   }
   for(const b of units){
    const n=b.querySelector('.bw-n')?.textContent.trim()||'';
    const p=choice(partName+' '+n,b===target,()=>{m.part=rowKey(b);paint('part')});
    p.prepend(make('span','bw-n bw-n'+n,n));parts.append(p);
   }
   if(full)parts.append(choice('Full test',target===full,()=>{m.part='full';paint('part')}));
   stages.replaceChildren(book,tests,parts);
   if(focusType){const group=focusType==='test'?tests:focusType==='part'?parts:modes;group.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
  }
  return(forceList=false)=>{across=forceList;paint()};
 }
 return {mount};
})();
