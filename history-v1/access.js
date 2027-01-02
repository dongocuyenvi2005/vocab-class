const identity='bandwing-writing-identity-v1';
function guestCode(){try{return JSON.parse(localStorage.getItem(identity))?.code}catch{return null}}
const guest=guestCode();
// Only the signed-in teacher account can read the edition key, via Supabase RLS.
// Decrypted assets are held in memory. Never put the key or material in web storage.
const storageKey='vocab-class-auth-v1', edition='grade10-v1',packEdition='history-exam10-v1';
const gate=document.getElementById('gate');
const n=Number(new URLSearchParams(location.search).get('bai'));
const number=[8,10,11].includes(n)?n:8;
let account, disposed=false, lastCheck=0, db;
function exit(path='/'){
  if(disposed)return;
  disposed=true;
  document.querySelectorAll('video,audio').forEach(x=>x.pause());
  document.documentElement.style.visibility='hidden';
  location.replace(path);
}
function deny(){if(localStorage.getItem('bandwing-writing-identity-v1'))return exit();exit('/?role=teacher#history-'+number+(['#video','#reading'].includes(location.hash)?'-'+location.hash.slice(1):''))}
async function access(id=edition){
  const {data:{session},error}=await db.auth.getSession();
  if(error)throw error;
  if(!session&&guest){
    const {data,error}=await db.rpc('bw_portfolio_beyond',{p_code:guest,p_edition:id});
    if(error)throw error;
    if(disposed||guestCode()!==guest||!data?.id||!data.material||(account&&account!=='guest-'+data.id)){
      exit();throw Error('No access');
    }
    account='guest-'+data.id;
    lastCheck=Date.now();
    const raw=Uint8Array.from(data.material.match(/../g),b=>parseInt(b,16));
    return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  }
  if(!session||account&&account!==session.user.id){deny();throw Error('Session ended')}
  account=session.user.id;
  const response=await db.from('bw_staff_history').select('material').eq('edition',id).maybeSingle();
  if(response.error)throw response.error;
  if(!response.data||disposed){exit();throw Error('No access')}
  lastCheck=Date.now();
  const raw=Uint8Array.from(response.data.material.match(/../g),b=>parseInt(b,16));
  return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
}
async function unpack(name,signal,permission,id=edition){
  const key=permission||await access(id);
  const response=await fetch('/history-v1/'+name+'.bin',{signal});
  if(!response.ok)throw Error('Failed to load material');
  const bytes=new Uint8Array(await response.arrayBuffer());
  const additionalData=new TextEncoder().encode(id+'/'+name);
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),additionalData},key,bytes.subarray(12));
}
window.addEventListener('pagehide',()=>{document.documentElement.style.visibility='hidden'});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('storage',e=>{
  if(e.key===identity&&guest!==guestCode())return exit();
  if(e.key===null||e.key===storageKey){
    try{if(!e.newValue||JSON.parse(e.newValue)?.user?.id!==account)exit()}
    catch{exit()}
  }
});
async function check(){
  if(disposed||document.hidden||!account||Date.now()-lastCheck<60000)return;
  try{await access()}catch{if(!disposed)location.reload()}
}
try{
  const cfg=window.VOCAB_CONFIG;
  db=window.supabase.createClient(cfg.url,cfg.key,{auth:{storageKey,detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}});
  db.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_OUT'||(account&&session?.user?.id!==account))exit();
  });
  const enhanced=new URLSearchParams(location.search).get('ban')!=='cu';
  const permission=await access();
  const read=async name=>JSON.parse(new TextDecoder().decode(await unpack(name,undefined,permission)));
  // Encrypted lesson files use one permission check. Keep video lazy and re-check before playback.
  const [original,changes,film]=await Promise.all([read(String(number)),enhanced?read(number+'-plus'):null,read(number+'-film-r3')]);
  const examKey=await access(packEdition);
  const extras=JSON.parse(new TextDecoder().decode(await unpack('exam10-a1',undefined,examKey,packEdition)));
  const lesson={...original,...changes,...film,enhanced,extras};
  const {start}=await import('./study.js?v=f57a5d1ceb9b');
  if(!disposed){
    document.body.append(document.getElementById('lesson-shell').content.cloneNode(true));
    start(number,lesson,account,async (signal,useNew=false)=>{
      const id=useNew?packEdition:edition;
      const key=await access(id);
      const chunks=await Promise.all((useNew?extras['8'].parts:film.parts).map(name=>unpack(name,signal,key,id)));
      return new Blob(chunks,{type:'video/mp4'});
    });
    gate.remove();
    setInterval(check,90000);
    document.addEventListener('visibilitychange',check);
  }
}catch{
  if(!disposed){
    gate.querySelector('p').textContent='Chưa mở được học liệu. Vui lòng kiểm tra kết nối và phiên đăng nhập.';
    gate.querySelector('button').hidden=false;
    gate.querySelector('button').onclick=()=>location.reload();
  }
}
