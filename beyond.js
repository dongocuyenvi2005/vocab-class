// Only ask for an edition identifier here. Materials stay behind the lesson gate.
const auth='vocab-class-auth-v1', gate=document.getElementById('gate');
let id, db, closed=false, last=0;
function leave(url='/'){
  if(closed)return;
  closed=true;
  document.documentElement.style.visibility='hidden';
  location.replace(url);
}
async function verify(){
  const {data:{session},error}=await db.auth.getSession();
  if(error)throw error;
  if(!session){
    if(localStorage.getItem('bandwing-writing-identity-v1'))return leave();
    const target=/^#(?:history|(?:reading|watch-and-catch)(?:\/history)?)$/.test(location.hash)?'-'+location.hash.slice(1):'';
    return leave('/?role=teacher#beyond'+target);
  }
  if(id&&session.user.id!==id)return leave();
  id=session.user.id;
  const result=await db.from('bw_staff_history').select('edition').eq('edition','grade10-v1').maybeSingle();
  if(result.error)throw result.error;
  if(result.data?.edition!=='grade10-v1')return leave();
  last=Date.now();
  return !closed;
}
window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==auth)return;
  try{if(!e.newValue||JSON.parse(e.newValue)?.user?.id!==id)leave()}catch{leave()}
});
window.addEventListener('pagehide',()=>{document.documentElement.style.visibility='hidden'});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
async function check(){
  if(!closed&&!document.hidden&&Date.now()-last>60000){
    try{await verify()}catch{location.reload()}
  }
}
try{
  const cfg=window.VOCAB_CONFIG;
  db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:auth,detectSessionInUrl:false,autoRefreshToken:true,persistSession:true}});
  db.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_OUT'||(id&&session?.user?.id!==id))leave();
  });
  if(await verify()){
    const {mount}=await import('/beyond-catalog.js?v=1bd820f6237b');
    if(!closed){
      document.body.append(document.getElementById('catalog').content.cloneNode(true));
      mount();
      gate.remove();
      setInterval(check,90000);
      document.addEventListener('visibilitychange',check);
    }
  }
}catch{
  if(!closed){
    gate.querySelector('p').textContent='Chưa mở được Beyond IELTS. Anh kiểm tra lại kết nối hoặc phiên đăng nhập nhé.';
    const retry=gate.querySelector('button');
    retry.hidden=false;retry.onclick=()=>location.reload();
  }
}
