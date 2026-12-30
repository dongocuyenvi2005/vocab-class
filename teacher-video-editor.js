'use strict';
// Teacher authoring only. Server RPCs independently require teacher membership.
window.BWVideoEditor=(()=>{
  const LIMIT=300,MAX_CUES=500,MAX_WORDS=60;
  const clone=v=>JSON.parse(JSON.stringify(v));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=v=>v===''||v===null||v===undefined?null:Number(v);
  const valid=v=>Number.isFinite(v);
  const round=v=>Math.round(v*1000)/1000;
  const format=v=>{if(!valid(v))return '—';const ms=Math.round(v*1000);return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');};
  const normalize=s=>String(s??'').trim().normalize('NFC').toLocaleLowerCase('en-US').replace(/\s+/g,' ');
  function youtubeId(input){
    const value=String(input??'').trim(),check=v=>/^[A-Za-z0-9_-]{11}$/.test(v||'')?v:null;
    if(check(value))return value;
    let url;
    try{url=new URL(value.includes('://')?value:'https://'+value);}catch{return null;}
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return null;
    const host=url.hostname.toLowerCase().replace(/^www\./,'');
    if(host==='youtu.be')return check(url.pathname.split('/')[1]);
    if(!['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host))return null;
    if(url.pathname==='/watch')return check(url.searchParams.get('v'));
    const match=url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)\/?$/);
    return match?check(match[1]):null;
  }
  function seconds(text){
    const s=String(text).trim().replace(',','.'),parts=s.split(':').map(Number);
    if(!/^\d{1,3}:\d{2}(?::\d{2})?\.\d{1,3}$/.test(s)||parts.some(n=>!valid(n))||parts.length<2)return null;
    if(parts[parts.length-1]>=60||(parts.length===3&&parts[1]>=60))return null;
    return round(parts.reduce((n,p)=>n*60+p,0));
  }
  function cleanCaption(s){return String(s??'').replace(/<[^>]*>/g,'').replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,c)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[c])).replace(/\s+/g,' ').trim();}
  function parseCaptions(raw){
    const value=String(raw??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
    if(!value)throw Error('Chưa có nội dung phụ đề.');
    if(value[0]==='['||value[0]==='{'){
      const parsed=JSON.parse(value),items=Array.isArray(parsed)?parsed:parsed?.cues;
      if(!Array.isArray(items))throw Error('JSON cần là mảng các dòng {start,end,en,vi}.');
      return {kind:'json',items:items.map(c=>({start:number(c.start),end:number(c.end),en:String(c.en??'').trim(),vi:String(c.vi??'').trim(),text:String(c.text??'').trim()}))};
    }
    const lines=value.split('\n'),items=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i].trim();
      if(/^NOTE(?:\s|$)|^STYLE$|^REGION$/.test(line)){
        while(i+1<lines.length&&lines[i+1].trim())i++;continue;
      }
      const m=line.match(/^(\S+)\s*-->\s*(\S+)(?:\s+.*)?$/);
      if(!m)continue;
      const start=seconds(m[1]),end=seconds(m[2]),texts=[];
      if(!valid(start)||!valid(end))throw Error('Mốc phụ đề không hợp lệ: '+line);
      while(i+1<lines.length&&lines[i+1].trim()&&!lines[i+1].includes('-->'))texts.push(lines[++i]);
      const caption=cleanCaption(texts.join(' '));if(!caption)continue;
      items.push({start,end,text:caption});
    }
    if(!items.length)throw Error('Không tìm thấy mốc thời gian SRT/VTT. Ví dụ: 00:00:01,000 --> 00:00:03,000');
    return {kind:'timed',items};
  }
  function validateTimes(items){
    if(!items.length)throw Error('Cần ít nhất một dòng phụ đề.');
    if(items.length>MAX_CUES)throw Error('Quá nhiều dòng phụ đề (tối đa '+MAX_CUES+').');
    items.forEach((c,i)=>{
      if(!valid(c.start)||!valid(c.end)||c.start<0||c.end<=c.start||c.end>LIMIT)throw Error('Dòng '+(i+1)+': mốc bắt đầu/kết thúc không hợp lệ (0–'+LIMIT+' giây).');
      if(i&&items[i-1].end>c.start)throw Error('Dòng '+(i+1)+': mốc thời gian bị chồng hoặc chưa sắp xếp đúng.');
    });
  }
  function importCaptions(parsed,mode,current=[]){
    const rows=parsed.items.slice().sort((a,b)=>(a.start??-1)-(b.start??-1));validateTimes(rows);
    if(mode==='vi'){
      if(!current.length)throw Error('Hãy thêm phụ đề tiếng Anh trước.');
      const used=new Set(),mapped=clone(current);let matched=0;
      mapped.forEach(c=>{
        let best=null,bestScore=0;
        rows.forEach((v,i)=>{
          if(used.has(i))return;
          const overlap=Math.min(v.end,c.end)-Math.max(v.start,c.start);
          const ratio=overlap/Math.max(v.end-v.start,c.end-c.start);
          const near=Math.abs(c.start-v.start)<=.35&&Math.abs(c.end-v.end)<=.35;
          const score=near?2+Math.max(ratio,0):ratio>=.7?ratio:0;
          if(score>bestScore){best={v,i};bestScore=score;}
        });
        if(best){
          const text=(best.v.vi||best.v.text||best.v.en||'').trim();
          if(text){c.vi=text;matched++;used.add(best.i);}
        }
      });
      return {cues:mapped,matched,unmatched:mapped.length-matched,unused:rows.length-used.size};
    }
    const bilingual=mode==='both';
    if(bilingual&&parsed.kind!=='json')throw Error('Nhập song ngữ cần JSON gồm start, end, en, vi. Với SRT/VTT, nhập tiếng Anh rồi tiếng Việt.');
    const cues=rows.map((c,i)=>{
      const en=(c.en||c.text||'').trim(),vi=bilingual?(c.vi||'').trim():'';
      if(!en)throw Error('Dòng '+(i+1)+' chưa có lời thoại tiếng Anh.');
      return {start:c.start,end:c.end,en,vi,term:null};
    });
    return {cues};
  }
  function toDraft(lesson){
    if(!lesson)return {id:null,version:null,link:'',title:'',duration:null,verifiedText:false,verifiedTiming:false,cues:[]};
    return {id:lesson.id,version:lesson.version,link:lesson.youtubeId??lesson.id,title:lesson.title,duration:number(lesson.duration),
      verifiedText:lesson.transcriptVerified===true,verifiedTiming:lesson.timingVerified===true,cues:lesson.cues.map(c=>{
        const w=Number.isInteger(c.word)?lesson.words[c.word]:null;
        return {en:c.en,vi:c.vi,start:c.start,end:c.end,term:w?{en:w.en,vi:w.vi,ipa:w.ipa,note:w.note??'',start:c.wordStart??null,end:c.wordEnd??null}:null};
      })};
  }
  function serialize(draft){
    const source=youtubeId(draft.link),title=draft.title.trim(),duration=number(draft.duration);
    if(!source)throw Error('Link hoặc ID YouTube không hợp lệ.');
    if(!title||title.length>180)throw Error('Nhập tiêu đề video (tối đa 180 ký tự).');
    if(!valid(duration)||duration<1||duration>LIMIT)throw Error('Nhập thời lượng video từ 1 đến '+LIMIT+' giây.');
    validateTimes(draft.cues);
    if(draft.cues.at(-1).end>duration)throw Error('Mốc phụ đề cuối vượt quá thời lượng video.');
    const words=[],cues=[],terms=new Set(),meanings=new Set();
    draft.cues.forEach((c,i)=>{
      const en=String(c.en??'').trim(),vi=String(c.vi??'').trim();
      if(!en||!vi)throw Error('Dòng '+(i+1)+' cần đủ phụ đề Anh và Việt.');
      if(en.length>1000||vi.length>1000)throw Error('Dòng '+(i+1)+' quá dài; hãy tách dòng.');
      const cue={start:c.start,end:c.end,en,vi};
      if(c.term){
        const t=c.term,term=String(t.en??'').trim(),meaning=String(t.vi??'').trim(),ipa=String(t.ipa??'').trim(),note=String(t.note??'').trim();
        if(!term||!meaning||!ipa)throw Error('Điền từ, IPA và nghĩa cho dòng '+(i+1)+'.');
        if(term.length>150||meaning.length>300||ipa.length>200||note.length>1000)throw Error('Dữ liệu từ ở dòng '+(i+1)+' quá dài.');
        if(!en.toLowerCase().includes(term.toLowerCase()))throw Error('Từ "'+term+'" không nằm nguyên văn trong dòng '+(i+1)+'.');
        if(terms.has(normalize(term))||meanings.has(normalize(meaning)))throw Error('Từ hoặc phương án tiếng Việt bị trùng ở dòng '+(i+1)+'.');
        if(!valid(t.start)||!valid(t.end)||t.start<c.start||t.end>c.end||t.end<=t.start)throw Error('Dòng '+(i+1)+': căn mốc bắt đầu/kết thúc từ bên trong dòng phụ đề.');
        terms.add(normalize(term));meanings.add(normalize(meaning));
        cue.word=words.length;cue.wordStart=t.start;cue.wordEnd=t.end;words.push({en:term,vi:meaning,ipa,note});
      }
      cues.push(cue);
    });
    if(words.length<2||words.length>MAX_WORDS)throw Error('Chọn từ 2 đến '+MAX_WORDS+' từ/cụm từ để tạo quiz.');
    if(!draft.verifiedText||!draft.verifiedTiming)throw Error('Xác nhận đã đối chiếu phụ đề và mốc dừng với video.');
    return {id:draft.id??source,youtubeId:source,title,duration,words,cues,transcriptVerified:true,timingVerified:true,transcriptSource:'Teacher supplied and verified',timingSource:'Teacher manually verified'};
  }
  let apiPromise=null;
  function youtube(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{
      const prev=window.onYouTubeIframeAPIReady,script=document.createElement('script');
      let settled=false;const timer=setTimeout(()=>finish(Error('YouTube tải quá lâu. Vui lòng thử lại.')),18000);
      function finish(error){
        if(settled)return;settled=true;clearTimeout(timer);
        if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=prev;
        if(error){script.remove();apiPromise=null;reject(error);}else resolve(window.YT);
      }
      function ready(){finish();if(typeof prev==='function')prev();}
      window.onYouTubeIframeAPIReady=ready;script.onerror=()=>finish(Error('Không thể tải trình phát.'));
      script.async=true;script.src='https://www.youtube.com/iframe_api';document.head.append(script);
    });
    return apiPromise;
  }
  function mount(db,app,note){
    let lessons=[],draft=null,selected=-1,dirty=false,busy=false,player=null,playerReady=false,playerId=null,playLimit=null,playingTerm=null,clock=null,loadSerial=0,closed=false,observedDuration=null,pendingSeek=null,loadError=null;
    const $=s=>app.querySelector(s),alive=()=>!closed&&app.isConnected;
    const message=(text='',error=false)=>{
      const n=$('[data-ve-msg]');if(n){n.hidden=!text;n.textContent=text;n.classList.toggle('ve-error',error);n.scrollIntoView?.({block:'nearest'});}
      else note?.(text,error);
    };
    function changed(kind='content'){
      if(!draft)return;dirty=true;
      if(kind==='content'){draft.verifiedText=false;draft.verifiedTiming=false;}
      else if(kind==='time')draft.verifiedTiming=false;
      updateStatus();
    }
    function cleanupPlayer(){
      loadSerial++;clearInterval(clock);clock=null;playerReady=false;playerId=null;playLimit=null;playingTerm=null;pendingSeek=null;observedDuration=null;loadError=null;
      if(player){try{player.destroy();}catch{} player=null;}
    }
    function confirmLeave(){return !dirty||window.confirm('Thay đổi chưa được công bố. Bạn muốn rời bản chỉnh sửa?');}
    const beforeUnload=e=>{if(dirty){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',beforeUnload);
    window.addEventListener('pagehide',()=>{closed=true;cleanupPlayer();window.removeEventListener('beforeunload',beforeUnload);},{once:true});
    function setList(){
      cleanupPlayer();draft=null;selected=-1;dirty=false;
      app.innerHTML='<div class="ve"><header class="ve-head"><div><h1>Quản lý video</h1><p>Thêm bài học từ vựng qua video cho tất cả các lớp.</p></div><button type="button" class="primary" data-ve="new">+ Thêm video</button></header><p class="ve-message" data-ve-msg role="status" hidden></p><div class="ve-list">'+lessons.map((l,i)=>{
        const source=youtubeId(l.youtubeId??l.id);
        return '<button type="button" class="ve-card" data-ve="edit" data-i="'+i+'"><span class="ve-cover">'+(source?'<img src="https://i.ytimg.com/vi/'+source+'/mqdefault.jpg" alt="" loading="lazy" onerror="this.hidden=true">':'')+'<span class="ve-play">▶</span></span><span class="ve-card-info"><span class="ve-card-index">Video '+String(i+1).padStart(2,'0')+'</span><strong>'+esc(l.title)+'</strong><span class="ve-meta">'+(l.words?.length??0)+' từ · '+(l.cues?.length??0)+' dòng phụ đề</span><span class="ve-edit-link">Chỉnh sửa →</span></span></button>';
      }).join('')+(lessons.length?'':'<div class="ve-blank">Chưa có video nào. Bấm “Thêm video” để tạo bài đầu tiên.</div>')+'</div></div>';
    }
    function edit(index){
      if(!confirmLeave())return;cleanupPlayer();
      draft=toDraft(index<0?null:lessons[index]);selected=draft.cues.length?0:-1;dirty=false;
      renderEditor();
      if(draft.id)void loadVideo();
    }
    function renderEditor(){
      app.innerHTML='<div class="ve"><header class="ve-head ve-editor-head"><div><button type="button" class="ve-back" data-ve="back">← Danh sách video</button><h1>'+(draft.id?'Chỉnh sửa bài học':'Thêm video mới')+'</h1><p>'+ (draft.id?'Chỉnh sửa áp dụng mọi lớp; điểm quiz cũ được giữ, lượt đang học dở sẽ bắt đầu theo bản mới.':'Video được công bố cho tất cả các lớp sau khi anh hoàn tất nội dung.')+'</p></div><div class="ve-head-actions"><span data-ve-dirty class="ve-meta"></span><button type="button" class="primary" data-ve="publish">Lưu &amp; công bố</button></div></header>'+
      '<p class="ve-message" data-ve-msg role="status" hidden></p>'+
      '<section class="ve-panel ve-media"><div class="ve-preview"><div class="ve-video" data-ve-video><div data-ve-placeholder class="ve-video-placeholder">▶<small>Dán link YouTube để xem video</small></div></div><div class="ve-clock"><span>Đang ở <strong data-ve-clock>0:00.000</strong></span><span data-ve-video-status>Chưa tải video</span><button type="button" data-ve="return-detail">Về dòng đang chỉnh ↓</button></div><div class="ve-caption-preview" data-ve-caption><strong>Phụ đề Anh</strong><span>Phụ đề Việt</span></div><div class="ve-preview-word" data-ve-popup hidden></div></div>'+
      '<div class="ve-media-fields"><h2>Thông tin video</h2><label>Link YouTube <input data-ve-field="link" '+(draft.id?'readonly':'')+' value="'+esc(draft.link)+'" placeholder="https://www.youtube.com/watch?v=…"></label><button type="button" data-ve="load">Tải video</button><label>Tiêu đề <input data-ve-field="title" maxlength="180" value="'+esc(draft.title)+'" placeholder="Tên video"></label><label>Thời lượng video (giây) <input type="number" data-ve-field="duration" min="1" max="'+LIMIT+'" step=".001" value="'+esc(draft.duration??'')+'" placeholder="Tự điền khi tải video"></label><p class="ve-help">Tối đa 5 phút. Bandwing không tự lấy CC hoặc chép lời chỉ bằng link. Hãy nhập phụ đề đã có, nghe video và kiểm tra mốc thời gian.</p></div></section>'+
      '<section class="ve-panel ve-subtitles"><div class="ve-section-head"><div><h2>Phụ đề song ngữ</h2><p>Nhập phụ đề, chọn một dòng rồi bôi đen từ/collocation cần học.</p></div><button type="button" data-ve="add-cue">+ Thêm dòng</button></div>'+
      '<details class="ve-import"><summary>Nhập phụ đề từ SRT / VTT / JSON</summary><div class="ve-import-controls"><label>Dữ liệu nhập<select data-ve-import-mode><option value="en">Tiếng Anh (thay danh sách dòng)</option><option value="vi">Tiếng Việt (ghép theo mốc thời gian)</option><option value="both">Song ngữ JSON</option></select></label><label>Chọn tệp<input type="file" accept=".srt,.vtt,.json,.txt,text/plain,application/json" data-ve-import-file></label></div><textarea data-ve-import-text rows="5" placeholder="Dán nội dung SRT/VTT hoặc JSON: [{&quot;start&quot;:1,&quot;end&quot;:3,&quot;en&quot;:&quot;…&quot;,&quot;vi&quot;:&quot;…&quot;}]"></textarea><button type="button" data-ve="import">Nhập phụ đề</button><small>Nhập tiếng Anh trước, sau đó tiếng Việt; kiểm tra lại từng dòng được ghép. Có thể tự nhập bằng nút + Thêm dòng.</small></details>'+
      '<div class="ve-cue-layout"><div class="ve-timeline-wrap"><div class="ve-timeline-title"><strong data-ve-cue-count></strong><small data-ve-term-count></small></div><div class="ve-timeline" data-ve-timeline aria-label="Dòng phụ đề"></div></div><div class="ve-detail" data-ve-detail></div></div></section>'+
      '<section class="ve-panel ve-review"><div class="ve-section-head"><div><h2>Từ vựng đã chọn</h2><p>Quiz tự tạo từ 2 dạng dịch Anh ↔ Việt.</p></div><strong data-ve-quiz-count class="ve-pill">0 từ</strong></div><div data-ve-words></div><div class="ve-checks"><label><input type="checkbox" data-ve-confirm="verifiedText" '+(draft.verifiedText?'checked':'')+'> Tôi đã kiểm tra lời thoại tiếng Anh và bản dịch tiếng Việt khớp video.</label><label><input type="checkbox" data-ve-confirm="verifiedTiming" '+(draft.verifiedTiming?'checked':'')+'> Tôi đã nghe và căn mốc dừng ngay sau khi nhân vật nói xong từng từ/collocation.</label></div><div class="ve-publish-footer"><span class="ve-meta">Học sinh tất cả các lớp sẽ thấy bài sau khi công bố.</span><button type="button" class="primary" data-ve="publish">Lưu &amp; công bố</button></div></section></div>';
      renderTimeline();renderDetail();renderWords();updateStatus();
    }
    function renderTimeline(){
      if(!draft)return;const list=$('[data-ve-timeline]'),old=list?.scrollTop||0;
      if(!list)return;
      $('[data-ve-cue-count]').textContent=draft.cues.length+' dòng';
      $('[data-ve-term-count]').textContent=draft.cues.filter(c=>c.term).length+' đã chọn';
      list.innerHTML=draft.cues.length?draft.cues.map((c,i)=>'<button type="button" data-ve="select-cue" data-i="'+i+'" class="ve-cue'+(i===selected?' ve-active':'')+(c.term?' ve-cue-picked':'')+'"><small>'+String(i+1).padStart(2,'0')+' · '+format(c.start)+' – '+format(c.end)+'</small><strong>'+esc(c.en||'Chưa nhập tiếng Anh')+'</strong><span>'+esc(c.vi||'Chưa nhập tiếng Việt')+'</span>'+(c.term?'<em>'+esc(c.term.en||'Từ đang chỉnh')+'</em>':'')+'</button>').join(''):'<p class="ve-blank">Chưa có dòng phụ đề. Nhập tệp hoặc thêm dòng thủ công.</p>';
      list.scrollTop=old;
    }
    function timeField(label,scope,key,value){return '<label>'+label+'<span class="ve-time-control"><input type="number" step=".001" min="0" max="'+LIMIT+'" data-ve-'+scope+'-field="'+key+'" value="'+esc(value??'')+'"><button type="button" data-ve="capture" data-scope="'+scope+'" data-k="'+key+'" title="Lấy thời điểm đang phát">Lấy mốc</button></span></label>';}
    function renderDetail(){
      const detail=$('[data-ve-detail]'),c=draft?.cues[selected];if(!detail)return;
      if(!c){detail.innerHTML='<div class="ve-detail-empty">Chọn dòng phụ đề để biên tập nội dung và từ vựng.</div>';return;}
      detail.innerHTML='<div class="ve-detail-head"><h3>Dòng '+(selected+1)+'</h3><div><button type="button" data-ve="play-cue">▶ Phát dòng</button> <button type="button" class="ve-subtle" data-ve="delete-cue">Xóa dòng</button></div></div>'+
      '<div class="ve-transport"><strong data-ve-detail-clock>—</strong><button type="button" data-ve="toggle-play">▶ / ❚❚</button><button type="button" data-ve="shift-time" data-delta="-0.25">−0.25s</button><button type="button" data-ve="shift-time" data-delta="0.25">+0.25s</button><select data-ve-speed aria-label="Tốc độ phát"><option value="1">1×</option><option value="0.75">0.75×</option><option value="0.5">0.5×</option></select></div>'+
      '<div class="ve-two">'+timeField('Bắt đầu câu (giây)','cue','start',c.start)+timeField('Kết thúc câu (giây)','cue','end',c.end)+'</div>'+
      '<label>Tiếng Anh <textarea rows="3" maxlength="1000" data-ve-cue-field="en" placeholder="Nhập chính xác lời thoại">'+esc(c.en)+'</textarea></label><div class="ve-pick-row"><button type="button" class="ve-pick" data-ve="pick-term">+ Chọn phần bôi đen</button><button type="button" data-ve="split-cue" title="Tách tại con trỏ tiếng Anh và mốc thời gian phát">Tách dòng tại mốc</button></div>'+
      '<label>Tiếng Việt <textarea rows="2" maxlength="1000" data-ve-cue-field="vi" placeholder="Bản dịch tự nhiên, đúng ngữ cảnh">'+esc(c.vi)+'</textarea></label>'+
      '<div class="ve-term" data-ve-term-panel>'+(c.term?termPanel(c.term):'<p>Bôi đen từ/cụm từ trong ô tiếng Anh, rồi bấm “Chọn phần bôi đen”. Mỗi dòng có một điểm dừng; muốn chọn nhiều từ, hãy tách dòng.</p><button type="button" data-ve="empty-term">+ Nhập cụm từ thủ công</button>')+'</div>';
    }
    function termPanel(t){
      return '<div class="ve-detail-head"><h3>Từ/collocation đã chọn</h3><button type="button" class="ve-subtle" data-ve="remove-term">Bỏ từ</button></div>'+
      '<label>Từ/cụm từ trong câu <input data-ve-term-field="en" maxlength="150" value="'+esc(t.en)+'"></label><div class="ve-two"><label>Phiên âm IPA <input data-ve-term-field="ipa" maxlength="200" placeholder="/…/" value="'+esc(t.ipa)+'"></label><label>Nghĩa theo ngữ cảnh <input data-ve-term-field="vi" maxlength="300" placeholder="Nghĩa tiếng Việt" value="'+esc(t.vi)+'"></label></div><label>Giải thích thêm (không bắt buộc) <textarea rows="2" data-ve-term-field="note" maxlength="1000">'+esc(t.note)+'</textarea></label>'+
      '<div class="ve-two">'+timeField('Bắt đầu từ (giây)','term','start',t.start)+timeField('Dừng sau từ (giây)','term','end',t.end)+'</div><p class="ve-help">Phát dòng và bấm Lấy mốc ở sát đầu/cuối cụm từ; có thể chỉnh số trực tiếp tới phần nghìn giây.</p><button type="button" data-ve="preview-term">▶ Xem thử điểm dừng</button>';
    }
    function renderWords(){
      if(!draft)return;const panel=$('[data-ve-words]');if(!panel)return;
      const chosen=draft.cues.map((c,i)=>({...c,i})).filter(c=>c.term);
      $('[data-ve-quiz-count]').textContent=chosen.length+' từ · '+chosen.length+' câu';
      panel.innerHTML=chosen.length?'<div class="ve-wordlist">'+chosen.map(c=>'<button type="button" class="ve-wordrow" data-ve="jump-word" data-i="'+c.i+'"><span><strong lang="en">'+esc(c.term.en||'Chưa có từ')+'</strong><small>'+esc(c.term.ipa||'Chưa có IPA')+'</small></span><span>'+esc(c.term.vi||'Chưa có nghĩa')+'</span><time>'+format(c.term.end)+'</time><span class="ve-edit-link">Sửa</span></button>').join('')+'</div>':'<p class="ve-blank">Chưa chọn từ. Chọn ít nhất 2 từ/cụm từ thực sự đáng học.</p>';
    }
    function updateStatus(){
      if(!draft)return;
      const d=$('[data-ve-dirty]');if(d)d.textContent=dirty?'Có thay đổi chưa lưu':draft.id?'Bản '+draft.version:'Bản mới';
      app.querySelectorAll('[data-ve-confirm]').forEach(e=>e.checked=draft[e.dataset.veConfirm]);
      app.querySelectorAll('[data-ve="publish"]').forEach(b=>b.disabled=busy);
    }
    function choose(i,scroll=false){
      if(i<0||i>=draft.cues.length)return;selected=i;renderTimeline();renderDetail();
      if(scroll)$('[data-ve-detail]')?.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    function selectedCue(){if(!draft||selected<0||!draft.cues[selected])throw Error('Hãy chọn một dòng phụ đề trước.');return draft.cues[selected];}
    function actualTime(pause=false){
      if(!playerReady||!player)throw Error('Hãy tải và phát video trước khi lấy mốc.');
      const position=number(player.getCurrentTime());
      if(!valid(position))throw Error('Chưa đọc được thời điểm phát.');
      if(pause){player.pauseVideo();playLimit=null;playingTerm=null;pendingSeek=null;}
      return round(position);
    }
    function captionAt(t){
      const c=draft?.cues.find(row=>valid(row.start)&&valid(row.end)&&row.start<=t&&t<row.end);const target=$('[data-ve-caption]');
      if(!target)return;const en=c?.en||'—',vi=c?.vi||'—';
      if(target.dataset.en===en&&target.dataset.vi===vi)return;
      target.dataset.en=en;target.dataset.vi=vi;target.innerHTML='<strong lang="en">'+esc(en)+'</strong><span lang="vi">'+esc(vi)+'</span>';
    }
    function hidePopup(){const p=$('[data-ve-popup]');if(p)p.hidden=true;}
    function showPopup(t){const p=$('[data-ve-popup]');if(!p)return;p.hidden=false;p.innerHTML='<strong lang="en">'+esc(t.en)+'</strong><span>'+esc(t.ipa)+'</span><b>'+esc(t.vi)+'</b>'+(t.note?'<small>'+esc(t.note)+'</small>':'')+'<button type="button" data-ve="continue-preview">Xem tiếp →</button>';}
    function updateClock(){
      if(!playerReady||!alive()||!draft)return;
      try{
        const t=actualTime(),status=$('[data-ve-clock]');if(status)status.textContent=format(t);const dc=$('[data-ve-detail-clock]');if(dc)dc.textContent=format(t);
        const duration=number(player.getDuration());if(valid(duration)&&duration>0){
          observedDuration=duration;
          if(duration>LIMIT){const s=$('[data-ve-video-status]');if(s)s.textContent='Video dài hơn 5 phút.';}
          else if(draft.duration==null){
            draft.duration=duration;
            const f=$('[data-ve-field="duration"]');if(f&&document.activeElement!==f)f.value=draft.duration;changed('meta');
          }
        }
        captionAt(t);
        if(pendingSeek){if(Math.abs(t-pendingSeek.start)<=.6||(t>=pendingSeek.start&&t<playLimit))pendingSeek=null;else if(Date.now()-pendingSeek.when>5000){pendingSeek=null;playLimit=null;playingTerm=null;player.pauseVideo();message('YouTube chưa tới đúng mốc; hãy thử phát lại.',true);return;}else return;}
        if(playLimit!==null&&t>=playLimit){player.pauseVideo();const term=playingTerm;playLimit=null;playingTerm=null;if(term)showPopup(term);}
      }catch{}
    }
    function previewRange(start,end,term=null){
      if(!playerReady||!player)throw Error('Tải video trước khi xem thử.');
      if(!valid(start)||!valid(end)||start<0||end<=start)throw Error('Hãy nhập mốc bắt đầu và kết thúc hợp lệ.');
      hidePopup();playLimit=end;playingTerm=term;pendingSeek={start,when:Date.now()};player.seekTo(start,true);player.playVideo();
    }
    async function loadVideo(){
      const id=youtubeId(draft?.link);if(!id){message('Link YouTube không hợp lệ.',true);return;}
      if(draft.id&&id!==youtubeId(lessons.find(l=>l.id===draft.id)?.youtubeId??draft.id)){message('Không thể thay nguồn YouTube của bài đã công bố.',true);return;}
      if(playerReady&&playerId===id)return;
      cleanupPlayer();const token=loadSerial;const container=$('[data-ve-video]'),state=$('[data-ve-video-status]');
      if(!container)return;
      state.textContent='Đang tải…';container.innerHTML='<div class="ve-video-placeholder">Đang kết nối YouTube…</div>';
      try{
        const YT=await youtube();if(token!==loadSerial||!alive()||!draft||!container.isConnected)return;
        const node=document.createElement('div');container.replaceChildren(node);
        playerId=id;
        player=new YT.Player(node,{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,origin:location.origin,rel:0},events:{
          onReady:e=>{
            if(token!==loadSerial||!alive()||!draft)return;player=e.target;playerReady=true;state.textContent='Đã tải';try{const title=player.getVideoData()?.title;if(title&&!draft.title){draft.title=String(title).slice(0,180);const f=$('[data-ve-field="title"]');if(f)f.value=draft.title;changed('meta');}}catch{}updateClock();clock=setInterval(updateClock,80);
          },
          onError:e=>{if(token!==loadSerial||!alive())return;playerReady=false;loadError=e.data;clearInterval(clock);state.textContent='Không phát được video (mã '+e.data+').';message('YouTube không phát video nhúng này. Hãy kiểm tra quyền nhúng và video nguồn.',true);}
        }});
      }catch(e){if(token===loadSerial&&alive()){state.textContent='Lỗi tải video';message(e.message||String(e),true);}}
    }
    function addCue(){
      if(draft.cues.length>=MAX_CUES)throw Error('Đã đạt số dòng tối đa.');
      const index=selected>=0?selected+1:draft.cues.length,last=draft.cues[index-1],start=valid(last?.end)?last.end:0;
      draft.cues.splice(index,0,{start,end:null,en:'',vi:'',term:null});changed();choose(index,true);
    }
    function splitCue(){
      const c=selectedCue(),t=actualTime(true),enInput=$('[data-ve-cue-field="en"]'),viInput=$('[data-ve-cue-field="vi"]'),cut=enInput.selectionStart;
      const first=c.en.slice(0,cut).trim(),second=c.en.slice(cut).trim();
      if(!valid(c.start)||!valid(c.end)||t<=c.start||t>=c.end||!first||!second)throw Error('Đặt con trỏ giữa câu tiếng Anh, sau đó đưa video tới đúng mốc tách bên trong thời gian dòng.');
      if(c.term&&(!valid(c.term.start)||!valid(c.term.end)||c.term.start<t&&c.term.end>t))throw Error('Điểm tách cắt qua thời gian từ đã chọn. Chỉnh lại mốc hoặc bỏ từ trước.');
      if(c.term&&!((c.term.end<=t&&first.toLowerCase().includes(c.term.en.toLowerCase()))||(c.term.start>=t&&second.toLowerCase().includes(c.term.en.toLowerCase()))))throw Error('Từ đã chọn không nằm trọn trong nửa dòng tương ứng.');
      const cutVi=viInput.selectionStart,splitVi=cutVi>0&&cutVi<c.vi.length;
      const a={start:c.start,end:t,en:first,vi:splitVi?c.vi.slice(0,cutVi).trim():'',term:c.term&&c.term.end<=t?c.term:null};
      const b={start:t,end:c.end,en:second,vi:splitVi?c.vi.slice(cutVi).trim():'',term:c.term&&c.term.start>=t?c.term:null};
      // Keep the original translation visible for convenient editing if no explicit VN split was placed.
      if(!splitVi)a.vi=c.vi;
      draft.cues.splice(selected,1,a,b);changed();choose(selected+1,true);renderWords();message('Đã tách dòng. Kiểm tra lại bản dịch tiếng Việt ở hai phần.');
    }
    function pickTerm(manual=false){
      const c=selectedCue(),input=$('[data-ve-cue-field="en"]');
      const text=manual?'':c.en.slice(input.selectionStart,input.selectionEnd).trim();
      if(!manual&&!text)throw Error('Hãy bôi đen từ/cụm từ tiếng Anh trong ô lời thoại trước.');if(text&&c.en.toLowerCase().indexOf(text.toLowerCase())!==input.selectionStart+c.en.slice(input.selectionStart,input.selectionEnd).search(/\S/))throw Error('Cụm này xuất hiện nhiều lần trong dòng. Hãy tách dòng để chọn đúng lần xuất hiện.');
      if(c.term&&!window.confirm('Thay từ đã chọn ở dòng này?'))return;
      c.term={en:text,vi:'',ipa:'',note:'',start:null,end:null};changed('time');renderDetail();renderTimeline();renderWords();$('[data-ve-term-field="en"]')?.focus();
    }
    function importAction(){
      const raw=$('[data-ve-import-text]').value,mode=$('[data-ve-import-mode]').value;
      const res=importCaptions(parseCaptions(raw),mode,draft.cues);
      if(mode!=='vi'&&draft.cues.length&&!window.confirm('Thay toàn bộ phụ đề hiện tại trong bản chỉnh sửa và bỏ các từ đã chọn?'))return;
      draft.cues=res.cues;selected=draft.cues.length?0:-1;changed();renderTimeline();renderDetail();renderWords();
      message(mode==='vi'?'Đã ghép '+res.matched+' dòng; '+res.unmatched+' dòng cần kiểm tra/nhập tay, '+res.unused+' dòng nguồn chưa dùng.':'Đã nhập '+res.cues.length+' dòng phụ đề.');
    }
    async function publish(){
      if(busy||!draft)return;
      let payload;try{if(draft.id&&!dirty)throw Error('Chưa có thay đổi để công bố.');if(valid(observedDuration)&&observedDuration>LIMIT)throw Error('Video dài hơn 5 phút. Hãy chọn video ngắn hơn.');if(valid(observedDuration)&&valid(draft.duration)&&Math.abs(draft.duration-observedDuration)>1)throw Error('Thời lượng đã nhập không khớp video. Thời lượng thực: '+observedDuration.toFixed(3)+' giây.');if(!draft.id&&[100,101,150].includes(loadError))throw Error('Video nguồn không tồn tại hoặc không cho phép nhúng. Hãy chọn video khác.');if(!draft.id&&(!playerReady||!valid(observedDuration)||observedDuration<1))throw Error('Tải và phát video để kiểm tra nguồn và thời lượng trước khi công bố.');payload=serialize(draft);}catch(e){message(e.message,true);return;}
      if(!window.confirm((draft.id?'Công bố phiên bản mới cho tất cả lớp? Điểm quiz cũ vẫn được lưu; lượt đang học dở sẽ bắt đầu theo bản mới.':'Công bố video mới cho tất cả các lớp?')))return;
      busy=true;updateStatus();message('Đang lưu…');
      const expected=draft.version;
      try{
        const result=await BWClass.rpc(db,'bw_vocab_video_teacher_save',{p_lesson:payload,p_expected_version:expected});
        if(!alive())return;
        if(!result||!Array.isArray(result.lessons)||!result.lesson)throw Error('Phản hồi máy chủ không đúng định dạng.');
        lessons=result.lessons;dirty=false;setList();message('Đã công bố “'+result.lesson.title+'”.');
      }catch(e){message(e.message||String(e),true);}finally{busy=false;updateStatus();}
    }
    app.addEventListener('mousedown',e=>{if(e.target.closest?.('[data-ve="pick-term"]'))e.preventDefault();});
    app.addEventListener('input',e=>{
      if(!draft)return;const el=e.target,k=el.dataset.veField,ck=el.dataset.veCueField,tk=el.dataset.veTermField;
      if(k){draft[k]=k==='duration'?number(el.value):el.value;if(k==='link'){if(playerId&&youtubeId(el.value)!==playerId){cleanupPlayer();const video=$('[data-ve-video]');if(video)video.innerHTML='<div class="ve-video-placeholder">▶<small>Tải video nguồn mới</small></div>';}draft.duration=null;const f=$('[data-ve-field="duration"]');if(f)f.value='';changed();}else changed(k==='duration'?'time':'meta');return;}
      const c=draft.cues[selected];if(!c)return;
      if(ck){c[ck]=['start','end'].includes(ck)?number(el.value):el.value;changed(['start','end'].includes(ck)?'time':'content');renderTimeline();return;}
      if(tk&&c.term){c.term[tk]=['start','end'].includes(tk)?number(el.value):el.value;changed(tk==='en'||tk==='start'||tk==='end'?'time':'meta');renderTimeline();renderWords();}
    });
    app.addEventListener('change',async e=>{
      if(!draft)return;const el=e.target;
      if(el.dataset.veConfirm){draft[el.dataset.veConfirm]=el.checked;dirty=true;updateStatus();}
      if(el.hasAttribute('data-ve-speed')){try{if(!playerReady)throw Error('Tải video để đổi tốc độ.');player.setPlaybackRate(Number(el.value));}catch(err){message(err.message||String(err),true);}}
      if(el.hasAttribute('data-ve-import-file')&&el.files?.[0]){
        try{if(el.files[0].size>2_000_000)throw Error('Tệp phụ đề quá lớn (tối đa 2 MB).');const text=await el.files[0].text();const input=$('[data-ve-import-text]');if(input)input.value=text;}
        catch(err){message(err.message||String(err),true);}
      }
    });
    app.addEventListener('click',async e=>{
      const b=e.target.closest('[data-ve]');if(!b||b.disabled)return;const action=b.dataset.ve;
      try{
        if(action==='new'){edit(-1);return;}if(action==='edit'){edit(Number(b.dataset.i));return;}
        if(action==='back'){if(!busy&&confirmLeave())setList();return;}if(!draft||busy)return;
        if(action==='publish'){void publish();return;}if(action==='load'){void loadVideo();return;}
        if(action==='return-detail'){ $('[data-ve-detail]')?.scrollIntoView({block:'center',behavior:'smooth'});return;}
        if(action==='toggle-play'){const t=actualTime();if(player.getPlayerState()===1){player.pauseVideo();playLimit=null;playingTerm=null;pendingSeek=null;}else{hidePopup();player.playVideo();}return;}
        if(action==='shift-time'){const t=actualTime(true);player.seekTo(Math.max(0,Math.min(observedDuration||draft.duration||LIMIT,t+Number(b.dataset.delta))),true);hidePopup();return;}
        if(action==='select-cue'||action==='jump-word'){choose(Number(b.dataset.i),action==='jump-word');return;}
        if(action==='add-cue'){addCue();return;}
        if(action==='import'){importAction();return;}
        if(action==='delete-cue'){const c=selectedCue();if(c.term&&!window.confirm('Xóa dòng và từ đã chọn khỏi bản chỉnh sửa?'))return;draft.cues.splice(selected,1);selected=Math.min(selected,draft.cues.length-1);changed();renderTimeline();renderDetail();renderWords();return;}
        if(action==='pick-term'||action==='empty-term'){pickTerm(action==='empty-term');return;}
        if(action==='remove-term'){selectedCue().term=null;changed('time');renderDetail();renderTimeline();renderWords();return;}
        if(action==='split-cue'){splitCue();return;}
        if(action==='capture'){
          const c=selectedCue(),t=actualTime(true),scope=b.dataset.scope,k=b.dataset.k,target=scope==='term'?c.term:c;
          if(!target)throw Error('Chọn từ trước.');target[k]=t;const field=$('[data-ve-'+scope+'-field="'+k+'"]');if(field)field.value=t;changed('time');renderTimeline();renderWords();return;
        }
        if(action==='play-cue'){const c=selectedCue();previewRange(c.start,c.end);return;}
        if(action==='preview-term'){const c=selectedCue();if(!c.term||!valid(c.term.end)||c.term.end>c.end||c.term.end<=c.start)throw Error('Nhập mốc kết thúc từ bên trong dòng.');previewRange(c.start,c.term.end,c.term);$('[data-ve-video]')?.scrollIntoView({block:'center',behavior:'smooth'});return;}
        if(action==='continue-preview'){hidePopup();player?.playVideo();}
      }catch(err){message(err.message||String(err),true);}
    });
    app.innerHTML='<div class="ve"><h1>Quản lý video</h1><p class="ve-message" data-ve-msg role="status">Đang tải danh sách video…</p></div>';
    return BWClass.rpc(db,'bw_vocab_video_teacher_catalog',{}).then(result=>{
      if(!alive())return;if(!result||!Array.isArray(result.lessons))throw Error('Dữ liệu video không đúng định dạng.');
      lessons=result.lessons;setList();
    }).catch(e=>message(e.message||String(e),true));
  }
  return {mount,youtubeId,seconds,parseCaptions,importCaptions,toDraft,serialize,format};
})();
