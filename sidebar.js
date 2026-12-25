'use strict';
(()=>{
  const toggle=document.getElementById('menu-toggle');
  const menu=document.getElementById('site-menu');
  toggle.addEventListener('click',()=>{
    menu.showModal();
    toggle.setAttribute('aria-expanded','true');
  });
  menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));

  // Close before the chosen action runs, including actions that open a login dialog.
  menu.addEventListener('click',event=>{
    const onBackdrop=event.target===menu && event.clientX>=menu.getBoundingClientRect().right;
    if(onBackdrop || event.target.closest('button,a'))menu.close();
  },true);
  // Do not turn flashcards behind the menu.
  menu.addEventListener('keydown',event=>event.stopPropagation());
  window.addEventListener('pagehide',()=>menu.close());
})();
