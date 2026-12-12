(() => {
  'use strict';
  const media=document.querySelector('[data-rope-media]'), video=document.querySelector('[data-rope-video]'), button=document.querySelector('[data-rope-motion]');
  if(!media||!video||!button)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), forced=matchMedia('(forced-colors: active)'), narrow=matchMedia('(max-width:760px)');
  let attempted=false, playing=false, failed=false, visible=false, generation=0;
  const allowed=()=>!reduce.matches&&!forced.matches&&!navigator.connection?.saveData;
  const refresh=()=>{button.hidden=!allowed()||failed;button.textContent=playing?'映像を止める':'映像を再生';};
  function stop(){generation++;playing=false;video.pause();video.hidden=true;video.removeAttribute('src');video.load();refresh();}
  async function play(){
    if(!allowed()||failed||document.hidden||!visible||playing)return;
    attempted=true;playing=true;const token=++generation;
    video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.src=narrow.matches?'assets/hero/hero-mobile.mp4':'assets/hero/hero-desktop.mp4';
    refresh();
    try{await video.play();if(token!==generation)return;video.hidden=false;}catch(e){if(token===generation){stop();}}
  }
  video.addEventListener('ended',stop);
  video.addEventListener('error',()=>{if(!video.hasAttribute('src'))return;failed=true;stop();});
  button.addEventListener('click',()=>{if(playing)stop();else play();});
  const preference=()=>{if(!allowed()){attempted=true;stop();}else refresh();};
  reduce.addEventListener('change',preference);forced.addEventListener('change',preference);
  narrow.addEventListener('change',()=>{if(playing)stop();});
  navigator.connection?.addEventListener?.('change',preference);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)stop();}else if(visible&&!attempted)play();});
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible&&!attempted&&allowed())play();else if(!visible&&playing)stop();},{threshold:0.15});observer.observe(media);}
  else{visible=true;refresh();}
  refresh();
})();
