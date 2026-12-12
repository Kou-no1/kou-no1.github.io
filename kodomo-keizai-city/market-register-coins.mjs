// RC52: physical coin counting. No answer computation or save-schema changes.
const DENOMS=[10,5,1];
export function coinSum(coins){return coins.reduce((a,b)=>a+b,0);}
export function coinBreakdown(amount){
 if(!Number.isSafeInteger(amount)||amount<0||amount>100)throw Error('コインの金額が不正');
 const coins=[];for(const denom of DENOMS){while(amount>=denom){coins.push(denom);amount-=denom;}}return coins;
}
export function initialChange(){return {coins:[],entered:false};}
export function changeTransition(state,action,value,max){
 if(!Number.isSafeInteger(max)||max<0||max>100)throw Error('予算の範囲');
 if(action==='clear')return initialChange();
 if(action==='zero')return {coins:[],entered:true};
 if(action==='manual'){
  if(value==='')return initialChange();
  if(!/^\d+$/.test(String(value)))return {coins:[],entered:false,invalid:true};
  const n=Number(value);return Number.isSafeInteger(n)&&n>=0&&n<=max?{coins:coinBreakdown(n),entered:true}:{coins:[],entered:false,invalid:true};
 }
 const current=state.invalid?initialChange():state;
 if(action==='add'&&DENOMS.includes(value)&&coinSum(current.coins)+value<=max)return {coins:[...current.coins,value],entered:true};
 if(action==='remove'&&Number.isInteger(value)&&value>=0&&value<current.coins.length)return {coins:current.coins.filter((_,i)=>i!==value),entered:true};
 return state;
}
export function coinFace(value){return `<span class="register-coin-face register-coin-${value}" aria-hidden="true"><b>${value}</b><small>C</small></span>`;}
export function tenderChoices(options,payment){
 return `<div class="market-pay-options pay-options register-tenders" role="group" aria-label="出すお金">${options.map(n=>`<button type="button" data-action="market-payment" data-id="${n}" aria-pressed="${payment===n}" aria-label="${n}コインを出す"><span class="register-tender-pile">${coinBreakdown(n).map(coinFace).join('')}</span><strong>${n} C</strong>${payment===n?'<small>✓ 出した</small>':''}</button>`).join('')}</div>`;
}
export function changeTrayMarkup(state){
 return state.invalid?'<p class="register-change-empty">金額の範囲を確認しよう</p>':state.coins.length?state.coins.map((v,i)=>`<button type="button" class="register-return-coin" data-change-remove="${i}" aria-label="${v}コインを1枚戻す">${coinFace(v)}<span class="register-coin-remove" aria-hidden="true">−</span></button>`).join(''):`<p class="register-change-empty">${state.entered?'0 C（おつりなし）':'ここにコインを入れよう'}</p>`;
}
export function changeBoard(payment,budget){
 return `<section class="register-change-board" data-change-max="${budget}" aria-label="おつりをコインで作る"><div class="register-paid"><span>出したお金</span><div class="register-paid-pile" aria-label="${payment}コイン">${coinBreakdown(payment).map(coinFace).join('')}</div><strong>${payment} C</strong></div><h3 id="register-change-heading" tabindex="-1">おつりをつくろう</h3><div class="register-coin-sources" role="group" aria-label="おつりに入れるコイン">${DENOMS.map(v=>`<button type="button" class="register-add-coin" data-change-add="${v}" ${v>budget?'disabled':''} aria-label="${v}コインをおつりに入れる">${coinFace(v)}<small>＋</small></button>`).join('')}</div><div class="register-change-tray"><div class="register-change-tray-head"><strong>おつりトレー</strong><output data-change-total aria-live="polite">— C</output></div><div class="register-change-pile" data-change-pile>${changeTrayMarkup(initialChange())}</div></div><div class="register-change-actions"><button type="button" data-change-zero>おつりなし（0C）</button><button type="button" data-change-clear>全部もどす</button></div><p class="register-change-hint">コインを押して入れる。トレーのコインを押すと戻せるよ。</p></section>`;
}
export function attachMarketChangeCoins(root){
 const board=root.querySelector('[data-change-max]'),input=root.querySelector('#change-answer');if(!board||!input)return false;
 const max=Number(board.dataset.changeMax),pile=board.querySelector('[data-change-pile]'),out=board.querySelector('[data-change-total]');
 let state=changeTransition(initialChange(),'manual',input.value,max),internal=false;
 function paint(){pile.innerHTML=changeTrayMarkup(state);out.textContent=state.invalid?'確認':state.entered?coinSum(state.coins)+' C':'— C';for(const b of board.querySelectorAll('[data-change-add]'))b.disabled=coinSum(state.coins)+Number(b.dataset.changeAdd)>max;}
 function apply(action,value,control){
  const next=changeTransition(state,action,value,max);if(next===state)return;
  state=next;internal=true;
  try{input.value=state.entered?String(coinSum(state.coins)):'';input.dispatchEvent(new Event('input',{bubbles:true}));}finally{internal=false;}
  paint();
  if(action==='remove'){const target=pile.querySelector('[data-change-remove="'+value+'"]')??board.querySelector('[data-change-add="'+control.querySelector('.register-coin-face b')?.textContent+'"]:not(:disabled)');target?.focus({preventScroll:true});}
  else if(action==='add'&&control.disabled)(board.querySelector('[data-change-add]:not(:disabled)')??board.querySelector('[data-change-clear]'))?.focus({preventScroll:true});
 }
 board.addEventListener('click',e=>{
  const b=e.target.closest('[data-change-add],[data-change-remove],[data-change-zero],[data-change-clear]');if(!b||b.disabled)return;
  if(b.hasAttribute('data-change-add'))apply('add',Number(b.dataset.changeAdd),b);
  else if(b.hasAttribute('data-change-remove'))apply('remove',Number(b.dataset.changeRemove),b);
  else if(b.hasAttribute('data-change-zero'))apply('zero',null,b);
  else apply('clear',null,b);
 });
 input.addEventListener('input',()=>{if(!internal){state=changeTransition(state,'manual',input.value,max);paint();}});
 paint();return true;
}
