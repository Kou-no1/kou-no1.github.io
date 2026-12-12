// RC36: optional banner lifecycle; never writes learner data.
export function mountHomeBanner({video,toggle,preference,contrast=false,doc=document,nav=navigator,motion=matchMedia('(prefers-reduced-motion: reduce)'),events=globalThis,source='assets/video/home-banner.mp4'}){
  let alive=true,pending=false,wanted=false,failed=false,generation=0;
  const off=[];
  function listen(target,type,fn){if(!target?.addEventListener)return;target.addEventListener(type,fn);off.push(()=>target.removeEventListener(type,fn));}
  function sync(){
    if(!alive)return;
    const offline=nav.onLine===false,playing=wanted&&!video.paused&&!video.ended;
    const label=contrast?'見やすさ設定中は静止画':offline?'オフライン・静止画':pending?'読み込みを停止':playing?'動画を停止':failed?'動画を再試行':'動画を再生';
    toggle.hidden=contrast;
    toggle.disabled=contrast||offline;
    toggle.textContent=(pending||playing?'Ⅱ ':offline||contrast?'':'▶ ')+label;
    toggle.setAttribute('aria-label','背景：'+label);
  }
  function stop(user=false){
    if(user)preference.paused=true;
    generation++;wanted=false;pending=false;
    video.classList.remove('is-playing');video.pause();sync();
  }
  function fail(){
    if(!alive)return;
    failed=true;stop();
  }
  async function play(manual=false){
    if(!alive||pending||contrast||doc.hidden||nav.onLine===false)return;
    if(!manual&&(preference.paused||motion.matches||nav.connection?.saveData))return;
    if(manual)preference.paused=false;
    const current=++generation;
    wanted=true;pending=true;
    const retry=failed;failed=false;sync();
    try{
      if(retry){video.removeAttribute('src');video.load();}
      if(!video.hasAttribute('src'))video.src=source;
      video.muted=true;
      await video.play();
      if(!alive||!wanted||doc.hidden||contrast||nav.onLine===false)video.pause();
    }catch{
      if(alive&&current===generation){failed=true;wanted=false;video.classList.remove('is-playing');}
    }finally{
      if(alive&&current===generation){pending=false;sync();}
    }
  }
  listen(video,'playing',()=>{if(!alive||!wanted||doc.hidden||contrast||nav.onLine===false){video.pause();return;}video.classList.add('is-playing');pending=false;sync();});
  listen(video,'pause',()=>{video.classList.remove('is-playing');sync();});
  listen(video,'error',fail);
  listen(toggle,'click',()=>{if(pending||wanted&&!video.paused)stop(true);else void play(true);});
  listen(doc,'visibilitychange',()=>{if(doc.hidden)stop();else sync();});
  listen(motion,'change',()=>{if(motion.matches)stop();else sync();});
  listen(events,'offline',()=>stop());
  listen(events,'online',sync);
  sync();void play();
  return ()=>{if(!alive)return;alive=false;wanted=false;generation++;pending=false;for(const remove of off)remove();video.classList.remove('is-playing');video.pause();};
}
