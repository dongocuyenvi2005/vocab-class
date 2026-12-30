import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {audiblePrompt,playLine,stopVoice,isPlaying} from '../../speaking/player.mjs';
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
  window.speechSynthesis={getVoices:()=>[{lang:'en-US'}]};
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
