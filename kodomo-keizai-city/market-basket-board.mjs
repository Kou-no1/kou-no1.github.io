// RC44: direct manipulation of visible basket objects; no changes to economic model.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function basketPieces(lines){
 return lines.flatMap(line=>Array.from({length:line.quantity},(_,i)=>({id:line.id,item:line.item,index:i+1,price:line.price})));
}
export function basketBoard({r,items,editable,budget}){
 const pieces=basketPieces(r.lines),title=editable?'買い物かご':'かごの中';
 const tile=(p)=>{
  const label=items[p.item][0]+(p.id.endsWith('-a')?' A店':p.id.endsWith('-b')?' B店':'');
  const image=`<img src="assets/products/${esc(p.item)}.webp" alt="" width="100" height="100" decoding="async" data-path-art>`;
  const content=`${image}<span class="basket-piece-name">${esc(label)}</span>`;
  return editable?`<button type="button" class="market-basket-piece" data-action="market-adjust" data-id="${esc(p.id)}" data-by="-1" data-piece="${p.index}" aria-label="${esc(label)}を1個戻す">${content}<span class="basket-piece-minus" aria-hidden="true">−</span></button>`:`<div class="market-basket-piece" data-id="${esc(p.id)}">${content}</div>`;
 };
 return `<div class="market-object-basket" aria-label="${title}"><div class="basket-board-heading"><img src="assets/products/basket.webp" width="64" height="64" alt="" data-path-art><div><h2>${title}</h2><span>${pieces.length}個</span></div><strong>${r.total}<small> C</small></strong></div><div class="basket-tray" ${editable?'data-market-drop="basket"':''} aria-label="${editable?'商品を入れるかご':'かごの商品の一覧'}">${pieces.length?`<div class="basket-object-grid">${pieces.map(tile).join('')}</div>`:`<div class="basket-empty"><img src="assets/products/basket.webp" alt="" width="100" height="100" data-path-art><strong>ここに商品が入るよ</strong></div>`}</div>${editable?'<p class="basket-short-hint">商品を押すと戻せるよ</p>':''}<div class="basket-balance"><span>${editable&&Number.isInteger(budget)?`よさん ${budget}C · のこり`:'のこり'}</span><strong>${r.remaining} C</strong></div></div>`;
}
export function attachMarketDrag(root){
 const board=root.querySelector('.basket-tray[data-market-drop="basket"]'),shelf=root.querySelector('.market-game-shelf');
 if(!board||!shelf)return;
 let activeId=null;
 // Native mouse/desktop drag is optional; normal click/touch and keyboard use the same action.
 shelf.addEventListener('dragstart',e=>{
  const tile=e.target.closest('.market-pick-add');
  if(!tile||tile.disabled||!e.dataTransfer){e.preventDefault();return;}
  activeId=tile.dataset.id;e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-keizai-offer',tile.dataset.id);
 });
 board.addEventListener('dragover',e=>{
  if(!activeId||!Array.from(e.dataTransfer?.types??[]).includes('application/x-keizai-offer'))return;
  e.preventDefault();e.dataTransfer.dropEffect='copy';board.classList.add('basket-drop-active');
 });
 board.addEventListener('dragleave',e=>{if(!e.relatedTarget||!board.contains(e.relatedTarget))board.classList.remove('basket-drop-active');});
 board.addEventListener('drop',e=>{
  board.classList.remove('basket-drop-active');const id=e.dataTransfer?.getData('application/x-keizai-offer');
  if(!id||id!==activeId)return;activeId=null;e.preventDefault();
  const button=Array.from(shelf.querySelectorAll('.market-pick-add')).find(x=>x.dataset.id===id&&!x.disabled);
  button?.click();
 });
 shelf.addEventListener('dragend',()=>{activeId=null;board.classList.remove('basket-drop-active');});
}
export function animateBasketPiece(root,id,source,win=window){
 if(!source||win.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 const pieces=Array.from(root.querySelectorAll('.market-basket-piece[data-piece]')).filter(p=>p.dataset.id===id),piece=pieces.at(-1);
 if(!piece||typeof piece.animate!=='function')return false;
 const dest=piece.getBoundingClientRect();
 if(!source.width||!source.height||!dest.width||!dest.height)return false;
 // Only animate the already-added object. This does not change cart state or quantity.
 const x=source.left+source.width/2-dest.left-dest.width/2,y=source.top+source.height/2-dest.top-dest.height/2;
 piece.animate([{transform:`translate(${x}px,${y}px) scale(.65)`,opacity:.75},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:290,easing:'cubic-bezier(.2,.75,.2,1)'});
 return true;
}
