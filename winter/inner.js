// Shared winter scene. Keep the artwork behind the app and its controls.
(() => {
'use strict';
const main=document.querySelector('body[data-page] > main');
if(!main||document.getElementById('bw-night'))return;
const layer=document.createElement('div');
layer.id='bw-night';
layer.innerHTML='<div id="readingScene" hidden><img id="readingBg" width="1881" height="836" alt="" decoding="async" draggable="false"><img hidden id="readingArt" alt="" decoding="async"></div><canvas aria-hidden="true" class="bw-flurry"></canvas>';
main.append(layer);
const cast=layer.firstElementChild,snow=layer.lastElementChild,ctx=snow.getContext('2d');
const query=s=>main.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const economical=navigator.connection?.saveData||navigator.hardwareConcurrency<=2;
const clamp=(a,l,r)=>Math.min(r,Math.max(l,a));
let scene;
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

;(() => {
  'use strict';
  const root=document.getElementById('readingScene');
  if (!root) return;
  const art=root.querySelector('#readingArt');
  const layer=(className,w,h)=>{
    const el=document.createElement(w?'canvas':'div');
    el.className='rdLayer '+className;
    el.setAttribute('aria-hidden','true');
    if(w){el.width=w;el.height=h}
    root.appendChild(el);
    return el;
  };
  const cloth=layer('rdCloth',441,410);
  layer('rdLamp');layer('rdPages');
  const ctx=layer('rdStars',760,582).getContext('2d');
  const flight=layer('rdFlight',134,74);
  const trail=[[1197,467],[1160,432],[1142,407],[1148,380],[1122,354],[1054,328],[1027,311],[1019,299],[1028,278],[1063,247],[1075,221],[1057,195],[1002,170],[948,149],[912,123]];
  const sparks=[];
  let scarf=null,phase=0,last=null,hit=0,lastBurst=-10,still=false;
  function load(){
    if(!art.naturalWidth||scarf)return;
    const plane=flight.getContext('2d');
    plane.save();
    plane.translate(-848,-80);
    plane.clip(new Path2D('M851 87L978 106L948 122L948 152L923 140L912 152L851 87Z'));
    plane.drawImage(art,0,0,1881,836);
    plane.restore();
    scarf=createScarf(cloth,art);
    scarf(phase,0,false);
  }
  function star(x,y,r,a){
    ctx.globalAlpha=a;
    ctx.beginPath();
    ctx.moveTo(x,y-r);ctx.lineTo(x+r*.19,y-r*.17);ctx.lineTo(x+r*.76,y);
    ctx.lineTo(x+r*.16,y+r*.16);ctx.lineTo(x,y+r);
    ctx.lineTo(x-r*.18,y+r*.17);ctx.lineTo(x-r*.75,y);ctx.lineTo(x-r*.2,y-r*.17);
    ctx.closePath();ctx.fill();
  }
  function dust(t){
    ctx.setTransform(1,0,0,1,-700,0);
    ctx.clearRect(700,0,760,582);
    ctx.fillStyle='#fff1ad';ctx.shadowColor='#ff9e1f';ctx.shadowBlur=7;
    for(let n=0;n<46;n++){
      const q=(n*.618+t*(.13+.009*(n%4)))%1;
      const f=q*(trail.length-1),i=Math.min(trail.length-2,Math.floor(f)),a=trail[i],b=trail[i+1];
      const x=a[0]+(b[0]-a[0])*(f-i)+Math.sin(2.7*t+n*9)*(n%7)*5;
      const y=a[1]+(b[1]-a[1])*(f-i)+Math.sin(n*.52+3*t)*9;
      star(x,y,1.7+(n%6===0?5:1.25)*(.56+.44*Math.cos(n+t*4)),Math.sin(q*Math.PI)*.96);
    }
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i],q=(t-p.birth)/p.span;
      if(q>=1){sparks.splice(i,1);continue}
      if(q<0) continue;
      const power=Math.sin(Math.PI*q);
      star(p.x+Math.sin(q*3+p.d)*q*82,p.y-(160+p.v)*q,2+p.size*power,.94*power);
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    ctx.setTransform(1,0,0,1,0,0);
  }
  function wish(){
    if(still||phase-lastBurst<.35)return;
    lastBurst=phase;
    hit=1;
    for(let i=0;i<25;i++){
      sparks.push({x:1190+(Math.random()-.5)*190,y:488-Math.random()*32,d:Math.random()*6.28,
        size:Math.random()*9,v:Math.random()*145,span:.94+Math.random()*.96,birth:phase+Math.random()*.32});
    }
    if(sparks.length>85)sparks.splice(0,sparks.length-85);
  }
  function calm(){
    hit=0;lastBurst=-10;sparks.length=0;
    ctx.clearRect(0,0,760,582);
    flight.style.transform='';
    if(scarf)scarf(phase,0,false);
  }
  function render(t,wind=0,reduceMotion=false){
    if(still!==Boolean(reduceMotion)){
      still=Boolean(reduceMotion);
      root.classList.toggle('rdStill',still);
      if(still)calm();
    }
    const dt=last==null?1/60:Math.max(0,Math.min(.067,t-last));
    last=t;
    if(still||!scarf)return;
    phase+=dt;
    scarf(phase,wind,true);
    dust(phase);
    const x=4*Math.sin(phase*1.8)-hit*(window.innerWidth<761?28:72);
    const y=5*Math.sin(phase*2.8)+10*wind-hit*30;
    const angle=3.2*Math.cos(phase*2.8)+wind*9-hit*15;
    flight.style.transform='translate('+x+'%,'+y+'%) rotate('+angle+'deg)';
    hit*=Math.exp(-dt*1.75);
  }
  scene={render,wish};
  if(art.complete&&art.naturalWidth)load();else art.addEventListener('load',load,{once:true});
})();

// The background sits behind transparent page headings. Delegate pointer hits
// through those gaps instead of placing a clickable overlay over form controls.
const home=document.createElement('a');
home.id='bw-mascot-home';
home.href='/';
home.setAttribute('aria-label','Về trang chủ Bandwing IELTS');
cast.append(home);
const controls='a,button,input,select,textarea,label,summary,dialog,[contenteditable],[role="button"],[role="link"],[onclick],[data-act],[data-do],.panel,.w-panel,.w-item,.bw-test,.cam-tools,.t-card,.vv-stage,.vc-item,.vc-mode,.bw-shelf-modes';
function onMascot(e,b){
 if(!b.width||!b.height||!main.contains(e.target))return false;
 const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 // Penguin and book, fox, and trailing scarf. Ignore the sky and lantern.
 const hit=(x>=.655&&x<=.81&&y>=.19&&y<=.89)||
   (x>=.56&&x<.655&&y>=.50&&y<=.84)||
   (x>=.79&&x<=.975&&y>=.44&&y<=.88)||
   (x>=.79&&x<=.98&&y>=.27&&y<.44);
 return hit&&!e.target.closest(controls);
}
let pressed=null;
function hover(over){
 main.classList.toggle('bw-over-mascot',over);
}
main.addEventListener('pointerleave',()=>hover(false));
main.addEventListener('pointercancel',()=>{pressed=null;hover(false)});
main.addEventListener('click',e=>{
 const start=pressed;
 pressed=null;
 if(!start||e.defaultPrevented||e.button!==0||cast.hidden||e.target===home)return;
 if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>10||!onMascot(e,cast.getBoundingClientRect()))return;
 if(e.ctrlKey||e.metaKey)window.open(home.href,'_blank','noopener');
 else home.click();
});
let w=0,h=0,dots=[],time=0,last=0,scrollPos=scrollY,wind=0,goal=0,gust=0,breeze=0,frame=0,bright=false,special=false,hideTimer,period=0;
let pending=0,active=true,inView=true;
function loadArt(){
 if(cast.firstElementChild.hasAttribute('src'))return;
 cast.firstElementChild.src='/home/assets/hero-ba0c217a7733.webp';
 document.getElementById('readingArt').src='/home/assets/scarf-dc594bc27ed5.webp';
}
// Measure free space around existing header controls, with no changes to their position.
function place(){
 pending=0;
 const root=main.getBoundingClientRect();
 const nextW=document.documentElement.clientWidth,nextH=innerHeight;
 if(w!==nextW||h!==nextH){
  w=nextW;h=nextH;
  if(ctx){
   const scale=Math.min(devicePixelRatio||1,economical?1:1.4,Math.sqrt(1550000/(w*h||1)));
   snow.width=Math.round(w*scale);snow.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);
   const n=clamp(Math.round(w*h/(economical?14000:8400)),35,175);
   dots=Array.from({length:n},()=>{const z=Math.random()**1.8;return{x:Math.random()*w,y:Math.random()*h,phi:Math.random()*6.28,speed:16+z*29,r:.75+z*(w<=780?1.28:1.72)}});
  }
 }
 const rect=s=>query(s)?.getBoundingClientRect();
 const form=rect('.panel:has(>#bw-claim-form),.polar-single,.t-picker,.lesson,#w-app:has(#switch-student)>.w-list,#class-app:has(#new-class)>.w-list,.study:has(.resultbox)');
 const heading=rect('.w-head,.head,.hero');
 const tabs=rect('.cam-tabs');
 const buttons=rect('.w-head .w-actions,.vc-head-right,.head .actions,.head .row,.vv-profile');
 const tag=rect('.w-head p,.head small');
 const tools=rect(':is(#vol-panel,#cam-panel):not([hidden]) .cam-tools,.vc-catalog,.vv-shell>div:nth-child(2)');
 const work=document.body.classList.contains('wb-active')||!!query('.wb-shell,.wr-page,.wb-mode-wrap');
 const login=!!query('#bw-claim-form');
 let width=0,right=0,top=0,beside=false;
 if(!work&&w>780&&form&&form.width>0&&w-form.right>190){
  beside=true;
  width=Math.min((w-form.right)*1.67,1.34*h);
  top=Math.max(0,login?form.top-root.top+form.height*.44-width/4.5:(Math.min(h,760)-width/2.25)*.62);
 }else if(!work){
  const room=tools?.height&&tools.top-root.top>80?tools.top-root.top:heading?.height?heading.bottom-root.top+16:Math.min(130,Math.max(74,main.clientTop+66));
  if(w>780){
   const end=buttons?.width&&buttons.left>w*.48?buttons.left:Math.min(w-5,heading?.right||w);
   right=w-end+Math.min(22,w*.015);
   const barrier=Math.max(tabs?.right||0,tag?.right<end?tag.right:0,w*.32);
   width=Math.min(room*2.51,(w-right-barrier-4)*1.7);
   if(width<218){width=Math.min(room*2.28,w*.41,Math.max(148,(buttons?.top-root.top||room)*2.28));right=2;top=0}
   else top=Math.max(-1,room-width/2.25*.895);
  }else if(login){
   width=Math.min(w*.68,(form.top-root.top)*2.48);right=-1;
  }else if(document.body.dataset.page==='speaking'){
   width=Math.min(265,w*.56);top=60;right=-3;
  }else if(buttons?.left>445&&tag&&buttons.left-tag.right>136){
   right=w-buttons.left+4;width=Math.min(room*2.5,(buttons.left-tag.right)*1.61);
   top=Math.min(34,room-width/2.25*.893);
  }else{
   const limit=buttons?.width&&buttons.right>w*.63?buttons.top-root.top-3:room;
   width=Math.min(w*.85,Math.max(216,(w-(tag?.right||w*.58)+20)*2.32),Math.max(163,limit*2.35),405);
   top=Math.max(0,(w-369)*.041);right=-2;
   if(buttons?.top-root.top<80&&buttons.left>120)width=Math.min(width,2.1*(w-buttons.right));
  }
 }
 cast.hidden=width<130;
 if(cast.hidden){pressed=null;hover(false)}
 if(!cast.hidden){
  loadArt();
  cast.classList.toggle('beside',beside);
  Object.assign(cast.style,{width:width+'px',right:right+'px',top:top+'px'});
 }
 active=!(work||reduced.matches||navigator.connection?.saveData);
 if(!active&&ctx)ctx.clearRect(0,0,w,h);
 if(!cast.hidden&&!active)scene.render(time,0,true);
 start();
}
function schedule(){if(!pending)pending=requestAnimationFrame(place)}
function start(){if(!frame&&active&&!document.hidden&&ctx)frame=requestAnimationFrame(draw)}
function draw(ms){
 frame=0;if(document.hidden||!active)return;
 if(last&&ms-last<(economical?58:w<781?39:31)){start();return}
 const dt=last?clamp((ms-last)*.001,0,.066):.016;last=ms;time+=dt;
 wind+=(clamp(goal+gust,-1,1)-wind)*(1-Math.exp(-dt*18));
 goal*=Math.exp(-dt*4.6);gust*=Math.exp(-dt*2.7);breeze*=Math.exp(-dt*3.6);
 if(inView&&!cast.hidden)scene.render(time,wind,false);
 ctx.clearRect(0,0,w,h);ctx.fillStyle='white';ctx.beginPath();
 for(const p of dots){
  p.x+=(Math.sin(time*.97+p.phi)*9+breeze*17-3)*dt;p.y+=p.speed*dt;
  if(p.y>h+3){p.y=-3;p.x=w*Math.random()}
  if(p.x<-4)p.x=w+3;if(p.x>w+4)p.x=-3;
  ctx.moveTo(p.x+p.r,p.y);ctx.arc(p.x,p.y,p.r,0,Math.PI*2)
 }
 ctx.fill();start()
}
function point(e){
 if(pressed&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>10)pressed=null;
 if(cast.hidden||(!inView&&e.type==='pointermove'))return;
 const b=cast.getBoundingClientRect(),over=onMascot(e,b);
 if(e.type==='pointerdown')pressed=over&&e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY}:null;
 if(e.pointerType!=='touch')hover(over);
 if(!active||!inView||e.target.closest('button,input,textarea,a,select,[contenteditable]'))return;
 const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 const hit=x>.42&&x<1.02&&y>.09&&y<.92;
 gust=hit?clamp((y-.45)*2.6+(e.movementY||0)*.035,-1,1):0;
 breeze=clamp((e.movementX||0)*.11,-1,1);
 const book=hit&&x>=.54&&x<.85&&y>.28,lamp=hit&&x>=.44&&x<.54&&y>.45;
 if(book&&!special||lamp&&!bright||hit&&time-period>2.4){scene.wish();period=time}
 special=book;bright=lamp;cast.classList.toggle('rdBright',lamp);cast.classList.toggle('rdShimmer',book);
 if(e.pointerType==='touch'){clearTimeout(hideTimer);hideTimer=setTimeout(()=>{cast.classList.remove('rdBright','rdShimmer');bright=special=false},1800)}
}
window.addEventListener('scroll',()=>{const y=scrollY;goal=clamp((y-scrollPos)*.16,-1,1);scrollPos=y;hover(false)},{passive:true});
document.addEventListener('pointermove',point,{passive:true});
document.addEventListener('pointerdown',point,{passive:true});
document.addEventListener('visibilitychange',()=>{last=0;start()});
window.addEventListener('resize',schedule,{passive:true});
reduced.addEventListener('change',schedule);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting}).observe(cast);
const host=query('#practice-app,#app,#class-app,#w-app,#stage');
if(host){
 // Observe screen changes, not typing, selections, timers, or feedback edits.
 new MutationObserver(schedule).observe(host,{childList:true});
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(host);
}
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class','data-page']});
document.fonts?.ready.then(schedule);
place();
})();
