'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const {open,error}=window.BWShadow;
  const catalog=/\/speaking\/shadowing(?:\.html)?\/?$/.test(location.pathname);
  const time=seconds=>{
    const s=Math.round(seconds);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  };

  // The listening checkpoint can be well ahead of the next speaking turn.
  function videoState({passed,played,tries},sections,findSection){
    const total=sections.at(-1).until, part=findSection(passed);
    const completed=passed===total, started=!!(played||passed||tries);
    const step='Câu '+(passed-part.first+1)+'/'+part.size;
    return {
      completed,total,part,
      position:completed?'Đã hoàn thành':started?'Đoạn '+(part.index+1)+' · '+step:'Chưa học',
      action:completed?'Xem lại':started?'Tiếp tục':'Học ngay'
    };
  }

  function card(video){
    const {title,author,still,url,sections,progress,number,state}=video;
    const item=$('videoCard').content.firstElementChild.cloneNode(true);
    const get=selector=>item.querySelector(selector);
    item.classList.toggle('is-completed',state.completed);
    get('a').href=url;
    get('img').src=still;
    get('.vc-number').textContent=String(number).padStart(2,'0');
    get('.duration').textContent=time(sections.at(-1).to);
    get('h3').textContent=title;
    get('.vc-meta').textContent=author;
    get('.position').textContent=state.position;
    get('.passed').textContent=(progress?.passed??'—')+' / '+state.total+' câu';
    get('progress').max=state.total;
    if(progress)get('progress').value=progress.passed;else get('progress').hidden=true;
    get('.action').textContent=state.action;
    get('summary').textContent=sections.length+' đoạn trong video';
    for(const section of sections){
      const li=document.createElement('li'),label=document.createElement('span'),duration=document.createElement('span');
      const done=progress?.passed>=section.until;
      if(done)li.className='done';
      else if(section===state.part)li.setAttribute('aria-current','step');
      label.textContent=(section.index+1)+'. '+section.title;
      duration.textContent=(done?'✓ ':'')+time(section.to-section.from);
      if(done)duration.setAttribute('aria-label','Đã hoàn thành · '+duration.textContent.slice(2));
      li.append(label,duration);
      get('ol').append(li);
    }
    return item;
  }

  async function start(){
    const view=await open(()=>{},catalog?'shadowingCatalog':'speaking');
    if(!view)return;
    const {urls}=view;
    if(!catalog){
      $('shadowingMode').href=urls.shadowingCatalog;
      $('modes').hidden=false;
      return;
    }
    document.title='Shadowing · '+document.title;
    $('vc-back').href=urls.speaking;
    // One card per source video. The sections belong to the player, in order.
    const heforshePoster='data:image/jpeg;base64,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';
    const videos=view.catalog.map(video=>({
      ...video,still:video.still||heforshePoster,sections:video.parts,
      author:video.author+' · '+video.source,
      state:video.progress?videoState(video.progress,video.parts,video.partFor):
        {completed:false,total:video.total,position:'Chưa tải được tiến độ',action:'Mở bài'}
    }));
    videos.sort((a,b)=>Number(a.state.completed)-Number(b.state.completed));
    $('counts').textContent=videos.length+' video · '+(videos.every(v=>v.progress)
      ?videos.filter(v=>v.state.completed).length+' đã hoàn thành':'Chưa tải đủ tiến độ');
    $('videos').replaceChildren(...videos.map(card));
    $('catalog').hidden=false;
  }
  start().catch(()=>error('Chưa mở được '+(catalog?'danh sách video':'Speaking')+'. Hãy kiểm tra kết nối rồi thử lại.'));
})();
