/* The trial has its own scope; never prepare assets through the parent worker. */
'use strict';
window.S58LabOffline=Object.freeze({
 available:()=>window.isSecureContext&&'serviceWorker' in navigator,
 async prepare(){
  const scope=new URL('./',location.href).href;
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  if(reg.scope!==scope)throw Error('wrong scope');
  if(reg.active&&(reg.installing||reg.waiting))throw Error('update waiting');
  if(!reg.active||reg.active.state!=='activated'){
   const worker=reg.installing||reg.waiting||reg.active;
   if(!worker)throw Error('missing scoped worker');
   await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>done(Error('activation timeout')),30000);
    const done=err=>{clearTimeout(timer);worker.removeEventListener('statechange',check);err?reject(err):resolve();};
    const check=()=>{if(worker.state==='activated')done();else if(worker.state==='redundant')done(Error('install failed'));};
    worker.addEventListener('statechange',check);check();
   });
  }
  const worker=reg.active;if(!worker||worker.state!=='activated')throw Error('not active');
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   const timer=setTimeout(()=>{channel.port1.close();reject(Error('prepare timeout'));},30000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data?.ok===true);};
   worker.postMessage({type:'prepare-3d'},[channel.port2]);
  });
 }
});
