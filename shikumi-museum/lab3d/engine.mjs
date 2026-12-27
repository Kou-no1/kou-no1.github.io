// Manabitane 3D Engine candidate. Rendering only: no answer, save, or lesson logic.
export async function mountEngine({host,build,onSelect,onFailure,quality='low',profile=null,appearance=null}){
 const T=await import('./runtime3d/three.module.min.js');
 if(T.REVISION!=='180')throw new Error('Unexpected runtime revision');
 const studio=appearance==='nib';
 let roomModule;
 if(studio){try{roomModule=await import('./runtime3d/RoomEnvironment.js');}catch{/* Optional appearance; retain the original 3D. */}}
 const renderer=new T.WebGLRenderer({antialias:quality==='standard',alpha:!!profile,powerPreference:'low-power'});
 const ratio=Math.min(devicePixelRatio||1,quality==='standard'?1.5:1);
 renderer.setPixelRatio(ratio);renderer.setClearColor(0xeef3f6,profile?0:1);
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','3D機能模式図。矢印キーで視点、プラス・マイナスで拡大縮小。部品は下のボタンでも選べます。');canvas.style.touchAction='none';host.replaceChildren(canvas);
 const scene=new T.Scene(),camera=profile?new T.OrthographicCamera(-1,1,1,-1,.1,100):new T.PerspectiveCamera(38,1,.1,100),root=new T.Group();scene.add(root);
 scene.add(new T.HemisphereLight(0xffffff,0x546776,2.0));
 const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(4,8,9);scene.add(key);
 let environment;
 if(roomModule){
  let room,pmrem;
  try{
   room=new roomModule.RoomEnvironment();
   pmrem=new T.PMREMGenerator(renderer);
   environment=pmrem.fromScene(room,0,.1,100,{size:64});
  }catch{
   environment?.dispose();environment=null;
   renderer.setRenderTarget(null);renderer.resetState();
  }finally{room?.dispose();pmrem?.dispose();}
 }
 const initial=profile||{yaw:.48,pitch:.48};
 let yaw=initial.yaw,pitch=initial.pitch,zoom=1,content=null,disposed=false,lastW=0,lastH=0;
 const ray=new T.Raycaster(),point=new T.Vector2(),pointers=new Map();let moved=false,startPoint=null;
 function draw(){
  if(disposed||document.hidden)return;
  const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
  if(w!==lastW||h!==lastH){
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();lastW=w;lastH=h;
  }
  if(profile)profile.frame(camera,content,w,h,zoom,yaw,pitch);
  else{
   const d=10.8/zoom*(w/h<1?1.15:1);
   camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));
   camera.lookAt(0,0,0);
  }
  renderer.render(scene,camera);
 }
 function free(obj){if(!obj)return;const gs=new Set(),ms=new Set();obj.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of [].concat(o.material))ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>{if(m.userData.nibContactShadow)m.map?.dispose();m.dispose();});}
 function update(model){if(disposed)return;if(content?.userData.pose){content.userData.pose(model);draw();return;}if(content){root.remove(content);free(content);}content=build(T,model,quality,environment?.texture);root.add(content);content.userData.pose?.(model);draw();}
 function control(action){if(disposed)return;
  if(action==='left')yaw-=.25;if(action==='right')yaw+=.25;if(action==='up')pitch=Math.min(1.35,pitch+.2);if(action==='down')pitch=Math.max(-1.35,pitch-.2);
  if(action==='front'){yaw=0;pitch=0;}if(action==='side'){yaw=1.15;pitch=.15;}if(action==='reset'){yaw=initial.yaw;pitch=initial.pitch;zoom=1;}
  if(action==='in')zoom=Math.min(1.8,zoom*1.15);if(action==='out')zoom=Math.max(.65,zoom/1.15);draw();
 }
 const keydown=e=>{const a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset'}[e.key];if(a){e.preventDefault();control(a);}};
 const pd=e=>{if(pointers.size===0){moved=false;startPoint=[e.clientX,e.clientY];}pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture?.(e.pointerId);};
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const pm=e=>{const prev=pointers.get(e.pointerId);if(!prev)return;const next=[e.clientX,e.clientY],others=[...pointers].filter(([id])=>id!==e.pointerId);if(others.length){const other=others[0][1],old=distance(prev,other);if(old>3)zoom=Math.max(.65,Math.min(1.8,zoom*distance(next,other)/old));moved=true;}else{const dx=next[0]-prev[0],dy=next[1]-prev[1];if(startPoint&&distance(startPoint,next)>6)moved=true;if(moved){yaw-=dx*.007;pitch=Math.max(-1.35,Math.min(1.35,pitch+dy*.007));}}pointers.set(e.pointerId,next);draw();};
 // Raycaster also returns hits below hidden shell groups.
 function visible(obj){for(let p=obj;p;p=p.parent)if(!p.visible)return false;return true;}
 const pu=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(e.type==='pointerup'&&!moved&&pointers.size===0){const rect=canvas.getBoundingClientRect();point.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(point,camera);for(const hit of ray.intersectObject(root,true)){if(!visible(hit.object))continue;const id=hit.object.userData.partId;if(id){onSelect(id);break;}}}};
 const lost=e=>{e.preventDefault();onFailure('3D描画が中断されました。2Dで学習を続けられます。');};
 canvas.addEventListener('keydown',keydown);canvas.addEventListener('pointerdown',pd);canvas.addEventListener('pointermove',pm);canvas.addEventListener('pointerup',pu);canvas.addEventListener('pointercancel',pu);canvas.addEventListener('webglcontextlost',lost);
 const ro=new ResizeObserver(draw);ro.observe(host);document.addEventListener('visibilitychange',draw);
 function dispose(){if(disposed)return;disposed=true;ro.disconnect();document.removeEventListener('visibilitychange',draw);canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('keydown',keydown);canvas.removeEventListener('pointerdown',pd);canvas.removeEventListener('pointermove',pm);canvas.removeEventListener('pointerup',pu);canvas.removeEventListener('pointercancel',pu);free(content);environment?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}
 function resolution(scale){
  if(!disposed)renderer.setPixelRatio(ratio*Math.max(.5,Math.min(1,scale)));
 }
 return {update,control,dispose,resolution,stats:()=>({triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,pixelRatio:renderer.getPixelRatio()}),revision:T.REVISION};
}
