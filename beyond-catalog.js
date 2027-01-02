const icons={
  Geography:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2C6.8 7 6.8 17 12 22c5.2-5 5.2-15 0-20Z',
  Biology:'M4 3c0 10 16 8 16 18M20 3C20 13 4 11 4 21M5 6h14M5 18h14M8 9h8M8 15h8',
  Physics:'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM5 5C-3 13 11 27 19 19S13-3 5 5ZM5 19C-3 11 11-3 19 5S13 27 5 19Z',
  Chemistry:'M8 2h8M9 2v8L3 19q-1 3 3 3h12q4 0 3-3l-6-9V2M7 14h10M11 18h.1M14 16h.1',
  Economics:'M3 21h18M5 18v-5M11 18V9M17 18v-6M3 9l7-6 5 4 6-5M16 2h5v5',
  Literature:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 .5M15 9.5l4-.5'
};
const planned=[['Geography','Địa lý','#c2efe2'],['Biology','Sinh học','#d6efb5'],['Physics','Vật lý','#dbcffa'],['Chemistry','Hóa học','#b8e6ff'],['Economics','Kinh tế','#ffe5ab'],['Literature','Ngữ văn','#ffcfc0']];
const lessons=[
  [8,'The Industrial Revolutions of the Modern Era','Các cuộc cách mạng công nghiệp thời kì hiện đại','68–75'],
  [10,'Southeast Asian Civilisation','Hành trình phát triển và thành tựu của văn minh Đông Nam Á (thời kì cổ – trung đại)','85–92'],
  [11,'Ancient Civilisations in Present-day Vietnam','Một số nền văn minh cổ trên đất nước Việt Nam','93–107']
];
const icon=(d,size=24)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow=icon('M4 12h16M14 6l6 6-6 6',21);
const temple=`<svg class="temple" viewBox="0 0 156 130" aria-hidden="true">
<circle cx="78" cy="68" r="59" fill="#ffc04d"/>
<g stroke="#0c3450" stroke-width="3.5" stroke-linejoin="round" fill="#fff8dc">
<path d="M26 53h104v9H26zM18 49l60-31 60 31v5H18z"/>
<path fill="#81bace" d="M40 46l38-19 38 19z"/><circle cx="78" cy="39" r="5" fill="#ffda80"/>
${[32,59,86,113].map(x=>`<path d="M${x} 62h11v42h-11z"/><path d="M${x-2} 62h15v6h-15zM${x-2} 98h15v6h-15z" fill="#91c7da"/>`).join('')}
<path d="M25 104h106v8H25zM17 112h122v8H17z"/></g>
</svg>`;
const modes=[
 {slug:'reading',view:'reading',name:'Reading',label:'Đọc hiểu',detail:'Đọc bài và trả lời câu hỏi theo dạng IELTS.',action:'Làm bài'},
 {slug:'watch-and-catch',view:'video',name:'Watch and Catch',label:'Học qua video',detail:'Xem video có phụ đề Anh – Việt và trả lời câu hỏi trong lúc xem.',action:'Xem video'}
];
function chooseMode(historyOnly){
 return `<div class="mode-grid">${modes.map(mode=>`
 <a class="mode-card ${mode.view}" href="#${mode.slug}${historyOnly?'/history':''}">
   <img width="128" height="128" src="/mascots/${mode.view}.webp" alt="">
   <div class="mode-copy"><span>${mode.label}</span>
   <h2 lang="en">${mode.name}</h2></div>
   <p>${mode.detail}</p>
   <span class="go">${historyOnly?'Chọn bài':'Chọn môn'} ${arrow}</span>
 </a>`).join('')}</div>`;
}
function overview(mode){
 return `<a href="#${mode.slug}/history" class="history-card">
  ${temple}<span class="subject-copy"><strong lang="en">History</strong><span>Lịch sử · Lớp 10 · ${lessons.length} bài</span></span>
  <span class="go">Chọn bài ${arrow}</span>
 </a>
 <h2 class="planned">Môn dự kiến <span>Chưa có bài học</span></h2>
 <ul class="future">${planned.map(([name,vi,color])=>`<li><span class="symbol" style="background:${color}">${icon(icons[name],28)}</span><span><strong lang="en">${name}</strong><small>${vi}</small></span></li>`).join('')}</ul>`;
}
function historyList(mode){
 return `<div class="grades"><span aria-current="true">Grade 10</span><span>Grade 11 <small>Chưa có bài</small></span><span>Grade 12 <small>Chưa có bài</small></span></div>
 <div class="lessons">${lessons.map(([n,name,vi,pages])=>`
 <a class="lesson-card ${mode.view}" href="/history?bai=${n}#${mode.view}">
 <div class="lesson-copy">
 <div class="reference">Bài ${n} <span>SGK tr. ${pages}</span></div>
 <h2 lang="en">${name}</h2><p>${vi}</p></div>
 <span class="go">${mode.action} ${arrow}</span>
 </a>`).join('')}</div>`;
}
export function mount(portfolio=false){
 const main=document.getElementById('subjects');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
  document.getElementById('flakes').innerHTML=Array.from({length:26},()=>`<i style="width:3px;height:3px;left:${Math.random()*100}%;opacity:${.2+Math.random()*.54};animation-duration:${16+Math.random()*15}s;animation-delay:${-Math.random()*24}s"></i>`).join('');
 }
 function render(event){
   // Old subject bookmarks already specified History, but no activity.
   const legacy=location.hash==='#history';
   const mode=modes.find(m=>location.hash==='#'+m.slug||location.hash==='#'+m.slug+'/history');
   const hist=mode&&location.hash.endsWith('/history');
   const heading=hist||legacy?'History':mode?mode.name:'Beyond IELTS';
   const description=hist?'Lịch sử 10 · Kết nối tri thức với cuộc sống':legacy?'Lịch sử 10 · Chọn cách học':mode?'Chọn môn học':'Học các môn trên trường bằng tiếng Anh';
   const trail=['<a class="staff-back" href="/beyond">Beyond IELTS</a>'];
   if(hist)trail.push(`<a class="staff-back" href="#${mode.slug}">${mode.name}</a>`);
   trail.push(`<span aria-current="page">${heading}</span>`);
   document.title=[hist||legacy?'History':'',mode?.name,'Beyond IELTS'].filter(Boolean).join(' · ')+' | Bandwing IELTS';
   main.innerHTML=`<nav aria-label="Điều hướng">${mode||legacy?trail.join('<span aria-hidden="true">/</span>'):portfolio?'<a class="staff-back" href="/">← Trang chủ</a>':'<a class="staff-back" href="/classes">← Quản lý lớp</a>'}</nav>
    <div class="banner">
      <div><h1 tabindex="-1" lang="en">${heading}</h1>
      <p>${description}</p></div>
      <img src="/home/assets/scarf-dc594bc27ed5.webp" alt="">
    </div>
    ${hist?historyList(mode):mode?overview(mode):chooseMode(legacy)}`;
   if(event){window.scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})}
 }
 window.addEventListener('hashchange',render);
 render();
}
