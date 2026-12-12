import {routeOutcomeView} from './experience-visual.mjs';
// RC46: visual allocations and trace of canonical cargo positions. No new save schema.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function budgetTokens(n){
 if(!Number.isSafeInteger(n)||n<0)throw Error('不正な予算');
 return {tokens:Math.floor(n/4),remainder:n%4};
}
export function mayorBoard(services,row,canAdjust){
 const pool=budgetTokens(row.closing);
 const tile=(s)=>{
  const count=row.allocations[s.id]/4,need=row.requests[s.id]/4,canAdd=canAdjust(s.id,4);
  return `<section class="civic-site" data-civic-site="${esc(s.id)}"><button type="button" class="civic-site-add" data-civic-add="${esc(s.id)}" data-action="mayor-adjust" data-key="${esc(s.id)}" data-by="4" ${canAdd?'':'disabled'} aria-label="${esc(s.name)}に4コイン追加">${`<span class="civic-site-icon" aria-hidden="true">${esc(s.icon)}</span>`}<strong>${esc(s.name)}</strong><span>${esc(s.benefit)}</span><b>${row.allocations[s.id]} / ${row.requests[s.id]} C</b><span class="civic-add-label">${count===need?'✓ 要望に到達':!canAdd?'残りの予算が足りない':'＋ 4C 配る'}</span></button><div class="civic-site-slots" data-civic-drop="${esc(s.id)}" aria-label="${esc(s.name)}の追加予算">${Array.from({length:need},(_,i)=>i<count?`<button type="button" class="civic-coin civic-allocated" data-action="mayor-adjust" data-key="${esc(s.id)}" data-by="-4" data-civic-token="${esc(s.id)}-${i}" draggable="${canAdjust(s.id,-4)}" ${canAdjust(s.id,-4)?'':'disabled'} aria-label="${esc(s.name)}から4コイン戻す">4<small>C</small><span aria-hidden="true">−</span></button>`:'<span class="civic-empty-slot" aria-hidden="true">4</span>').join('')}</div></section>`;
 };
 return `<section class="civic-board" aria-label="公共サービスの追加予算案"><div class="civic-pool" data-civic-drop="pool"><div class="civic-pool-heading"><img src="assets/interior-mayor.webp" alt="" width="72" height="72" data-path-art><div><h3>配れるお金</h3><strong>${row.closing} C</strong></div><span>追加予算 ${row.available} C</span></div><div class="civic-pool-coins" role="img" aria-label="4コインのまとまりが${pool.tokens}枚、端数${pool.remainder}コイン">${Array.from({length:pool.tokens},(_,i)=>`<span class="civic-coin civic-pool-token" data-civic-token="pool-${i}" draggable="true" aria-hidden="true">4<small>C</small></span>`).join('')}${pool.remainder?`<span class="civic-remainder">${pool.remainder} C</span>`:''}${row.closing===0?'<span>0 C</span>':''}</div><p>施設を押して4Cずつ配る。配ったコインを押すと戻せるよ。</p></div><div class="civic-sites">${services.map(tile).join('')}</div><div class="civic-budget-footer"><span>配ったお金 <strong>${row.extra} C</strong></span><span>翌年へ残す <strong>${row.closing} C</strong></span></div><p class="subtle">基礎サービス費 ${row.basic}C は確保済み。追加の要望だけを配分する模型です。</p></section>`;
}
export function orderBoard(d,orders,canAdjust){
 const n=d.plan.order,lo=orders[0],hi=orders.at(-1),i=orders.indexOf(n);
 if(i<0||lo!==4||hi!==24||orders.some((v,j)=>v!==4*(j+1)))throw Error('注文量の仕様が異なります');
 const next=orders[i+1],prev=orders[i-1],img='<img src="assets/products/rice.webp" alt="" width="76" height="76" data-path-art draggable="false">';
 return `<div class="cargo-order-board"><button type="button" class="cargo-order-source" data-action="logistics-adjust" data-key="order" data-by="${next??n}" data-cargo-source="order" draggable="${next!==undefined&&canAdjust(next)}" ${next===undefined||!canAdjust(next)?'disabled':''} aria-label="原料を4袋分追加">${img}<strong>原料 4袋分</strong><b>${n===hi?'注文上限':'＋ 注文する'}</b></button><div class="cargo-order-tray" data-cargo-drop="order"><div class="cargo-order-title"><h3>注文かご</h3><strong>${n}袋分</strong></div><div class="cargo-order-pieces">${Array.from({length:hi/4},(_,j)=>j<n/4?`<button type="button" class="cargo-order-piece" data-action="logistics-adjust" data-key="order" data-by="${prev??n}" data-cargo-piece="${j+1}" ${prev===undefined||!canAdjust(prev)?'disabled':''} aria-label="注文から4袋分戻す">${img}<span>4袋分</span></button>`:'<span class="cargo-order-empty" aria-hidden="true"></span>').join('')}</div><p>${n===lo?'最小注文は4袋分':'かごの原料を押すと4袋分戻せるよ'}</p></div></div>`;
}
export function routeBoard(d,s,r,routes,canAdjust,outcomeFor=null){
 return `<div class="cargo-route-choices" role="group" aria-label="配送便を選ぶ">${routes.map(route=>{
  const f=s.freight[d.plan.origin][route.id],on=d.plan.route===route.id;
  return `<button type="button" class="cargo-route-choice" data-action="logistics-adjust" data-key="route" data-by="${esc(route.id)}" aria-pressed="${on}" ${canAdjust(route.id)?'':'disabled'}><span class="cargo-truck-icon" aria-hidden="true">${esc(route.icon)}</span><strong>${esc(route.name)}</strong><span>最大 ${f.cap}袋 · 運賃 ${f.fee}C／袋</span>${outcomeFor?routeOutcomeView(outcomeFor(route.id)):''}${on?'<b>✓ 選択中</b>':''}</button>`;
 }).join('')}</div><div class="cargo-truck-preview"><h3>積み込める数（予定）</h3><div class="cargo-truck-body"><div class="cargo-truck-load" aria-label="${r.shipped}袋積載予定、上限${s.freight[d.plan.origin][d.plan.route].cap}袋">${Array.from({length:s.freight[d.plan.origin][d.plan.route].cap},(_,i)=>i<r.shipped?'<span class="cargo-load-piece"><img src="assets/products/rice.webp" alt="" width="50" height="50" data-path-art></span>':'<span class="cargo-load-empty" aria-hidden="true"></span>').join('')}</div><span class="cargo-cab" aria-hidden="true">🚚</span></div><div class="cargo-truck-caption"><strong>${r.shipped} / ${s.freight[d.plan.origin][d.plan.route].cap} 袋</strong><span>工場に残る予定 ${r.factoryLeft}袋</span></div></div>`;
}
export function cargoStage(r,step){
 if(!Number.isInteger(step)||step<0||step>4)throw Error('不正な段階');
 // All figures are partitions of the same received quantity, never accumulated totals.
 return {raw:step===0?r.received:r.rawLeft,factory:step===0?0:step===1?r.processed:r.factoryLeft,truck:step===2?r.shipped:0,store:step===3?r.shipped:step===4?r.storeLeft:0,sold:step===4?r.sold:0};
}
export function cargoStageView(r,step,interactive){
 const p=cargoStage(r,step),stages=[['raw','原料','glossary/production','袋分'],['factory','工場','interior-logistics','袋'],['truck','トラック','glossary/logistics','袋'],['store','お店','interior-market','袋'],['sold','買った人','glossary/spending','袋']];
 const labels=['産地から原料を受け取った','工場で加工した','トラックに積み込んだ','お店へ届けた','買った人に渡った'];
 const actions=['加工する →','トラックに積む →','お店へ届ける →','販売する →'];
 const pieces=(n,key)=>Array.from({length:n},(_,i)=>`<span class="cargo-stage-piece" data-cargo-item="${key}-${i}" aria-hidden="true"><img src="assets/products/rice.webp" alt="" width="40" height="40" data-path-art></span>`).join('');
 return `<div class="cargo-stage-inner"><div class="cargo-stage-title"><strong tabindex="-1" data-cargo-stage-heading>${esc(labels[step])}</strong><span>${step+1} / 5</span></div><div class="cargo-stage-progress" role="progressbar" aria-label="物流の段階" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${step+1}">${Array.from({length:5},(_,i)=>`<span class="${i<=step?'done':''}"></span>`).join('')}</div><div class="cargo-stage-locations">${stages.map(([key,label,art,unit],i)=>`<section class="cargo-stage-location ${i===step?'cargo-current':''}" data-cargo-location="${key}"><div class="cargo-location-heading"><img src="assets/${art}.webp" alt="" width="68" height="68" data-path-art><div><strong>${label}</strong><b>${p[key]} ${unit}</b></div></div><div class="cargo-location-items" aria-label="${label}に${p[key]}${unit}">${pieces(p[key],key)}${p[key]===0?'<span class="cargo-zero">0</span>':''}</div></section>`).join('')}</div><p class="cargo-conservation">入手 ${r.received}袋分 ＝ 今ある品物 ${Object.values(p).reduce((a,b)=>a+b,0)}袋分</p><p class="subtle">注文 ${r.plan.order}袋分 ／ 入手できなかった ${r.unfilled}袋分${step===4?' ／ 購入希望の不足 '+r.unmet+'袋':''}</p>${interactive?`<div class="actions cargo-stage-actions">${step<4?`<button type="button" class="primary" data-cargo-step="next">${actions[step]}</button><button type="button" data-cargo-step="all">最後まで見る</button>`:'<button type="button" data-cargo-step="reset">もう一度たどる</button>'}</div>`:''}</div>`;
}
export function cargoStory(r,interactive=true){
 const data=esc(JSON.stringify({received:r.received,processed:r.processed,shipped:r.shipped,sold:r.sold,rawLeft:r.rawLeft,factoryLeft:r.factoryLeft,storeLeft:r.storeLeft,unfilled:r.unfilled,unmet:r.unmet,plan:{order:r.plan.order}}));
 return `<section class="panel section cargo-story" ${interactive?`data-cargo-story="${data}"`:''}><h2>お米の通り道</h2><p class="subtle">${interactive?'ボタンで品物を次の場所へ送ろう。決めた計画の結果を順に表示します。':'計画を実行した後の品物の位置です。'}</p><div data-cargo-content>${cargoStageView(r,interactive?0:4,interactive)}</div></section>`;
}
export function attachCivicCargo(root){
 // A drag is a convenience for the same canonical action as tap; no model mutations here.
 function bind(sourceSelector,dropSelector,mime,resolve){
  const sources=Array.from(root.querySelectorAll(sourceSelector)),drops=Array.from(root.querySelectorAll(dropSelector));if(!sources.length||!drops.length)return;
  let active=null;
  for(const source of sources){
   source.addEventListener('dragstart',e=>{if(source.disabled||!e.dataTransfer){e.preventDefault();return;}active=source;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(mime,source.dataset.civicToken??source.dataset.cargoSource);});
   source.addEventListener('dragend',()=>{active=null;for(const d of drops)d.classList.remove('object-drop-active');});
  }
  for(const drop of drops){
   drop.addEventListener('dragover',e=>{const b=active&&resolve(active,drop);if(!b||b.disabled||!Array.from(e.dataTransfer?.types??[]).includes(mime))return;e.preventDefault();e.dataTransfer.dropEffect='move';drop.classList.add('object-drop-active');});
   drop.addEventListener('dragleave',e=>{if(!e.relatedTarget||!drop.contains(e.relatedTarget))drop.classList.remove('object-drop-active');});
   drop.addEventListener('drop',e=>{drop.classList.remove('object-drop-active');if(!active)return;const token=active.dataset.civicToken??active.dataset.cargoSource;if(e.dataTransfer?.getData(mime)!==token)return;const b=resolve(active,drop);if(!b||b.disabled)return;e.preventDefault();active=null;b.click();});
  }
 }
 bind('[data-civic-token]','[data-civic-drop]','application/x-keizai-budget',(s,d)=>{
  const from=s.dataset.civicToken,target=d.dataset.civicDrop;
  if(from.startsWith('pool-')&&target!=='pool')return Array.from(root.querySelectorAll('[data-civic-add]')).find(b=>b.dataset.civicAdd===target);
  if(!from.startsWith('pool-')&&target==='pool')return s;
  return null;
 });
 bind('[data-cargo-source]','[data-cargo-drop]','application/x-keizai-order',(s,d)=>d.dataset.cargoDrop==='order'?s:null);
 const story=root.querySelector('[data-cargo-story]');if(!story)return;
 let step=0;const r=JSON.parse(story.dataset.cargoStory),body=story.querySelector('[data-cargo-content]');
 story.addEventListener('click',e=>{
  const btn=e.target.closest('[data-cargo-step]');if(!btn)return;
  const op=btn.dataset.cargoStep,old=step;
  if(op==='next')step=Math.min(4,step+1);else if(op==='all')step=4;else if(op==='reset')step=0;else return;
  if(step===old)return;
  body.innerHTML=cargoStageView(r,step,true);
  for(const img of body.querySelectorAll('[data-path-art]')){const fail=()=>{img.hidden=true;};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();}
  const h=body.querySelector('[data-cargo-stage-heading]');h?.focus({preventScroll:true});
  const reduce=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&op==='next'){const key=['raw','factory','truck','store','sold'][step];Array.from(body.querySelectorAll('[data-cargo-location="'+key+'"] .cargo-stage-piece')).forEach((p,i)=>{p.animate?.([{transform:'translateY(-10px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:220,delay:Math.min(i*25,300),fill:'backwards'});});}
 });
}
