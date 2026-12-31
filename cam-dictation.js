'use strict';
// Standalone Part practice uses the existing Cambridge player and keyboard
// controls. The optional practice cursor never enters the graded course.
window.BWCamDrill=(()=>{
 const {esc}=BWClass;
 function mount(ctx,a,part,data){
  const {app,teacher,profile,run,head,btn,bind,request,copy}=ctx;
  const get=id=>app.querySelector('#'+id);
  const title=a.title.replace('Cambridge IELTS ','CAM ')+' · Part '+(part+1);
  const subject=a.sections[part].title;
  let closed=false,dispose;
  function stop(){dispose?.();dispose=null}
  const back=()=>{get('lis-dictation-player')?.pause();ctx.back()};
  const header=()=>head('Dictation',title+' · '+subject,btn('lis-back','← Danh sách')+(teacher?btn('drill-copy','Sao chép link',true):''));
  function report(roster,total){
   const rows=roster.map(r=>{
    const status=r.attempt==null?'Chưa học':r.done===total?'✓ Đã xong':'Đang học';
    return '<tr><td>'+esc(r.name)+'</td><td>'+status+'</td><td>'+(r.done||0)+'/'+total+'</td><td>'+(r.attempt||0)+'</td></tr>';
   }).join('');
   return '<section class="w-panel drill-report"><h2>Tiến độ tự luyện</h2>'+
    (rows?'<div class="tablewrap"><table class="wr-table"><thead><tr><th>Học sinh</th><th>Trạng thái</th><th>Đã chép</th><th>Lượt</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>Chưa có học sinh trong lớp.</p>')+'</section>';
  }
  function set(html){
   if(closed)return;
   app.innerHTML=html+(teacher?report(data.roster,data.lines.length):'');
   bind('lis-back',back);bind('drill-copy',copy);
   window.scrollTo(0,0);
  }
  function start(preview=teacher){
   if(closed)return;
   stop();
   const {audio,lines,edition,attempt}=data;
   const done=teacher?lines.length:data.done;
   if(!BWCambridge.playerHTML({audio})||!lines.length||!Number.isInteger(done)||done<0||done>lines.length||
      !lines.every(([from,to,text],i)=>Number.isFinite(from)&&Number.isFinite(to)&&from>=0&&from<to&&(i>=done||typeof text==='string'&&text.trim()))){
    throw Error('Dữ liệu đoạn nghe chưa đầy đủ.');
   }
   const key=teacher?null:['bw-cam-dictation',profile.class_id,profile.roster_id,a.id,part,edition,attempt].join(':');
   const send=(action,index,text)=>request(action,{edition,attempt,index,text});
   function finish(){
    set(header()+'<section class="w-panel lis-dictation-finish cam-drill"><h2>✓ Hoàn thành Dictation</h2>'+
     '<p>Em đã chép đúng '+lines.length+'/'+lines.length+' câu trong Part '+(part+1)+'.</p><div class="w-actions">'+
     btn('drill-review','Nghe lại')+btn('drill-repeat','Luyện lại')+btn('drill-home','Chọn Part khác',true)+'</div></section>');
    bind('drill-home',back);bind('drill-review',()=>start(true));
    bind('drill-repeat',()=>run(async()=>{data=await request('repeat',{edition,attempt});start(false)}));
   }
   const drill={
    lines,done,preview,finish,key,
    spelling:index=>teacher?data.spellingByLine?.[index]:!preview&&index===drill.done?data.spelling:null,
    translation:index=>data.translations?.[index],
    progress:()=>preview?(teacher?'Giáo viên · Nghe thử':'Nghe lại bài đã hoàn thành'):'Đã chép '+drill.done+'/'+lines.length+' câu · Lượt '+attempt,
    draft(){
     let draft;
     if(!preview)try{draft=JSON.parse(localStorage.getItem(key))}catch{}
     return {answers:lines.slice(0,drill.done).map(v=>v[2]),text:draft?.index===drill.done?draft.text:''};
    },
    save(index,text){try{localStorage.setItem(key,JSON.stringify({index,text}))}catch{}},
    async hint(index,text){
     const h=await send('hint',index,text);
     return h.message?esc(h.message):'Từ thứ '+esc(h.word)+' · Chữ thứ '+esc(h.offset)+' <b class="bw-hint-word">'+esc(h.letter)+'</b>';
    },
    async check(index,text){
     const r=await send('check',index,text);
     if(r.correct){
      if(r.done!==index+1||!r.line)throw Error('Em tải lại để đồng bộ tiến độ nhé.');
      lines[index][2]=r.line;
      (data.translations??=[])[index]=r.translation;
      data.done=drill.done=r.done;
      data.spelling=r.spelling;
      try{localStorage.removeItem(key)}catch{}
     }
     return r;
    }
   };
   dispose=BWDictation({app,get,bind,set,head:header,btn,esc,run,back,live:()=>!closed,part:part+1,cambridge:true,drill,
    source:async()=>audio,invalidate(){}});
   if(preview&&!teacher){
    get('lis-back').textContent='← Kết quả';
    bind('lis-back',()=>{stop();finish()});
   }
  }
  start();
  const hide=()=>get('lis-dictation-player')?.pause();
  window.addEventListener('pagehide',hide);
  return ()=>{closed=true;stop();window.removeEventListener('pagehide',hide)};
 }
 return {mount};
})();
