(function(g){'use strict';
// Page-only display and optional device speech. No localStorage, analytics or network requests.
function mount({host,status,root=document.body}){
 const make=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='guide-entry guide-secondary';b.textContent=text;b.addEventListener('click',fn);return b;};
 const size=make('大きな文字',()=>{const next=root.dataset.large!=='true';root.dataset.large=String(next);size.setAttribute('aria-pressed',String(next));});
 const contrast=make('高コントラスト',()=>{const next=root.dataset.contrast!=='true';root.dataset.contrast=String(next);contrast.setAttribute('aria-pressed',String(next));});
 for(const b of [size,contrast])b.setAttribute('aria-pressed','false');
 size.id='access-large';contrast.id='access-contrast';
 let active=null,serial=0;
 const supported=()=>typeof g.SpeechSynthesisUtterance==='function'&&!!g.speechSynthesis;
 const sayStatus=s=>{if(status)status.textContent=s;};
 function stop(){serial++;active=null;if(supported())try{g.speechSynthesis.cancel();}catch{}}
 function speak(s){
  stop();if(!supported()){sayStatus('この端末は読み上げに対応していません。文字で確認できます。');return false;}
  if(typeof s!=='string'||!s.trim())return false;
  try{
   // Use only a Japanese voice explicitly reported as local by the browser.
   const voice=g.speechSynthesis.getVoices().find(v=>v.localService===true&&/^ja(?:-|_|$)/i.test(v.lang));
   if(!voice){sayStatus('端末内の日本語音声が見つかりません。文字で確認できます。');return false;}
   const u=new g.SpeechSynthesisUtterance(s.slice(0,500));const token=serial;u.lang='ja-JP';u.voice=voice;u.rate=.85;active=u;
   u.onend=()=>{if(token===serial){active=null;sayStatus('読み上げ終了');}};
   u.onerror=()=>{if(token===serial){active=null;sayStatus('読み上げできませんでした。文字で確認できます。');}};
   g.speechSynthesis.speak(u);sayStatus('読み上げ中');return true;
  }catch{sayStatus('読み上げできませんでした。文字で確認できます。');return false;}
 }
 const pause=make('読み上げを止める',()=>{stop();sayStatus('読み上げ停止');});pause.id='access-stop';
 host.append(size,contrast,pause);g.addEventListener('pagehide',stop);
 return {speak,stop};
}
g.S58ACCESS={mount};
})(globalThis);
