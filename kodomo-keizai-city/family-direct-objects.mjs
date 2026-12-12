// RC47: object-based household controls, using the original model.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function breadPicture(){return '<img src="assets/products/bread.webp" alt="" width="80" height="80" draggable="false" data-path-art>';}
export function familyStockBoard(input,r,scenario,startCash){
 const pic=breadPicture(),canAdd=r.stock<r.maxStock,canRemove=r.stock>1;
 return `<section class="family-object-board"><div class="family-object-source"><button type="button" class="family-bread-source" data-action="adjust" data-key="stock" data-by="1" data-city-source="stock" draggable="${canAdd}" ${canAdd?'':'disabled'} aria-label="パンを1個仕入れる">${pic}<strong>${scenario.cost} C／個</strong><b>${canAdd?'＋ 棚へ':'仕入れ上限'}</b></button><div class="family-object-money"><span>仕入れ予定</span><strong>${r.stock}個・${r.stockCost} C</strong><span>報酬支払い後の現金</span><strong>${startCash-r.stockCost-scenario.wage} C</strong></div></div><div class="family-object-target" data-city-drop="stock"><div class="family-object-title"><h3>パン屋の棚</h3><strong>${r.stock} / ${r.maxStock}個</strong></div><div class="family-object-grid">${Array.from({length:r.maxStock},(_,i)=>i<r.stock?`<button type="button" class="family-bread-piece" data-action="adjust" data-key="stock" data-by="-1" data-city-piece="stock-${i}" ${canRemove?'':'disabled'} aria-label="仕入れのパンを1個戻す">${pic}<small>${canRemove?'− 戻す':'最低1個'}</small></button>`:'<span class="family-object-empty" aria-hidden="true"></span>').join('')}</div></div><p class="subtle">棚のパンを押すと仕入れを取り消せます。</p></section>`;
}
export function familyPurchaseBoard(input,r,scenario){
 const pic=breadPicture(),canAdd=r.bought<r.maxBuy;
 return `<section class="family-object-board family-purchase-board"><div class="family-purchase-shelf"><div class="family-object-title"><h3>お店のパン</h3><strong>${input.price} C／個</strong></div><div class="family-object-grid">${Array.from({length:r.stock},(_,i)=>i<r.unsold?`<button type="button" class="family-bread-source family-bread-tile" data-action="adjust" data-key="buy" data-by="1" data-city-source="buy-${i}" draggable="${canAdd}" ${canAdd?'':'disabled'} aria-label="パンを1個かごに入れる">${pic}<small>${canAdd?'＋ かごへ':'予算上限'}</small></button>`:'<span class="family-object-empty" aria-hidden="true"></span>').join('')}</div>${r.unsold===0?'<p>棚のパンがなくなったよ。</p>':''}</div><div class="family-object-target family-basket" data-city-drop="buy"><div class="family-object-title"><h3>買い物かご</h3><strong>${r.bought}個・${r.sales} C</strong></div><div class="family-object-grid">${r.bought?Array.from({length:r.bought},(_,i)=>`<button type="button" class="family-bread-piece" data-action="adjust" data-key="buy" data-by="-1" data-city-piece="buy-${i}" aria-label="パンを1個かごから戻す">${pic}<small>− 戻す</small></button>`).join(''):'<span class="family-basket-empty">パンを入れよう</span>'}</div></div><div class="family-purchase-summary"><div><span>必要なパン</span><strong>${r.neededBought} / ${scenario.need}個</strong></div><div><span>財布ののこり</span><strong>${r.balances.home} C</strong></div></div></section>`;
}
export function familyServiceBoard(services,input,r){
 const chosen=new Set(input.services),remaining=r.publicBudget-r.serviceCost;
 return `<section class="family-service-board"><div class="family-object-title"><h3>行政の予算</h3><strong>${r.publicBudget} C</strong></div><div class="family-service-grid">${services.map(s=>`<button type="button" class="family-service-choice" data-action="service" data-id="${esc(s.id)}" aria-pressed="${chosen.has(s.id)}"><span aria-hidden="true">${esc(s.icon)}</span><strong>${esc(s.name)}</strong><b>${s.cost} C</b><small>${chosen.has(s.id)?'✓ 選択中・押すと戻す':'＋ 選ぶ'}</small><span class="family-service-benefit">${esc(s.benefit)}</span></button>`).join('')}</div><div class="family-service-total"><span>使う予定 <strong>${r.serviceCost} C</strong></span><span>${r.affordable?'残る予算':'予算超過'} <strong>${Math.abs(remaining)} C</strong></span></div></section>`;
}
export function attachCityDrag(root){
 const sources=Array.from(root.querySelectorAll('[data-city-source]')),drops=Array.from(root.querySelectorAll('[data-city-drop]'));
 let active=null;
 const kind=el=>el.dataset.citySource?.startsWith('cycle-')?el.dataset.citySource:el.dataset.key==='buy'?'buy':el.dataset.key==='stock'?'stock':null;
 for(const source of sources){
  source.addEventListener('dragstart',e=>{if(source.disabled||!e.dataTransfer){e.preventDefault();return;}active=source;e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-keizai-city-object',source.dataset.citySource);});
  source.addEventListener('dragend',()=>{active=null;for(const d of drops)d.classList.remove('object-drop-active');});
 }
 for(const drop of drops){
  drop.addEventListener('dragover',e=>{if(!active||active.disabled||kind(active)!==drop.dataset.cityDrop||!Array.from(e.dataTransfer?.types??[]).includes('application/x-keizai-city-object'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';drop.classList.add('object-drop-active');});
  drop.addEventListener('dragleave',e=>{if(!e.relatedTarget||!drop.contains(e.relatedTarget))drop.classList.remove('object-drop-active');});
  drop.addEventListener('drop',e=>{drop.classList.remove('object-drop-active');if(!active||active.disabled||kind(active)!==drop.dataset.cityDrop||e.dataTransfer?.getData('application/x-keizai-city-object')!==active.dataset.citySource)return;e.preventDefault();const source=active;active=null;source.click();});
 }
}
