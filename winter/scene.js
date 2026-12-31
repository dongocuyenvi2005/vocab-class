'use strict';
(()=>{
// Scarf on the 1881 × 836 painted scene. Canvas origin is (1440, 100).
function createScarf(canvas, image) {
  const ctx = canvas.getContext('2d');
  const x0 = 1472, y0 = 220, w = 352, h = 234, pin = 1544;
  const sprite = document.createElement('canvas');
  sprite.width = w; sprite.height = h;
  const source = sprite.getContext('2d', {willReadFrequently:true});
  source.drawImage(image, 0, 0, image.naturalWidth || image.width, image.naturalHeight || image.height, -x0, -y0, 1881, 836);
  const pixels = source.getImageData(0, 0, w, h), data = pixels.data;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  function sample(x, list) {
    for (let i = 2; i < list.length; i += 2) {
      if (x <= list[i]) return list[i-1] + (list[i+1]-list[i-1]) * (x-list[i-2]) / (list[i]-list[i-2]);
    }
    return list[list.length-1];
  }
  // Preserve the fine yarn against the blue sky. A tight boundary around the
  // stationary knot keeps the fox's ear and the collar on the background layer.
  const ear = [1472,384,1490,392,1500,388,1508,382,1514,379,1521,384,1530,393,1535,383,1555,395,1570,404,1590,412,1620,421,1660,429,1740,430,1765,451];
  for (let i = 0; i < w; i++) {
    const x = x0+i, end = sample(x,ear), fade = clamp((x-x0)/11,0,1);
    for (let j = 0; j < h; j++) {
      const p = (j*w+i)*4, y=y0+j, r=data[p], g=data[p+1], b=data[p+2];
      let matte = clamp((r - Math.max(b*1.07,g*1.09) - 3) / 22,0,1);
      if (x < 1540) matte *= clamp((end+1-y)*.6,0,1) * (y<297 ? 0 : 1);
      if (y > end+2) matte = 0;
      data[p+3] = Math.round(255*fade*matte);
    }
  }
  source.putImageData(pixels,0,0);
  const split = [1544,358,1568,361,1590,366,1620,368,1650,357,1680,341,1720,326,1760,328,1824,343];
  const center = [
    [1544,348,1570,336,1595,332,1620,318,1650,300,1680,284,1710,271,1740,271,1775,273,1824,285],
    [1544,373,1570,382,1600,394,1630,400,1660,395,1690,382,1720,376,1750,381,1780,395,1824,401]
  ];
  // Precompute the ribbon sections and length of the relaxed centerline.
  const n = 56, dx = (w+x0-pin)/n;
  const bands = center.map((line, layer) => Array.from({length:n}, (_,i) => {
    const x = pin+i*dx, mid = x+dx*.5, seam = Math.round(sample(mid,split));
    const top = layer ? seam : y0, bottom = layer ? y0+h : seam;
    const q = (i+1)/n;
    return {x,top,height:bottom-top,q,weight:q**1.48,dy:sample(x+dx,line)-sample(x,line)};
  }));
  const pull = new Float32Array(6), speed = new Float32Array(6);
  let last = null;
  return function renderScarf(t, wind, motion) {
    let dt = last == null ? 1/60 : clamp(t-last,0,.09);
    last = t;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!motion) {
      pull.fill(0); speed.fill(0);
      ctx.drawImage(sprite,x0-1440,y0-100);
      return;
    }
    // Damped tension along the length of the wool. The fringes respond last.
    const steps = Math.max(1,Math.ceil(dt*180));
    dt /= steps;
    for (let k=0; k<steps; k++) {
      let goal = clamp(wind || 0,-1,1);
      for (let i=0;i<pull.length;i++) {
        speed[i] += dt*(1650*(goal-pull[i])-62*speed[i]);
        pull[i] += dt*speed[i];
        goal = pull[i];
      }
    }
    ctx.drawImage(sprite,0,0,pin-x0,h,x0-1440,y0-100,pin-x0,h);
    for (let layer=1; layer>=0; layer--) {
      let X=pin-1440, offset=0;
      const band = bands[layer];
      for (let i=0;i<n;i++) {
        const a=band[i], q=a.q, joint=q*5, j=Math.min(4,Math.floor(joint));
        const gust = clamp(pull[j]+(pull[j+1]-pull[j])*(joint-j),-1,1);
        const wave = Math.sin(3.1*t-6.2*q-.94*layer);
        const ripple = Math.sin(5.8*t-10.7*q-1.7*layer);
        const breeze = (8+4*Math.abs(gust))*wave + (2+2*q)*ripple;
        const next = a.weight*(gust*(layer ? 44 : 52)+breeze);
        const delta = next-offset;
        // Compensate for vertical displacement along the arc to avoid stretching the knit.
        const run = Math.sqrt(clamp(dx*dx - delta*(2*a.dy+delta),.54*dx*dx,1.44*dx*dx));
        const overlap=.68;
        ctx.setTransform(run/dx,delta/dx,0,1,X,a.top-100+offset);
        ctx.drawImage(sprite,a.x-x0,a.top-y0,dx+overlap,a.height,0,0,dx+overlap,a.height);
        X+=run;
        offset=next;
      }
    }
    ctx.setTransform(1,0,0,1,0,0);
  };
}

// Render each size and its blurred halo once. Moving particles use a single
// small texture shared across the whole scene, even during a burst.
function createStars(ctx){
 const atlas=document.createElement('canvas'),cell=48;
 atlas.width=cell*24;atlas.height=cell;
 const pen=atlas.getContext('2d');
 pen.fillStyle='#fff1ad';pen.shadowColor='#ff9e1f';pen.shadowBlur=7;
 pen.translate(cell/2,cell/2);
 for(let i=0;i<24;i++){
  const r=(i+1)/2;
  pen.beginPath();pen.moveTo(0,-r);pen.lineTo(r*.19,-r*.17);pen.lineTo(r*.76,0);
  pen.lineTo(r*.16,r*.16);pen.lineTo(0,r);pen.lineTo(-r*.18,r*.17);
  pen.lineTo(-r*.75,0);pen.lineTo(-r*.2,-r*.17);pen.closePath();pen.fill();
  pen.translate(cell,0);
 }
 return (x,y,r,alpha)=>{
  const i=Math.max(0,Math.min(23,Math.round(r*2)-1));
  ctx.globalAlpha=alpha;
  ctx.drawImage(atlas,i*cell,0,cell,cell,x-cell/2,y-cell/2,cell,cell);
 };
}

// Stop background work under a dialog or while editing. Keep the last
// frame, and wake only when the user can see and interact with the scene.
function watchPause(change,campus){
 const menus=campus?[...campus.querySelectorAll('#bar [aria-expanded]')]:[];
 let paused;
 function sync(){
  const next=!!(document.hidden||campus?.inert||document.querySelector('dialog[open]')||
   menus.some(button=>button.getAttribute('aria-expanded')==='true')||
   document.activeElement?.matches('textarea,input,select,[contenteditable]:not([contenteditable=false])'));
  if(paused!==next){paused=next;change(paused)}
 }
 const observer=new MutationObserver(sync);
 for(const dialog of document.querySelectorAll('dialog'))observer.observe(dialog,{attributes:true,attributeFilter:['open']});
 for(const button of menus)observer.observe(button,{attributes:true,attributeFilter:['aria-expanded']});
 if(campus)observer.observe(campus,{attributes:true,attributeFilter:['inert']});
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('focusin',sync);
 document.addEventListener('focusout',()=>queueMicrotask(sync));
 sync();
 return sync;
}

// The homepage plane as a small vector cursor. Its nose stays at (1, 2).
// Share one cursor across the page and its controls. Leave editing, zoom,
// drag and unavailable states to their own rules.
function installPaperPlane(){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="22" viewBox="0 0 32 22">
  <defs>
   <linearGradient id="foil" x2=".3" y2="1">
    <stop stop-color="#fff3a9"/><stop offset=".56" stop-color="#ffcd51"/><stop offset="1" stop-color="#ee9414"/>
   </linearGradient>
  </defs>
  <g stroke-linejoin="round">
   <path fill="#ad5209" stroke="#0b1d35" stroke-width="1.8" d="M1.5 2.5 30.6 6.7 24.2 10.6 24 17.8 18.8 14.8 15.7 17.5Z"/>
   <path fill="#ffae29" stroke="#ffcf58" stroke-width=".7" d="m18.6 14.3 2.7-1.9 2.6 5.2Z"/>
   <path fill="#713207" d="m21.2 12.3 3-1.8-.3 7Z"/>
   <path fill="url(#foil)" stroke="#ffe18b" stroke-width=".8" d="M1.7 2.6 30.1 6.8 24 10.5ZM1.7 2.6 21.2 12.4 15.7 17.1Z"/>
   <path fill="none" stroke="#fff4b6" stroke-width=".75" d="M3 3 24 10.4 29.9 6.9M4 4.2 21 12.5 15.8 17"/>
  </g>
 </svg>`;
 const style=document.createElement('style');
 style.textContent=`@media screen and (any-pointer:fine) and (forced-colors:none){
  :root{--bw-plane:url("data:image/svg+xml,${encodeURIComponent(svg)}") 1 2,auto}
  html,body{cursor:var(--bw-plane)}
  :where(a,button,summary,select,label,[role=button],[role=link],[role=tab],[role=menuitem],
   input:is([type=button],[type=submit],[type=reset],[type=image],[type=checkbox],[type=radio],[type=range],[type=file]),
   [data-side],[data-ve-token],.bw-over-mascot,.w-link,.w-image-paste,.wb-choice,
   .lis-review-chip:is(.wrong,.blank),.vv-focus,.vc-video-item
  ):not(:disabled,[aria-disabled=true],[aria-busy=true],.w-zoomable,.w-zoom-stage),
  input[type=file]:enabled::file-selector-button{cursor:var(--bw-plane)!important}
  :where([contenteditable]:not([contenteditable=false]),[role=textbox]){cursor:text}
 }`;
 document.head.append(style);
}
installPaperPlane();

// A lamp-coloured halo under the native mouse cursor. One composited layer,
// no trail, no running animation when the mouse is still.
function installCursorLight(){
 const light=document.createElement('div');
 light.id='bw-cursor-light';
 light.setAttribute('aria-hidden','true');
 light.style.cssText=`
  position:fixed;inset:-30px auto auto -30px;width:60px;height:60px;
  margin:0;padding:0;border:0;pointer-events:none;user-select:none;
  z-index:2147483647;will-change:transform;
  background:radial-gradient(circle closest-side,
   #ffe6a4bc 0%,#ffd26888 20%,#ffb63552 42%,#ff9f191b 68%,#ffac2500 100%)`;
 let frame=0,x,y,layer;
 function hide(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;layer=null;
  light.remove();
 }
 function draw(){
  frame=0;
  light.style.transform=`translate3d(${x}px,${y}px,0)`;
  // Keep the light above native modal backdrops, even during dialog transitions.
  if(light.parentNode!==layer){
   light.remove();
   const top=layer!==document.body && 'showPopover' in light;
   if(top)light.popover='manual';
   else light.removeAttribute('popover');
   layer.append(light);
   if(top && light.isConnected)light.showPopover();
  }
 }
 function move(event){
  const target=event.target;
  if(event.pointerType!=='mouse'||!(target instanceof Element)||target.localName==='iframe')return hide();
  if(event.type==='pointerover'||!light.isConnected){
   layer=target.closest('dialog[open]')||document.body;
   const editing=target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])');
   // Offset the glow towards the wing, without shifting the click point.
   // Check only when entering an element, never on every mouse movement.
   const plane=getComputedStyle(target).cursor.startsWith('url(');
   light.style.translate=plane?'11px 6px':'none';
   light.style.opacity=editing&&!plane?'.44':'1';
  }
  x=event.clientX;y=event.clientY;
  if(!frame)frame=requestAnimationFrame(draw);
 }
 const passive={capture:true,passive:true};
 document.addEventListener('pointerover',move,passive);
 document.addEventListener('pointermove',move,passive);
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},passive);
 document.addEventListener('pointercancel',hide,passive);
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('pagehide',hide);
 window.addEventListener('beforeprint',hide);
 window.addEventListener('blur',hide);
}
installCursorLight();

window.BWWinter={createScarf,createStars,watchPause};
})();
