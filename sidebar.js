'use strict';
(()=>{
  const toggle=document.getElementById('menu-toggle');
  const menu=document.getElementById('site-menu');
  const paths={
    overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    results:'M2 21h20M4 21V10m8 11V3m8 18v-8',
    listening:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z',
    reading:'M12 6Q7 3.5 2 5v15q5-1.5 10 1 5-2.5 10-1V5q-5-1.5-10 1v15',
    speaking:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-3 0h6',
    writing:'M2 22l1-5L17 3a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L7 21zM15 5l4 4m-6 12h9',
    vocab:'M3 8h13v13H3zM6 5h13v13M9 2h13v13M6.5 12h6m-6 4h4',
    foundation:'M1 9l11-6 11 6-11 6zM5 11.5v5Q12 23 19 16.5v-5M22 10v7',
    teacher:'M5 21v-2a7 6 0 0 1 14 0v2M16 6A4 4 0 1 1 8 6a4 4 0 1 1 8 0',
    logout:'M10 3H4v18h6M9 12h13m-5-5 5 5-5 5',
    students:'M2 21v-2q1-5 7-5t7 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 7m1 4q4 1 4 6',
    pick:'M2 5h20v14H2zM6 9h12M6 13h7M12 19v3M8 22h8',
    'video-tracking':'M2 4h20v16H2zM5 16l5-6 4 3 5-6',
    'video-editor':'M2 5h14v14H2zM16 10l6-3v10l-6-3'
  };
  function decorate(){
    for(const item of menu.querySelectorAll('[data-side]')){
      const d=paths[item.dataset.side];
      if(!d||item.querySelector('.rail-icon'))continue;
      item.insertAdjacentHTML('afterbegin','<svg class="rail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>');
    }
  }
  decorate();

  window.BWSidebar={decorate};
  toggle.addEventListener('click',()=>{
    decorate();
    for(const el of menu.querySelectorAll('[data-side].active'))el.setAttribute('aria-current','page');
    menu.showModal();menu.scrollTop=0;
    toggle.setAttribute('aria-expanded','true');
  });
  menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));
  menu.addEventListener('click',event=>{
    const onBackdrop=event.target===menu && event.clientX>=menu.getBoundingClientRect().right;
    if(onBackdrop || event.target.closest('button,a'))menu.close();
  },true);
  menu.addEventListener('keydown',event=>event.stopPropagation());
  window.addEventListener('pagehide',()=>menu.close());
})();
