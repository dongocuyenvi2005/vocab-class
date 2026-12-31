'use strict';
// Shared by vocabulary decks and the vocabulary step in Reading and Listening.
window.BWCardSpeech=(()=>{
  function pronunciationText(text){
    const tags=/^(?:n|v|a|adj|adv|ad|pron|prep|conj|det|interj|int|excl|aux|modal|num|art|phr|phrs|phrase|idiom|collocation|noun|verb|adjective|adverb|pronoun|preposition|conjunction|determiner|interjection|article|numeral|(?:phr|phrasal|phrase)\s*(?:v|verb|n|noun|adj|adv)|(?:n|v|adj|adv|noun|verb|adjective|adverb)\s*(?:phr|phrase)|(?:c|u|uncountable|countable|plural|singular|transitive|intransitive|vt|vi|pl|sg))$/i;
    let value=String(text??'').trim();
    for(;;){
      const m=value.match(/\s*(?:\(([^()]*)\)|\[([^\[\]]*)\])\s*$/);
      if(!m)break;
      const parts=(m[1]??m[2]).replace(/\./g,'').trim().split(/\s*(?:[,;/&|]|\band\b)\s*/i);
      if(!parts.length||!parts.every(p=>tags.test(p.trim())))break;
      value=value.slice(0,m.index).trim();
    }
    return value;
  }

  let active=null;
  function stop(){
    if(!active)return;
    active=null;
    try{window.speechSynthesis?.cancel()}catch{}
  }
  function speak(text,lang,notify,rate=1){
    // Replace the previous word rather than building a queue during rapid navigation.
    stop();
    const word=pronunciationText(text);
    if(!word||document.hidden)return;
    try{
      const synth=window.speechSynthesis;
      if(!synth||!window.SpeechSynthesisUtterance){
        notify?.('Trình duyệt không hỗ trợ phát âm.');
        return;
      }
      const utterance=new SpeechSynthesisUtterance(word);
      utterance.lang=lang;
      utterance.rate=rate;
      active=utterance;
      utterance.onend=()=>{if(active===utterance)active=null};
      utterance.onerror=e=>{
        if(active!==utterance)return;
        active=null;
        if(e.error!=='canceled'&&e.error!=='interrupted')notify?.('Chưa phát được từ này. Hãy kiểm tra giọng tiếng Anh trên thiết bị.');
      };
      if(synth.paused)synth.resume?.();
      synth.speak(utterance);
    }catch{
      active=null;
      notify?.('Chưa phát được từ này. Hãy bấm Phát âm để thử lại.');
    }
  }
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {speak,stop};
})();
