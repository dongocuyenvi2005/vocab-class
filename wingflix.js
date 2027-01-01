'use strict';
window.BWWingFlix=(()=>{
  const esc=window.BWClass.esc;
  const series=['Friends','Modern Family','The Big Bang Theory','How I Met Your Mother'];
  const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const key=p=>'bw-wingflix:'+p.class_id+':'+p.roster_id+':';
  function remember(p,lesson){
    try{localStorage.setItem(key(p)+'last',JSON.stringify([lesson.id,lesson.version]))}catch{}
  }
  const paths={
    bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0',
    mark:'M5 21V3h14v18l-7-5z', play:'M5 3v18l15-9z',down:'M5 9l7 7 7-7',
    find:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
    filter:'M2 7h4m4 0h12M2 17h12m4 0h4M6 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
  };
  const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
  function render(root,cards,profile,number,open){
    const prefix=key(profile);
    let last='',savedOnly=false,category='',filter='';
    try{last=localStorage.getItem(prefix+'last')}catch{}
    const rows=cards.map(c=>{
      const {lesson,done,pending,reviewing}=c;
      const title=fold(lesson.title);
      const group=series.find(s=>title.includes(fold(s)))||((lesson.youtubeId??lesson.id)==='1taEjHS8vMY'?'The Big Bang Theory':'Khác');
      const source=lesson.youtubeId??lesson.id;
      const image=typeof source==='string'&&/^[\w-]{11}$/.test(source)?'https://i.ytimg.com/vi/'+source+'/mqdefault.jpg':'';
      const resume=(!done||pending||reviewing)?window.BWVocabVideo.resumeInfo(lesson,profile.roster_id):null;
      const bookmark=prefix+'saved:'+lesson.id;
      let saved=false;
      try{saved=localStorage.getItem(bookmark)==='1'}catch{}
      return {...c,group,title,image,resume,saved,bookmark,last:last===JSON.stringify([lesson.id,lesson.version])};
    });
    const next=rows.find(r=>r.last&&r.resume)||rows.find(r=>r.resume?.quiz)||
      rows.find(r=>r.resume&&!r.done)||rows.find(r=>!r.done)||rows.find(r=>r.resume)||rows[0];
    const cta=r=>r.pending||r.resume?.quiz?'Tiếp tục quiz':r.reviewing?'Tiếp tục xem lại':r.done?'Xem lại video':r.resume?'Học tiếp':r.previous?'Học bản mới':'Xem video';
    const groups=[...series,'Khác'].filter(g=>rows.some(r=>r.group===g));
    const done=rows.filter(r=>r.done).length,prior=rows.filter(r=>r.previous).length;
    const filters=['Bộ lọc','Chưa hoàn thành','Đang học','Đã hoàn thành'];
    root.innerHTML=`
      <div class="wf-bar">
        <a href="/" class="wf-logo" aria-label="Trang chủ Bandwing IELTS"><img src="/bandwing-icon.webp" alt=""><span>Bandwing <b>IELTS</b></span></a>
        <button id="vc-back">Từ vựng</button><span class="wf-path">/　<b>WingFlix</b></span>
        <button class="wf-bell" aria-label="Thông báo" hidden>${icon('bell')}</button>
        <details class="wf-user"><summary><span class="wf-avatar"></span>${esc(profile.class_name)} ${icon('down')}</summary>
          <div>${esc(profile.name)}<button id="change-class-profile">Đổi học sinh</button></div>
        </details>
      </div>
      <div class="wf-hero">
        <h1>Wing<span>Flix</span></h1><p>Học từ vựng qua phim</p>
        <div class="wf-actions">
          <button class="wf-play" ${next?'':'disabled'}>${icon('play')}${next?.resume?'Học tiếp':next?.done?'Xem lại':done||prior?'Học tiếp':'Bắt đầu'}</button>
          <button class="wf-saved" aria-pressed="false" title="Video đã lưu trên thiết bị này">${icon('mark')}Đã lưu</button>
        </div>
        ${next?`<div class="wf-next" title="${esc(next.lesson.title)}">${esc(next.lesson.title)}</div>
        <div class="wf-progress" role="progressbar" aria-label="${next.resume?.quiz?'Tiến độ quiz':'Tiến độ video'}" aria-valuenow="${Math.round(100*(next.resume?.ratio??(next.done?1:0)))}"><i style="width:${100*(next.resume?.ratio??(next.done?1:0))}%"></i></div>`:''}
      </div>
      <div class="wf-library">
        <div class="wf-tools"><h2>Khám phá video</h2>
          <label class="wf-search">${icon('find')}<input type="search" aria-label="Tìm video" placeholder="Tìm video…" autocomplete="off"></label>
          <label class="wf-filter">${icon('filter')}<span>Bộ lọc</span><select aria-label="Bộ lọc tiến độ">${filters.map((f,i)=>`<option value="${i||''}">${i?f:'Tất cả tiến độ'}</option>`).join('')}</select></label>
        </div>
        <div class="wf-tabs" role="group" aria-label="Chọn phim">${['',...groups].map(g=>`<button data-series="${g}" aria-pressed="${!g}">${g||'Tất cả'}</button>`).join('')}</div>
        <div class="wf-count" role="status"></div>
        <div class="vc-item-grid">${rows.map(r=>`
          <div class="wf-tile">
            <button type="button" class="vc-item vc-video-item${r.done||r.previous?' is-completed':''}" data-video-index="${r.i}" data-video-review="${r.done&&!r.pending}">
              <span class="wf-poster">${r.image?`<img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${r.image}">`:''}
                <span class="vc-number">${number(r.i)}</span></span>
              ${r.done||r.previous?`<span class="vc-complete-badge">✓ ${r.done?'Đã hoàn thành':'Đã nộp bản trước'}</span>`:''}
              <span class="vc-item-name">${esc(r.lesson.title)}</span>
              <span class="vc-meta">${r.lesson.words.length} từ vựng · Phụ đề song ngữ</span>
              <span class="vc-video-cta">${cta(r)} <span aria-hidden="true">→</span></span>
            </button>
            <button class="wf-mark" aria-label="Lưu video ${number(r.i)} trên thiết bị này" aria-pressed="${r.saved}">${icon('mark')}</button>
          </div>`).join('')}</div>
        <div class="wf-empty" hidden>${rows.length?'Không tìm thấy video phù hợp. <button>Xem tất cả</button>':'Chưa có video nào được giao.'}</div>
      </div>`;
    const get=s=>root.querySelector(s),search=get('input'),select=get('select'),savedButton=get('.wf-saved');
    const tabs=[...root.querySelectorAll('[data-series]')],tiles=root.querySelectorAll('.wf-tile');
    const bell=document.getElementById('bw-notification-menu');
    if(bell&&!bell.hidden){get('.wf-bell').hidden=false;get('.wf-bell').onclick=()=>bell.click()}
    get('.wf-user').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false});
    root.addEventListener('keydown',e=>{if(e.key==='Escape')get('.wf-user').open=false});
    root.addEventListener('click',e=>{if(!e.target.closest('.wf-user'))get('.wf-user').open=false});
    function apply(){
      const q=fold(search.value);
      let count=0;
      rows.forEach((r,j)=>{
        const match=!filter||(filter==='1'?!r.done:filter==='2'?!!r.resume:r.done);
        const show=match&&(!savedOnly||r.saved)&&(!category||category===r.group)&&
          (!q||r.title.includes(q)||number(r.i)===q||String(r.i+1)===q);
        tiles[j].hidden=!show;
        if(show)count++;
      });
      tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.series===category)));
      savedButton.setAttribute('aria-pressed',String(savedOnly));
      get('.wf-filter span').textContent=filters[Number(filter)];
      get('.wf-count').textContent=(savedOnly?'Đã lưu trên thiết bị này · ':'')+
        (count===rows.length?count:count+'/'+rows.length)+' video · '+done+' đã hoàn thành'+(prior?' · '+prior+' đã nộp bản trước':'');
      get('.wf-empty').hidden=count!==0;
    }
    get('.wf-play').onclick=()=>{if(next)open(next)};
    savedButton.onclick=()=>{savedOnly=!savedOnly;apply()};
    tabs.forEach(t=>t.onclick=()=>{category=t.dataset.series;apply()});
    select.onchange=()=>{filter=select.value;apply()};
    search.oninput=apply;
    if(rows.length)get('.wf-empty button').onclick=()=>{savedOnly=false;search.value=category=filter=select.value='';apply();search.focus()};
    tiles.forEach((tile,j)=>{
      const row=rows[j],mark=tile.querySelector('.wf-mark'),img=tile.querySelector('img');
      if(img){img.onerror=()=>img.remove();if(img.complete&&!img.naturalWidth)img.remove()}
      tile.querySelector('[data-video-index]').onclick=()=>open(row);
      mark.onclick=()=>{
        try{
          if(row.saved)localStorage.removeItem(row.bookmark);else localStorage.setItem(row.bookmark,'1');
          row.saved=!row.saved;mark.setAttribute('aria-pressed',String(row.saved));apply();
        }catch{get('.wf-count').textContent='Trình duyệt không cho phép lưu video trên thiết bị này.'}
      };
    });
    apply();
  }
  return {render,remember};
})();
