'use strict';
// Only published vocabulary already authorised for this device's active learner.
// No quiz questions, credentials, server sessions or teacher data are stored here.
window.BWOfflineCards=(()=>{
 const B=window.BWClass, identity=p=>p?.active&&p.id&&p.roster_id&&p.class_id?
   JSON.stringify([p.id,p.roster_id,p.class_id]):null;
 const same=p=>{const id=identity(p),current=B.get();return !!id&&id===identity(current)&&p.code===current.code};
 // The catalog has no word revision. Refresh background copies periodically,
 // while an online study request always supplies the current deck immediately.
 const refreshAfter=15*60*1000;
 const stale=(s,id)=>{
   const age=Date.now()-Number(s.savedAt?.[id]||0);
   return !s.words[id]?.length||!Number.isFinite(age)||age<0||age>=refreshAfter;
 };
 let dbPromise,workerPromise,task=null,epoch=0,snapshot=null,lastSync=null,state={ready:false,loading:false,total:0,count:0};
 const supported=()=>!!(navigator.serviceWorker&&window.indexedDB);
 function database(){
   return dbPromise||=(new Promise((resolve,reject)=>{
     const r=indexedDB.open('bw-flashcard-offline-v1',1);
     r.onupgradeneeded=()=>r.result.createObjectStore('data');
     r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
   }).catch(e=>{dbPromise=null;throw e}));
 }
 async function io(mode,fn){
   const db=await database();
   return new Promise((resolve,reject)=>{
     const t=db.transaction('data',mode),r=fn(t.objectStore('data'));
     t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||r.error);
   });
 }
 const read=()=>io('readonly',s=>s.get('active'));
 const write=data=>io('readwrite',s=>s.put(data,'active'));
 const remove=()=>io('readwrite',s=>s.delete('active'));
 function publish(p){
   if(p&&!same(p))return;
   state={...state,count:snapshot?Object.keys(snapshot.words).length:0};
   window.dispatchEvent(new Event('bw-offline-cards'));
 }
 function profileCopy(p){
   return {id:p.id,roster_id:p.roster_id,class_id:p.class_id,class_name:p.class_name,name:p.name,active:true,
     decks:p.decks.filter(d=>d.published).map(d=>({id:d.id,name:d.name,published:true,passed:d.passed===true,created_at:d.created_at,added_at:d.added_at}))};
 }
 function cleanWords(list){
   if(!Array.isArray(list))throw Error('Bộ từ không hợp lệ.');
   return list.filter(w=>typeof w?.english==='string'&&typeof w?.meaning==='string').map(w=>{
     const out={};for(const k of ['english','word','meaning','ipa','synonyms','antonyms'])if(typeof w[k]==='string')out[k]=w[k];return out;
   });
 }
 function isTransport(e){
   return navigator.onLine===false||e instanceof TypeError||(!e?.code||e.code==='')&&
     /failed to fetch|fetch failed|networkerror|network request failed|load failed|network error|connection|timeout/i.test(String(e?.message||e));
 }
 function isDenied(e){return ['P0001','42501','28000','PGRST301','PGRST302'].includes(e?.code)||[401,403].includes(e?.status)}
 function worker(){
   if(!supported())return Promise.reject(Error('Offline unavailable'));
   const ready=reg=>new Promise((resolve,reject)=>{
     if(reg.active){resolve(reg);return}
     const installing=reg.installing||reg.waiting;
     if(!installing){reject(Error('Không lưu được giao diện offline'));return}
     const timeout=setTimeout(()=>{installing.removeEventListener('statechange',changed);reject(Error('Offline chưa sẵn sàng'))},25000);
     function changed(){
       if(installing.state!=='activated'&&installing.state!=='redundant')return;
       clearTimeout(timeout);installing.removeEventListener('statechange',changed);
       if(installing.state==='activated')resolve(reg);else reject(Error('Không lưu được giao diện offline'));
     }
     installing.addEventListener('statechange',changed);changed();
   });
   if(!workerPromise)workerPromise=navigator.serviceWorker.register('/flashcard-sw.js',{scope:'/',updateViaCache:'none'})
     .then(ready).catch(e=>{workerPromise=null;throw e});
   return workerPromise;
 }
 async function forget(){
   epoch++;task=null;snapshot=null;lastSync=null;state={ready:false,loading:false,total:0,count:0};publish();
   if(supported())try{await remove()}catch{}
 }
 async function restore(p){
   if(!supported()||!same(p))return null;
   try{
     const cached=await read();
     if(!same(p)||!cached||identity(cached.profile)!==identity(p))return null;
     cached.savedAt??={}; // Snapshots created before per-deck timestamps.
     snapshot=cached;state={ready:!!navigator.serviceWorker.controller,loading:false,total:cached.profile.decks.length,count:Object.keys(cached.words).length};publish(p);
     return {...cached.profile,code:p.code};
   }catch{return null}
 }
 function words(p,id){
   if(!same(p)||identity(snapshot?.profile)!==identity(p)||!snapshot.profile.decks.some(d=>d.id===id))return null;
   return snapshot.words[id]||null;
 }
 async function saveDeck(p,id,list){
   if(!same(p))return;
   const normalized=cleanWords(list);if(!normalized.length)return;
   // A direct lesson can load before the delayed background task starts.
   if(task?.early){task.early.set(id,normalized);return}
   if(identity(snapshot?.profile)!==identity(p)||!snapshot.profile.decks.some(d=>d.id===id))return;
   snapshot.words[id]=normalized;snapshot.savedAt[id]=Date.now();await write(snapshot);publish(p);
 }
 function prepare(p,fetchWords){
   if(!supported()||!same(p)||!Array.isArray(p.decks)||navigator.onLine===false)return;
   const profile=profileCopy(p),signature=JSON.stringify(profile);
   if(task?.signature===signature)return;
   if(lastSync?.signature===signature&&snapshot&&Date.now()-lastSync.at<60000&&profile.decks.every(d=>!stale(snapshot,d.id)))return;
   const token=++epoch,active=()=>token===epoch&&same(p),pid=identity(p);
   state={...state,loading:true,total:p.decks.filter(d=>d.published).length};publish(p);
   const job={signature,early:new Map()};task=job;
   // Start after the interactive catalog is painted; one request at a time.
   setTimeout(async()=>{
     try{
       if(!active())return;
       const prior=await read();if(!active())return;
       const previous=identity(prior?.profile)===pid?prior:null;
       const oldDecks=new Map(previous?.profile.decks.map(d=>[d.id,d]));
       snapshot={profile,words:{},savedAt:{}};
       for(const d of profile.decks){
         if(job.early.has(d.id)){
           snapshot.words[d.id]=job.early.get(d.id);snapshot.savedAt[d.id]=Date.now();
         }else if(Array.isArray(previous?.words[d.id])&&previous.words[d.id].length){
           snapshot.words[d.id]=previous.words[d.id];
           const old=oldDecks.get(d.id);
           if(old&&old.name===d.name&&old.created_at===d.created_at&&old.added_at===d.added_at)
             snapshot.savedAt[d.id]=previous.savedAt?.[d.id]||0;
         }
       }
       const early=job.early.size;job.early=null;
       // Drop any revoked or hidden decks before taking the device offline.
       if(early||JSON.stringify(previous?.profile)!==signature)await write(snapshot);
       if(!active())return;publish(p);
       const reg=await worker();if(!active())return;
       state.ready=true;publish(p);
       // Prioritize missing material and avoid rewriting all the words for
       // each result. Keep the first, then checkpoint small batches.
       const queue=profile.decks.filter(d=>stale(snapshot,d.id)).sort((a,b)=>Number(!!snapshot.words[a.id])-Number(!!snapshot.words[b.id]));
       let pending=0,checkpoint=0,changed=!!early;
       for(const d of queue){
         if(!active()||navigator.onLine===false)break;
         if(!stale(snapshot,d.id))continue;
         const old=snapshot.words[d.id];
         try{
           const list=await fetchWords(d.id);if(!active())break;
           if(snapshot.words[d.id]!==old)continue;
           const normalized=cleanWords(list);
           if(normalized.length){snapshot.words[d.id]=normalized;snapshot.savedAt[d.id]=Date.now()}
           else{delete snapshot.words[d.id];delete snapshot.savedAt[d.id]}
           pending++;changed=true;
         }catch(e){
           if(!active())break;
           if(isDenied(e)){delete snapshot.words[d.id];delete snapshot.savedAt[d.id];pending++;checkpoint=0}
           if(isTransport(e))break;
         }
         if(pending>=4||(pending&&Date.now()-checkpoint>=1500)){
           await write(snapshot);if(!active())return;
           pending=0;checkpoint=Date.now();publish(p);
         }
       }
       if(active()&&pending){await write(snapshot);publish(p)}
       // Photos are optional. Only prepare images matched to this learner's cached words.
       if(changed&&active()&&navigator.onLine!==false&&Object.keys(snapshot.words).length){
         try{
           await B.loadAssets('bw-cards');if(!active())return;
           const urls=[...new Set(Object.values(snapshot.words).flatMap(list=>list.map(w=>window.BWPhotos?.lookup(w)?.src).filter(Boolean)))];
           if(urls.length)reg.active?.postMessage({type:'photos',urls});
         }catch{}
       }
     }catch{}finally{
       if(active()){state.loading=false;if(state.ready&&navigator.onLine!==false&&Object.keys(snapshot?.words||{}).length===state.total)lastSync={signature,at:Date.now()};publish(p)}
       if(task===job)task=null;
     }
   },350);
 }
 function info(p){
   const match=same(p)&&identity(snapshot?.profile)===identity(p);
   return {...state,ready:match&&state.ready,count:match?Object.keys(snapshot.words).length:0,total:p?.decks?.filter(d=>d.published).length||0};
 }
 window.addEventListener('storage',e=>{
   if((e.key==='bandwing-writing-identity-v1'||e.key===null)&&snapshot&&identity(snapshot.profile)!==identity(B.get())){
     epoch++;task=null;snapshot=null;lastSync=null;state={ready:false,loading:false,total:0,count:0};publish();
   }
 });
 return {restore,prepare,saveDeck,words,forget,info,isTransport,isDenied,supported};
})();
