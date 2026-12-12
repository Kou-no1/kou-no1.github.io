// RC49: progressive touch/pen drag on a grip, preserving native tap and mouse drag.
const SOURCE_SELECTOR=".market-pick-add,.shop-supply-item,[data-bank-token],[data-civic-token],[data-cargo-source],[data-city-source],[data-trade-source],[data-story-source]";
const DROP_SELECTOR="[data-market-drop],[data-shop-drop],[data-bank-drop],[data-civic-drop],[data-cargo-drop],[data-city-drop],[data-trade-drop],[data-story-drop]";
const TOKEN_SELECTOR="[data-bank-token],[data-civic-token]";
const sessions=new WeakMap();
export function touchDestination(source,drop,root){
 if(!source||!drop||source.disabled)return null;
 const s=source.dataset,d=drop.dataset;
 let button=null;
 if(source.matches('.market-pick-add')){if(d.marketDrop==='basket')button=source;}
 else if(s.shopSource!==undefined){if(d.shopDrop==='shelf')button=source;}
 else if(s.bankToken){const from=s.bankToken.startsWith('wallet-')?'wallet':'bank';if(d.bankDrop===(from==='wallet'?'bank':'wallet'))button=source;}
 else if(s.civicToken){if(s.civicToken.startsWith('pool-')&&d.civicDrop&&d.civicDrop!=='pool')button=Array.from(root.querySelectorAll('[data-civic-add]')).find(b=>b.dataset.civicAdd===d.civicDrop);else if(!s.civicToken.startsWith('pool-')&&d.civicDrop==='pool')button=source;}
 else if(s.cargoSource){if(d.cargoDrop==='order')button=source;}
 else if(s.citySource){const target=s.citySource.startsWith('cycle-')?s.citySource:s.key==='stock'?'stock':s.key==='buy'?'buy':null;if(target&&d.cityDrop===target)button=source;}
 else if(s.tradeSource){if(d.tradeDrop===s.tradeSource)button=source;}
 else if(s.storySource){const targets={unopened:'notebook',desk:'board',board:'desk'};if(Object.hasOwn(targets,s.storySource)&&targets[s.storySource]===d.storyDrop)button=source;}
 return button&&!button.disabled&&typeof button.click==='function'?button:null;
}
export function dragMoved(start,x,y){return Math.hypot(x-start.x,y-start.y)>=9;}
export function snapshotControls(root){
 const details=Array.from(root.querySelectorAll('details')).map(d=>({label:d.querySelector('summary')?.textContent??'',open:d.open}));
 const scrollers=Array.from(root.querySelectorAll('.basket-object-grid,.table-wrap')).map(n=>n.scrollLeft);
 return {details,scrollers};
}
export function restoreControls(root,snapshot){
 Array.from(root.querySelectorAll('details')).forEach((d,i)=>{const before=snapshot.details[i];if(before&&before.label===(d.querySelector('summary')?.textContent??''))d.open=before.open;});
 Array.from(root.querySelectorAll('.basket-object-grid,.table-wrap')).forEach((n,i)=>{if(snapshot.scrollers[i]!==undefined)n.scrollLeft=snapshot.scrollers[i];});
}
export function attachTouchObjects(root,win=window){
 if(!root||!win.PointerEvent||!win.matchMedia?.('(any-pointer: coarse)').matches)return;
 let session=sessions.get(root);
 if(!session){
  const doc=root.ownerDocument;let active=null,blockUntil=0;
  // A new real pointer gesture, even outside main, must never be suppressed.
  doc.addEventListener('pointerdown',e=>{if(e.isTrusted)blockUntil=0;},true);
  const clear=()=>{
   const a=active;active=null;if(!a)return;
   a.ghost?.remove();a.drop?.classList.remove('object-drop-active');a.source.classList.remove('touch-object-held');
   try{if(a.grip.hasPointerCapture?.(a.id))a.grip.releasePointerCapture(a.id);}catch{}
  };
  const pickDrop=(x,y)=>{const hit=doc.elementFromPoint(x,y)?.closest(DROP_SELECTOR);return hit&&root.contains(hit)?hit:null;};
  const update=(e)=>{
   const a=active;if(!a||a.id!==e.pointerId)return;
   if(!a.source.isConnected){clear();return;}
   if(!a.moved&&!dragMoved(a.start,e.clientX,e.clientY))return;
   if(!a.moved){
    a.moved=true;a.source.classList.add('touch-object-held');
    const ghost=doc.createElement('div');ghost.className='touch-object-ghost';ghost.setAttribute('aria-hidden','true');
    const pic=a.source.querySelector('img');
    if(pic&&!pic.hidden&&pic.getAttribute('src')){const image=doc.createElement('img');image.src=pic.getAttribute('src');image.alt='';ghost.append(image);}
    else if(a.source.querySelector('.trade-crate'))ghost.append(a.source.querySelector('.trade-crate').cloneNode(true));
    else ghost.textContent=a.source.dataset.bankToken?Math.abs(Number(a.source.dataset.by))+' C':a.source.dataset.civicToken?'4 C':a.source.dataset.storySource?'資料':'＋1';
    doc.body.append(ghost);a.ghost=ghost;
   }
   e.preventDefault();a.ghost.style.left=e.clientX+'px';a.ghost.style.top=e.clientY+'px';
   const hit=pickDrop(e.clientX,e.clientY),next=touchDestination(a.source,hit,root)?hit:null;
   if(a.drop!==next){a.drop?.classList.remove('object-drop-active');a.drop=next;next?.classList.add('object-drop-active');}
  };
  root.addEventListener('pointerdown',e=>{
   if(active||!['touch','pen'].includes(e.pointerType)||e.isPrimary===false)return;
   const source=e.target.closest(SOURCE_SELECTOR);if(!source||source.disabled||!root.contains(source))return;
   const grip=source.matches(TOKEN_SELECTOR)?source:e.target.closest('[data-touch-grip]');
   if(!grip||!source.contains(grip))return;
   active={source,grip,id:e.pointerId,start:{x:e.clientX,y:e.clientY},moved:false,drop:null,ghost:null,ownsTouch:false};
   try{grip.setPointerCapture(e.pointerId);}catch{}
  },true);
  // Pointer move cancellation alone does not stop Chromium's touch gesture recognizer.
  // Own native touch only on an active grip/coin. Ordinary taps and scrolling elsewhere
  // stay native. A grip tap is explicitly dispatched once because touchstart was canceled.
  root.addEventListener('touchstart',e=>{
   if(!active||(e.target!==active.grip&&!active.grip.contains?.(e.target)))return;
   if(e.touches?.length>1){clear();return;}
   if(e.cancelable){e.preventDefault();active.ownsTouch=true;}
  },{passive:false});
  root.addEventListener('touchmove',e=>{
   if(!active?.ownsTouch)return;
   if(e.touches?.length>1){clear();return;}
   if(e.cancelable)e.preventDefault();
  },{passive:false});
  root.addEventListener('pointermove',update,{passive:false});
  root.addEventListener('pointerup',e=>{
   if(!active||active.id!==e.pointerId)return;
   const a=active,hit=pickDrop(e.clientX,e.clientY);
   const tapHit=!a.moved&&a.ownsTouch?doc.elementFromPoint(e.clientX,e.clientY):null;
   const btn=a.moved?touchDestination(a.source,hit,root):a.ownsTouch&&(tapHit===a.source||a.source.contains(tapHit))&&!a.source.disabled?a.source:null;
   if(a.moved||a.ownsTouch)blockUntil=win.performance.now()+800;
   clear();
   // Let pointerup, implicit capture release and native click finish before rerendering.
   if(btn)win.setTimeout(()=>{if(btn.isConnected&&!btn.disabled)btn.click();},0);
  },{passive:false});
  root.addEventListener('pointercancel',e=>{if(active?.id===e.pointerId)clear();});
  root.addEventListener('lostpointercapture',e=>{if(active?.id===e.pointerId)clear();});
  doc.addEventListener('click',e=>{if(e.isTrusted&&e.detail!==0&&win.performance.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation();blockUntil=0;}},true);
  session={clear};sessions.set(root,session);
 }else session.clear();
 for(const source of root.querySelectorAll(SOURCE_SELECTOR)){
  if(source.disabled||source.matches(TOKEN_SELECTOR)||source.querySelector('[data-touch-grip]'))continue;
  const handle=root.ownerDocument.createElement('span');handle.className='touch-object-grip';handle.dataset.touchGrip='';handle.setAttribute('aria-hidden','true');handle.textContent='✥';source.classList.add('touch-object-source');source.append(handle);
 }
}
