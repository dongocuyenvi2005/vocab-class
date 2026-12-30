import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {audiblePrompt,playLine,stopVoice,isPlaying,hasVoice} from '../../speaking/player.mjs';
import {recording} from '../../speaking/clips.mjs';

const getSource=file=>readFileSync(new URL('../../speaking/'+file,import.meta.url),'utf8');
const intro='What do you usually do after school?';
const prompt={id:'why',question:'Why do you like playing the guitar?'};
const round={id:'after'};
test('all five starters and all advertised word recordings point to bundled files',()=>{
  const starters=Array.from(getSource('free-time.mjs').matchAll(/name:'[^']+', question:'([^']+)'/g),m=>m[1]);
  const terms=Array.from(getSource('words.mjs').matchAll(/^add\('([^']+)'/gm),m=>m[1]);
  assert.equal(starters.length,5);
  assert.equal(terms.length,25);
  const files=readdirSync(new URL('../../speaking/audio/',import.meta.url));
  for(const text of [...starters,...terms]) {
    const src=recording(text);
    assert.ok(src && files.includes(src.split('/').pop()),text);
  }
  assert.equal(recording("Not part of the script"),null);
});
test('uses the matching MP3 and allows interruption without a false failure',async()=>{
  let a;
  globalThis.window={Audio:class{
    constructor(src){a=this;this.src=src;}
    async play(){}
    pause(){this.paused=true;}
  }};
  const b={classList:{add(){},remove(){}}};
  const pending=playLine(intro,b);
  assert.equal(a.src,recording(intro));
  assert.ok(isPlaying(b));
  stopVoice();
  assert.equal(await pending,null);
  assert.ok(a.paused);
  const next=playLine('unwind',b);
  a.onended();
  assert.equal(await next,true);
  assert.equal(isPlaying(b),false);
});
test('substitutes a matching recorded question when an English device voice is missing',()=>{
  globalThis.window={Audio:class{}};
  const generic=audiblePrompt(prompt,round);
  assert.ok(recording(generic.question));
  assert.equal(generic.id,prompt.id);
  const badminton={id:'why',question:'Why do you like playing badminton?'};
  assert.equal(audiblePrompt(badminton,round),badminton);
  window.SpeechSynthesisUtterance=class{};
  window.speechSynthesis={getVoices:()=>[{lang:'en-US',localService:true}]};
  assert.equal(audiblePrompt(prompt,round),prompt);
});
test('falls through to device speech on a failed audio request',async()=>{
  let said;
  globalThis.window={Audio:class{
    async play(){throw Error('offline');}
    pause(){}
  },speechSynthesis:{getVoices:()=>[],speak(u){said=u.text;u.onend();}},
  SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}};
  assert.ok(await playLine(intro));
  assert.equal(said,intro);
});
test('personalized speech requires an explicit local English voice, including on replay',async()=>{
  const remote={lang:'en-GB',localService:false}, local={lang:'en-US',localService:true};
  const spoken=[];
  let voices=[remote,{lang:'en-GB'},{lang:'vi-VN',localService:true}];
  globalThis.window={Audio:class{},SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},
    speechSynthesis:{getVoices:()=>voices,speak(u){spoken.push(u);u.onend();}}};
  assert.equal(hasVoice(prompt.question),false);
  assert.ok(recording(audiblePrompt(prompt,round).question));
  assert.equal(await playLine(prompt.question),false);
  voices.push(local);
  assert.equal(hasVoice(prompt.question),true);
  assert.equal(audiblePrompt(prompt,round),prompt);
  assert.equal(await playLine(prompt.question),true);
  assert.equal(spoken[0].voice,local);
  voices=[remote];
  delete window.Audio;
  assert.equal(await playLine(prompt.question),false);
  assert.equal(spoken.length,1);
  assert.equal(await playLine(intro),true);
  assert.equal(spoken[1].text,intro);
});
test('missing local voice selects a recorded question about the same detail',()=>{
  globalThis.window={Audio:class{}};
  for (const [id,question,expected] of [
    ['who','Do you usually fix radios alone or with other people?',/alone or with other people/],
    ['time','How much time do you usually spend fixing radios?',/How much time/],
    ['frequency','How often do you fix radios?',/How often/],
    ['start','How would you start learning sign language?',/get started/],
    ['detail','Which model is your favourite?',/example/],
    ['type','What kind of videos do you usually edit?',/videos do you edit/],
    ['type','What do you usually write about in your journal?',/write about/],
    ['type','What do you usually do at work?',/example/],
    ['why','How do you feel about helping your parents?',/How do you feel/],
    ['why','What do you like about editing videos on your own?',/time to yourself/],
  ]) {
    const item=audiblePrompt({id,question,hint:'hint'},round);
    assert.equal(item.id,id);
    assert.match(item.question,expected);
    assert.ok(recording(item.question));
  }
});
