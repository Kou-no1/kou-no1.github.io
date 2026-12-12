// RC45: shop and bank object manipulation. Canonical models own all amounts.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHOP_ART={"stationery":"notebook","snacks":"snacks","garden":"garden"};
export function shopBoardState(s,r,plan){
 const total=r.stock+plan.qty;
 return {art:SHOP_ART[s.id],item:s.item,capacity:s.cap,existing:r.stock,planned:plan.qty,total,maxBuy:r.maxBuy,price:plan.price,cost:s.costs[r.day],cashAfterPurchase:r.cash-plan.qty*s.costs[r.day]};
}
export function shopShelf(s,r,plan){
 const v=shopBoardState(s,r,plan),art=`assets/products/${esc(v.art)}.webp`,pic=`<img src="${art}" alt="" width="90" height="90" data-path-art draggable="false">`;
 const slots=Array.from({length:v.capacity},(_,i)=>{
  if(i<v.existing)return `<div class="shop-slot shop-old" aria-label="${esc(v.item)} 前の日の在庫 ${i+1}">${pic}<small>在庫</small></div>`;
  if(i<v.total)return `<button type="button" class="shop-slot shop-new" data-action="shop-adjust" data-key="qty" data-by="-1" data-shop-piece="${i-v.existing+1}" aria-label="仕入れ予定の${esc(v.item)}を1個戻す">${pic}<small>− 戻す</small></button>`;
  return '<div class="shop-slot shop-empty" aria-hidden="true"></div>';
 }).join('');
 return `<section class="shop-object-board" aria-label="仕入れの計画"><div class="shop-source"><button type="button" class="shop-supply-item" data-action="shop-adjust" data-key="qty" data-by="1" data-shop-source="true" draggable="${v.planned<v.maxBuy}" ${v.planned>=v.maxBuy?'disabled':''} aria-label="${esc(v.item)}を1個仕入れる、${v.cost}コイン">${pic}<strong>${esc(v.item)}</strong><span>${v.cost} C／個</span><b>${v.planned>=v.maxBuy?'仕入れ上限':'＋ 棚へ'}</b></button><div class="shop-supply-cost"><span>仕入れ予定</span><strong>${v.planned}個 · ${v.planned*v.cost} C</strong><span>仕入れ後の現金（予定）</span><strong>${v.cashAfterPurchase} C</strong></div></div><div class="shop-shelf-area"><div class="shop-shelf-title"><h3>お店の棚</h3><strong>${v.total} / ${v.capacity} 個</strong></div><div class="shop-shelf-grid" data-shop-drop="shelf" aria-label="棚、商品を仕入れる場所">${slots}</div><p class="shop-shelf-key">前の日の在庫 ${v.existing}個 ／ 新しく仕入れる ${v.planned}個</p><p class="subtle">新しい商品を押すと仕入れを取り消せます。</p></div></section>`;
}
export function shopSaleBoard(s,row){
 const pic=`<img src="assets/products/${esc(SHOP_ART[s.id])}.webp" alt="" width="72" height="72" data-path-art>`;
 const pieces=(n,cls)=>Array.from({length:n},(_,i)=>`<span class="shop-sale-piece ${cls}" data-sale-index="${i+1}">${pic}</span>`).join('');
 return `<div class="shop-sale-board" aria-label="今日の販売結果"><div><h3>売れた商品 ${row.sold}個</h3><div class="shop-sale-grid" data-shop-sold>${pieces(row.sold,'sold')}</div>${row.sold===0?'<p>売れた商品なし</p>':''}<strong>売上 ${row.sales} C</strong></div><div><h3>残った商品 ${row.stock}個</h3><div class="shop-sale-grid">${pieces(row.stock,'remaining')}</div>${row.stock===0?'<p>在庫なし</p>':''}<strong>次の日の棚へ</strong></div><div class="shop-unmet"><span>買えなかった希望数</span><strong>${row.unmet}個</strong></div></div>`;
}
export function coinPieces(amount){
 if(!Number.isSafeInteger(amount)||amount<0)throw Error('不正な金額');
 return [...Array.from({length:Math.floor(amount/5)},()=>5),...Array.from({length:amount%5},()=>1)];
}
export function bankCoinBoard(d,next,canAdjust){
 const side=(kind,label,amount)=>{
  const dir=kind==='wallet'?1:-1,coins=coinPieces(amount);
  return `<section class="bank-coin-side" data-bank-side="${kind}" aria-label="${label}の予定残高 ${amount}コイン"><div class="bank-coin-heading"><img src="assets/${kind==='wallet'?'glossary/budget':'interior-bank'}.webp" alt="" width="90" height="90" data-path-art><div><h3>${label}</h3><strong>${amount} C</strong></div></div><div class="bank-coin-tray" data-bank-drop="${kind}" aria-label="${label}のコイン">${coins.length?coins.map((v,i)=>`<button type="button" class="bank-coin bank-coin-${v}" data-action="bank-adjust" data-key="transfer" data-by="${v*dir}" data-bank-token="${kind}-${i}" draggable="${canAdjust(v*dir)}" ${canAdjust(v*dir)?'':'disabled'} aria-label="${v}コインを${dir===1?'銀行に預ける':'財布に戻す'}">${v}<small>C</small></button>`).join(''):'<span class="bank-coin-empty">0 C</span>'}</div></section>`;
 };
 const t=d.plan.transfer;
 return `<div class="bank-object-board" aria-label="今月の計画、コインを移す">${side('wallet','財布',next.wallet)}<div class="bank-object-arrow"><span aria-hidden="true">${t>0?'→':t<0?'←':'↔'}</span><strong>${t>0?'預ける':t<0?'引き出す':'移動なし'}</strong><b>${Math.abs(t)} C</b><small>予定</small></div>${side('bank','銀行',next.deposit)}</div><p class="bank-object-hint">コインを押して移そう。5C・1Cのまとまりで表示。</p><div class="bank-coin-total"><span>今月末の合計（予定）</span><strong>${next.wallet+next.deposit} C</strong></div>`;
}
export function attachObjectDrag(root){
 const bind=(sourceSelector,dropSelector,mime,accept)=>{
  const sources=Array.from(root.querySelectorAll(sourceSelector)),drops=Array.from(root.querySelectorAll(dropSelector));if(!sources.length||!drops.length)return;
  let active=null;
  for(const source of sources){
   source.addEventListener('dragstart',e=>{if(source.disabled||!e.dataTransfer){e.preventDefault();return;}active=source;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(mime,source.dataset.shopSource?'supply':source.dataset.bankToken);});
   source.addEventListener('dragend',()=>{active=null;for(const d of drops)d.classList.remove('object-drop-active');});
  }
  for(const drop of drops){
   drop.addEventListener('dragover',e=>{if(!active||active.disabled||!accept(active,drop)||!Array.from(e.dataTransfer?.types??[]).includes(mime))return;e.preventDefault();e.dataTransfer.dropEffect='move';drop.classList.add('object-drop-active');});
   drop.addEventListener('dragleave',e=>{if(!e.relatedTarget||!drop.contains(e.relatedTarget))drop.classList.remove('object-drop-active');});
   drop.addEventListener('drop',e=>{drop.classList.remove('object-drop-active');if(!active||active.disabled||!accept(active,drop))return;const token=e.dataTransfer?.getData(mime),expected=active.dataset.shopSource?'supply':active.dataset.bankToken;if(token!==expected)return;e.preventDefault();const chosen=active;active=null;chosen.click();});
  }
 };
 bind('.shop-supply-item','[data-shop-drop]','application/x-keizai-shop',()=>true);
 bind('.bank-coin[data-bank-token]','[data-bank-drop]','application/x-keizai-coin',(s,d)=>s.dataset.bankToken.startsWith('wallet-')?d.dataset.bankDrop==='bank':d.dataset.bankDrop==='wallet');
}
export function captureObject(el){
 if(!el)return null;const pic=el.querySelector?.('img')??el,rect=pic.getBoundingClientRect();
 return {left:rect.left,top:rect.top,width:rect.width,height:rect.height,image:pic.tagName==='IMG'?pic.getAttribute('src'):null,value:el.classList?.contains('bank-coin')?Math.abs(Number(el.dataset.by)):null};
}
export function animateObject(root,source,target,win=window){
 if(!source||!target||win.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 const d=target.getBoundingClientRect(),doc=root.ownerDocument;
 if(!doc?.body||!source.width||!source.height||!d.width||!d.height)return false;
 if(source.top+source.height<0||source.top>win.innerHeight||d.top+d.height<0||d.top>win.innerHeight)return false;
 const ghost=doc.createElement(source.image?'img':'span');ghost.className='direct-object-ghost';ghost.setAttribute('aria-hidden','true');
 if(source.image)ghost.src=source.image;else{ghost.textContent=String(source.value)+' C';ghost.classList.add('direct-coin-ghost');}
 Object.assign(ghost.style,{left:source.left+'px',top:source.top+'px',width:source.width+'px',height:source.height+'px'});
 if(typeof ghost.animate!=='function')return false;
 doc.body.append(ghost);const dx=d.left+d.width/2-source.left-source.width/2,dy=d.top+d.height/2-source.top-source.height/2;
 const a=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.65)`,opacity:.4}],{duration:260,easing:'ease-out'});
 a.finished.then(()=>ghost.remove(),()=>ghost.remove());return true;
}
export function animateSales(root,win=window){
 if(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return 0;
 const pieces=Array.from(root.querySelectorAll('[data-shop-sold] .shop-sale-piece'));let n=0;
 for(const [i,p] of pieces.entries())if(typeof p.animate==='function'){p.animate([{transform:'translateY(-12px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:240,delay:Math.min(i*45,360),easing:'ease-out',fill:'backwards'});n++;}
 return n;
}
