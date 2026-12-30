import {recording} from './clips.mjs?v=4';

// When the device has no English TTS voice, keep both visible text and the
// spoken question aligned. A pronoun can refer to the previous reply shown.
export function hasVoice(text) {
  if(recording(text))return true;
  try {return !!window.speechSynthesis?.getVoices().some(v=>/^en([-_]|$)/i.test(v.lang));}
  catch{return false;}
}
export function audiblePrompt(item,round) {
  if(!window.Audio || hasVoice(item.question)) return item;
  const neutral={
    learn:'Did anyone teach you, or did you learn on your own?',
    choice:'Do you prefer having company or spending time on your own?',
    still:/play with (?:him|her)/.test(item.question) ? 'Do you still play together?' : 'Do you still do that now?',
    why:round.id==='try' ? 'What makes you want to try that?' :
        round.id==='childhood' ? 'What did you enjoy most about that?' : 'Why do you like doing that?',
    what:round.id==='childhood'?'What did you do to relax back then?':'What do you usually do in your free time?'
  };
  const question=neutral[item.id];
  if(!question || !recording(question))return item;
  return {...item,question,hint:item.id==='what'?'Kể một hoạt động cụ thể em làm lúc rảnh.':item.hint};
}

let cancel, playing;
export const isPlaying = button=>playing===button;
export function stopVoice(){
  cancel?.();
}
export function playLine(text,button) {
  stopVoice();
  return new Promise(resolve=>{
    let done=false, audio, utterance, timer;
    const synth=window.speechSynthesis;
    const finish=ok=>{
      if(done)return;
      done=true;
      clearTimeout(timer);
      if(audio){audio.onended=audio.onerror=null;audio.pause();}
      if(utterance) {
        utterance.onend=utterance.onerror=null;
        if(!ok)synth.cancel();
      }
      button?.classList.remove('playing');
      cancel=playing=undefined;
      resolve(ok);
    };
    cancel=()=>finish(null);
    playing=button;
    button?.classList.add('playing');
    const useDevice=()=>{
      if(done||utterance)return;
      clearTimeout(timer);
      if(audio){audio.onended=audio.onerror=null;audio.pause();audio=null;}
      if(!synth || !window.SpeechSynthesisUtterance) return finish(false);
      try {
        const u=utterance=new window.SpeechSynthesisUtterance(text);
        const voices=synth.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang));
        const chosen=voices.find(v=>v.localService && /^en[-_]GB/i.test(v.lang)) ||
          voices.find(v=>v.localService) || voices.find(v=>/^en[-_]GB/i.test(v.lang)) || voices[0];
        if(button?.dataset?.local==='true' && !chosen?.localService)return finish(false);
        if(chosen)u.voice=chosen;
        u.lang=chosen?.lang||'en-GB';
        u.rate=.94;
        u.onend=()=>finish(true);
        u.onerror=()=>finish(false);
        timer=setTimeout(()=>finish(false),Math.max(7500,text.length*135));
        if(synth.paused)synth.resume();
        synth.speak(u);
      }catch{finish(false);}
    };
    const src=recording(text);
    if(!window.Audio || !src) return useDevice();
    try {
      audio=new window.Audio(src);
      audio.onended=()=>finish(true);
      audio.onerror=useDevice;
      timer=setTimeout(useDevice,10000);
      audio.play()?.catch(useDevice);
    }catch{useDevice();}
  });
}
