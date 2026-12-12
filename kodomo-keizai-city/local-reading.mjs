// RC79: authored descriptions only; never user notes or remote voice fallback.
import {localJapaneseVoice} from './reading.mjs';
export const READING_STATUS=Object.freeze({
 unsupported:'この端末は読み上げに対応していません。',
 noVoice:'端末内の日本語音声が見つかりません。文字の説明を使ってください。',
 empty:'読み上げる説明がありません。',
 speaking:'画面の説明を読み上げています。',
 stopped:'読み上げを停止しました。',
 finished:'読み上げが終わりました。',
 failed:'読み上げを利用できませんでした。文字の説明を使ってください。'
});
export function readingController(win,notify=()=>{}){
 let generation=0,active=null;
 function stop(announce=false){
  generation++;active=null;
  try{win.speechSynthesis?.cancel();}catch{}
  if(announce)notify(READING_STATUS.stopped);
 }
 function read(text){
  stop();
  if(typeof text!=='string'||!text.trim()||text.length>1500){notify(READING_STATUS.empty);return false;}
  try{
   const speech=win.speechSynthesis,Utterance=win.SpeechSynthesisUtterance;
   if(!speech||typeof Utterance!=='function'||typeof speech.getVoices!=='function'){notify(READING_STATUS.unsupported);return false;}
   const voice=localJapaneseVoice(speech.getVoices());
   if(!voice){notify(READING_STATUS.noVoice);return false;}
   const token=generation,u=new Utterance(text);u.voice=voice;u.lang='ja-JP';u.rate=.85;active=u;
   u.onend=()=>{if(token===generation&&active===u){active=null;notify(READING_STATUS.finished);}};
   u.onerror=e=>{if(token!==generation||active!==u)return;active=null;notify(['canceled','interrupted'].includes(e?.error)?READING_STATUS.stopped:READING_STATUS.failed);};
   notify(READING_STATUS.speaking);speech.speak(u);return true;
  }catch{active=null;notify(READING_STATUS.failed);return false;}
 }
 return {read,stop};
}
export function attachLocalReading(doc,script){
 const win=doc.defaultView,status=doc.querySelector('[data-local-reading-status]');
 const controller=readingController(win,message=>{if(status)status.textContent=message;});
 doc.querySelector('[data-local-read]')?.addEventListener('click',()=>controller.read(script()));
 doc.querySelector('[data-local-stop]')?.addEventListener('click',()=>controller.stop(true));
 win.addEventListener('pagehide',()=>controller.stop());
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden){controller.stop();if(status)status.textContent='';}});
 return {beforeRender(){controller.stop();if(status)status.textContent='';}};
}
