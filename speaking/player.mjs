import {recording} from './clips.mjs?v=7';

const english = voice=>/^en([-_]|$)/i.test(voice.lang);
const localEnglish = voice=>voice.localService===true && english(voice);
// A question may include a learner's own words. Keep those on the device.
export function hasVoice(text) {
  if(recording(text))return true;
  try {return !!window.SpeechSynthesisUtterance && !!window.speechSynthesis?.getVoices().some(localEnglish);}
  catch{return false;}
}
// A recorded fallback must ask for the same information as the original.
// Both the visible question and the audio use the fallback in microphone mode.
export function audiblePrompt(item,round) {
  if(!window.Audio || hasVoice(item.question)) return item;
  const example='Could you give me an example?';
  const neutral={
    learn:'Did anyone teach you, or did you learn on your own?',
    choice:'Do you prefer having company or spending time on your own?',
    still:/play with (?:him|her)/.test(item.question) ? 'Do you still play together?' : 'Do you still do that now?',
    who:round.id==='try'?'Would you like to try it alone or with someone else?':
        round.id==='childhood'?'Who did you usually do that with, if anyone?':'Do you usually do that alone or with other people?',
    time:'How much time do you usually spend on that?',
    frequency:'How often do you get the chance to do that?',
    start:'How would you get started?',
    barrier:'Is there anything that might make it difficult to start?',
    detail:example,
    type:/\bvideos?\b/i.test(item.question) && /\bedit\b/i.test(item.question)?'What kind of videos do you edit?':
         /\b(?:write|journal)\b/i.test(item.question)?'What do you usually write about?':example,
    why:round.id==='try' ? 'What makes you want to try that?' :
        round.id==='childhood' ? 'What did you enjoy most about that?' :
        /^How do you feel|^What made you decide/i.test(item.question)?'How do you feel about spending your time that way?':
        /\bon your own\?/i.test(item.question)?'What do you like about having time to yourself?':
        /\bwith other people\?/i.test(item.question)?'What do you enjoy about having company?':
        /^What do you enjoy/i.test(item.question)?'What do you like most about it?':'Why do you like doing that?',
    what:round.id==='childhood'?'What did you do to relax back then?':'What do you usually do in your free time?'
  };
  const question=neutral[item.id];
  if(!question || !recording(question))return item;
  const hint=item.id==='what'?'Kể một hoạt động cụ thể em làm lúc rảnh.':
    question===example?'Kể một ví dụ cụ thể về hoạt động em vừa nói.':item.hint;
  return {...item,question,hint};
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
        // Recheck immediately before playback, even if the UI checked earlier.
        // Only a fixed line from the recording catalogue can use the default
        // speech service when its MP3 is unavailable.
        const localOnly=!src || button?.dataset?.local==='true';
        const voices=synth.getVoices().filter(localOnly?localEnglish:english);
        const chosen=voices.find(v=>localEnglish(v) && /^en[-_]GB/i.test(v.lang)) ||
          voices.find(localEnglish) || voices.find(v=>/^en[-_]GB/i.test(v.lang)) || voices[0];
        if(localOnly && !chosen)return finish(false);
        const u=utterance=new window.SpeechSynthesisUtterance(text);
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
