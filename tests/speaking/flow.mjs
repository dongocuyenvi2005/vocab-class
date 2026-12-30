// Narrow DOM double for the actual lesson controller. No network, mic or external DOM library.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const html = readFileSync(new URL('../../speaking/free-time.html', import.meta.url),'utf8');
const decode = text => text.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&');
class Element {
  constructor(tag,attrs='',parent=null) {
    this.tagName=tag.toUpperCase();
    this.parent=parent;
    this.children=[];
    this.events={};
    this.attrs={};
    this.dataset={};
    this.className='';
    this.style={};
    this.classList={
      toggle:(cls,yes)=>yes?this.classList.add(cls):this.classList.remove(cls),
      add:cls=>this.className+=' '+cls,
      remove:cls=>this.className=this.className.split(/\s+/).filter(k=>k!==cls).join(' ')
    };
    for (const [,name,v] of attrs.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) this.setAttribute(name,decode(v||''));
    this.checked='checked' in this.attrs;this.disabled='disabled' in this.attrs;this.hidden='hidden' in this.attrs;
    this.value=this.attrs.value||'';
    this.text='';
  }
  setAttribute(name,v){
    this.attrs[name]=v;
    if(name==='class')this.className=v;
    if(name==='id')this.id=v;
    if(name.startsWith('data-'))this.dataset[name.slice(5)]=v;
  }
  getAttribute(name){return this.attrs[name];}
  get firstElementChild(){return this.children[0];}
  get isConnected(){return this===document || !!this.parent?.isConnected;}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join(' ');}
  set textContent(v){this.text=String(v);this.children=[];}
  get innerHTML(){return this.raw;}
  set innerHTML(v){
    this.raw=v;
    this.replaceChildren();
    let node=this;
    for(const token of v.match(/<[^>]*>|[^<]+/g)||[]){
      if(token.startsWith('</')){node=node.parent||this;continue;}
      if(token.startsWith('<!'))continue;
      if(token.startsWith('<')){
        const [,tag,attrs]=/^<([\w-]+)([^>]*)>$/.exec(token);
        const el=new Element(tag,attrs,node);
        node.children.push(el);
        if(!['img','meta','link','br','input','source'].includes(tag)&&!attrs.endsWith('/'))node=el;
      }else{
        node.text+=decode(token);
        if(node.tagName==='TEXTAREA')node.value+=decode(token);
      }
    }
  }
  replaceChildren(){for(const c of this.children)c.parent=null;this.text='';this.children=[];}
  append(c){this.children=this.children.filter(n=>n!==c);this.children.push(c);}
  matches(s){
    if(s.startsWith('#'))return this.id===s.slice(1);
    if(s.startsWith('.'))return this.className.split(/\s+/).includes(s.slice(1));
    if(s.startsWith('[')){
      const [,k,v]=/^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(s);
      return k in this.attrs && (v===undefined || this.attrs[k]===v);
    }
    return this.tagName===s.toUpperCase();
  }
  closest(s){return this.matches(s)?this:this.parent?.closest(s);}
  querySelectorAll(sel){
    const [head,...tail]=sel.split(' ');
    if(tail.length)return this.querySelectorAll(head).flatMap(c=>c.querySelectorAll(tail.join(' ')));
    const acc=[];
    for(const c of this.children){if(c.matches(head))acc.push(c);acc.push(...c.querySelectorAll(head));}
    return acc;
  }
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  addEventListener(name,fn){(this.events[name]??=[]).push(fn);}
  emit(name,extra={}){for(const fn of this.events[name]||[])fn({target:this,preventDefault(){},...extra});}
  click(){if(!this.disabled)document.emit('click',{target:this});}
  focus(){document.activeElement=this;}
  pause(){}
  showModal(){this.open=true;}
  close(value){this.open=false;this.returnValue=value;this.emit('close');}
  scrollIntoView(){}
}
const doc=globalThis.document=new Element('document');
doc.innerHTML=html;
const win=globalThis.window=new Element('window');
win.scrollTo=()=>{};
globalThis.location={origin:'https://bandwing.test'};
const read=[],tracks=[],recognizers=[];
let mic='deny';
Object.defineProperty(globalThis,'navigator',{value:{mediaDevices:{getUserMedia:async()=>{
  if(mic==='deny')throw new DOMException('denied','NotAllowedError');
  const track=Object.assign(new EventTarget(),{readyState:'live',stop(){this.readyState='ended';}});
  tracks.push(track);
  return {getTracks:()=>[track],getAudioTracks:()=>[track]};
}}},configurable:true});
globalThis.MediaRecorder=class{
  state='inactive';mimeType='audio/webm';
  start(){this.state='recording';}
  stop(){this.state='inactive';queueMicrotask(()=>{this.ondataavailable({data:new Blob(['voice'],{type:this.mimeType})});this.onstop();});}
};
globalThis.SpeechRecognition=class{
  start(){recognizers.push(this);}
  speak(s){this.onresult({results:[[{transcript:s}]]});}
  stop(){queueMicrotask(()=>this.onend());}
  abort(){this.onend();}
};
globalThis.SpeechSynthesisUtterance=win.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
let playback='ok';
win.speechSynthesis={getVoices:()=>[],cancel(){},speak(utterance){
  read.push(utterance.text);
  if(playback!=='wait')queueMicrotask(()=>playback==='ok'?utterance.onend?.():utterance.onerror?.());
}};
await import('../../speaking/free-time.mjs');
const $=s=>doc.querySelector(s);
const list=s=>doc.querySelectorAll(s);
const state=()=>$('#stage').className;
const screen=w=>assert.equal(state(),w,$('#stage').textContent.trim().slice(0,350));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const btn=(key,i=0)=>list('[data-do="'+key+'"]')[i];
async function click(key,i=0){
  const el=btn(key,i);assert.ok(el,'No '+key+' button in '+state());
  assert.ok(!el.disabled,'Disabled '+key+' in '+state());
  el.click();await flush();
}
function enter(val){
  const field=$('#answer');
  assert.ok(field,'Missing answer in '+state());field.value=val;doc.emit('input',{target:field});
}
async function answer(val){
  enter(val);assert.ok(!btn('accept').disabled);
  doc.emit('keydown',{target:$('#answer'),key:'Enter'});await flush();
}
function choose(i){const topic=$('#topic');topic.value=String(i);doc.emit('change',{target:topic});}
async function exit(){
  await click('leave');assert.equal($('#exit').open,true);
  $('#exit').close('exit');await flush();screen('home');
}
test('demo play button styles cannot shrink the lesson during question playback',()=>{
  const css=readFileSync(new URL('../../speaking/free-time.css', import.meta.url),'utf8')
    .replace(/\/\*[\s\S]*?\*\//g,'');
  // #stage.listen is a section until the microphone starts. Even descendant
  // rules such as ".listen .wave" must be scoped to the sample button.
  assert.equal(list('.demo .listen').length,3);
  for(const selector of css.split(/[{},]/)){
    assert.doesNotMatch(selector.trim(),/^\.listen\b/);
  }
});

test('guided, 5 rounds, real follow-up suppression, vocabulary hit, skip, miss, recap and restart',async ()=>{
  screen('home');assert.equal(list('.demo').length,3);
  await click('type-start');screen('review');
  assert.ok(btn('accept').disabled);
  enter('1234');assert.ok(btn('accept').disabled);
  await answer('I usually play badminton with my friends.');
  screen('review');assert.match($('.question').textContent,/How do you feel about spending your time that way/);
  await answer('It helps me relax after class.');
  screen('vocabulary');assert.deepEqual(list('.chip').map(el=>el.textContent),['unwind']);
  const unwind=list('.chip').findIndex(el=>el.textContent==='unwind');
  assert.notEqual(unwind,-1);await click('word',unwind);await click('challenge');
  screen('review');enter('I like playing badminton.');assert.match($('#insight').textContent,/Chưa thấy/);
  await answer('Badminton helps me unwind after school.');
  screen('review');assert.match($('.question').textContent,/weekends/);
  await answer('Every Sunday morning my brother and I go cycling to get some fresh air.');
  screen('vocabulary');await click('skip-word');
  await answer('I prefer to be alone.');
  screen('review');await click('skip-follow');screen('vocabulary');await click('word',0);
  await click('challenge');await answer('I like peace and quiet.');
  screen('review');await answer('I played football outside.');
  if(state()==='review')await click('skip-follow');
  screen('vocabulary');await click('challenge');await click('skip-word');
  await answer('I would love to try surfing because I like the ocean.');
  if(state()==='review')await click('skip-follow');
  screen('vocabulary');await click('skip-word');screen('results');
  assert.equal(list('.recap').length,5);
  assert.match($('#stage').innerHTML,/Dùng từ gợi ý <b>1\/2/);
  assert.match($('#stage').innerHTML,/Câu trả lời <b>8/);
  assert.doesNotMatch($('#stage').innerHTML,/Phản xạ ≤/);
  await click('again');screen('review');assert.equal($('#answer').value,'');
  await exit();
});
test('solo Quick Response, all 5 follow-up seeds, custom rich seed, and all vocabulary choices',async()=>{
  await click('solo');await click('focus',0);choose(2);await click('type-start');
  await answer('I prefer quiet evenings. <img src=x onerror=oops>');
  screen('results');assert.equal(list('.recap').length,1);
  assert.doesNotMatch($('#stage').innerHTML,/<img/);await click('home');
  await click('focus',1);
  for(let i=0;i<5;i++){
    choose(i);await click('type-start');screen('seed');
    if(!i){
      $('#seed').value='I usually play badminton with my friends after school because it helps me relax.';
      await click('start-follow');screen('seed');await click('reset-seed');
    }else await click('start-follow');
    screen('review');assert.ok(!btn('skip-follow'));
    await answer('It is a lot of fun.');
    if(state()==='review')await click('skip-follow');
    screen('results');assert.match($('#stage').innerHTML,/Câu trả lời <b>1/);await click('home');
  }
  await click('focus',2);
  for(let i=0;i<5;i++){
    choose(i);await click('type-start');screen('vocabulary');assert.ok(!btn('skip-word'));
    assert.equal(list('.chip').length,0);
    assert.ok($('#seed-idea'));await click('use-idea');
    assert.ok(list('.chip').length>0);for(let j=0;j<list('.chip').length;j++){await click('word',j);assert.equal(list('.chip')[j].textContent,$('.word-main strong').textContent);}
    const example=$('.example .model-line span')?.textContent||[
      'My friends and I bond over badminton.',
      'I can follow the plot of the films I watch at home.',
      'I prefer to have some time to myself.',
      'Those bike rides bring back memories of my childhood.',
      'I’d like to get the hang of playing the guitar.'
    ][i];
    await click('challenge');screen('review');await answer(example);screen('results');
    assert.match($('#stage').innerHTML,/Dùng từ gợi ý <b>1\/1/);await click('home');
  }
});
test('mic denied and TTS unavailable, text fallback, cancellation in listen, retry voice success and transcript editing',async()=>{
  await click('guided');await click('start');screen('paused');assert.match($('.feedback').textContent,/quyền/);
  await click('switch-type');screen('review');
  mic='allow';playback='error';await click('retry');screen('paused');assert.equal(tracks.at(-1).readyState,'ended');
  await click('record');screen('live');await click('pause');screen('paused');
  assert.equal(tracks.at(-1).readyState,'ended');
  await click('switch-type');playback='wait';await click('retry');screen('listen');
  await click('switch-type');screen('review');assert.equal(tracks.at(-1).readyState,'ended');
  playback='ok';await click('retry');screen('live');const speech=recognizers.at(-1);
  speech.speak('I play ball.');assert.equal($('#interim').textContent,'I play ball.');
  await new Promise(resolve=>setTimeout(resolve,50));
  await click('stop');screen('review');assert.equal($('#answer').value,'I play ball.');
  assert.ok($('audio'));assert.equal(tracks.at(-1).readyState,'ended');
  await answer('I usually play badminton with my friends.');screen('live');
  assert.match(read.at(-1),/How do you feel about spending your time that way/);
  speech.speak('Stale reply');assert.equal($('#interim').textContent,'');
  recognizers.at(-1).speak('It helps me relax after class.');
  await click('stop');await click('accept');screen('vocabulary');assert.equal(list('audio').length,2);
  await exit();assert.ok(tracks.every(t=>t.readyState==='ended'));
});
test('backgrounding releases mic, visibility restoration and page cache reset',async()=>{
  await click('start');screen('live');
  doc.hidden=true;doc.emit('visibilitychange');await flush();screen('review');
  assert.equal(tracks.at(-1).readyState,'ended');doc.hidden=false;
  win.emit('pagehide');assert.equal($('#stage').textContent,'');win.emit('pageshow',{persisted:true});screen('home');
});
test('manually toggling a sample off should not warn that speech is unavailable',async()=>{
  screen('home');playback='wait';
  $('#toast').hidden=true;
  await click('speak',0);
  await click('speak',0);
  playback='ok';
  assert.equal($('#toast').hidden,true,$('#toast').textContent);
});
test('retrying microphone permission cannot record into a hidden tab',async()=>{
  mic='deny';await click('start');screen('paused');
  const original=navigator.mediaDevices.getUserMedia;
  mic='allow';let grant;
  navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{grant=()=>resolve(original());});
  await click('record');
  doc.hidden=true;doc.emit('visibilitychange');grant();await flush();
  const liveState=state(), trackState=tracks.at(-1).readyState;
  doc.hidden=false;navigator.mediaDevices.getUserMedia=original;
  await exit();assert.notEqual(liveState,'live');assert.equal(trackState,'ended');
});
test('solo Quick Response includes measured mic timing and replay, hides transcription when opted out', async()=>{
  globalThis.AudioContext=class{
    state='running';
    createMediaStreamSource(){return {connect(){},disconnect(){}};}
    createAnalyser(){return {getFloatTimeDomainData(samples){for(let i=0;i<samples.length;i++)samples[i]=i%2?.06:-.06;}};}
    async close(){}
  };
  await click('solo');await click('focus',0);choose(0);
  $('#autotext').checked=false;doc.emit('change',{target:$('#autotext')});
  const count=recognizers.length;
  await click('start');screen('live');
  assert.equal(recognizers.length,count);
  for(let tries=0;tries<20&&!$('#count').textContent.includes('Đang nghe');tries++)await new Promise(done=>setTimeout(done,25));
  await click('stop');screen('review');
  await answer('I usually play badminton with friends.');screen('results');
  assert.match($('#stage').innerHTML,/Phản xạ ≤ 3 s <b>1\/1/);
  assert.match($('#stage').innerHTML,/Câu trả lời <b>1/);
  assert.equal(list('audio').length,1);
  await click('home');
  delete globalThis.AudioContext;
});

test('editable replies change the coaching, with no suggested text inserted as a student answer',async()=>{
  await click('guided');await click('type-start');screen('review');
  const text='I just want to go home and rest.';
  enter('I play football.');enter(text);
  await new Promise(done=>setTimeout(done,390));
  assert.equal($('#answer').value,text);
  assert.equal($('#development mark').textContent,'get some rest');
  assert.match($('#development').textContent,/I just want to go home and /);
  assert.doesNotMatch($('#development').textContent,/comfort zone|hair down/i);
  assert.ok($('#development [data-do="speak"]'));
  await click('accept');screen('review');
  assert.match($('.question').textContent,/What makes you want to rest/);
  assert.equal($('#answer').value,'');
  await answer('Because I’m exhausted after six classes.');screen('review');
  assert.match($('.question').textContent,/How long/);
  await answer('For 20 minutes before my evening class.');screen('vocabulary');
  assert.match($('.model-line').textContent,/20 minutes before my evening class/);
  assert.equal($('.model-line mark').textContent,'feel worn out');
  assert.ok($('.prior').textContent.includes(text));
  assert.doesNotMatch($('.prior').textContent,/feel worn out/);
  await click('word',1);
  assert.match($('.model-line').textContent,/exhausted after six classes/);
  await click('challenge');screen('review');
  assert.equal($('#answer').value,'');
  await exit();
});

test('a replay does not rotate unrelated synonyms or invent new experiences',async()=>{
  await click('guided');
  const sets=[];
  for(let n=0;n<2;n++){
    await click('type-start');
    await answer('I go home and rest.');
    await click('skip-follow');
    screen('vocabulary');
    const labels=list('.chip').map(el=>el.textContent);
    assert.deepEqual(labels,['get some rest']);
    for(const i of [0,0]){
      await click('word',i);
      assert.deepEqual(list('.chip').map(el=>el.textContent),labels);
      assert.equal($('.model-line mark').textContent,labels[i]);
      assert.doesNotMatch($('.model-line').textContent,/comfort zone/);
    }
    sets.push(labels);
    await exit();
  }
  assert.deepEqual(sets[0],sets[1]);
  await click('solo');await click('focus',0);choose(0);
  await click('type-start');
  const words=[];
  for(let i=0;i<2;i++){
    await answer('I go home and relax.');screen('results');
    words.push($('.recap mark').textContent);
    if(!i)await click('again');
  }
  assert.deepEqual(words,['unwind','unwind']);
  await click('home');
});

test('an unclear answer has no default chips, an explicit idea can be edited without changing a reply',async()=>{
  await click('guided');await click('type-start');
  await answer('I don’t know.');await answer('I really don’t know.');
  screen('vocabulary');
  assert.equal(list('.chip').length,0);
  assert.ok(!btn('challenge'));
  const field=$('#seed-idea');
  function seed(value){
    field.value=value;
    doc.emit('input',{target:field});
    assert.ok(!btn('challenge'));
    doc.emit('keydown',{target:field,key:'Enter'});
    assert.equal($('#seed-idea'),field);
  }
  seed('I listen to music because I feel sad.');
  assert.equal($('.word-main strong').textContent,'lift my mood');
  assert.equal($('.basis q').textContent,'sad');
  seed('I listen to music to improve my English.');
  assert.equal($('.word-main strong').textContent,'get better at');
  assert.equal($('.basis q').textContent,'improve my English');
  assert.doesNotMatch($('.prior').textContent,/music/);
  await click('word',0);
  assert.equal($('#seed-idea').value,'I listen to music to improve my English.');
  await click('challenge');assert.equal($('#answer').value,'');
  await exit();
});
