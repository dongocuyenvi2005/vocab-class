// A single confirmed exchange, never audio, transcripts from other rounds or a student identifier.
import {prepare, instructions, materialIndices, studentData, parseReply} from './intelligence.mjs?v=8';
import {wordFor} from './words.mjs?v=7';

const endpoint='/api/speaking-coach';
const modelOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const fields=names=>({type:'object',properties:Object.fromEntries(names.map(n=>[n,{type:'string'}])),required:names});
const schema=fields(['follow','hint']);
schema.properties.words={type:'array',minItems:1,maxItems:2,items:fields(['term','basis','meaning','example','cue','tip'])};
schema.required.push('words');

export async function localState(){
  try {
    return await globalThis.LanguageModel?.availability(modelOptions)||'unavailable';
  }catch{return 'unavailable';}
}
// Only a separate, explicit user action may initiate a large model download.
export async function installLocal(signal,progress){
  const model=await globalThis.LanguageModel.create({...modelOptions,signal,
    monitor(m){m.addEventListener('downloadprogress',e=>progress(Math.round(e.loaded*100)));}});
  model.destroy();
}

async function onDevice(data,signal) {
  let model;
  try {
    if(await localState()!=='available'||signal.aborted)return null;
    model=await globalThis.LanguageModel.create({...modelOptions,signal,
      initialPrompts:[{role:'system',content:instructions(data,{english:true})}]});
    if(signal.aborted)return null;
    const raw=await model.prompt(studentData(data,{english:true}),{signal,responseConstraint:schema});
    return parseReply(raw,data,{english:true});
  } catch {return null;}
  finally {try{model?.destroy();}catch{}}
}

const requestOptions={mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'};
const validJSON=r=>r.ok && /^application\/json\b/i.test(r.headers.get('Content-Type')||'');
const cooldown=60000;
let pausedUntil=0,sessionId;
const canTry=()=>Date.now()>=pausedUntil;
export function createCoach({cloud=false}={}) {
  let ready,reported,end;
  const cancel=()=>{end?.();};
  const check=async signal=>{
    if(!cloud || !canTry())return false;
    if(ready!==undefined)return ready;
    try{
      const r=await fetch(endpoint,{...requestOptions,signal});
      if(signal.aborted)return false;
      ready=validJSON(r)&&(await r.json())?.available===true;
      return ready;
    }catch{return false;}
  };
  async function run(input,signal){
    const data=prepare(input);
    if(!data)return {notice:'Em kiểm tra lại câu và bỏ thông tin cá nhân nếu có. Lượt này dùng gợi ý có sẵn.'};
    let result,provider;
    // A model already installed on the device takes priority. Never forward
    // a failed local generation to another service without the learner opting in.
    if(await localState()==='available'){
      result=await onDevice(data,signal);
      provider='AI trên máy';
    }else if(await check(signal)&&!signal.aborted){
      try {
        sessionId??=globalThis.crypto?.randomUUID?.();
        // Match the teacher handouts in the browser. The free Worker receives
        // only short indices, never client-authored instructions or reference text.
        const references=materialIndices(data);
        const r=await fetch(endpoint,{...requestOptions,method:'POST',signal,
          headers:{'Content-Type':'application/json',...(references.length?{'X-Bandwing-Refs':references.join(',')}:{}),...(sessionId?{'X-Bandwing-Session':sessionId}:{})},
          body:JSON.stringify(data)});
        if(r.status===429){
          pausedUntil=Date.now()+cooldown;
          return {notice:'AI đang giới hạn lượt miễn phí. Em vẫn luyện tiếp với kho gợi ý của Bandwing.'};
        }
        if(r.status===503)ready=false;
        if(validJSON(r))result=parseReply(await r.json(),data);
        provider='AI · Cloudflare';
      }catch{}
    }
    if(!result||signal.aborted){
      const notice=reported?'':'AI chưa có gợi ý phù hợp. Em tiếp tục với kho gợi ý của Bandwing nhé.';
      reported=true;
      return {notice};
    }
    const words=result.words.map(w=>{
      const known=wordFor(w.term);
      return {...w,ai:true,source:provider,ipa:known?.ipa||'',
        meaning:known && provider==='AI trên máy'?known.meaning:w.meaning};
    });
    return {...result,words,provider};
  }
  async function suggest(input,limit=10500){
    cancel();
    const controller=new AbortController();
    const aborted=new Promise(resolve=>{
      controller.signal.addEventListener('abort',()=>resolve({notice:''}),{once:true});
    });
    const stop=()=>controller.abort();
    end=stop;
    let expired=false;
    const timer=setTimeout(()=>{expired=true;stop();},limit);
    try {
      const reply=await Promise.race([aborted,run(input,controller.signal)]);
      return expired?{notice:'AI phản hồi chậm. Em luyện tiếp với gợi ý có sẵn nhé.'}:reply;
    }catch{return {notice:'Chưa kết nối được AI. Em vẫn có thể luyện tiếp.'};}
    finally{clearTimeout(timer);if(end===stop)end=null;stop();}
  }
  return {suggest,cancel};
}
