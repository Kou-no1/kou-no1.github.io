// RC48: physical cargo quantity and read-only shipment playback.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yen=n=>n.toLocaleString('ja-JP')+'円';
export function tradeLanes(d,r){
 const q=d.quantity;
 if(d.course==='import')return [{id:'import',field:'quantity',title:'海外から仕入れる',from:'外国の工場',to:'国内のお店',fromArt:'trade-factory',toArt:'interior-store',q,foreign:r.foreign,goods:r.goods,unit:8,freight:r.freight,valid:r.affordable}];
 if(d.course==='export')return [{id:'export',field:'quantity',title:'海外へ届ける',from:'国内の工場',to:'外国の買い手',fromArt:'trade-factory',toArt:'trade-port',q,foreign:r.foreign,goods:r.revenue,unit:12,freight:r.freight,valid:true}];
 if(d.course==='division')return [{id:'division',field:'quantity',title:'海外の部品を国内へ（比較案）',from:'外国の部品工場',to:'国内の組立工場',fromArt:'trade-factory',toArt:'interior-logistics',q,foreign:r.foreign,goods:r.goods,unit:8,freight:r.freight,valid:true}];
 if(d.course==='balance')return [{id:'export',field:'quantity',title:'輸出',from:'国内のお店',to:'外国の買い手',fromArt:'interior-store',toArt:'trade-port',q,foreign:r.exportForeign,goods:r.exports,unit:12,freight:null,valid:true},{id:'import',field:'imports',title:'輸入',from:'外国の工場',to:'国内のお店',fromArt:'trade-factory',toArt:'interior-market',q:d.imports,foreign:r.importForeign,goods:r.imports,unit:8,freight:null,valid:true}];
 throw Error('不明な取引');
}
export function crate(){return '<span class="trade-crate" aria-hidden="true"><i></i><i></i><i></i></span>';}
export function tradePlanBoard(d,r){
 const lanes=tradeLanes(d,r);
 return `<div class="trade-object-board">${lanes.map(l=>`<section class="trade-object-lane" data-trade-lane="${l.id}"><h3>${esc(l.title)}</h3><div class="trade-loading"><button type="button" class="trade-cargo-source" data-action="trade-${l.field}" data-id="${Math.min(10,l.q+1)}" data-trade-source="${l.id}" draggable="${l.q<10}" ${l.q===10?'disabled':''} aria-label="${esc(l.title)}の商品を1個追加"><img src="assets/${l.fromArt}.webp" alt="" width="120" height="80" data-path-art draggable="false">${crate()}<strong>${l.unit}F／個</strong><b>${l.q===10?'上限10個':'＋ 積み込む'}</b></button><div class="trade-cargo-tray" data-trade-drop="${l.id}"><div class="trade-tray-title"><strong>積み荷の予定</strong><b>${l.q} / 10個</b></div><div class="trade-crate-grid">${Array.from({length:10},(_,i)=>i<l.q?`<button type="button" class="trade-cargo-piece" data-action="trade-${l.field}" data-id="${Math.max(1,l.q-1)}" data-trade-piece="${l.id}-${i}" ${l.q===1?'disabled':''} aria-label="${esc(l.title)}の商品を1個戻す">${crate()}<small>${l.q===1?'最低1個':'−'}</small></button>`:'<span class="trade-cargo-empty" aria-hidden="true"></span>').join('')}</div><small>${l.q===1?'最低1個から':'積み荷を押すと戻せるよ'}</small></div></div><div class="trade-route-preview"><span>${esc(l.from)}</span><strong>商品 →</strong><span>${esc(l.to)}</span></div><div class="trade-conversion"><span>商品代金</span><strong>${l.foreign} F × ${d.rate} 円/F</strong><b>${yen(l.goods)}</b></div>${l.freight!==null?`<p class="trade-fee">運賃 ${yen(l.freight)}（商品代金とは別）</p>`:'<p class="trade-fee">商品代金のみ（運賃を含めない）</p>'}${!l.valid?'<p class="trade-plan-warning" role="status">予算オーバーの計画です。数量や為替を見直そう。</p>':''}</section>`).join('')}${d.course==='division'?'<p class="subtle">海外調達案の積み荷です。国内調達案も同じ数量で比較します。</p>':''}</div>`;
}
export function shipmentState(lane,count){
 if(!Number.isInteger(count)||count<0||count>lane.q)throw Error('輸送数の範囲');
 return {waiting:lane.q-count,arrived:count,foreign:lane.foreign,goods:lane.goods};
}
export function shipmentLaneView(l,count,interactive){
 const v=shipmentState(l,count),canPlay=interactive&&l.valid,done=count===l.q;
 const pictures=(n)=>Array.from({length:n},()=>`<span class="trade-arrived-crate">${crate()}</span>`).join('');
 return `<section class="trade-shipment-lane" data-trade-shipment-lane="${l.id}"><h3>${esc(l.title)}</h3>${!l.valid?'<p class="trade-plan-warning">予算不足のため実行できない案。輸送の演出は行いません。</p>':''}<div class="trade-shipment-places"><div class="trade-shipment-place"><img src="assets/${l.fromArt}.webp" width="120" height="90" alt="" data-path-art><strong>${esc(l.from)}</strong><b>${v.waiting}個</b><div class="trade-shipment-pile">${canPlay?Array.from({length:v.waiting},(_,i)=>`<button type="button" class="trade-send-piece" data-trade-send="${l.id}" aria-label="商品を1個届ける">${crate()}</button>`).join(''):pictures(v.waiting)}</div></div><div class="trade-shipment-arrow"><strong>商品 →</strong><span aria-hidden="true">🚢</span><small>← 代金</small></div><div class="trade-shipment-place" data-trade-arrival="${l.id}"><img src="assets/${l.toArt}.webp" width="120" height="90" alt="" data-path-art><strong>${esc(l.to)}</strong><b>${v.arrived}個</b><div class="trade-shipment-pile">${pictures(v.arrived)}</div></div></div><div class="trade-shipment-progress" aria-label="輸送の進み方">${Array.from({length:l.q},(_,i)=>`<span class="${i<count?'done':''}"></span>`).join('')}</div><div class="trade-payment-direction" aria-label="${esc(l.to)}から${esc(l.from)}へ商品代金${yen(l.goods)}"><span>${esc(l.from)}へ</span><strong>← ${yen(l.goods)}</strong><span>${esc(l.to)}から</span></div><p class="subtle">全${l.q}個分の商品代金の計算例 ${l.foreign}F。${l.freight===null?'運賃はこの比較に含めません。':'運賃は別に計算します。'}</p>${canPlay?`<div class="actions trade-shipment-actions">${done?`<button type="button" data-trade-shipment-action="reset" data-lane="${l.id}">もう一度</button>`:`<button type="button" class="primary" data-trade-shipment-action="all" data-lane="${l.id}">全部届ける →</button>`}</div>`:''}<p role="status" class="trade-shipment-status">${!l.valid?'実行不可の試算':done?'✓ 全部届いたよ（模型）':v.arrived+' / '+l.q+'個'}</p></section>`;
}
export function tradeShipmentBoard(d,r,interactive){
 const lanes=tradeLanes(d,r);
 return `<section class="panel section trade-shipment-board" ${interactive?`data-trade-shipment="${esc(JSON.stringify(lanes))}"`:''}><h2>${interactive?'商品を届けてみよう':'商品の取引計画'}</h2><p class="subtle">${interactive?'計算した取引を再現する模型。商品を1個ずつ押して届ける。演出は学習記録に影響しません。':'確定した数量と代金の計算例です。'}${d.course==='division'?' 海外調達の比較案を表示しています。':''}</p><div data-trade-shipment-body>${lanes.map(l=>shipmentLaneView(l,interactive||!l.valid?0:l.q,interactive)).join('')}</div></section>`;
}
export function nextShipment(lane,current,op){
 if(!lane.valid)return current;
 if(op==='one')return Math.min(lane.q,current+1);
 if(op==='all')return lane.q;
 if(op==='reset')return 0;
 return current;
}
export function attachTradeObjects(root,after=()=>{}){
 const sources=Array.from(root.querySelectorAll('[data-trade-source]')),drops=Array.from(root.querySelectorAll('[data-trade-drop]'));let active=null;
 for(const s of sources){s.addEventListener('dragstart',e=>{if(s.disabled||!e.dataTransfer){e.preventDefault();return;}active=s;e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-keizai-trade',s.dataset.tradeSource);});s.addEventListener('dragend',()=>{active=null;for(const d of drops)d.classList.remove('object-drop-active');});}
 for(const d of drops){d.addEventListener('dragover',e=>{if(!active||active.disabled||active.dataset.tradeSource!==d.dataset.tradeDrop||!Array.from(e.dataTransfer?.types??[]).includes('application/x-keizai-trade'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';d.classList.add('object-drop-active');});d.addEventListener('dragleave',e=>{if(!e.relatedTarget||!d.contains(e.relatedTarget))d.classList.remove('object-drop-active');});d.addEventListener('drop',e=>{d.classList.remove('object-drop-active');if(!active||active.disabled||active.dataset.tradeSource!==d.dataset.tradeDrop||e.dataTransfer?.getData('application/x-keizai-trade')!==active.dataset.tradeSource)return;e.preventDefault();const s=active;active=null;s.click();});}
 const board=root.querySelector('[data-trade-shipment]');if(!board)return;
 const lanes=JSON.parse(board.dataset.tradeShipment),counts=Object.fromEntries(lanes.map(l=>[l.id,0])),body=board.querySelector('[data-trade-shipment-body]');
 board.addEventListener('click',e=>{
  const b=e.target.closest('[data-trade-send],[data-trade-shipment-action]');if(!b)return;
  const id=b.dataset.tradeSend??b.dataset.lane,lane=lanes.find(l=>l.id===id);if(!lane)return;
  const op=b.dataset.tradeSend?'one':b.dataset.tradeShipmentAction,n=nextShipment(lane,counts[id],op);if(n===counts[id])return;
  const from=b.getBoundingClientRect();counts[id]=n;
  const section=Array.from(body.querySelectorAll('[data-trade-shipment-lane]')).find(s=>s.dataset.tradeShipmentLane===id);
  if(!section)return;section.outerHTML=shipmentLaneView(lane,n,true);
  const fresh=Array.from(body.querySelectorAll('[data-trade-shipment-lane]')).find(s=>s.dataset.tradeShipmentLane===id);
  for(const img of fresh.querySelectorAll('[data-path-art]')){const fail=()=>img.hidden=true;img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();}
  after();
  (fresh.querySelector('[data-trade-send]')??fresh.querySelector('[data-trade-shipment-action]'))?.focus({preventScroll:true});
  if(op==='one'&&typeof window!=='undefined'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   const dest=Array.from(fresh.querySelectorAll('[data-trade-arrival] .trade-arrived-crate')).at(-1);
   if(dest?.animate){const to=dest.getBoundingClientRect(),dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;dest.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:.65},{transform:'translate(0,0)',opacity:1}],{duration:290,easing:'ease-out'});}
  }
 });
}
