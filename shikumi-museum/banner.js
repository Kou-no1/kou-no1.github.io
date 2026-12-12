/* Decorative hero media. Learning activities never depend on video playback. */
(function(root){
 'use strict';

 function mount({video,control,status,poster,isReduced=()=>false,onPauseChange=()=>{},initialPaused=false}={}){
  if(!video||!control||!status||!poster)return ()=>{};
  const doc=video.ownerDocument,win=doc.defaultView;
  const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const connection=win.navigator?.connection;
  const target=video.parentElement||video;
  let disposed=false,inView=false,userPaused=Boolean(initialPaused);
  let dataPaused=Boolean(connection?.saveData),manualOptIn=false;
  let pending=false,playing=false,blocked=false,failed=false,hasSource=false;
  let attempt=0,observer=null,frame=null,fallback=false;

  video.muted=true;
  video.defaultMuted=true;
  video.loop=true;
  video.playsInline=true;
  video.preload='none';
  video.removeAttribute('autoplay');
  poster.hidden=false;

  const reduced=()=>Boolean(isReduced())||Boolean(motion?.matches);
  const current=()=>!disposed&&video.isConnected;
  const eligible=()=>current()&&!reduced()&&!doc.hidden&&inView&&!userPaused&&!dataPaused&&!blocked;

  function update(){
   if(disposed)return;
   const quiet=reduced(),active=!quiet&&(playing||pending)&&eligible();
   video.classList.toggle('is-playing',active&&playing);
   poster.hidden=false;
   control.disabled=quiet;
   control.hidden=false;
   control.setAttribute('aria-pressed',String(active));
   control.setAttribute('aria-label',quiet?'バナーは静止画で表示しています':active?'バナー動画を一時停止する':'バナー動画を再生する');
   control.textContent=quiet?'静止画で表示':active?'Ⅱ 動画を止める':failed?'▶ 動画を再試行':'▶ 動画を再生';
   const label=quiet?'動きを抑えて表示中':failed?'動画を再生できません':pending&&eligible()?'動画を読み込み中':active&&playing?'動画を再生中':dataPaused?'省データで静止画表示':'静止画で表示中';
   if(status.textContent!==label)status.textContent=label;
  }

  function pause(){
   attempt++;
   pending=false;
   playing=false;
   video.pause();
   video.classList.remove('is-playing');
  }

  function release(){
   pause();
   if(hasSource||video.hasAttribute('src')){
    hasSource=false;
    video.removeAttribute('src');
    video.load();
   }
  }

  function play(){
   if(!eligible()||pending)return;
   if(playing&&!video.paused){update();return;}
   if(!hasSource){
    const mp4Supported=!video.canPlayType||video.canPlayType('video/mp4; codecs="avc1.42E01E"');
    const source=!mp4Supported&&video.dataset.webm&&video.canPlayType?.('video/webm; codecs="vp9"')?video.dataset.webm:video.dataset.src;
    if(!source){failed=true;blocked=true;update();return;}
    video.src=source;
    hasSource=true;
   }
   const request=++attempt;
   pending=true;
   update();
   let result;
   try{result=video.play();}
   catch(error){reject(request,error);return;}
   if(result&&typeof result.then==='function'){
    result.then(()=>{
     if(disposed||request!==attempt)return;
     pending=false;
     if(!eligible())pause();
     update();
    },error=>reject(request,error));
   }else{
    pending=false;
    update();
   }
  }

  function reject(request,error){
   if(disposed||request!==attempt)return;
   pending=false;
   playing=false;
   blocked=true;
   // A browser autoplay restriction can be retried by an explicit button press.
   failed=error?.name!=='NotAllowedError';
   video.pause();
   update();
  }

  function policy(){
   if(disposed)return;
   if(reduced())release();
   else if(eligible())play();
   else pause();
   update();
  }

  function toggle(){
   if(disposed||reduced()){update();return;}
   if((playing||pending)&&eligible()){
    userPaused=true;
    onPauseChange(true);
   }else{
    userPaused=false;
    dataPaused=false;
    manualOptIn=true;
    blocked=false;
    failed=false;
    // Clear a failed resource selection before a deliberate retry.
    if(video.error)release();
    onPauseChange(false);
   }
   policy();
  }

  function ready(){
   if(!eligible()){pause();update();return;}
   pending=false;
   playing=true;
   failed=false;
   update();
  }

  function paused(){playing=false;update();}
  function error(){
   if(disposed||!hasSource||reduced())return;
   attempt++;
   pending=false;
   playing=false;
   failed=true;
   blocked=true;
   video.pause();
   update();
  }
  function connectionChanged(){
   dataPaused=Boolean(connection?.saveData)&&!manualOptIn;
   policy();
  }

  function checkVisibility(){
   frame=null;
   if(disposed)return;
   const rect=target.getBoundingClientRect();
   const height=win.innerHeight||doc.documentElement.clientHeight;
   const width=win.innerWidth||doc.documentElement.clientWidth;
   inView=rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<height&&rect.left<width;
   policy();
  }
  function scheduleVisibility(){
   if(frame!==null||disposed)return;
   if(win.requestAnimationFrame)frame=win.requestAnimationFrame(checkVisibility);
   else checkVisibility();
  }

  control.addEventListener('click',toggle);
  video.addEventListener('playing',ready);
  video.addEventListener('pause',paused);
  video.addEventListener('error',error);
  doc.addEventListener('visibilitychange',policy);
  if(motion?.addEventListener)motion.addEventListener('change',policy);
  else motion?.addListener?.(policy);
  connection?.addEventListener?.('change',connectionChanged);

  if(win.IntersectionObserver){
   try{
    observer=new win.IntersectionObserver(entries=>{
     const entry=entries.find(item=>item.target===target);
     if(!entry||disposed)return;
     inView=entry.isIntersecting&&entry.intersectionRatio>0;
     policy();
    },{threshold:[0,0.1]});
    observer.observe(target);
   }catch(_){observer?.disconnect();observer=null;}
  }
  if(!observer){
   fallback=true;
   win.addEventListener('scroll',scheduleVisibility,{passive:true});
   win.addEventListener('resize',scheduleVisibility);
   checkVisibility();
  }else policy();

  return ()=>{
   if(disposed)return;
   disposed=true;
   observer?.disconnect();
   if(frame!==null)win.cancelAnimationFrame?.(frame);
   if(fallback){win.removeEventListener('scroll',scheduleVisibility);win.removeEventListener('resize',scheduleVisibility);}
   if(motion?.removeEventListener)motion.removeEventListener('change',policy);
   else motion?.removeListener?.(policy);
   connection?.removeEventListener?.('change',connectionChanged);
   doc.removeEventListener('visibilitychange',policy);
   control.removeEventListener('click',toggle);
   video.removeEventListener('playing',ready);
   video.removeEventListener('pause',paused);
   video.removeEventListener('error',error);
   release();
  };
 }

 root.MUSEUMBANNER={mount};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.MUSEUMBANNER;
})(typeof globalThis!=='undefined'?globalThis:this);
