'use strict';
window.BWListening=(()=>{
 const esc=window.BWClass.esc;

 const reading=new URLSearchParams(location.search).get('skill')==='reading';
 const skillName=reading?'Reading':'Listening',sectionName=reading?'Passage':'Part';
 const match=a=>reading?/^Vol 0[1-9] · ([^·]+) · Passage ([1-3]) · Q(\d+)–\d+ · (.+)$/.exec(a.title||''):/^Vol 0[1-9] · Test (\d+) · Part ([1-4])(?: · (.*))?$/.exec(a.title||'');
 const is=a=>!!match(a);
 const volume=a=>Number(a.title.split(' ')[1]);
 const topic=a=>match(a)?.[reading?4:3]||'';
 const part=a=>Number(match(a)?.[2]||1),offset=a=>reading?Number(match(a)?.[3]||1)-1:(part(a)-1)*10;
 const testLabel=a=>reading?match(a)[1]:'Test '+match(a)[1];
 const displayReport=(r,a)=>({...r,marks:(r?.marks||[]).map(m=>({...m,number:m.number+offset(a),group:m.group?m.group.split('–').map(n=>Number(n)+offset(a)).join('–'):null}))});
 const btn=(id,s,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+esc(s)+'</button>';

 // Original Vol 3 page coordinates (619 × 875 reference); no text or answer keys embedded.
 const inlineLayouts={"1-1":[{"crop":[90,100,532,455],"f":[[1,270,361,44],[2,292,408,39],[3,313,431,61]],"c":[],"g":[]},{"crop":[90,96,532,523],"f":[[4,240,245,61],[5,328,268,62],[6,293,315,56],[7,316,361,46],[8,361,408,62],[9,261,454,48],[10,405,499,54]],"c":[],"g":[]}],"1-2":[{"crop":[90,96,530,664],"f":[[11,265,529,64],[12,265,552,64],[13,265,575,64],[14,265,599,64],[15,265,622,64],[16,265,645,64]],"c":[],"g":[]},{"crop":[90,96,530,540],"f":[],"c":[],"g":[[[17,18],89,[198,221,244,267,290],320],[[19,20],89,[429,452,475,498,521],320]]}],"2-1":[{"crop":[55,94,543,728],"f":[[1,202,326,103],[2,202,350,103],[3,202,373,103],[4,254,458,102],[5,202,482,103],[6,229,567,96],[7,218,590,85],[8,235,613,93],[9,278,676,107],[10,265,699,109]],"c":[],"g":[]}],"2-2":[{"crop":[55,94,555,751],"f":[],"c":[[11,109,[224,247,270],417],[12,109,[317,340,363],417],[13,109,[408,432,455],417],[14,109,[501,524,547],417],[15,109,[594,617,640],417],[16,109,[686,710,733],417]],"g":[]},{"crop":[55,94,555,570],"f":[[17,285,458,42],[18,286,489,42],[19,286,520,42],[20,286,550,42]],"c":[],"g":[]}],"3-1":[{"crop":[30,76,550,748],"f":[[1,297,312,126],[2,297,367,132],[3,330,419,114],[4,297,447,88],[5,297,473,135],[6,315,499,139],[7,297,551,151],[8,297,632,151],[9,297,657,154],[10,312,712,148]],"c":[],"g":[]}],"3-2":[{"crop":[20,76,600,700],"f":[[11,211,310,60],[12,506,278,70],[13,61,375,102],[14,493,407,85],[15,91,472,82],[16,212,570,59],[17,212,636,59],[18,476,669,83]],"c":[],"g":[]},{"crop":[30,76,595,398],"f":[],"c":[[19,101,[189,220,251],480],[20,101,[314,345,376],480]],"g":[]}],"4-1":[{"crop":[30,76,610,551],"f":[[1,270,292,90],[2,462,309,98],[3,59,360,103],[4,443,377,95],[5,72,472,99],[6,343,456,73],[7,230,488,106],[8,230,504,101],[9,461,456,104],[10,492,472,99]],"c":[],"g":[]}],"4-2":[{"crop":[30,76,580,780],"f":[],"c":[[11,118,[182,198,214],444],[12,118,[261,277,293],444],[13,118,[340,356,371],444],[14,118,[418,434,450],444],[15,118,[497,513,528],444],[16,118,[576,591,607],444],[17,118,[654,670,685],444],[18,118,[733,749,765],444]],"g":[]},{"crop":[30,76,595,260],"f":[[19,286,198,113],[20,123,238,124]],"c":[],"g":[]}],"5-1":[{"crop":[75,76,540,605],"f":[],"c":[[1,118,[311,327,343],401],[2,118,[391,408,424],401],[3,118,[472,489,504],401],[4,118,[553,569,585],401]],"g":[]},{"crop":[75,65,540,524],"f":[[9,178,472,96],[10,185,505,96]],"c":[[5,119,[100,116,132],400],[6,119,[181,197,213],400],[7,119,[262,278,294],400],[8,119,[343,359,376],400]],"g":[]}],"5-2":[{"crop":[74,76,545,696],"f":[[11,235,209,59],[12,433,209,59],[13,327,239,62],[14,482,239,43],[15,235,274,60],[16,432,274,61]],"c":[[17,118,[405,421,437],410],[18,118,[485,501,517],410],[19,118,[566,582,599],410],[20,118,[647,663,680],410]],"g":[]}],"6-1":[{"crop":[76,76,545,732],"f":[[1,294,268,89],[2,411,292,69],[3,271,342,88],[4,292,414,80],[5,282,439,89],[6,271,462,89],[7,286,559,87],[8,289,632,89],[9,321,680,93],[10,328,705,94]],"c":[],"g":[]}],"6-2":[{"crop":[75,76,540,589],"f":[],"c":[[11,138,[246,262,278],384],[12,138,[344,360,376],384],[13,138,[440,456,473],384],[14,138,[537,553,569],384]],"g":[]},{"crop":[75,72,550,497],"f":[[15,426,356,38],[16,430,380,36],[17,430,404,36],[18,429,428,37],[19,428,452,37],[20,430,477,37]],"c":[],"g":[]}],"7-1":[{"crop":[77,72,550,644],"f":[[1,254,282,81],[2,355,307,81],[3,268,332,79],[4,229,358,79],[5,230,384,80],[6,224,486,76],[7,225,511,88],[8,231,536,86],[9,225,561,80],[10,265,587,80]],"c":[],"g":[]}],"7-2":[{"crop":[78,76,550,762],"f":[],"c":[[11,140,[248,270,292],392],[12,140,[367,389,410],392],[13,140,[486,508,529],392],[14,140,[593,615,637],392],[15,140,[702,723,745],392]],"g":[]},{"crop":[76,72,550,790],"f":[[16,326,642,43],[17,329,675,44],[18,330,708,43],[19,330,740,43],[20,326,771,43]],"c":[],"g":[]}],"8-1":[{"crop":[74,76,544,693],"f":[[1,236,300,69],[2,288,400,68],[3,306,424,70],[4,354,448,70],[5,309,496,68],[6,302,520,72],[7,373,545,70],[8,360,594,68],[9,295,618,68],[10,234,643,71]],"c":[],"g":[]}],"8-2":[{"crop":[77,76,545,415],"f":[[11,369,299,44],[12,369,323,43],[13,368,347,43],[14,367,372,45],[15,367,397,45]],"c":[],"g":[]},{"crop":[74,72,565,588],"f":[],"c":[[16,137,[181,197,213],408],[17,137,[270,287,303],408],[18,137,[359,376,392],408],[19,137,[448,465,481],408],[20,137,[537,554,570],408]],"g":[]}],"9-1":[{"crop":[77,71,552,813],"f":[[1,239,361,62],[2,147,433,56],[3,219,484,62],[4,219,510,64],[5,258,536,63],[6,218,626,64],[7,221,652,64],[8,217,678,63],[9,144,705,63],[10,190,730,62]],"c":[],"g":[]}],"9-2":[{"crop":[65,65,550,784],"f":[],"c":[[11,72,[201,232,264],458],[12,72,[327,358,389],458],[13,72,[452,483,515],458],[14,72,[578,609,640],458],[15,72,[703,735,766],458]],"g":[]},{"crop":[75,66,550,795],"f":[[16,177,591,42],[17,173,640,43],[18,199,689,41],[19,197,737,42],[20,145,786,43]],"c":[],"g":[]}],"10-1":[{"crop":[73,76,545,809],"f":[[1,120,254,57],[2,253,287,56],[3,155,384,56],[4,307,416,55],[5,231,513,57],[6,154,546,58],[7,194,611,55],[8,238,643,56],[9,233,676,55],[10,228,773,55]],"c":[],"g":[]}],"10-2":[{"crop":[75,76,560,675],"f":[],"c":[[11,140,[239,258,276],407],[12,140,[333,352,370],407],[13,140,[426,445,463],407],[14,140,[519,538,556],407],[15,140,[613,632,650],407]],"g":[]},{"crop":[75,76,565,627],"f":[[16,268,480,43],[17,269,513,42],[18,269,545,42],[19,269,577,42],[20,268,609,43]],"c":[],"g":[]}]};
 function inlinePaper(layout,questions,answers,imageUrls){
  const qi=n=>questions.findIndex(q=>q.number===n);
  const seen=new Set();
  const mark=n=>{const i=qi(n);if(i<0||seen.has(i))throw Error('Bố cục câu hỏi không khớp đề.');seen.add(i);return i};
  if(!layout||layout.length!==imageUrls.length||questions.length!==10)throw Error('Bố cục đề chưa sẵn sàng.');
  const html=layout.map(({crop,f,c,g},page)=>{
   const [l,t,r,b]=crop,w=r-l,h=b-t,pct=(n,k)=>(100*n/k).toFixed(5)+'%';
   const pos=(x,y,ww,hh)=>'left:'+pct(x-l,w)+';top:'+pct(y-t,h)+';width:'+pct(ww,w)+';height:'+pct(hh,h);
   const fields=[];
   for(const [n,x,y,ww] of f){
    const i=mark(n),q=questions[i],attrs=' class="lis-inline-field" id="lis-field-'+i+'" data-qa="'+i+'" aria-label="Câu '+n+'" style="'+pos(x,y,ww,16)+'"';
    const control=q.options.length?'<select'+attrs+'><option value="">—</option>'+q.options.map(v=>'<option value="'+esc(v)+'"'+(value===v||answers[i]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'<input type="text"'+attrs+' value="'+esc(answers[i])+'" maxlength="300" autocomplete="off" spellcheck="false" autocapitalize="off">';
    fields.push([n,control]);
   }
   const optionRows=(ns,x,ys,ww,group)=>{
    const ids=ns.map(mark),options=questions[ids[0]].options;
    if(options.length!==ys.length||ids.some(i=>questions[i].options.join('|')!==options.join('|')))throw Error('Phương án không khớp đề gốc.');
    const hh=Math.min(19,...ys.slice(1).map((y,j)=>y-ys[j]-1));
    fields.push([ns[0],options.map((v,j)=>'<button type="button" class="lis-inline-option'+(group?' lis-inline-multi':'')+'" '+(group?'data-group="'+ids.join(',')+'"':'data-qi="'+ids[0]+'"')+' data-val="'+esc(v)+'" aria-label="Câu '+ns.join('–')+', '+esc(v)+'" aria-pressed="'+ids.some(i=>answers[i]===v)+'" style="'+pos(x,ys[j],ww,hh)+'"></button>').join('')]);
   };
   for(const [n,x,ys,ww] of c)optionRows([n],x,ys,ww,false);
   for(const [ns,x,ys,ww] of g)optionRows(ns,x,ys,ww,true);
   return '<div class="lis-inline-scroll"><div class="lis-inline-sheet" style="aspect-ratio:'+w+'/'+h+';--lis-field-font:'+(100*11/w).toFixed(4)+'cqw;--lis-marker:'+(100*12/w).toFixed(4)+'cqw"><img draggable="false" src="'+esc(imageUrls[page])+'" alt="Đề gốc – trang '+(page+1)+'" style="left:'+pct(-l,w)+';top:'+pct(-t,h)+';width:'+pct(619,w)+';height:'+pct(875,h)+'">'+fields.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'</div></div>';
  }).join('');
  if(seen.size!==questions.length)throw Error('Thiếu vị trí trả lời trên đề.');
  return html;
 }
 // Structured text from the assigned unit. All content is escaped; only explicit
 // placeholders and known question metadata create interactive controls.
 const keyForms=m=>m.group?[String(m.expected||'—').replaceAll('|',' / ')]:String(m.expected||'—').split('|').map(s=>s.trim()).filter(Boolean);
 function evidenceScript(e){
  const terms=Array.isArray(e.focus)?e.focus.filter(v=>typeof v==='string'&&v.length):[];
  // Match literal substrings. Never parse transcript data as markup or a regular expression.
  return String(e.evidence||'').split('\n').map(line=>{
   const s=line.toLowerCase(),hits=[];
   for(const term of terms){
    const target=term.toLowerCase();
    for(let i=s.indexOf(target);i!==-1;i=s.indexOf(target,i+target.length)){
     if(!/[a-z0-9]/i.test(s[i-1]||'')&&!/[a-z0-9]/i.test(s[i+target.length]||''))hits.push([i,i+target.length]);
    }
   }
   let html='',pos=0;
   for(const [start,end] of hits.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
    if(start<pos)continue;
    html+=esc(line.slice(pos,start))+'<mark>'+esc(line.slice(start,end))+'</mark>';
    pos=end;
   }
   return '<span>'+html+esc(line.slice(pos))+'</span>';
  }).join('\n');
 }
 function clipTime(seconds){
  const n=Math.max(0,Math.round(seconds));
  return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
 }
 function mappingHtml(e){
  if(!e.maps?.length)return '';
  return '<div class="bw-pairs"><h4>Paraphrasing</h4><small>Câu hỏi ↔ '+(reading?'Bài đọc':'Bài nghe')+'</small>'+e.maps.map(([a,b,c])=>'<p><b>'+esc(a)+'</b> ↔ <strong>'+esc(b)+'</strong>'+(c?'<br><small>'+esc(c)+'</small>':'')+'</p>').join('')+'</div>';
 }

 function scriptContextHtml(e){
  const main='<blockquote class="lis-quote" lang="en">'+evidenceScript(e)+'</blockquote>';
  if(typeof e.script_context==='string'&&e.script_context.trim()){
   return '<h4>Script dẫn chứng mở rộng</h4><p class="lis-script-source">'+esc(e.context_source||'Transcript nguồn')+' · Có thêm các câu trước và sau; bản chép nguồn có thể còn lỗi nhận dạng và dài hơn audio dẫn chứng ngắn.</p>'+
    '<blockquote class="lis-quote lis-long-script" lang="en">'+evidenceScript({...e,evidence:e.script_context})+'</blockquote>'+
    '<details class="lis-core-quote"><summary>Trích đoạn trọng tâm của câu hỏi</summary>'+main+'</details>';
  }
  const extras=Array.isArray(e.context_nearby)?e.context_nearby.filter(x=>x?.evidence):[];
  return '<h4>Script dẫn chứng đã lưu</h4>'+main+'<p class="lis-script-source">Chưa đối chiếu được transcript đầy đủ. Các trích đoạn liền kề bên dưới không phải một bản chép liền mạch.</p>'+
    (extras.length?'<div class="lis-nearby"><h4>Ngữ cảnh liền kề</h4>'+extras.map(x=>'<section><small>Câu '+esc(x.number)+(x.clip&&Number.isFinite(x.clip.start)&&Number.isFinite(x.clip.end)?' · '+clipTime(x.clip.start)+'–'+clipTime(x.clip.end):'')+'</small><blockquote class="lis-quote" lang="en">'+esc(x.evidence)+'</blockquote></section>').join('')+'</div>':'');
 }
 function evidenceHtml(n,m,e){
  const [key,...aliases]=keyForms(m);
  const heading='<div class="lis-evidence-heading"><span>Câu '+n+' · '+(m.status==='correct'?'Đúng':m.status==='blank'?'Bỏ trống':'Sai')+'</span>'+
   '<p>Bài làm: '+esc(m.answer||'Bỏ trống')+'</p><h3>Đáp án'+(m.group?' nhóm '+esc(m.group):'')+': <strong>'+esc(key||'—')+'</strong></h3>'+
   (aliases.length?'<p class="lis-key-alias">Cũng chấp nhận '+aliases.map(v=>'<strong>'+esc(v)+'</strong>').join(', ')+'.</p>':'')+'</div>';
  if(!e)return heading+'<p>Chưa có dẫn chứng cho câu này.</p>';
  const c=e.clip,range=c&&Number.isFinite(c.start)&&Number.isFinite(c.end)
   ?'<p class="lis-clip-range">'+clipTime(c.start)+' – '+clipTime(c.end)+' · '+Math.round(c.end-c.start)+' giây trong bài nghe</p>':'';
  return heading+'<div class="lis-evidence-audio"><button type="button" id="lis-play-evidence" class="primary">'+paperIcon('play',15)+' Nghe dẫn chứng</button>'+
   (range?'<button type="button" id="lis-play-context">Nghe rộng hơn (±15 giây)</button>':'')+
   '<audio id="lis-review-player" controls preload="metadata" hidden></audio>'+range+'<p id="lis-clip-status" role="status"></p></div>'+
   scriptContextHtml(e)+
   (e.uncertain?'<p class="lis-review-note">'+(String(e.evidence).includes('[…]')?'Dấu […] chỉ chỗ chưa nghe rõ trong bản chép. Audio vẫn giữ nguyên đoạn này.':'Cần đối chiếu thêm bản chép với audio gốc.')+'</p>':'')+
   (c?.approximate?'<p class="lis-review-note">Mốc thời gian ước lượng.</p>':'')+
   mappingHtml(e)+'<div class="lis-evidence-explain"><h4>Vì sao chọn đáp án này?</h4><p>'+esc(e.paraphrase)+'</p><h4>Dịch đoạn trọng tâm</h4><p>'+esc(e.translation)+'</p></div>';
 }
 function reviewControl(m){
  const ok=m.status==='correct',blank=m.status==='blank',n=Number(m.number);
  const inner='<span class="lis-review-num">'+(ok?'✓ ':paperIcon('play',13)+' ')+n+'</span>'+(ok?'':'<span class="lis-review-wrong">'+esc(blank?'—':m.answer||'—')+'</span><span aria-hidden="true">→</span>')+'<span class="lis-review-key">'+esc((ok?m.answer:keyForms(m)[0])||'—')+'</span>';
  return ok?'<span class="lis-review-chip correct" aria-label="Câu '+n+' đúng">'+inner+'</span>':'<button type="button" class="lis-review-chip '+(blank?'blank':'wrong')+'" data-review-q="'+n+'" aria-label="Nghe dẫn chứng câu '+n+'" aria-pressed="false">'+inner+'</button>';
 }
 function textPaper(paper,questions,answers,imageUrls={},reviewMarks=null){
  const painted=s=>reviewMarks||!s.trim()?esc(s):'<span data-paint>'+esc(s)+'</span>';
  const lines=paper.split(/\r?\n/).filter(Boolean), seen=new Set();
  const mark=n=>{const i=questions.findIndex(q=>q.number===n);if(i<0||seen.has(i))throw Error('Số câu không khớp đề.');seen.add(i);return i};
  const gap=n=>{
   const i=mark(n),q=questions[i];if(reviewMarks)return reviewControl(reviewMarks.get(n));const attrs=' class="lis-text-field" id="lis-field-'+i+'" data-qa="'+i+'" aria-label="Câu '+n+'"';
   const options=questions[0]?.inlineLetters?.[n]?.split('')||q.options||[];
   const value=String(answers[i]||'').trim().toUpperCase();
   const control=options.length?'<select'+attrs+'><option value="">—</option>'+(value&&!options.includes(value)?[...options,answers[i]]:options).map(v=>'<option value="'+esc(v)+'"'+(answers[i]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'<input type="text"'+attrs+' value="'+esc(answers[i])+'" maxlength="300" autocomplete="off" spellcheck="false" autocapitalize="off">';
   return '<span class="lis-text-gap"><span class="lis-q-badge" aria-hidden="true">'+n+'</span>'+control+'</span>';
  };
  const format=s=>s.split(' ~ ').map(line=>line.split(/(\{\d+\})/).map(v=>/^\{\d+\}$/.test(v)?gap(Number(v.slice(1,-1))):painted(v)).join('')).join('<br>');
  const optionLines=(start)=>{let i=start,opts=[];while(i<lines.length&&/^>[A-Z] /.test(lines[i])){opts.push([lines[i][1],lines[i].slice(3)]);i++}return {i,opts}};
  let html='',i=0;
  while(i<lines.length){
   const line=lines[i++];
   if(line.startsWith('|')){
    const rows=[line];while(i<lines.length&&lines[i].startsWith('|'))rows.push(lines[i++]);
    const data=rows.map(r=>r.slice(1).split('|')),cols=data[0].length;
    const labels=data[0].map(c=>c.replace(/^!/,'')),header=cols>2||labels[1]==='Letter'||['Tools','Day','Process','Past','Observational techniques','Non-observational techniques'].includes(labels[0]);
    if(data.some(r=>r.length!==cols))throw Error('Số cột không khớp.');
    html+='<div class="lis-text-table-wrap"><table class="lis-text-table '+(header?'lis-text-grid':'lis-text-form')+'">'+(header?'<thead><tr>'+data.shift().map(c=>'<th scope="col">'+format(c.replace(/^!/,''))+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+data.map(r=>'<tr>'+r.map((c,k)=>{
     const tag=!header&&k===0?'th':'td';
     return '<'+tag+(tag==='th'?' scope="row"':header?' data-label="'+esc(labels[k])+'"':'')+'>'+format(c.replace(/^!/,''))+'</'+tag+'>'
    }).join('')+'</tr>').join('')+'</tbody></table></div>';continue;
   }
   if(line.startsWith('?')){
    const m=/^\?([\d,]+) (.*)$/.exec(line);if(!m)throw Error('Câu trắc nghiệm không hợp lệ.');
    const ns=m[1].split(',').map(Number),ids=ns.map(mark),{i:next,opts}=optionLines(i);i=next;
    if(!opts.length||ids.some(k=>questions[k].options?.length&&opts.map(o=>o[0]).join('|')!==questions[k].options.join('|')))throw Error('Phương án không khớp đề.');
    const group=ids.length>1;
    if(reviewMarks){
     const ms=ns.map(n=>reviewMarks.get(n)),keys=new Set(ms.flatMap(m=>String(m.expected||'').split(/\||,\s*/).map(v=>v.trim()))),picked=new Set(ms.map(m=>m.answer));
     html+='<section class="lis-text-mcq"><p><strong>'+ns.join('–')+'. '+esc(m[2])+'</strong></p>'+opts.map(([v,t])=>'<div class="lis-review-option '+(keys.has(v)?'correct':picked.has(v)?'wrong':'')+'"><span class="lis-option-letter">'+esc(v)+'</span><span>'+esc(t)+'</span></div>').join('')+'<div class="lis-review-chips">'+ms.map(reviewControl).join('')+'</div></section>';continue;
    }
    html+='<fieldset class="lis-text-mcq bk-item"><legend><span class="lis-q-badge">'+ns.join('–')+'</span> '+painted(m[2])+'</legend>'+ids.map(k=>'<input type="hidden" data-qa="'+k+'" id="lis-field-'+k+'" value="'+esc(answers[k])+'">').join('')+opts.map(([v,s])=>'<button type="button" class="lis-inline-option lis-text-option'+(group?' lis-inline-multi':'')+'" '+(group?'data-group="'+ids.join(',')+'"':'data-qi="'+ids[0]+'"')+' data-val="'+esc(v)+'" aria-pressed="'+ids.some(k=>String(answers[k]||'').trim().toUpperCase()===v)+'"><span class="lis-option-letter">'+esc(v)+'</span><span data-paint>'+esc(s)+'</span></button>').join('')+'</fieldset>';continue;
   }
   if(line==='@bank'){
    const {i:next,opts}=optionLines(i);i=next;
    html+='<div class="lis-text-bank">'+opts.map(([v,s])=>'<div><strong>'+esc(v)+'</strong> '+painted(s)+'</div>').join('')+'</div>';continue;
   }
   if(line.startsWith('@figure ')){
    const args=line.slice(8).split(' ').map(Number),[page,l,t,r,b]=args,w=r-l,h=b-t;
    if(args.length!==5||args.some(v=>!Number.isInteger(v))||page<0||l<0||t<0||r>619||b>875||w<=0||h<=0||(reviewMarks&&!imageUrls[page]))throw Error('Không tải được sơ đồ.');
    const pct=(a,z)=>(100*a/z).toFixed(5)+'%';
    html+='<div class="lis-figure"><div class="bk-page" style="aspect-ratio:'+w+'/'+h+'"><img draggable="false" '+(reviewMarks?'src="'+esc(imageUrls[page])+'"':'data-img="'+page+'"')+' alt="Sơ đồ trong đề gốc" style="left:'+pct(-l,w)+';top:'+pct(-t,h)+';width:'+pct(619,w)+';height:'+pct(875,h)+'"></div></div>';continue;
   }
   if(line.startsWith('### ')){html+='<h4>'+format(line.slice(4))+'</h4>';continue}
   if(line.startsWith('## ')){html+='<h3 class="lis-text-range">'+format(line.slice(3))+'</h3>';continue}
   if(line.startsWith('# ')){html+='<h2 class="lis-text-title">'+format(line.slice(2))+'</h2>';continue}
   if(line.startsWith('!')){html+='<p class="lis-text-instruction">'+format(line.slice(1))+'</p>';continue}
   if(line.startsWith('- ')){html+='<p class="lis-text-bullet">'+format(line.slice(2))+'</p>';continue}
   html+='<p>'+format(line)+'</p>';
  }
  if(seen.size!==questions.length)throw Error('Thiếu câu hỏi trên đề.');
  return '<article class="lis-text-document" lang="en">'+html+'</article>';
 }

 function choosePair(answers,ids,value){
  const selected=ids.map(i=>answers[i]).filter(Boolean);
  if(selected.includes(value))selected.splice(selected.indexOf(value),1);
  else if(selected.length<ids.length)selected.push(value);
  else return false;
  ids.forEach((i,j)=>answers[i]=selected[j]||'');
  return true;
 }

 const catMemory={};
 function catalogueText(s){return String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(volume|vol|v|quyen|tap)\s*0*(\d+)/g,' vol $2 ').replace(/\b(test|t|de|bai)\s*0*(\d+)/g,' test $2 ').replace(/\b(part|passage|p|phan|doan)\s*0*(\d+)/g,' section $2 ').replace(/\s+/g,' ').trim()}
 const sortTests=new Intl.Collator('en',{numeric:true});
 function catalog(list,renderTeacher){
  if(!list.length)return {html:'',bind(){}};
  const all=new Map(),student=!renderTeacher,prior=new Map();
  const titleKey=a=>catalogueText(topic(a))+'#'+a.question_count;
  if(student)for(const a of list)if(a.submitted_at&&topic(a))prior.set(titleKey(a),a);
  for(const a of list){
   const v=volume(a),t=testLabel(a),p=part(a),title=topic(a);
   if(!all.has(v))all.set(v,new Map());
   const tests=all.get(v);
   if(!tests.has(t))tests.set(t,[]);
   const prev=student&&!a.submitted_at&&prior.get(titleKey(a));
   const status=a.dictation?.pending?'3':a.submitted_at?'1':prev?'2':'0';
   tests.get(t).push({a,p,title,prev,status,find:' '+catalogueText('vol '+v+' '+t+' section '+p+' '+sectionName+' '+title+' '+skillName)+' '});
  }
  function state({a,prev}){
   if(a.dictation?.pending)return 'Cần Dictation<small>'+a.dictation.done+'/'+a.dictation.required+' câu</small>';
   if(a.submitted_at)return '✓ Đã làm'+(a.score==null?'':'<small>'+a.score+'/'+a.question_count+'</small>');
   return prev?'<strong>Đã gặp</strong><small>Vol '+volume(prev)+' · '+esc(testLabel(prev))+'</small>':'Chưa làm';
  }
  function row(unit){
   const {a,p,title,status}=unit;
   if(!student)return renderTeacher(a);
   return '<button class="bw-unit'+(status==='1'?' done':status==='3'?' dictation-pending':'')+'" type="button" data-lis="'+esc(a.id)+'"><span class="bw-n bw-n'+p+'">'+p+'</span><span class="bw-name"><small>'+sectionName+' '+p+'</small><b>'+esc(title||sectionName+' '+p)+'</b></span><span class="bw-state">'+state(unit)+'</span><span class="bw-enter">→</span></button>';
  }
  function renderTest(v,t,units){
   const complete=units.length===(reading?3:4)&&units.reduce((n,x)=>n+Number(x.a.question_count),0)===40;
   return '<section class="bw-test"><header><h3><i aria-hidden="true">'+v+'</i>Vol '+v+' · '+esc(t)+'</h3>'+(student&&complete?'<button data-full="'+units.map(u=>esc(u.a.id)).join(',')+'" type="button">Làm full đề →</button>':!complete?'<small>Bài lẻ</small>':'')+'</header>'+units.map(u=>'<div data-find="'+esc(u.find.trim())+'" data-done="'+u.status+'">'+row(u)+'</div>').join('')+'</section>';
  }
  const volumes=[...all.keys()].sort((a,b)=>a-b);
  const tools='<div class="bw-filters"><input type="search" id="bw-find" data-lis-search aria-label="Tìm đề" placeholder="Tìm tên bài hoặc gõ V2 T3 P1…"><select aria-label="Chọn tập" id="bw-vol"><option value="">Tất cả Vol</option>'+volumes.map(n=>'<option value="'+n+'">Vol '+n+'</option>').join('')+'</select>'+(student?'<select id="bw-state" aria-label="Trạng thái"><option value="">Tất cả bài</option><option value="fresh">Chưa gặp</option><option value="new">Chưa hoàn thành</option><option value="done">Đã làm</option></select>':'')+'<button type="button" id="bw-clear">Đặt lại</button><output id="bw-found" aria-live="polite"></output></div>';
  const html=tools+'<div class="bw-library '+(student?'':'bw-admin')+'">'+volumes.map(v=>{
   const tests=all.get(v),items=[...tests.values()].flat(),ct=items.filter(u=>student?u.status==='1':u.a.published).length;
   return '<details class="bw-volume" data-volume="'+v+'"><summary>Vol '+v+'<small>'+tests.size+' Test</small><span>'+ct+'/'+items.length+(student?' đã làm':' đang mở')+'</span></summary><div class="bw-grid"></div></details>';
  }).join('')+'</div>';
  // Keep a small in-memory search index. Only expanded volumes need actual buttons.
  function bind(app,scope,onAction){
   const library=app.querySelector('.bw-library'),search=app.querySelector('#bw-find'),vol=app.querySelector('#bw-vol'),state=app.querySelector('#bw-state'),out=app.querySelector('#bw-found');
   const m=catMemory[scope]??={query:'',vol:'',state:'',open:String(volumes[0])};
   const views=[...library.querySelectorAll('.bw-volume')].map(el=>{
    const v=el.dataset.volume;
    const tests=[...all.get(+v)].sort(([a],[b])=>sortTests.compare(a,b));
    for(const [,units] of tests)units.sort((a,b)=>a.p-b.p);
    const grid=el.querySelector('.bw-grid');
    function draw(){
     if(!el.open||grid.childElementCount)return;
     grid.innerHTML=tests.map(([name,units])=>renderTest(v,name,units)).join('');
     [...grid.children].forEach((section,i)=>{
      const units=tests[i][1];
      units.forEach((u,j)=>{u.node=section.children[j+1];u.node.hidden=!u.visible});
      section.hidden=!units.some(u=>u.visible);
     });
    }
    el.ontoggle=draw;
    return {el,v,tests,draw};
   });
   search.value=m.query;vol.value=m.vol;if(state)state.value=m.state;
   function filter(){
    if(!library.isConnected)return;
    m.query=search.value;m.vol=vol.value;m.state=state?.value||'';
    const q=catalogueText(m.query),tokens=q.replace(/\b(vol|test|section) (\d+)\b/g,'$1:$2').split(' ').filter(Boolean).map(w=>w.includes(':')?' '+w.replace(':',' ')+' ':/^\d+$/.test(w)?' '+w+' ':w);
    let total=0;
    for(const {el,v,tests,draw} of views){
     let matches=0;
     for(const [,units] of tests){
      let n=0;
      for(const u of units){
       const ok=(!m.vol||m.vol===v)&&(!m.state||(m.state==='fresh'?u.status==='0':m.state==='done'?u.status==='1':u.status!=='1'))&&tokens.every(w=>u.find.includes(w));
       if(u.node&&u.visible!==ok)u.node.hidden=!ok;
       u.visible=ok;if(ok)n++;
      }
      const test=units[0].node?.parentNode;
      if(test&&test.hidden!==!n)test.hidden=!n;
      matches+=n;
     }
     if(el.hidden!==!matches)el.hidden=!matches;
     const open=!!matches&&(!!q||!!m.vol||!!m.state||v===m.open);
     if(el.open!==open)el.open=open;
     draw();total+=matches;
    }
    out.textContent=total?total+' '+sectionName:'Không có bài phù hợp.';
   }
   views.forEach(({el,v})=>el.querySelector('summary').onclick=()=>{if(!m.vol&&!m.state&&!m.query){m.open=el.open?'':v;for(const other of views)if(other.el!==el)other.el.open=false}});
   let frame;
   search.oninput=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(filter)};vol.onchange=filter;if(state)state.onchange=filter;
   app.querySelector('#bw-clear').onclick=()=>{search.value=vol.value='';if(state)state.value='';m.open=String(volumes[0]);filter();search.focus()};
   filter();
   if(m.last){
    for(const view of views){
     const u=view.tests.flatMap(t=>t[1]).find(x=>x.a.id===m.last&&x.visible);
     if(u){view.el.open=true;view.draw();requestAnimationFrame(()=>{if(u.node.isConnected)u.node.scrollIntoView({block:'center'})});break}
    }
   }
   library.onclick=e=>{
    const b=e.target.closest('[data-lis],[data-full],[data-result],[data-publish]');if(!b)return;
    if(student)m.last=b.dataset.lis||b.dataset.full.split(',')[0];
    onAction(b);
   };
  }
  return {html,bind};
 }
 const clockLabel=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).slice(t>=3600?0:1).join(':');
 const readLocal=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const putLocal=(k,d)=>{try{if(d===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(d))}catch{}};
 function markTool(root,key){
  const drawer=root.querySelector('.bk-spread'),tool=root.querySelector('.bk-colors');
  let ink=readLocal(key,[]),selected='',drag=null;
  const undo=[],remember=()=>{undo.push(ink.slice());if(undo.length>50)undo.shift()};
  const stack=[...drawer.querySelectorAll('[data-paint]')];
  const clear=()=>{for(const el of stack)el.querySelectorAll('mark.bk-ink').forEach(m=>m.replaceWith(...m.childNodes));stack.forEach(el=>el.normalize());drawer.querySelectorAll('.bk-stroke').forEach(n=>n.remove());drawer.querySelectorAll('[data-qa][data-ink]').forEach(el=>el.removeAttribute('data-ink'))};
  const paint=()=>{
   clear();
   for(const m of ink){
    if(m.pic!=null){
     const host=drawer.querySelectorAll('.bk-page')[m.pic];if(!host)continue;
     let box=document.createElement('i');box.className='bk-stroke ink'+m.c;
     Object.assign(box.style,{left:m.x+'%',top:m.y+'%',width:m.w+'%',height:m.h+'%'});host.append(box);continue;
    }
    if(m.field!=null){drawer.querySelector('[data-qa="'+m.field+'"]')?.setAttribute('data-ink',m.c);continue}
    const el=stack[m.el];if(!el)continue;
    let pos=0,walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),z,work=[];
    while((z=walker.nextNode())){
     const len=z.length;if(pos<m.b&&pos+len>m.a)work.push([z,Math.max(0,m.a-pos),Math.min(len,m.b-pos)]);pos+=len;
    }
    for(const [node,a,b] of work)if(b>a){const r=new Range();r.setStart(node,a);r.setEnd(node,b);const tag=document.createElement('mark');tag.className='bk-ink ink'+m.c;r.surroundContents(tag)}
   }
  };
  const commit=()=>{putLocal(key,ink);paint()};
  const draw=c=>{
   const focus=drawer.querySelector('input:focus');
   if(focus&&focus.selectionEnd>focus.selectionStart){remember();ink=ink.filter(m=>m.field!==focus.dataset.qa);if(c!=='x')ink.push({field:focus.dataset.qa,c});focus.blur();commit();return true}
   const sel=window.getSelection();if(!sel.rangeCount||sel.isCollapsed)return false;
   const r=sel.getRangeAt(0);if(!drawer.contains(r.commonAncestorContainer))return false;
   let changed=false;
   stack.forEach((el,i)=>{
    if(!r.intersectsNode(el))return;
    const off=(node,k,def)=>{if(!el.contains(node))return def;const x=new Range();x.selectNodeContents(el);x.setEnd(node,k);return x.toString().length};
    const a=off(r.startContainer,r.startOffset,0),b=off(r.endContainer,r.endOffset,el.textContent.length);if(b<=a)return;
    if(!changed)remember();ink=ink.flatMap(m=>m.el!==i||m.b<=a||m.a>=b?[m]:[...(m.a<a?[{...m,b:a}]:[]),...(m.b>b?[{...m,a:b}]:[])]);
    if(c!=='x')ink.push({el:i,a,b,c});changed=true;
   });
   if(changed){sel.removeAllRanges();commit()}return changed;
  };
  const select=c=>{selected=c;tool.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(c===b.dataset.color)));drawer.classList.toggle('painting',!!selected)};
  tool.onmousedown=e=>e.preventDefault();
  tool.onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.color;if(c==='undo'){if(undo.length)ink=undo.pop();else ink.pop();commit();return}if(c==='clean'){remember();ink=[];commit();select('');return}if(!draw(c))select(selected===c?'':c)};
  drawer.addEventListener('pointerup',e=>{if(!drag&&selected&&!e.target.closest('input,select,.paper-tools,.paper-menu'))requestAnimationFrame(()=>{if(root.isConnected&&drawer.isConnected&&selected)draw(selected)})});
  drawer.querySelectorAll('.bk-page').forEach((host,pic)=>{
   const pt=e=>{const r=host.getBoundingClientRect();return [Math.min(100,Math.max(0,(e.clientX-r.left)/r.width*100)),Math.min(100,Math.max(0,(e.clientY-r.top)/r.height*100))]};
   host.onpointerdown=e=>{if(!selected||e.target.closest('input,select,label,button'))return;e.preventDefault();host.setPointerCapture(e.pointerId);const [x,y]=pt(e);if(selected==='x'){remember();ink=ink.filter(m=>!(m.pic===pic&&x>=m.x&&x<=m.x+m.w&&y>=m.y&&y<=m.y+m.h));commit();return}drag={pic,x,y,c:selected}};
   host.onpointermove=e=>{if(!drag||drag.pic!==pic)return;const [x,y]=pt(e);let box=host.querySelector('.bk-drag');if(!box){box=document.createElement('i');box.className='bk-stroke bk-drag ink'+selected;host.append(box)}Object.assign(box.style,{left:Math.min(drag.x,x)+'%',top:Math.min(drag.y,y)+'%',width:Math.abs(drag.x-x)+'%',height:Math.max(Math.abs(drag.y-y),100*16/host.clientHeight)+'%'})};
   host.onpointerup=e=>{if(!drag)return;const [x,y]=pt(e),w=Math.abs(x-drag.x),h=Math.abs(y-drag.y);if(w>.4){remember();ink.push({pic,x:Math.min(x,drag.x),y:Math.min(y,drag.y),w,h:Math.max(h,100*16/host.clientHeight),c:selected})}commit();drag=null};
   host.onpointercancel=()=>{drag=null;paint()};
  });
  drawer.addEventListener('dblclick',e=>{const m=e.target.closest('.bk-ink');if(m){const s=window.getSelection(),r=new Range();r.selectNodeContents(m);s.removeAllRanges();s.addRange(r);draw('x')}});
  paint();
 }
 function questionHTML(material,answers,readonly){
  const list=material.questions,meta=list[0],used=new Set();
  const input=i=>'<label class="bw-answer"><b>'+list[i].number+'</b><input aria-label="Câu '+list[i].number+'" id="lis-field-'+i+'" data-qa="'+i+'" value="'+esc(answers[i]||'')+'" maxlength="300" spellcheck="false" autocapitalize="off" autocomplete="off" '+(readonly?'readonly':'')+'></label>';
  
  const lines=meta.lines||[],html=[];let options=null;
  for(let j=0;j<lines.length;j++){
   let l=lines[j];if(j===0&&lines[1]?.startsWith('Questions'))continue;
   if(/^Questions?\s+\d/i.test(l))options=null;
   const m=/^(\d{1,2})(?:[–-](\d{1,2}))?\s{2,}/.exec(l);
   if(!m&&/TRUE.+FALSE.+NOT GIVEN/i.test(l))options=['TRUE','FALSE','NOT GIVEN'];
   if(!m&&/YES.+NO.+NOT GIVEN/i.test(l))options=['YES','NO','NOT GIVEN'];
   if(!m||!list.some(q=>q.number===+m[1])){
    html.push('<p data-paint class="'+(/^Questions?\s+\d/i.test(l)?'bk-group':/^Write |^Choose |^Use |^Complete /i.test(l)?'bk-instruct':'')+'">'+esc(l)+'</p>');continue;
   }
   const start=Number(m[1]),end=Number(m[2]||start);
   l=l.slice(m[0].length);
   while(j+1<lines.length&&!/^(?:Questions?|Write |Choose |Use |Complete |[A-Z]\s+|\d{1,2}(?:[–-]\d{1,2})?\s{2,}|List of |[ivx]+[. ] )/.test(lines[j+1])&&l.length<450&&!/[.?!]_{0,12}$/.test(l))l+=' '+lines[++j];
   let fields='';
   for(let n=start;n<=end;n++){
    const i=list.findIndex(q=>q.number===n);if(i<0||used.has(i))continue;used.add(i);
    fields+=options?'<div class="bk-options"><input type="hidden" data-qa="'+i+'" id="lis-field-'+i+'" value="'+esc(answers[i])+'">'+options.map(v=>'<button data-paint type="button" data-choice="'+v+'" data-for="'+i+'" aria-pressed="'+(answers[i].toUpperCase()===v)+'" '+(readonly?'disabled':'')+'>'+v+'</button>').join('')+'</div>':input(i);
   }
   html.push('<div class="bk-item" data-q="'+list.findIndex(q=>q.number===start)+'"><p data-paint><b class="bk-num">'+start+(end>start?'–'+end:'')+'</b>'+esc(options?l.replace(/_+$/,''):l)+'</p>'+fields+'</div>');
  }
  return html.join('')+list.map((q,i)=>used.has(i)?'':input(i)).join('');
 }
 function sourceHTML(row,m){
  const meta=m.questions[0],body=meta.body||[];
  const original=Array.from({length:m.page_count},(_,i)=>'<div class="bk-page"><img draggable="false" data-img="'+i+'" alt="Trang '+(i+1)+'"></div>').join('');
  const text=body.map(l=>'<p data-paint>'+esc(l)+'</p>').join('');
  const first=!text;
  return '<small>'+sectionName+' '+part(row)+'</small><h2 data-paint>'+esc(topic(row))+'</h2>'+(meta.notice?'<p class="bk-note" data-paint>'+esc(meta.notice)+'</p>':'')+(text&&original?'<button type="button" id="bk-switch">'+(first?'Xem dạng chữ':'Xem đề gốc')+'</button>':'')+'<div id="bk-type" '+(first?'hidden':'')+'>'+text+'</div><div id="bk-scan" '+(!first?'hidden':'')+'>'+original+'</div>';
 }



 // The numbers returned by bw_lis_material are absolute. Values in sets and data-qa are local to a part.
 function listeningPaper(m,answers,readonly){
  const meta=m.questions[0],paper=meta.inlinePaper||meta.paper;
  if(paper){
   const html=textPaper(paper,m.questions,answers);
   return !readonly?html:html.replace(/<(input|select|button) /g,'<$1 disabled ');
  }
  // The originals are anchored to their own aspect ratios. No textLines/OCR is shown to students.
  const pages=meta.inlineLayout,seen=new Set();
  if(!Array.isArray(pages)||pages.length!==m.page_count)throw Error('Chưa tải được bố cục đề. Hãy mở lại bài.');
  const pct=(x,d)=>(x*100/d).toFixed(5)+'%';
  const content=pages.map(([h,top,bottom,fields],i)=>{
   const height=bottom-top;
   if(height<=0||top<0||bottom>h)throw Error('Trang đề không hợp lệ.');
   const fieldsHTML=fields.map(([k,x,y,w,kind])=>{
    const n=m.questions[k]?.number;
    if(!n||seen.has(k)||x<0||x+w>1160||y<top||y>bottom)throw Error('Vị trí câu hỏi không hợp lệ.');
    seen.add(k);
    const compact=kind==='g';
    const cls=kind==='d'?'slot':compact?'letters':'single';
    const attrs='id="lis-field-'+k+'" data-qa="'+k+'" aria-label="Câu '+n+'" maxlength="300" spellcheck="false" autocapitalize="off" autocomplete="off"';
    return '<label class="sheet-box '+cls+(x>820?' end':'')+'" style="left:'+pct(x,1160)+';top:'+pct(y-top,height)+';width:'+pct(w,1160)+'">'+
     (compact?'<b>'+n+'</b>':'')+'<input '+attrs+' value="'+esc(answers[k])+'" '+(readonly?'readonly':'')+'></label>';
   }).join('');
   return '<div class="sheet-page bk-page" style="aspect-ratio:1160/'+height+'"><img draggable="false" alt="Trang '+(i+1)+' của đề nghe" data-img="'+i+'" style="top:'+pct(-top,height)+';height:'+pct(h,height)+'">'+fieldsHTML+'</div>';
  }).join('');
  if(seen.size!==m.questions.length)throw Error('Thiếu vị trí điền đáp án.');
  return '<div class="sheet-stack">'+content+'</div>';
 }

 const paperFaces=['Lexend, Arial, sans-serif','Arial, sans-serif','Georgia, serif','"Times New Roman", serif'];
 const paperSizes=[16,17,18,19,20,22,24,26,28];
 // Draw the controls with paths so mobile emoji fonts never replace playback icons.
 const glyphs={
  play:'<path fill="currentColor" stroke="none" d="M6 4.8c0-1.44 1.56-2.34 2.81-1.62l12.15 7.2a1.88 1.88 0 0 1 0 3.24l-12.15 7.2C7.56 21.54 6 20.64 6 19.2Z"/>',
  pause:'<g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></g>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  headphones:'<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  pen:'<path d="m15 3 6 6-9 9H6l-3-3L15 3Zm-9 9 6 6m-7-1-3 4h5l2-3m5 3h7"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  collapse:'<path d="M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>'
 };
 function paperIcon(name,size=18){
  return '<svg class="paper-icon icon-'+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+glyphs[name]+'</svg>';
 }
 function listeningView(row,m,answers,readonly,full,nav,tabs,tools,words){
  const text=!!(m.questions[0].inlinePaper||m.questions[0].paper);
  const num=part(row),first=m.questions[0].number,last=m.questions[m.questions.length-1].number;
  const title=m.topic||topic(row);
  const switcher=full?'<select id="part-picker" aria-label="Chuyển Part"></select>'+paperIcon('down',14):'';
  const sizeLabel=text?'Cỡ chữ':'Thu phóng';
  const fontPicker=text?'<label>Phông chữ<select id="paper-font" aria-label="Phông chữ">'+['Mặc định','Arial','Georgia','Times New Roman'].map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>':'';
  return '<header class="paper-controls"><div class="paper-top">'+
   '<button type="button" id="lis-back" title="Quay lại" aria-label="Quay lại">'+paperIcon('back',20)+'</button>'+
   '<div class="paper-part">'+paperIcon('headphones',17)+'Part '+num+switcher+'</div>'+tabs+
   '<div class="bk-numbers" aria-label="Chuyển câu">'+nav+'</div>'+
   '<div class="paper-stats"><span title="Số câu đã làm">'+paperIcon('check',16)+'<span id="lis-count"></span></span>'+
   (readonly?'':'<time id="bk-time" aria-label="Thời gian đã làm">00:00</time>')+'</div>'+
   '<button id="lis-send" type="submit" form="lis-submit" class="primary" disabled>'+(readonly?'Xem kết quả':full?'Nộp cả đề':'Nộp bài')+'</button></div>'+
   '<div class="paper-play"><audio id="lis-player" preload="metadata"></audio>'+
   '<button type="button" id="paper-play" aria-label="Phát" disabled>'+paperIcon('play',23)+paperIcon('pause',23)+'</button>'+
   '<span id="play-pos">00:00</span><input type="range" id="paper-seek" min="0" max="1" step="0.1" value="0" aria-label="Tua bài nghe" disabled>'+
   '<span id="play-end">–:––</span><label class="paper-speed"><select id="paper-rate" aria-label="Tốc độ nghe">'+[0.5,0.75,1,1.25,1.5,1.75,2].map(v=>'<option value="'+v+'">'+v+'×</option>').join('')+'</select>'+paperIcon('down',14)+'</label></div>'+
   '<div class="paper-status"><span id="bk-sound-status" role="status">Đang tải…</span><button id="bk-retry" type="button" hidden>Tải lại</button></div></header>'+
   '<div class="bk-spread paper-main"><header class="paper-label">'+
   '<div class="paper-title"><b data-paint title="'+esc(title)+'">'+esc(title)+'</b><small>Vol '+volume(row)+' · '+esc(testLabel(row))+' · Câu '+first+'–'+last+'</small></div>'+
   '<div class="paper-tools">'+
   (words?'<button type="button" id="bk-learn" aria-label="Ôn từ" title="Ôn từ">'+paperIcon('book')+'<span>Ôn từ</span></button>':'')+
   '<button id="pen-open" type="button" aria-label="Bút tô" title="Bút tô" aria-expanded="false" aria-controls="pen-pop">'+paperIcon('pen')+'<span>Bút tô</span></button>'+
   '<button id="type-open" type="button" title="'+(text?'Phông và cỡ chữ':sizeLabel)+'" aria-label="'+(text?'Phông và cỡ chữ':sizeLabel)+'" aria-expanded="false" aria-controls="type-pop">'+(text?'Aa':paperIcon('zoom'))+'<span id="type-value"></span></button>'+
   '<button type="button" id="paper-full" title="Toàn màn hình" aria-label="Toàn màn hình">'+paperIcon('expand')+paperIcon('collapse')+'</button></div>'+
   '<div class="paper-menu" id="pen-pop" hidden>'+tools+'<small>Kéo để tô. Chạm lại màu đang chọn để tắt bút.</small></div>'+
   '<div class="paper-menu" id="type-pop" hidden>'+fontPicker+'<label>'+sizeLabel+'<select id="paper-size" aria-label="'+sizeLabel+'">'+paperSizes.map(v=>'<option value="'+v+'">'+(text?v+'px':Math.round(v/19*100)+'%')+'</option>').join('')+'</select></label></div></header>'+
   '<form id="lis-submit" lang="en" class="bk-content paper-form"><div id="bk-scan">'+listeningPaper(m,answers,readonly)+'</div></form></div>';
 }
 function wireSheet(app,get,q,player,live,note,readonly,answers,changed){
  const prefKey='bw-listening-paper-v1',prefs=readLocal(prefKey,{});
  const set=(name,value)=>{prefs[name]=value;putLocal(prefKey,prefs)};
  const picker=get('part-picker');
  if(picker){
   const tabs=q('[data-section]');
   for(const tab of tabs)picker.add(new Option(tab.textContent,tab.dataset.section,false,tab.classList.contains('active')));
   picker.onchange=()=>tabs[picker.selectedIndex].click();
  }
  const font=get('paper-font'),size=get('paper-size'),form=get('lis-submit');
  if(font){
   font.value=String(paperFaces[prefs.face]?prefs.face:0);
   font.onchange=()=>{form.style.setProperty('--face',paperFaces[+font.value]);set('face',+font.value)};
   font.onchange();
  }
  const sk=font?'size':'zoom';
  size.value=String(paperSizes.includes(prefs[sk])?prefs[sk]:19);
  size.onchange=()=>{
   const n=+size.value;
   form.style.setProperty('--lis-paper-size',n+'px');
   form.style.setProperty('--page-w',Math.round(1160*n/19)+'px');
   form.style.setProperty('--page-min',Math.round(800*n/19)+'px');
   form.style.setProperty('--page-scale',(100*n/19)+'%');
   get('type-value').textContent=size.selectedOptions[0].text;
   set(sk,n);
  };
  size.onchange();
  const pen=get('pen-open'),pop=get('pen-pop');
  const type=get('type-open'),typePop=get('type-pop');
  function menu(open,button=pen){
   for(const [b,p] of [[pen,pop],[type,typePop]]){
    p.hidden=!(open&&button===b);
    b.setAttribute('aria-expanded',String(!p.hidden));
   }
  }
  type.onclick=()=>menu(typePop.hidden,type);
  pen.onmousedown=e=>e.preventDefault();
  pen.onclick=()=>menu(pop.hidden);
  pop.addEventListener('click',e=>{
   const btn=e.target.closest('[data-color]');if(!btn)return;
   const active=pop.querySelector('[aria-pressed="true"]');
   pen.dataset.ink=active?.dataset.color||'';
   if(btn.dataset.color!=='undo')menu(false);
  });
  const header=app.querySelector('.paper-label');
  const dismiss=e=>{if(!e.target.closest('.paper-menu,#type-open,#pen-open'))menu(false)};
  for(const el of [form,header,app.querySelector('.paper-controls')]){
   el.addEventListener('pointerdown',dismiss);
   el.addEventListener('focusin',dismiss);
  }
  header.onkeydown=e=>{
   if(e.key==='Escape'&&(!pop.hidden||!typePop.hidden)){
    const trigger=pop.hidden?type:pen;menu(false);trigger.focus();
   }
  };
  const fs=get('paper-full');
  if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled)fs.hidden=true;
  fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('Trình duyệt chưa cho phép mở toàn màn hình.',true)}};
  const syncFullscreen=()=>{fs.title=document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình';fs.setAttribute('aria-label',fs.title)};
  syncFullscreen();
  fs.onfocus=syncFullscreen;
  const rate=get('paper-rate'),play=get('paper-play'),seek=get('paper-seek');
  rate.value=String(prefs.rate||1);if(!rate.value)rate.value='1';
  rate.onchange=()=>{player.defaultPlaybackRate=player.playbackRate=+rate.value;set('rate',+rate.value)};
  rate.onchange();
  const update=()=>{
   if(!live())return;
   const t=player.currentTime,d=player.duration,ok=d>0&&Number.isFinite(d);
   play.disabled=seek.disabled=!ok;
   if(ok){seek.max=d;seek.value=t;seek.style.setProperty('--heard',(100*t/d)+'%');get('play-end').textContent=clockLabel(d)}
   get('play-pos').textContent=clockLabel(t);
   seek.setAttribute('aria-valuetext',clockLabel(t)+(ok?' / '+clockLabel(d):''));
   const playing=!player.paused&&!player.ended;
   play.classList.toggle('is-playing',playing);
   play.setAttribute('aria-label',playing?'Tạm dừng':'Phát');
  };
  for(const event of ['timeupdate','durationchange','loadedmetadata','pause','play','ended'])player.addEventListener(event,update);
  seek.oninput=()=>{player.currentTime=+seek.value;update()};
  player.addEventListener('playing',()=>{if(live())get('bk-sound-status').textContent=''});
  play.onclick=()=>{if(player.paused)player.play().catch(()=>{if(live())get('bk-sound-status').textContent='Bấm phát để nghe.'});else player.pause()};
  player.onerror=()=>{if(live()){get('bk-sound-status').textContent='Không phát được audio';get('bk-retry').hidden=false}};
  const focus=i=>q('[data-lis-nav].here').forEach(b=>b.classList.toggle('now',Number(b.dataset.lisNav)===i));
  form.addEventListener('focusin',e=>{
   const el=e.target,attr=el.dataset.qa??el.dataset.qi??el.dataset.group?.split(',')[0];
   if(attr!=null)focus(+attr);
  });
  q('.lis-text-option').forEach(b=>b.onclick=()=>{
   if(readonly||String(window.getSelection()).trim())return;
   if(app.querySelector('.bk-colors [aria-pressed="true"]')){
    menu(true);return;
   }
   const ids=(b.dataset.group??b.dataset.qi).split(',').map(Number),val=b.dataset.val;
   let chosen=ids.map(i=>answers[i].trim().toUpperCase()).filter(Boolean);
   if(chosen.includes(val))chosen=chosen.filter(v=>v!==val);
   else if(ids.length===1)chosen=[val];
   else if(chosen.length>=ids.length){note('Đã chọn đủ '+ids.length+' phương án. Bấm lại một phương án để bỏ chọn.',true);return}
   else chosen.push(val);
   note();
   ids.forEach((i,j)=>{answers[i]=chosen[j]||'';get('lis-field-'+i).value=answers[i]});
   b.closest('fieldset').querySelectorAll('[data-val]').forEach(y=>y.setAttribute('aria-pressed',String(chosen.includes(y.dataset.val))));
   changed();
  });
 }

 // One pool per visit to a Part or full test, never shared across students.
 // Retain only study media, and release URLs on the way back to the catalogue.
 function decodeBytes(s){
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);
  const raw=atob(s),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
 }
 function lessonMedia({rpc,profile}){
  const pending=new Map(),urls=new Set();
  let closed=false;
  const key=(id,kind,item)=>id+':'+kind+':'+item;
  function remember(k,load){
   if(closed)return Promise.reject(Error('Đã đóng bài.'));
   if(pending.has(k))return pending.get(k);
   const task=load().then(blob=>{
    if(closed)throw Error('Đã đóng bài.');
    const url=URL.createObjectURL(blob);urls.add(url);return {blob,url};
   }).catch(e=>{if(pending.get(k)===task)pending.delete(k);throw e});
   pending.set(k,task);return task;
  }
  async function asset(id,kind,item,count=1){
   const entry=await remember(key(id,kind,item),async()=>{
    if(!Number.isInteger(count)||count<1)throw Error('Thiếu tệp.');
    const chunks=new Array(count);
    let next=0,failed=false;
    // Keep at most three requests in flight. Don't wait for the slowest in each batch.
    async function worker(){
     while(next<count&&!closed&&!failed){
      const index=next++;
      try{
       const s=await rpc('bw_lis_asset',{p_code:profile.code,p_assignment:id,p_kind:kind,p_item:item,p_chunk:index});
       if(closed)throw Error('Đã đóng bài.');
       chunks[index]=decodeBytes(s);
      }catch(e){failed=true;throw e}
     }
    }
    await Promise.all(Array.from({length:Math.min(3,count)},worker));
    if(closed)throw Error('Đã đóng bài.');
    return new Blob(chunks,{type:kind==='audio'?'audio/mpeg':chunks[0][0]===255?'image/jpeg':'image/webp'});
   });
   return entry.url;
  }
  async function clip(id,stamp,n,range){
   const entry=await remember(key(id,'clip:'+stamp,n),async()=>{
    // Supabase stores byte_end as an exclusive boundary of the original MP3.
    const audio=pending.get(key(id,'audio',1)),{byte_start:start,byte_end:end}=range;
    if(audio&&Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end>start&&end-start<=250000){
     const file=await audio.catch(()=>null);
     if(file&&end<=file.blob.size)return file.blob.slice(start,end,'audio/mpeg');
    }
    if(closed)throw Error('Đã đóng bài.');
    const b64=await rpc('bw_lis_clip',{p_code:profile.code,p_assignment:id,p_number:n});
    return new Blob([decodeBytes(b64)],{type:'audio/mpeg'});
   });
   return entry.url;
  }
  function invalidate(id,kind,item){pending.delete(key(id,kind,item))}
  function close(){closed=true;pending.clear();urls.forEach(url=>URL.revokeObjectURL(url));urls.clear()}
  return {asset,clip,invalidate,close};
 }
 async function studio(ctx,rows,materials,showResult){
  const {app,profile,rpc,note,run,back}=ctx,full=rows.length>1,a=rows[0],total=materials.reduce((s,m)=>s+m.questions.length,0);
  let current=0,dead=false,locked=false,frame,player,ready=false,stamp=performance.now(),tick,epoch=0;
  const scrolls=[],tracks=[],media=ctx.media;
  const call=(i,n,x={})=>rpc(n,{p_code:profile.code,p_assignment:rows[i].id,...x});
  const alreadyFull=!!document.fullscreenElement;
  const rootId='bw-'+(full?'exam':'lesson')+':'+profile.id+':'+a.id+':'+materials.map(m=>m.retake_started_at||m.submitted_at||'new').join('_');
  const originalKey='bw-lis:'+profile.id+':'+a.id+(materials[0].retake_started_at?':'+materials[0].retake_started_at:'');
  const readonly=!full&&!!materials[0].submitted_at&&!materials[0].retake_started_at;
  const saved=readLocal(rootId,{}),old=full?{}:readLocal(originalKey,{});
  let sets=materials.map((m,i)=>{
   const draft=readonly?m.answers:saved.answers?.[i]??old.answers;
   return Array.isArray(draft)&&draft.length===m.questions.length&&draft.every(x=>typeof x==='string')?draft.slice():Array(m.questions.length).fill('');
  });
  const elapsed=materials.map((m,i)=>Number(saved.times?.[i])||0);
  const get=id=>app.querySelector('#'+id),q=sel=>[...app.querySelectorAll(sel)];
  const sync=()=>{const now=performance.now();if(!locked&&ready&&!readonly&&!document.hidden)elapsed[current]+=Math.max(0,(now-stamp)/1000);stamp=now};
  let saveTimer;
  const save=()=>{clearTimeout(saveTimer);if(!dead&&!locked&&!readonly){sync();putLocal(rootId,{answers:sets,times:elapsed,current})}};
  const scheduleSave=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(save,150)};
  const release=()=>{if(dead)return;save();dead=true;player?.pause();if(!reading&&!alreadyFull&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});clearInterval(tick);document.removeEventListener('visibilitychange',save);window.removeEventListener('pagehide',save);app.classList.remove('bk-wide','sheet-mode');document.body.classList.remove('bk-mode')};
  const nav=()=>materials.map((m,j)=>m.questions.map((z,i)=>'<button class="'+(j===current?'here ':'')+(sets[j][i].trim()?'filled':'')+'" type="button" data-lis-nav="'+i+'" data-at="'+j+'">'+z.number+'</button>').join('')).join('');
  const timer=()=>{if(dead)return;sync();const el=get('bk-time');if(el)el.textContent=clockLabel(elapsed.reduce((a,b)=>a+b,0))};
  const counts=()=>{const n=sets.flat().filter(x=>x.trim()).length;get('lis-count').textContent=n+'/'+total;q('[data-lis-nav]').forEach(b=>b.classList.toggle('filled',!!sets[+b.dataset.at][+b.dataset.lisNav].trim()))};
  const blob=(i,kind,item)=>media.asset(rows[i].id,kind,item,kind==='audio'?materials[i].audio_chunks:1);
  const jump=i=>{
   const field=get('lis-field-'+i),host=field?.closest('.bk-item')||field;if(!host)return;
   host.scrollIntoView({block:'center',inline:'center'});(field.type==='hidden'?host.querySelector('button'):field)?.focus({preventScroll:true});
  };
  async function render(j,which,auto=false){
   if(dead||locked)return;
   sync();ready=false;
   if(get('lis-submit')){scrolls[current]=[get('bk-left')?.scrollTop||0,get('lis-submit').scrollTop];if(player){tracks[current]=player.currentTime;player.pause()}}
   current=j;const id=++epoch,m=materials[j],row=rows[j],key=rootId+(reading?':h:':m.questions[0]?.inlineLayout&&m.questions[0]?.inlinePaper?':sheet-2:':':sheet-1:')+j;
   const live=()=>!dead&&epoch===id;
   const tabs=full?'<div class="bk-tabs">'+rows.map((z,i)=>'<button type="button" data-section="'+i+'" class="'+(i===j?'active':'')+'">'+sectionName+' '+part(z)+'</button>').join('')+'</div>':'';
   const tools='<div class="bk-colors"><b>Bút tô</b>'+['Vàng','Xanh','Hồng'].map((label,i)=>'<button type="button" data-color="'+i+'" aria-label="'+label+'" title="'+label+'" class="ink'+i+'"></button>').join('')+'<button type="button" data-color="x" title="Xóa vùng chọn">Tẩy</button><button type="button" data-color="undo" title="Bỏ nét vừa tô">↶</button><button type="button" data-color="clean" title="Xóa hết màu phần này">Xóa hết</button></div>';
   const sheetHTML=reading?'':listeningView(row,m,sets[j],readonly,full,nav(),tabs,tools,ctx.words);
   if(!reading)note();
   app.classList.toggle('sheet-mode',!reading);
   app.classList.add('bk-wide');document.body.classList.add('bk-mode');
   app.innerHTML=!reading?sheetHTML:'<div class="bk-top"><button type="button" id="lis-back" aria-label="Quay lại">←</button><div class="bk-heading"><b>'+skillName+'</b><small>Vol '+volume(row)+' · '+esc(testLabel(row))+' · '+sectionName+' '+part(row)+'</small></div><div class="bk-numbers">'+nav()+'</div><span id="lis-count"></span>'+(readonly?'':'<time id="bk-time" aria-label="Thời gian đã làm">00:00</time>')+'<button id="lis-send" type="submit" form="lis-submit" class="primary" disabled>'+(readonly?'Xem kết quả':full?'Nộp full đề':'Nộp bài')+'</button></div><div class="bk-bar">'+tabs+(ctx.words?'<button id="bk-learn" type="button">Ôn từ</button>':'')+tools+'</div><div class="bk-spread bw-panes"><article id="bk-left" lang="en" class="bk-content">'+sourceHTML(row,m)+'</article><form id="lis-submit" lang="en" class="bk-content bk-questions">'+questionHTML(m,sets[j],readonly)+'</form></div>';
   const form=get('lis-submit'),send=get('lis-send');
   markTool(app,key);
   get('lis-back').onclick=()=>{save();back()};if(ctx.words)get('bk-learn').onclick=()=>{release();ctx.words()};
   q('[data-lis-nav]').forEach(b=>b.onclick=()=>+b.dataset.at===current?jump(+b.dataset.lisNav):render(+b.dataset.at,+b.dataset.lisNav));
   q('[data-section]').forEach(b=>b.onclick=()=>{if(+b.dataset.section!==current)render(+b.dataset.section)});
   const currentButton=app.querySelector('.bk-numbers .here');if(currentButton)currentButton.parentNode.scrollLeft=currentButton.offsetLeft-currentButton.parentNode.offsetLeft;
   form.oninput=e=>{if(readonly||e.target.dataset.qa==null)return;const i=+e.target.dataset.qa,before=!!sets[j][i].trim();sets[j][i]=e.target.value;scheduleSave();if(before!==!!sets[j][i].trim())counts()};
   form.onchange=e=>{if(e.target.tagName==='SELECT')form.oninput(e);save()};
   form.addEventListener('focusin',e=>{
    if(e.target.closest('.sheet-box'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
   });
   form.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.qa!=null){e.preventDefault();jump(+e.target.dataset.qa+1)}};
   q('[data-choice]').forEach(b=>b.onclick=()=>{
    if(readonly||String(getSelection()).trim()||app.querySelector('.bk-colors [aria-pressed="true"]'))return;
    const i=+b.dataset.for,v=sets[j][i]===b.dataset.choice?'':b.dataset.choice;sets[j][i]=v;get('lis-field-'+i).value=v;
    q('[data-for="'+i+'"]').forEach(y=>y.setAttribute('aria-pressed',String(y.dataset.choice===v)));counts();save();
   });
   form.onsubmit=e=>{
    e.preventDefault();if(!ready||locked)return;
    if(readonly){release();run(()=>showResult());return}
    const n=sets.flat().filter(s=>!s.trim()).length;
    if(!confirm((n?'Còn '+n+' câu bỏ trống. ':'')+(full?'Nộp cả 40 câu? Kết quả từng phần sẽ được lưu, lần trước vẫn có trong lịch sử.':'Nộp bài?')))return;
    run(async()=>{
     save();locked=true;send.disabled=true;app.inert=true;
     try{
      const result=full?await rpc('bw_lis_exam',{p_code:profile.code,p_rows:rows.map((z,k)=>({id:z.id,previous:materials[k].submitted_at,retake:materials[k].retake_started_at,seconds:Math.min(604800,Math.round(elapsed[k])),answers:sets[k]}))}):
       await call(0,'bw_lis_submit_attempt',{p_answers:sets[0],p_duration:Math.min(604800,Math.round(elapsed[0])),p_retake_started_at:m.retake_started_at||null});
      putLocal(rootId,null);if(!full)putLocal(originalKey,null);app.inert=false;release();await showResult(result);
     }catch(e){app.inert=false;send.disabled=false;locked=false;throw e}
    })
   };
   const scans=get('bk-scan'),type=get('bk-type'),toggle=get('bk-switch');
   async function images(){
    if(scans.hidden)return;
    try{
     await Promise.all(q('[data-img]').map(async el=>{const item=+el.dataset.img+1,url=await blob(j,'page',item);if(!live())return;el.src=url;try{await el.decode()}catch(e){media.invalidate(rows[j].id,'page',item);throw e}}));
    }catch(e){if(live()){note('Chưa tải được trang đề. Em hãy bấm Tải lại.',true);if(!toggle){scans.insertAdjacentHTML('afterbegin','<button type="button">Tải lại</button>');scans.firstChild.onclick=e=>{e.target.remove();note();images()}}}}
   }
   if(toggle)toggle.onclick=()=>{scans.hidden=!scans.hidden;type.hidden=!type.hidden;toggle.textContent=scans.hidden?'Xem đề gốc':'Xem dạng chữ';images()};
   if(!reading){
    player=get('lis-player');
    wireSheet(app,get,q,player,live,note,readonly,sets[j],()=>{counts();save()});
    const load=async()=>{get('bk-retry').hidden=true;try{
     const u=await blob(j,'audio',1);if(!live())return;
     player.onloadedmetadata=()=>{if(live()){player.currentTime=tracks[j]||0;player.playbackRate=+get('paper-rate').value}};
     player.src=u;get('bk-sound-status').textContent='';if(auto)player.play().catch(()=>{if(live())get('bk-sound-status').textContent='Bấm phát để tiếp tục.'});
     player.onended=()=>{if(full&&live()&&j+1<rows.length){tracks[j+1]=0;render(j+1,null,true);tracks[j]=0}};
     if(full&&j+1<rows.length)player.onplay=()=>{if(!live()||player.currentTime>0)return;blob(j+1,'audio',1).catch(()=>{})};
    }catch{if(live()){get('bk-sound-status').textContent='Lỗi audio';get('bk-retry').hidden=false}}};
    get('bk-retry').onclick=()=>{media.invalidate(rows[j].id,'audio',1);load()};load();
   }
   images();if(!live())return;
   ready=true;stamp=performance.now();counts();timer();save();send.disabled=false;
   if(scrolls[j]){if(get('bk-left'))get('bk-left').scrollTop=scrolls[j][0];form.scrollTop=scrolls[j][1]}
   if(which!=null)jump(which);
  }
  await render(Number.isInteger(saved.current)&&materials[saved.current]?saved.current:0);
  tick=setInterval(()=>{timer();if(!dead&&Math.floor(elapsed[current])%5===0)save()},1000);
  document.addEventListener('visibilitychange',save);window.addEventListener('pagehide',save);
  return release;
 }
 async function fullTest(ctx,rows){
  const {app,run,back,profile,rpc}=ctx;let child=null,dead=false;
  const clean=()=>{if(child){const previous=child;child=null;previous()}};
  ctx={...ctx,media:lessonMedia(ctx)};
  const stop=()=>{dead=true;clean();ctx.media.close()};
  const call=(r,method)=>rpc(method,{p_code:profile.code,p_assignment:r.id});
  const heading=()=>'<div class="w-head"><h1>'+skillName+' · Vol '+volume(rows[0])+' · '+esc(testLabel(rows[0]))+'</h1>'+btn('bk-back','← Danh sách')+'</div>';
  function menu(){app.querySelector('#bk-back').onclick=back}
  async function summary(result,states,changed){
   clean();if(dead)return;
   if(!states)states=reading?[]:await Promise.all(rows.map(r=>call(r,'bw_lis_start')));
   else if(!reading)states[changed]=await call(rows[changed],'bw_lis_start');
   if(dead)return;
   const pending=states.some(s=>s.dictation?.pending);
   app.innerHTML=heading()+'<section class="w-panel"><h2>Đã nộp · '+result.score+'/40</h2><p>'+ (pending?'Chữa từng phần và hoàn thành Dictation bắt buộc của mọi câu sai hoặc bỏ trống.':'Chọn từng phần để xem dẫn chứng và cách diễn đạt tương ứng.')+'</p><div class="bk-summary">'+rows.map((r,i)=>'<button data-detail="'+i+'">'+sectionName+' '+part(r)+' · '+esc(topic(r))+(states[i]?.dictation?.pending?' · Dictation '+states[i].dictation.done+'/'+states[i].dictation.required:'')+' →</button>').join('')+'</div></section>';
   menu();app.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>run(async()=>{child=await mount({...ctx,back:()=>run(()=>summary(result,states,+b.dataset.detail))},rows[+b.dataset.detail])}));
  }
  async function gate(){
   clean();if(dead)return;
   const states=await Promise.all(rows.map(r=>call(r,'bw_lis_start')));if(dead)return;
   const pending=!reading&&states.some(s=>s.dictation?.pending);
   if(pending){app.innerHTML=heading()+'<section class="w-panel"><h2>Hoàn thành Dictation trước khi làm lại</h2><div class="bk-summary">'+rows.map((row,i)=>states[i].dictation?.pending?'<button data-pending="'+i+'">Part '+part(row)+' · '+esc(topic(row))+' · '+states[i].dictation.done+'/'+states[i].dictation.required+' →</button>':'').join('')+'</div></section>';menu();app.querySelectorAll('[data-pending]').forEach(b=>b.onclick=()=>run(async()=>{child=await mount({...ctx,back:()=>run(gate)},rows[+b.dataset.pending])}));return}
   const ready=states.every(s=>s.passed);
   const sectionButtons=rows.map((row,i)=>{
    const state=states[i],total=state.vocab.length;
    const progress=total===0?'Không cần khảo':state.passed?'Đã đạt':(state.seen?.length||0)+'/'+total+' thẻ →';
    return '<button data-study="'+i+'" '+(total?'':'disabled')+'>'+(state.passed?'✓ ':'')+
      sectionName+' '+part(row)+' · '+esc(topic(row))+'<small>'+progress+'</small></button>';
   }).join('');
   const instruction=ready?'Đã mở đủ các phần. Em có thể chuyển phần trong lúc làm và nộp một lần.':
     'Đạt ít nhất 80% ở mỗi phần có khảo từ để mở đề.';
   app.innerHTML=heading()+'<section class="w-panel"><h2>Làm full đề · 40 câu</h2><p>'+instruction+
     '</p><div class="bk-summary">'+sectionButtons+'</div><button type="button" id="bk-start" class="primary" '+
     (ready?'':'disabled')+'>Bắt đầu làm đề</button></section>';
   menu();
   app.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>run(async()=>{child=await mount({...ctx,studyOnly:true,back:()=>run(gate),onUnlock:gate},rows[+b.dataset.study])}));
   app.querySelector('#bk-start').onclick=()=>run(async()=>{let ms=await Promise.all(rows.map(r=>call(r,'bw_lis_material')));if(!dead)child=await studio(ctx,rows,ms,summary)});
  }
  await gate();return stop;
 }



 // Wikimedia Commons: use photographs with a verifiable, relevant filename and a reusable licence.
 // No emoji fallback: it is better to omit an uncertain picture than teach the wrong meaning.
 const photoCache=new Map();
 const photoQueries={
  "harvest":["fruit harvesting","harvest","fruit"],"cultivation":["crop cultivation","crop"],
  "agriculture":["agricultural field","agricultur"],"farmland":["farmland","farmland"],
  "landscape":["landscape","landscape"],"woodland":["woodland","woodland"],"vegetation":["vegetation","vegetation"],
  "conservation":["wildlife conservation","conservation"],"habitat":["wildlife habitat","habitat"],
  "archaeologist":["archaeological excavation","excavat"],"archaeological":["archaeological excavation","archaeolog"],
  "bacteria":["bacteria microscopy","bacter"],"fertilizer":["fertilizer","fertiliz"],"fertiliser":["fertiliser","fertilis"],
  "footwear":["footwear shoes","shoe"],"physiotherapy":["physiotherapy exercise","physiotherap"],
  "voucher":["voucher coupon","voucher"],"documentation":["paper documents","document"],
  "identification":["identity card","identity card"],"deposit":["security deposit receipt","deposit"],
  "residential":["residential building","residential"],"construction":["building construction","construction"],
  "manufacturer":["factory manufacturing","manufactur"],"manufacturing":["factory manufacturing","manufactur"],
  "manufacture":["factory manufacturing","manufactur"],"machinery":["industrial machinery","machinery"],
  "appliance":["household appliance","appliance"],"antique":["antique furniture","antique"],
  "consultation":["medical consultation","consultation"],"childcare":["childcare centre","childcare"],
  "refreshments":["refreshment table","refreshment"],"rehearsal":["orchestra rehearsal","rehearsal"],
  "migration":["bird migration","migration"],"species":["wildlife species","species"],
  "satellite":["artificial satellite","satellite"],"trail":["hiking trail","trail"],
  "textile":["textile weaving","textile"],"geology":["geological rock layers","geolog"],
  "altitude":["mountain altitude","altitude"],"nutrient":["food nutrients","nutrient"],
  "component":["electronic component","component"],"emissions":["vehicle exhaust emissions","emission"],
  "endangered":["endangered species","endangered"],"layout":["floor plan layout","floor plan"],
  "organic":["organic produce","organic"],"calculation":["mathematical calculation","calculat"],
  "observation":["scientific observation","observation"],"demonstration":["science demonstration","demonstration"],
  "interviewee":["job interview","interview"],"applicant":["job interview","interview"],
  "recruitment":["job interview","interview"],"refurbish":["building renovation","renovat"]
 };
 function photoQuery(word){
  const term=String(word.word||'').toLowerCase().trim().replace(/\s*\([^)]*\)\s*$/,'');
  if(!term||term.length>80)return null;
  const meaning=String(word.meaning||'').toLowerCase();
  // A word with several senses is searched only when its Vietnamese sense fits the illustration.
  if(term==='deposit'&&!/cọc|gửi tiền/.test(meaning))return null;
  if(term==='construction'&&!/xây|thi công/.test(meaning))return null;
  if(term==='migration'&&/người|dân số|lao động/.test(meaning))return ['human migration','migration'];
  if(term==='migration'&&!/chim|di cư/.test(meaning))return null;
  if(term==='consultation'&&!/khám|tư vấn/.test(meaning))return null;
  if(photoQueries[term])return photoQueries[term];
  // The definition must signal something concrete; abstract vocabulary remains text-only.
  if(!/^(?:cái |con |chiếc |loài )?(?:cây|hoa|quả|chim|cá|côn trùng|động vật|thực vật|nấm|vi khuẩn|núi|đồi|sông|hồ|bãi biển|rừng|đầm|đảo|đất|đá|khoáng|mỏ|hang|tàu|xe|máy|thiết bị|dụng cụ|công cụ|tòa nhà|cầu|nhà máy|bến|cảng|đường|vườn|trang trại|giày|áo|quần|mũ|bánh|thực phẩm|thức ăn|đồ uống|bảo tàng|nhà kho|sân vận động|bệnh viện|thư viện|tháp|lều|bàn|ghế|giường|vải|đồ gỗ|kính|hộp|túi)(?:\b|$|\s)/u.test(meaning))return null;
  if(!/^[a-z][a-z -]+$/.test(term))return null;
  const words=term.split(/[\s-]+/).filter(x=>x.length>2&&!['the','and','with','for','from'].includes(x));
  return words.length?[term,...words]:null;
 }
 const plainMeta=s=>new DOMParser().parseFromString(String(s||''),'text/html').body.textContent.trim();
 function validCommonsUrl(value,host){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host?u.href:''}catch{return ''}}
 function getPhoto(spec){
  const key=spec.join('|');if(photoCache.has(key))return photoCache.get(key);
  const task=(async()=>{
   const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:'6',gsrlimit:'12',gsrsearch:spec[0],prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'420',iiextmetadatafilter:'LicenseShortName|Artist|Attribution|ImageDescription'});
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6500);
   try{
    const response=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)return null;
    const result=await response.json();
    for(const page of Object.values(result.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0))){
     const i=page.imageinfo?.[0],meta=i?.extmetadata||{},file=String(page.title||'').toLowerCase().replace(/[_-]/g,' ');
     if(!i||!/^image\/(?:jpeg|png|webp)$/.test(i.mime||'')||!spec.slice(1).every(word=>file.includes(word.toLowerCase())))continue;
     if(/\b(?:logo|icon|flag|poster|stamp|screenshot|coat of arms|map|chart)\b/.test(file))continue;
     const licence=plainMeta(meta.LicenseShortName?.value);
     if(!/^(?:CC BY(?:-SA)?(?: [234]\.\d)?|CC0(?: 1\.0)?|Public domain|PDM(?: 1\.0)?)$/i.test(licence))continue;
     const url=validCommonsUrl(i.thumburl,'thumb.wikimedia.org')||validCommonsUrl(i.thumburl,'upload.wikimedia.org')||validCommonsUrl(i.url,'upload.wikimedia.org'),source=validCommonsUrl(i.descriptionurl,'commons.wikimedia.org');
     if(!url||!source)continue;
     const credit=plainMeta(meta.Attribution?.value||meta.Artist?.value);
     if(/^CC BY/i.test(licence)&&!credit)continue;
     return {url,source,credit,licence};
    }
    return null;
   }catch{return null}finally{clearTimeout(timer)}
  })();
  photoCache.set(key,task);return task;
 }
 function artHTML(word){const local=window.BWPhotos?.markup(word);if(local)return local;return photoQuery(word)?'<span class="bk-photo" hidden><img alt="" referrerpolicy="no-referrer" decoding="async"></span>':''}
 function loadCardPhoto(card,word,flipped){
  if(window.BWPhotos?.attach(card,word,flipped))return;
  const spec=photoQuery(word),slot=card.querySelector('.bk-photo');
  if(!spec||!slot)return;
  const credit=document.createElement('small');credit.className='bk-credit';credit.hidden=true;
  card.insertAdjacentElement('afterend',credit);
  // Painting the current card never waits on a third-party image.
  setTimeout(async()=>{
   if(!card.isConnected)return;
   const data=await getPhoto(spec);if(!data||!card.isConnected)return;
   const img=slot.querySelector('img');
   img.onload=()=>{
    if(!card.isConnected)return;
    slot.hidden=false;credit.hidden=false;
    const link=document.createElement('a');link.href=data.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Nguồn ảnh · Wikimedia Commons · '+data.licence;
    credit.replaceChildren(link);
    if(data.credit)credit.append(document.createTextNode(' · '+data.credit));
   };
   img.onerror=()=>{slot.hidden=true;credit.hidden=true};
   img.alt='Ảnh minh họa: '+word.word;img.src=data.url;
  },160);
 }

 function teacherProgress(roster,progress){
  const map=new Map(progress.map(p=>[p.roster_id,p]));
  const rows=roster.map(r=>{
   const p=map.get(r.id);
   const viewed=p?p.seen+'/'+p.total:'Chưa xem';
   const score=p?.score!=null?p.score+'/'+(p.score_total||10):'—';
   const status=p?.passed?'Đã mở '+skillName:p?'Chưa đạt':'Chưa bắt đầu';
   return '<tr><td>'+esc(r.name)+'</td><td>'+(p?.total===0?'—':viewed)+'</td><td>'+
     (p?.total===0&&p.score==null?'Miễn khảo':score)+'</td><td>'+(p?.attempts||0)+'</td><td>'+status+'</td></tr>';
  }).join('');
  return '<section class="w-panel lis-teacher"><h2>Tiến độ học từ trước khi làm bài</h2>'+
    '<p class="w-note">Đạt ít nhất 80% để mở đề.</p><div class="tablewrap"><table class="wr-table">'+
    '<thead><tr><th>Học sinh</th><th>Thẻ đã xem</th><th>Khảo từ vựng</th><th>Số lần</th><th>Trạng thái</th></tr></thead>'+
    '<tbody>'+rows+'</tbody></table></div></section>';
 }
 async function mount(ctx,a){
  const {app,profile,rpc,back,note,run}=ctx;
  let closed=false,currentStage=0,navBusy=false,review=null,materialTask=null;
  const media=ctx.media||lessonMedia(ctx);
  const args={p_code:profile.code,p_assignment:a.id},call=(n,x={})=>rpc(n,{...args,...x});
  const get=id=>app.querySelector('#'+id),bind=(id,fn)=>{const e=get(id);if(e)e.onclick=fn};
  const db=await call('bw_lis_start');let closeStudio=null;
  const quizSize=Math.min(10,db.vocab.length);
  const required=Math.ceil(quizSize*4/5)+'/'+quizSize;
  let seen=new Set(db.seen||[]),index=db.vocab.findIndex((_,i)=>!seen.has(i)),flipped=false,quiz=db.quiz,chosen=Array(quizSize).fill(null),material=null;
  if(index<0)index=0;
  const viewed=new Set(seen);let studySync=null,suppressFlipUntil=0;
  // Record viewed cards automatically, one RPC at a time; the quiz still checks server progress.
  function syncStudy(){
   if(studySync)return studySync;
   studySync=(async()=>{for(const i of viewed)if(!seen.has(i)){const v=await call('bw_lis_study',{p_index:i});seen=new Set(v)}})().finally(()=>{studySync=null});
   return studySync;
  }
  const draftBase='bw-lis:'+profile.id+':'+a.id;
  const draftKey=()=>draftBase+(db.retake_started_at?':'+db.retake_started_at:'');
  const quizDraftKey=draftBase+':quiz';
  function restoreQuiz(){try{const saved=JSON.parse(localStorage.getItem(quizDraftKey)||'null');if(saved?.quiz===JSON.stringify(quiz)&&saved.chosen?.length===quiz.length&&saved.chosen.every((v,i)=>v===null||(Number.isInteger(v)&&v>=0&&v<quiz[i].options.length)))chosen=saved.chosen}catch{}}
  function saveQuiz(){try{localStorage.setItem(quizDraftKey,JSON.stringify({quiz:JSON.stringify(quiz),chosen}))}catch{}}
  if(quiz)restoreQuiz();
  const unlocked=()=>[true,viewed.size>=db.vocab.length,!!db.passed,!!db.submitted_at&&!db.retake_started_at,!reading&&!!db.submitted_at&&!db.retake_started_at&&!!db.dictation?.required];
  const completed=()=>[viewed.size>=db.vocab.length,!!db.passed,!!db.submitted_at&&!db.retake_started_at,!!db.submitted_at&&!db.retake_started_at,!!db.submitted_at&&!db.retake_started_at&&!db.dictation?.pending];
  async function openQuiz(){
   if(!quizSize||viewed.size<db.vocab.length)return;
   await syncStudy();
   if(closed)return;
   if(!quiz){
    const questions=await call('bw_lis_quiz');
    if(questions.length!==quizSize)throw Error('Danh sách từ đã thay đổi. Em mở lại bài nhé.');
    quiz=questions;
    chosen=Array(quiz.length).fill(null);
    restoreQuiz();
   }
   if(!closed)renderQuiz();
  }
  async function go(stage){
   if(closed||navBusy||stage===currentStage||!unlocked()[stage])return;
   navBusy=true;
   try{if(stage===0){flipped=false;study()}else if(stage===1)await openQuiz();else if(stage===2)await listening();else if(stage===3)await result();else if(stage===4)await dictation()}
   finally{navBusy=false}
  }
  async function beginRetake(){
   if(closed||navBusy||!db.passed||!db.submitted_at||db.dictation?.pending)return;
   if(!db.retake_started_at&&!confirm('Làm lại bài từ đầu? Kết quả lần trước vẫn được lưu cho đến khi nộp bài mới.'))return;
   navBusy=true;
   try{const t=await call('bw_lis_begin_retake');if(closed)return;db.retake_started_at=t.retake_started_at;resetAttempt();await listening();note('Đã mở lần làm lại. Tiến độ học từ và khảo được giữ nguyên.')}
   finally{navBusy=false}
  }
  function head(stage,sub,action=''){
   const steps=['Học từ vựng','Khảo '+quizSize+' câu',skillName,'Chữa bài'];if(!reading)steps.push('Dictation');const open=unlocked(),done=completed();currentStage=stage;
   return '<div class="w-head"><div><h1>'+esc('Vol '+volume(a)+' · '+testLabel(a)+' · '+sectionName+' '+db.part)+'</h1><p>'+esc(db.topic+' · '+sub)+'</p></div><div class="w-actions">'+action+btn('lis-back','← Danh sách')+'</div></div><nav class="lis-steps" aria-label="Quy trình làm bài">'+steps.map((label,i)=>!quizSize&&i<2?'':'<button type="button" data-lis-stage="'+i+'" class="'+(i===stage?'current':done[i]?'complete':'')+'" '+(i===stage?'aria-current="step" disabled':!open[i]?'disabled title="Hoàn thành bước trước để mở"':'')+'><b>'+(done[i]&&i!==stage?'✓':i+(quizSize?1:-1))+'</b>'+esc(label)+(!open[i]&&!done[i]?' <small aria-label="Chưa mở">🔒</small>':'')+'</button>').join('')+'</nav>';
  }
  const set=(html)=>{if(closed)return;get('lis-player')?.pause();get('lis-review-player')?.pause();get('lis-dictation-player')?.pause();if('speechSynthesis' in window)speechSynthesis.cancel();app.innerHTML=html;bind('lis-back',back);bind('lis-retake',()=>run(beginRetake));bind('lis-view-result',()=>run(()=>go(3)));app.querySelectorAll('[data-lis-stage]:not([disabled])').forEach(b=>b.onclick=()=>run(()=>go(Number(b.dataset.lisStage))))};
  const safe=fn=>()=>run(async()=>{if(!closed)await fn()});
  function moveCard(delta,focus=false){
   const next=index+delta;if(closed||!get('lis-flip')||next<0||next>=db.vocab.length)return;
   index=next;flipped=false;study(delta>0?'next':'prev',focus);
  }
  function studyKeys(e){
   if(closed||!get('lis-flip')||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;
   if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveCard(e.key==='ArrowLeft'?-1:1,true)}
  }
  function study(motion='',focus=false){
   if(closed)return;
   const word=db.vocab[index],total=db.vocab.length;
   viewed.add(index);
   const done=viewed.size>=total;
   set(head(0,'Học '+total+' từ và cụm từ · B2+')+'<section class="w-panel lis-study"><div class="lis-progress"><span>Đã xem '+viewed.size+'/'+total+' thẻ</span><progress aria-label="Tiến độ xem thẻ" max="'+total+'" value="'+viewed.size+'"></progress></div><button type="button" class="cardflip lis-study-card '+(flipped?'card-back':'card-front')+(motion?' motion-'+motion:'')+'" id="lis-flip" aria-label="Lật thẻ">'+artHTML(word)+'<span class="term">'+esc(flipped?word.meaning:word.word)+'</span>'+(!flipped&&word.ipa?'<span class="lis-study-ipa">'+esc(word.ipa)+'</span>':'')+'<span class="hint">Bấm để lật thẻ</span></button><div class="lis-study-actions">'+btn('lis-prev','← Trước')+btn('lis-tts','🔊 Phát âm')+'<strong aria-live="polite">'+(index+1)+' / '+total+'</strong>'+btn('lis-next','Tiếp →')+'</div>'+(db.score!=null&&!db.passed?'<p class="lis-alert">Lần trước: '+db.score+'/'+(db.score_total||10)+'. Cần đạt tối thiểu '+required+'.</p>':'')+'<button type="button" class="primary lis-quiz-start" id="lis-quiz-start" '+(done?'':'disabled')+'>Bắt đầu khảo '+quizSize+' câu</button></section>');
   const card=get('lis-flip');
   loadCardPhoto(card,word,flipped);
   bind('lis-flip',()=>{if(Date.now()<suppressFlipUntil)return;flipped=!flipped;study(flipped?'flip-front':'flip-back',true)});
   let touch=null;
   card.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,id:e.touches[0].identifier}:null},{passive:true});
   card.addEventListener('touchmove',e=>{if(!touch||e.touches.length!==1){touch=null;return}const t=e.touches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;if(t.identifier!==touch.id||(Math.abs(dy)>25&&Math.abs(dy)>Math.abs(dx))){touch=null;return}if(Math.abs(dx)>12&&Math.abs(dx)>1.3*Math.abs(dy)&&e.cancelable)e.preventDefault()},{passive:false});
   card.addEventListener('touchend',e=>{const start=touch;touch=null;if(!start)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);if(!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>=45&&Math.abs(dx)>1.35*Math.abs(dy)){suppressFlipUntil=Date.now()+500;if(e.cancelable)e.preventDefault();moveCard(dx<0?1:-1)}},{passive:false});
   card.addEventListener('touchcancel',()=>{touch=null},{passive:true});
   get('lis-prev').disabled=index===0;bind('lis-prev',()=>moveCard(-1));
   get('lis-next').disabled=index===total-1;bind('lis-next',()=>moveCard(1));
   bind('lis-tts',()=>{if('speechSynthesis' in window){speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(word.word);utter.lang='en-GB';speechSynthesis.speak(utter)}else note('Thiết bị không hỗ trợ phát âm.',true)});
   bind('lis-quiz-start',safe(()=>go(1)));
   if(focus)card.focus({preventScroll:true});
   if(!studySync&&Array.from(viewed).some(i=>!seen.has(i)))syncStudy().catch(e=>{if(!closed&&get('lis-flip'))note('Chưa lưu được tiến độ. Sẽ thử lại khi chuyển thẻ hoặc bắt đầu khảo.',true)});
  }
  function renderQuiz(){
   const types={en_vi:'Chọn nghĩa tiếng Việt',vi_en:'Chọn từ tiếng Anh',audio:'Nghe và chọn từ tiếng Anh',ipa:'Đọc IPA và chọn từ tiếng Anh'};
   set(head(1,'Từ vựng · đạt ít nhất '+required)+'<section class="w-panel lis-quiz"><form id="lis-quiz-form">'+quiz.map((q,i)=>'<fieldset class="lis-quiz-q"><legend><span class="lis-quiz-type">Câu '+(i+1)+' · '+esc(types[q.type]||types.en_vi)+'</span>'+(q.type==='audio'?'<button type="button" class="lis-quiz-speak" data-quiz-speak="'+i+'">▶ Nghe từ</button><span class="lis-quiz-fallback" id="lis-quiz-fallback-'+i+'" hidden></span>':'<span class="lis-quiz-prompt">'+esc(q.prompt||q.word)+'</span>')+'</legend><div class="lis-options">'+q.options.map((v,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'" '+(chosen[i]===j?'checked':'')+' required><span>'+esc(v)+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="lis-quiz-footer"><p id="lis-quiz-count"></p><button type="submit" class="primary">Nộp khảo từ vựng</button></div></form></section>');
   app.querySelectorAll('[data-quiz-speak]').forEach(b=>{
    const i=Number(b.dataset.quizSpeak),q=quiz[i],fallback=()=>{const e=get('lis-quiz-fallback-'+i);if(e){e.hidden=false;e.textContent='IPA: '+(q.ipa||'Không hỗ trợ phát âm');}};
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){fallback();b.disabled=true}
    b.onclick=()=>{if(closed)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(q.speech||q.word);u.lang='en-GB';u.rate=.9;u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')fallback()};speechSynthesis.speak(u)}catch{fallback()}};
   });
   const count=()=>get('lis-quiz-count').textContent='Đã trả lời '+chosen.filter(x=>x!==null).length+'/'+quiz.length;
   get('lis-quiz-form').onchange=e=>{const m=e.target.name.match(/^q(\d+)$/);if(m){chosen[Number(m[1])]=Number(e.target.value);saveQuiz();count()}};
   count();
   get('lis-quiz-form').onsubmit=e=>{
    e.preventDefault();
    if('speechSynthesis' in window)speechSynthesis.cancel();
    run(async()=>{
     if(chosen.some(x=>x===null))throw Error('Trả lời đủ '+quiz.length+' câu.');
     const result=await call('bw_lis_quiz_submit',{p_answers:chosen});
     const total=result.total||quiz.length;
     const score=result.score+'/'+total;
     if(!db.passed||db.score==null||result.score*(db.score_total||10)>db.score*total){
      db.score=result.score;
      db.score_total=total;
     }
     db.passed=result.passed;
     quiz=null;
     chosen=Array(quizSize).fill(null);
     try{localStorage.removeItem(quizDraftKey)}catch{}
     if(!result.passed){
      note('Kết quả '+score+'. Hãy ôn lại rồi khảo lại.',true);
      index=0;flipped=false;study();return;
     }
     note(result.attempt_passed===false?'Lần ôn này: '+score+'. Em vẫn có thể làm bài.':'Đạt '+score+'. Đã mở bài tập!');
     await listening();
    });
   };
  }
  function getMaterial(){
   if(material)return Promise.resolve(material);
   if(!materialTask){
    const task=call('bw_lis_material').then(m=>{
     if(materialTask===task&&!closed)material=m;
     return m;
    }).finally(()=>{if(materialTask===task)materialTask=null});
    materialTask=task;
   }
   return materialTask;
  }
  async function loadAudio(){
   const m=await getMaterial();
   if(closed)throw Error('Đã đóng bài.');
   return media.asset(a.id,'audio',1,m.audio_chunks);
  }
  const pageUrl=i=>media.asset(a.id,'page',i+1);
  function resetAttempt(){material=null;materialTask=null;review=null}
  async function listening(){
   if(ctx.onUnlock)return ctx.onUnlock();
   material=await getMaterial();
   if(closed)return;
   db.retake_started_at=material.retake_started_at||null;
   currentStage=2;
   closeStudio=await studio({...ctx,media,words:quizSize?()=>{closeStudio=null;flipped=false;study()}:null},[a],[material],async res=>{
    closeStudio=null;
    if(res){db.submitted_at=res.submitted_at;db.retake_started_at=null;review=null;material={...material,submitted_at:res.submitted_at,answers:res.answers,retake_started_at:null}}
    await result();
   });
  }
  async function bookResult(x){
   const r=displayReport(x.report,a),by=new Map(x.review.map(e=>[e.number,e])),bad=r.marks.filter(m=>m.status!=='correct');
   const chips=r.marks.map(m=>'<button type="button" data-book-q="'+m.number+'" class="bw-mark '+(m.status==='correct'?'bw-right':'bw-miss')+'">'+(m.status==='correct'?'✓ ':'')+m.number+'</button>').join('');
   set(head(3,'Đã hoàn thành '+sectionName+' '+db.part,btn('lis-retake','Làm lại bài',true))+BWReports.summary(r,{duration:x.duration_seconds,submitted:x.submitted_at})+
   '<section class="w-panel bw-review"><h2>Chữa bài '+skillName+'</h2><nav aria-label="Chọn câu xem dẫn chứng">'+chips+'</nav><div id="bw-explain"></div></section>');
   const pane=get('bw-explain');
   let serial=0;
   function select(n){
    const seq=++serial;get('lis-review-player')?.pause();
    app.querySelectorAll('[data-book-q]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bookQ===n)));
    const m=r.marks.find(m=>m.number===n),e=by.get(n);
    if(!m||!e){pane.textContent='Chưa có dẫn chứng cho câu này.';return}
    const answer=keyForms(m),clip=e.clip;
    pane.innerHTML='<div><h3>Câu '+n+(m.group?' · Nhóm '+esc(m.group):'')+'</h3><p lang="en">'+esc(e.question||'')+'</p><p>'+esc(e.vn||'')+'</p><p>Bài làm <strong>'+esc(m.answer||'Bỏ trống')+'</strong></p><p>Đáp án <strong class="bw-key">'+esc(answer[0])+'</strong></p>'+(answer.length>1?'<small>Cũng chấp nhận '+esc(answer.slice(1).join(', '))+'</small>':'')+mappingHtml(e)+'</div><div>'+
     '<h3>'+(reading?'Dẫn chứng'+(e.para?' · Đoạn '+esc(e.para):''):'Dẫn chứng trong bài nghe')+'</h3>'+
     (reading||!clip?'':'<button class="primary" type="button" id="listen-part">'+paperIcon('play',15)+' Nghe '+clipTime(clip.start)+' – '+clipTime(clip.end)+'</button><audio id="lis-review-player" controls hidden></audio>')+
     '<blockquote class="lis-quote" lang="en">'+evidenceScript(e)+'</blockquote>'+(e.translation?'<p>'+esc(e.translation)+'</p>':'')+(e.paraphrase?'<h4>Giải thích</h4><p>'+esc(e.paraphrase)+'</p>':'')+'</div>';
    bind('listen-part',()=>run(async()=>{
     const url=await loadAudio();if(closed||seq!==serial||pane!==get('bw-explain'))return;
     const player=get('lis-review-player');player.hidden=false;
     if(!player.src)player.src=url;
     player.currentTime=clip.start;
     player.ontimeupdate=()=>{if(player.currentTime>=clip.end&&!player.paused)player.pause()};
     player.onplay=()=>{if(player.currentTime>=clip.end)player.currentTime=clip.start};
     try{await player.play()}catch{note('Bấm phát trên thanh audio để nghe.')}
    }));
   }
   app.querySelectorAll('[data-book-q]').forEach(b=>b.onclick=()=>select(+b.dataset.bookQ));
   select((bad[0]||r.marks[0]).number);
  }

  async function result(){
   if(db.retake_started_at)return;const x=await call('bw_lis_review');if(closed)return;if(db.submitted_at!==x.submitted_at)resetAttempt();review=x;db.submitted_at=x.submitted_at;db.dictation=x.dictation;if(reading)return bookResult(x);const r=displayReport(x.report,a),by=new Map(x.review.map(q=>[q.number,q])),marks=new Map(r.marks.map(m=>[m.number,m])),bad=r.marks.filter(m=>m.status==='wrong'||m.status==='blank');
   let active=null,seq=0;
   set(head(3,(db.dictation?.pending?'Đã nộp · cần hoàn thành Dictation':'Đã hoàn thành Part '+db.part),db.dictation?.pending?'':btn('lis-retake','Làm lại bài',true))+BWReports.summary(r,{duration:x.duration_seconds,submitted:x.submitted_at})+(db.dictation?.pending?'<section class="w-panel lis-dictation-callout"><div><h2>Dictation bắt buộc</h2><p>Chữa bài xong, nghe và chép lại '+db.dictation.required+' đoạn dẫn chứng của các câu sai hoặc bỏ trống. Đã hoàn thành '+db.dictation.done+'/'+db.dictation.required+'.</p></div>'+btn('lis-start-dictation','Tiếp tục Dictation →',true)+'</section>':db.dictation?.enabled?'<p class="lis-dictation-complete">✓ '+(db.dictation.required?'Đã hoàn thành Dictation.':'Tất cả câu đều đúng — không cần Dictation.')+'</p>':'')+'<section class="w-panel lis-review-workspace"><div class="lis-review-nav"><h2>Chữa bài Listening</h2><div class="lis-review-numbers" aria-label="Câu cần chữa">'+r.marks.map(m=>'<button class="'+(m.status==='correct'?'correct':'wrong')+'" type="button" data-review-q="'+m.number+'" aria-label="Nghe dẫn chứng câu '+m.number+'" aria-pressed="false">'+m.number+'</button>').join('')+'</div></div><div class="lis-review-split"><aside id="lis-evidence-panel" class="lis-review-pane" aria-label="Dẫn chứng"><div id="lis-evidence-content"></div></aside><section class="lis-review-paper" aria-label="Đề đã chấm"><div class="lis-review-paper-head">Đề bài · Part '+db.part+'</div><div id="lis-review-paper">'+r.marks.map(reviewControl).join(' ')+'</div></section></div></section>');
   bind('lis-start-dictation',safe(()=>go(4)));
   const pane=get('lis-evidence-content');
   function selection(){
    app.querySelectorAll('[data-review-q]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.reviewQ)===active)));
   }
   async function select(n,autoplay=false){
    const m=marks.get(n),e=by.get(n);if(closed||get('lis-evidence-content')!==pane||!m)return;
    const generation=++seq;get('lis-review-player')?.pause();active=n;selection();
    pane.innerHTML=evidenceHtml(n,m,e);
    get('lis-evidence-panel').scrollTop=0;
    const paper=app.querySelector('.lis-review-paper'),chip=paper?.querySelector('[data-review-q="'+n+'"]');
    if(autoplay&&window.innerWidth>800&&chip){
     const a=chip.getBoundingClientRect(),b=paper.getBoundingClientRect();
     if(a.top<b.top||a.bottom>b.bottom)paper.scrollTop+=a.top-b.top-(b.height-a.height)/2;
    }
    if(!e)return;
    const player=get('lis-review-player'),status=get('lis-clip-status'),play=get('lis-play-evidence');

    const contextPlay=get('lis-play-context');
    async function listen(expanded=false){
     if(!e.clip){status.textContent='Chưa có mốc audio cho câu này.';return}
     play.disabled=true;if(contextPlay)contextPlay.disabled=true;status.textContent='Đang tải đoạn dẫn chứng…';
     try{
      player.pause();player.onloadedmetadata=null;player.ontimeupdate=null;player.onplay=null;
      const exact=!expanded&&e.clip.byte_start!=null&&m.status!=='correct';
      const url=exact?await media.clip(a.id,x.submitted_at,n,e.clip):await loadAudio();
      if(closed||generation!==seq||get('lis-evidence-content')!==pane)return;
      const start=Math.max(0,e.clip.start-(expanded?15:0)),end=e.clip.end+(expanded?15:0);
      if(!exact){
       const seek=()=>{player.currentTime=start};
       player.onloadedmetadata=seek;
       player.ontimeupdate=()=>{if(player.currentTime>=end)player.pause()};
       player.onplay=()=>{if(player.currentTime<start||player.currentTime>=end)player.currentTime=start};
      }
      if(player.src!==url){player.src=url}else if(!exact&&player.readyState>=1)player.currentTime=start;else if(exact&&player.readyState>=1)player.currentTime=0;
      player.hidden=false;status.textContent=expanded?'Đang phát khoảng '+clipTime(start)+' – '+clipTime(end)+' (ước lượng).':'';
      try{await player.play()}catch{if(generation===seq)status.textContent='Bấm nút phát trên thanh audio để nghe.'}
     }catch(err){if(!closed&&generation===seq)status.textContent='Không tải được đoạn dẫn chứng. Bấm nghe để thử lại.'}
     finally{if(!closed&&generation===seq){play.disabled=false;if(contextPlay)contextPlay.disabled=false}}
    }
    play.onclick=()=>listen(false);
    if(contextPlay)contextPlay.onclick=()=>listen(true);
    if(autoplay){if(window.innerWidth<=800)get('lis-evidence-panel')?.scrollIntoView({block:'start',behavior:'smooth'});await listen()}
   }
   const bindReview=()=>{app.querySelectorAll('[data-review-q]').forEach(b=>b.onclick=()=>select(Number(b.dataset.reviewQ),true));selection()};
   bindReview();if(r.marks.length)select((bad[0]||r.marks[0]).number);
   BWReports.bind(app);
   const paperEl=get('lis-review-paper');
   // Review controls stay usable while images are still loading.
   async function renderPaper(){
    try{
     const material=await getMaterial();
     if(closed||get('lis-review-paper')!==paperEl)return;
     const paper=material.questions[0]?.inlinePaper||material.questions[0]?.paper;if(typeof paper!=='string'||!paper.trim()){paperEl.innerHTML=listeningPaper(material,material.questions.map(q=>marks.get(q.number)?.answer||''),true);await Promise.all([...paperEl.querySelectorAll('[data-img]')].map(async el=>{el.src=await pageUrl(Number(el.dataset.img))}));return;}
     const imageUrls={},figs=[...new Set([...paper.matchAll(/^@figure (\d+) /gm)].map(m=>Number(m[1])))];
     await Promise.all(figs.map(async i=>{imageUrls[i]=await pageUrl(i)}));
     if(closed||get('lis-review-paper')!==paperEl)return;
     paperEl.innerHTML=textPaper(paper,material.questions,material.questions.map(q=>marks.get(q.number)?.answer||''),imageUrls,marks);
     bindReview();
    }catch(err){if(!closed&&get('lis-review-paper')===paperEl)paperEl.insertAdjacentHTML('beforeend','<p class="lis-review-note">Không tải được bố cục đề. Vẫn có thể nghe từng câu ở danh sách trên.</p>')}
   }
   void renderPaper();
  }

  async function dictation(){
   if(reading||db.retake_started_at)return;
   const x=review&&review.submitted_at===db.submitted_at?review:await call('bw_lis_review');if(closed)return;
   let state=x.dictation;db.dictation=state;
   if(!state?.required){await result();return}
   const evidence=new Map(x.review.map(e=>[e.number,e])),nums=state.numbers;
   let active=nums.find(n=>!state.items[n]?.done)??nums[0],serial=0,rate=1,busy=false;
   const key=n=>'bw-lis-dictation:'+profile.id+':'+a.id+':'+x.submitted_at+':'+n;
   const time=s=>Math.floor(Math.max(0,s||0)/60)+':'+String(Math.floor(Math.max(0,s||0))%60).padStart(2,'0');
   function render(){
    if(closed)return;
    if(!state.pending){
     set(head(4,'Đã hoàn thành Part '+db.part,btn('lis-retake','Làm lại bài',true))+'<section class="w-panel lis-dictation-finish"><h2>✓ Hoàn thành Dictation!</h2><p>Em đã nghe, chép và đối chiếu đủ '+state.required+'/'+state.required+' đoạn dẫn chứng.</p><div class="w-actions">'+btn('lis-dictation-review','← Xem lại bài')+btn('lis-dictation-home','Về danh sách',true)+'</div></section>');
     bind('lis-dictation-review',safe(()=>go(3)));bind('lis-dictation-home',back);return;
    }
    const n=active,e=evidence.get(n),item=state.items[n],done=!!item?.done,seq=++serial;
    set(head(4,'Nghe chép dẫn chứng · bắt buộc')+
     '<section class="w-panel lis-dictation"><div class="lis-dictation-header"><div><h2>Nghe và chép lại</h2><p id="lis-dictation-progress">Đã hoàn thành '+state.done+'/'+state.required+' câu sai hoặc bỏ trống</p></div><progress max="'+state.required+'" value="'+state.done+'" aria-label="Tiến độ Dictation"></progress></div>'+
     '<nav class="lis-dictation-numbers" aria-label="Câu cần Dictation">'+nums.map(q=>'<button type="button" data-dictation-q="'+q+'" '+(q===n?'aria-current="step" ':'')+'class="'+(state.items[q]?.done?'complete':q===n?'current':'')+'" '+(!state.items[q]?.done&&q!==n?'disabled':'')+'>'+(state.items[q]?.done?'✓ ':'')+q+'</button>').join('')+'</nav>'+
     '<div class="lis-dictation-body"><div class="lis-dictation-meta"><strong>Câu '+n+'</strong><span>Đoạn '+(nums.indexOf(n)+1)+'/'+nums.length+'</span></div><audio id="lis-dictation-player" preload="metadata"></audio><div class="lis-dictation-audio"><button class="primary" type="button" id="lis-dictation-play" disabled>▶ Phát</button><button type="button" id="lis-dictation-replay" disabled>↻ Nghe lại</button><output id="lis-dictation-time">0:00 / 0:00</output><input type="range" id="lis-dictation-seek" min="0" max="1" step=".1" value="0" aria-label="Vị trí đoạn nghe" disabled><label>Tốc độ <select id="lis-dictation-rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label></div><p id="lis-dictation-status" role="status">Đang tải audio dẫn chứng…</p>'+
     '<form id="lis-dictation-form"><label for="lis-dictation-input">Bản chép của em</label><textarea id="lis-dictation-input" rows="6" maxlength="8000" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en" placeholder="Type what you hear…" '+(done?'readonly':'')+'></textarea><div class="lis-dictation-actions"><button class="primary" type="submit" id="lis-dictation-check" '+(done?'hidden':'disabled')+'>Kiểm tra</button><button type="button" id="lis-dictation-next" '+(done?'':'hidden')+'>Câu tiếp theo →</button></div></form><div id="lis-dictation-feedback" aria-live="polite"></div></div></section>');
    const input=get('lis-dictation-input'),check=get('lis-dictation-check'),feedback=get('lis-dictation-feedback'),player=get('lis-dictation-player'),play=get('lis-dictation-play'),replay=get('lis-dictation-replay'),seek=get('lis-dictation-seek'),status=get('lis-dictation-status');
    const live=()=>!closed&&seq===serial&&currentStage===4&&get('lis-dictation-player')===player;
    let start=0,end=0,ready=false,heard=!!item;
    try{input.value=done?item.text:localStorage.getItem(key(n))??item?.text??''}catch{input.value=item?.text??''}
    const save=()=>{try{localStorage.setItem(key(n),input.value)}catch{}};
    input.oninput=()=>{save();feedback.replaceChildren();check.disabled=!heard||!input.value.trim()};
    input.onpaste=input.ondrop=ev=>ev.preventDefault();
    app.querySelectorAll('[data-dictation-q]:not([disabled])').forEach(b=>b.onclick=()=>{active=+b.dataset.dictationQ;render()});
    bind('lis-dictation-next',()=>{active=nums.find(q=>!state.items[q]?.done)??n;render()});
    function comparison(saved){
     feedback.innerHTML='<div class="lis-dictation-comparison"><h3>'+ (saved.exact?'✓ Bản chép khớp script':saved.done?'✓ Đã đối chiếu':'Đối chiếu bản chép')+'</h3><p class="lis-dictation-label">Em đã chép</p><p lang="en" class="lis-dictation-transcript">'+esc(saved.text)+'</p><p class="lis-dictation-label">Script dẫn chứng đã lưu</p><blockquote lang="en" class="lis-quote">'+esc(e?.evidence||'')+'</blockquote>'+(e?.clip?.approximate||e?.uncertain?'<p class="lis-review-note">Mốc hoặc bản chép nguồn có thể chưa khớp hoàn toàn. Hãy đối chiếu phần dẫn chứng trọng tâm.</p>':'')+(!saved.done?'<p>Nghe lại và sửa nếu cần. Sau khi đối chiếu, xác nhận để chuyển câu.</p><div class="w-actions">'+btn('lis-dictation-again','Nghe và sửa lại')+btn('lis-dictation-confirm','Đã đối chiếu, hoàn tất câu',true)+'</div>':'')+'</div>';
     bind('lis-dictation-again',()=>{feedback.replaceChildren();input.focus()});
     bind('lis-dictation-confirm',()=>run(()=>submit(true,saved.text)));
    }
    async function submit(confirm,text){
     if(busy||!live()||state.items[n]?.done)return;
     if(!confirm&&!heard)throw Error('Em hãy nghe đoạn dẫn chứng trước.');
     busy=true;check.disabled=true;player.pause();
     try{
      const next=await call('bw_lis_dictation_check',{p_submitted_at:x.submitted_at,p_number:n,p_text:text,p_confirm:confirm});
      if(!live())return;state=next;db.dictation=state;x.dictation=next;
      const saved=state.items[n];if(!saved)throw Error('Chưa lưu được bản chép.');
      if(saved.done){input.value=saved.text;save();input.readOnly=true;check.hidden=true;get('lis-dictation-next').hidden=false;get('lis-dictation-next').textContent=state.pending?'Câu tiếp theo →':'Hoàn thành →';get('lis-dictation-progress').textContent='Đã hoàn thành '+state.done+'/'+state.required+' câu sai hoặc bỏ trống';app.querySelector('.lis-dictation-header progress').value=state.done;const b=app.querySelector('[data-dictation-q="'+n+'"]');if(b){b.classList.add('complete');b.textContent='✓ '+n}}
      comparison(saved);
     }finally{busy=false;if(live())check.disabled=!heard||!input.value.trim()}
    }
    get('lis-dictation-form').onsubmit=ev=>{ev.preventDefault();run(()=>submit(false,input.value))};
    if(item&&input.value===item.text)comparison(item);
    get('lis-dictation-rate').value=String(rate);get('lis-dictation-rate').onchange=ev=>{rate=+ev.target.value;player.playbackRate=rate};
    function update(){if(!live())return;const pos=Math.max(0,Math.min(end-start,player.currentTime-start));seek.value=pos;get('lis-dictation-time').textContent=time(pos)+' / '+time(end-start);if(ready&&player.currentTime>=end-.03&&!player.paused){player.pause();if(player.currentTime>end)player.currentTime=end}play.textContent=player.paused?'▶ Phát':'Ⅱ Tạm dừng'}
    player.ontimeupdate=player.onpause=player.onended=update;player.onplay=()=>{if(player.currentTime<start||player.currentTime>=end-.05)player.currentTime=start;update()};
    async function listen(reset){if(!ready||!live())return;if(reset)player.currentTime=start;if(!reset&&!player.paused){player.pause();return}try{await player.play();if(live()){heard=true;check.disabled=!input.value.trim()||done;update()}}catch{if(live())status.textContent='Không phát được audio. Bấm phát để thử lại.'}}
    play.onclick=()=>listen(false);replay.onclick=()=>listen(true);seek.oninput=()=>{if(ready)player.currentTime=Math.min(end,start+Number(seek.value))};
    function retry(){if(!live())return;status.innerHTML='Không tải được audio. <button type="button" id="lis-dictation-retry">Tải lại</button>';bind('lis-dictation-retry',()=>{media.invalidate(a.id,'clip:'+x.submitted_at,n);media.invalidate(a.id,'audio',1);prepare()})}
    async function prepare(){
     if(!e?.clip||!e.evidence){status.textContent='Thiếu audio hoặc script dẫn chứng. Em báo giáo viên để kiểm tra.';return}
     play.disabled=true;replay.disabled=true;seek.disabled=true;status.textContent='Đang tải audio dẫn chứng…';
     try{
      let asset;
      if(e.clip.byte_start!=null&&e.clip.byte_end!=null){
       try{asset={url:await media.clip(a.id,x.submitted_at,n,e.clip),exact:true}}catch{}
      }
      if(!live())return;
      if(!asset)asset={url:await loadAudio(),exact:false};
      if(!live())return;
      player.onloadedmetadata=()=>{if(!live())return;start=asset.exact?0:Math.max(0,e.clip.start);end=Math.min(player.duration,asset.exact?player.duration:e.clip.end);if(!Number.isFinite(end)||end<=start){status.textContent='Mốc dẫn chứng chưa hợp lệ. Báo giáo viên kiểm tra.';return}player.currentTime=start;player.playbackRate=rate;ready=true;seek.max=end-start;seek.disabled=false;play.disabled=false;replay.disabled=false;status.textContent=e.clip.approximate?'Mốc audio ước lượng · nghe phần dẫn chứng trọng tâm.':'';check.disabled=!heard||!input.value.trim()||done;update()};
      player.onerror=()=>{ready=false;retry()};player.src=asset.url;
     }catch{retry()}
    }
    prepare();
   }
   render();
  }

  if(ctx.studyOnly&&quizSize)study();
  else if(db.retake_started_at&&db.passed)await listening();
  else if(db.submitted_at)await result();
  else if(db.passed)await listening();
  else if(quiz)renderQuiz();
  else if(quizSize)study();
  else throw Error('Em mở lại bài để cập nhật danh sách từ.');
  document.addEventListener('keydown',studyKeys);
  return ()=>{closeStudio?.();closed=true;document.removeEventListener('keydown',studyKeys);get('lis-player')?.pause();get('lis-review-player')?.pause();get('lis-dictation-player')?.pause();if('speechSynthesis' in window)speechSynthesis.cancel();if(!ctx.media)media.close()};
 }
 return {is,part,offset,displayReport,catalog,teacherProgress,mount,fullTest};
})();

