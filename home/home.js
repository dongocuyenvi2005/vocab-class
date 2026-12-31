(()=>{
'use strict';
const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), motion=matchMedia('(prefers-reduced-motion:reduce)');
const economical=navigator.connection?.saveData||navigator.hardwareConcurrency<=2;
let snow=!motion.matches&&!navigator.connection?.saveData,frame=0,visible=true,paused=true;
const weather=$('weather'), menu=$('menu'), nav=$('nav'), selector=$('selector'), sheet=$('sheet');
const openMenu=v=>{
  document.body.classList.toggle('navOpen',v);
  menu.setAttribute('aria-expanded',v);
  menu.setAttribute('aria-label',v?'Đóng menu':'Mở menu');
  if(!v)openSkills(false);
};
const openSkills=v=>{$('submenu').hidden=!v;selector.setAttribute('aria-expanded',v)};
menu.onclick=()=>openMenu(!document.body.classList.contains('navOpen'));
selector.onclick=()=>openSkills($('submenu').hidden);
document.addEventListener('click',e=>{
 if(!e.target.closest('.select'))openSkills(false);
 if(!e.target.closest('#bar')||e.target.closest('a,[data-dialog]'))openMenu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open){
  if(!$('submenu').hidden){openSkills(false);selector.focus()}
  else if(document.body.classList.contains('navOpen')){openMenu(false);menu.focus()}
 }
});
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.select'))openSkills(false);
 if(!e.target.closest('#bar'))openMenu(false);
});
for(const btn of all('[data-dialog]'))btn.addEventListener('click',()=>{
 const template=$(btn.dataset.dialog).content.cloneNode(true);
 const title=template.querySelector('h2');
 $('dialogtitle').textContent=title.textContent;
 title.remove();$('inside').replaceChildren(template);
 sheet.showModal();
});
sheet.querySelector('.close').onclick=()=>sheet.close();
sheet.addEventListener('click',e=>{
 const box=sheet.getBoundingClientRect();
 if(e.target.closest('a')||e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sheet.close();
});
const cards=[
 ['cocoon','n.','kəˈkuːn','kén tằm','A silkworm spins a cocoon around itself.'],
 ['loom','n.','luːm','khung cửi, máy dệt','The weaver sets up the loom.'],
 ['weave','v.','wiːv','dệt','They weave silk into delicate scarves.'],
 ['spool','n.','spuːl','ống cuộn chỉ','She winds the silk onto a wooden spool.'],
 ['thread','n.','θred','sợi chỉ','A single thread broke as she worked.']
];
let index=0,back=false;
function flip(n,reverse){
 index=(index+n+cards.length)%cards.length;back=reverse;
 const [name,pos,pron,meaning,example]=cards[index];
 $('word').innerHTML=back?'<section><h3>'+name+'</h3><p class="translation">'+meaning+'</p><p lang="en">'+example+'</p></section>':'<section><h3 lang="en">'+name+'</h3><p>'+pos+' &nbsp; /'+pron+'/</p></section>';
 $('reveal').textContent=back?'Ẩn nghĩa':'Xem nghĩa';
 $('number').textContent=(index+1)+' / '+cards.length;
}
document.querySelector('.next').onclick=()=>flip(1,false);
document.querySelector('.prev').onclick=()=>flip(-1,false);
$('reveal').onclick=()=>flip(0,!back);
$('vocab').addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1,false)}
});
let swipe;
$('vocab').addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
$('vocab').addEventListener('touchend',e=>{if(!swipe)return;const p=e.changedTouches[0],dx=p.clientX-swipe.clientX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(p.clientY-swipe.clientY))flip(dx>0?-1:1,false);swipe=null},{passive:true});
flip(0,false);
for (const box of all('.skill')){
 const fx=document.createElement('span');
 fx.className='fx';fx.setAttribute('aria-hidden','true');
 const stars='<i></i><i></i><i></i><i></i><i></i>';
 if(box.classList.contains('mic'))fx.innerHTML='<svg viewBox="0 0 100 100"><path d="M67 39q3 4 0 8"/><path d="M70 37q5 6 0 12"/><path d="M73 35q7 8 0 16"/></svg>';
 else if(box.classList.contains('pen'))fx.innerHTML='<svg viewBox="0 0 100 100"><path d="M22 69Q42 65 41 66Q40 67 33 69Q56 65 63 65Q71 65 47 69Q72 66 77 67"/></svg>'+stars;
 else fx.innerHTML=stars;
 box.querySelector('.paint').append(fx);
 box.addEventListener('pointermove',e=>{
   if(motion.matches)return;
   const rect=box.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   box.style.setProperty('--fx',x*100+'%');box.style.setProperty('--fy',y*100+'%');
   box.style.setProperty('--sx',(x-.5)*6+'%');box.style.setProperty('--sy',(y-.5)*6+'%');
 },{passive:true});
}
const land=$('land'), flakes=$('flakes'),ctx=flakes.getContext('2d'), texture=$('texture'), glow=$('dust').getContext('2d'),flight=$('flight');
let W,H,snowDots=[],last=0,wind=0,hoverWind=0,scrollWind=0,breeze=0,lastY=scrollY,lastMove=0;
let scarf=null,hit=0,phase=0,twinkle=[],lastSpark=0,scrollUntil=0;
function resize(){
 W=innerWidth;H=innerHeight;
 const dpr=Math.min(economical?1:1.15,window.devicePixelRatio||1,Math.sqrt(1100000/(W*H||1)));
 flakes.width=W*dpr;flakes.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const count=clamp(Math.round(W*H/(economical?14000:9200)),38,145);
 snowDots=Array.from({length:count},()=>{
  const size=Math.pow(Math.random(),1.85);
  return {x:Math.random()*W,y:Math.random()*H,r:1+size*(W<600?1.4:2.2),v:15+size*39,s:Math.random()*6.28,drift:Math.random()*10};
 });
 if(innerWidth>900)openMenu(false);
 marker();
}
function drawSnow(t,dt){
 ctx.clearRect(0,0,W,H);
 ctx.fillStyle='#ffffff';
 ctx.beginPath();
 for(const s of snowDots){
  s.y+=s.v*dt;s.x+=(Math.sin(t*.8+s.s)*(s.drift+5)+breeze*s.v*.63-4)*dt;
  if(s.y>H+8){s.y=-8;s.x=Math.random()*W}
  if(s.x<-9)s.x+=W+18;if(s.x>W+9)s.x-=W+18;
  ctx.moveTo(s.x+s.r,s.y);
  ctx.arc(s.x,s.y,s.r,0,2*Math.PI);
 }
 ctx.fill();
}
const route=[[1197,467],[1160,432],[1142,407],[1148,380],[1122,354],[1054,328],[1027,311],[1019,299],[1028,278],[1063,247],[1075,221],[1057,195],[1002,170],[948,149],[912,123]];
let sparkle;
function glowDust(t){
 glow.setTransform(1,0,0,1,-700,0);glow.clearRect(700,0,760,582);
 sparkle??=BWWinter.createStars(glow);
 for(let n=0;n<46;n++){
  const q=(n*.618+(t*(.13+.009*(n%4))))%1;
  const f=q*(route.length-1),i=Math.floor(f),a=route[i],b=route[i+1];
  const x=a[0]+(b[0]-a[0])*(f-i)+Math.sin(2.7*t+n*9)*((n%7)*5);
  const y=a[1]+(b[1]-a[1])*(f-i)+Math.sin(n*.52+3*t)*9;
  sparkle(x,y,1.7+((n%6===0)?5:1.25)*(.56+.44*Math.cos(n+t*4)),Math.sin(q*Math.PI)*.96);
 }
 for(const p of twinkle){
  const t1=(t-p.birth)/p.span;
  if(t1<0||t1>1)continue;
  sparkle(p.x+Math.sin(t1*3+p.d)*t1*82,p.y-160*t1-p.v*t1,2+p.size*Math.sin(t1*3.14),.94*Math.sin(t1*3.14));
 }
 if(twinkle.length)twinkle=twinkle.filter(p=>t-p.birth<p.span);
 glow.globalAlpha=1;
}
function wish(){
 if(motion.matches)return;
 hit=1;
 for(let i=0;i<25;i++)twinkle.push({x:1190+(Math.random()-.5)*190,y:488-Math.random()*32,d:Math.random()*6.28,size:Math.random()*9,v:Math.random()*145,span:.94+Math.random()*.96,birth:phase+Math.random()*.32});
 if(twinkle.length>85)twinkle.splice(0,twinkle.length-85);
}
function draw(t){
 frame=0;
 const dt=last?clamp(t-last,0,.067):.017;last=t;phase+=dt;
 // Reuse the full-screen layer during scroll while the scarf still reacts.
 if(snow&&t>=scrollUntil)drawSnow(phase,dt);
 if(visible&&scarf){
   const elapsed=performance.now()-lastMove;
   if(elapsed>550)hoverWind*=Math.exp(-dt*3);
   scrollWind*=Math.exp(-dt*5);breeze*=Math.exp(-dt*2.8);
   const goal=clamp(hoverWind+scrollWind,-1,1);
   wind+=(goal-wind)*(1-Math.exp(-dt*14));
   scarf(phase,wind,!motion.matches);
   if(!motion.matches){
    glowDust(phase);
    const x=4*Math.sin(phase*1.8)-hit*(W<761?28:72), y=5*Math.sin(phase*2.8)+10*wind-hit*30;
    flight.style.transform='translate('+x+'%,'+y+'%) rotate('+(3.2*Math.cos(phase*2.8)+wind*9-hit*15)+'deg)';
    hit*=Math.exp(-dt*1.75);
   }
 }
 animate();
}
function animate(){
 if(!frame&&!paused&&(snow||(!motion.matches&&visible&&scarf)))frame=requestAnimationFrame(update);
}
function update(ms){
 if(last&&ms*.001-last<(economical ? .063 : W<780 ? .048 : .032)){frame=requestAnimationFrame(update);return}
 draw(ms*.001);
}
function weatherState(){
 weather.setAttribute('aria-pressed',snow);
 weather.title=snow?'Tắt hiệu ứng tuyết':'Bật hiệu ứng tuyết';
 weather.setAttribute('aria-label',weather.title);
 if(!snow)ctx.clearRect(0,0,W,H);else animate();
}
weather.onclick=()=>{snow=!snow;weatherState()};
motion.addEventListener('change',()=>{
 snow=!motion.matches&&!navigator.connection?.saveData;weatherState();glow.clearRect(700,0,760,582);flight.style.transform='';
 if(scarf)scarf(phase,0,false);
 animate();
});
let markerIndex=-1;
function marker(){
 const y=scrollY;
 if(Math.abs(y-lastY)>1){
  scrollUntil=performance.now()*.001+.12;
  scrollWind=clamp((y-lastY)*.12,-1,1);
 }
 lastY=y;
 const rect=$('vocab').getBoundingClientRect();
 const i=rect.top<innerHeight*.53||y+innerHeight>=document.documentElement.scrollHeight-6?2:$('skills').getBoundingClientRect().top<innerHeight*.48?1:0;
 $('bar').classList.toggle('stuck',y>14);
 if(i===markerIndex)return;
 markerIndex=i;
 [nav.children[0],selector,nav.children[2]].forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
function aim(e){
 if(paused||motion.matches)return;
 const rect=land.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 hoverWind=clamp((y-.44)*2.35+(e.movementY||0)*.027,-1,1);
 breeze=clamp((e.movementX||0)*.12,-1,1);lastMove=performance.now();
 if(x>.51&&x<.99&&y>.2&&y<.8&&lastMove-lastSpark>1400){lastSpark=lastMove;wish()}
}
$('night').addEventListener('pointermove',aim,{passive:true});
$('night').addEventListener('pointerleave',()=>hoverWind=0);
$('night').addEventListener('pointerdown',aim,{passive:true});
for(const [id,style] of [['light','bright'],['magic','read']]){
 const obj=$(id);let timer;
 const show=()=>land.classList.add(style);
 const hide=()=>land.classList.remove(style);
 obj.onpointerenter=show;obj.onpointerleave=hide;obj.onfocus=show;obj.onblur=hide;
 obj.onclick=()=>{clearTimeout(timer);show();wish();timer=setTimeout(hide,1580)};
}
new IntersectionObserver(items=>{visible=items[0].isIntersecting;animate()}).observe($('night'));
BWWinter.watchPause(value=>{
 paused=value;last=0;
 if(paused){cancelAnimationFrame(frame);frame=0;return}
 if(texture.dataset.src){texture.src=texture.dataset.src;texture.removeAttribute('data-src')}
 const silk=document.querySelector('.fabric img[data-src]');
 if(silk){silk.src=silk.dataset.src;silk.removeAttribute('data-src')}
 animate();
},$('campus'));
window.addEventListener('scroll',marker,{passive:true});window.addEventListener('resize',resize,{passive:true});
resize();weatherState();
function ready(){
 const plane=$('airplane').getContext('2d');
 plane.translate(-848,-80);plane.clip(new Path2D('M851 87L978 106L948 122L948 152L923 140L912 152L851 87Z'));
 plane.drawImage(texture,0,0,1881,836);
 scarf=BWWinter.createScarf($('cloth'),texture);
 scarf(0,0,false);animate();
}
if(texture.complete&&texture.naturalWidth)ready();else texture.onload=ready;
})();
