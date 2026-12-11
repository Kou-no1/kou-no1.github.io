// S09-W01: exact quantity representation, not a new save or assessment model.
import {getMarket,marketCalc} from './shopping.mjs';
export const W01=Object.freeze({appId:'S09',worksheetId:'S09-W01',lessonId:'first',mode:'shopping',groupSize:5,gradeBands:Object.freeze(['p1','p2'])});
export function coinGroups(budget,spent){
 if(!Number.isSafeInteger(budget)||budget<0||budget>100||!Number.isSafeInteger(spent)||spent<0||spent>budget)throw Error('不正なコイン数');
 return Array.from({length:Math.ceil(budget/W01.groupSize)},(_,g)=>Array.from({length:Math.min(W01.groupSize,budget-g*W01.groupSize)},(_,i)=>({spent:g*W01.groupSize+i<spent})));
}
export function w01PaperCases(){
 const m=getMarket(W01.lessonId),cart={water:1,bread:1};
 const cases=[['必要な品だけ',cart],['シールも買う',{...cart,sticker:1}],['クッキーも買う',{...cart,cookie:1}],['両方追加',{...cart,sticker:1,cookie:1}]];
 return {budget:m.budget,reserve:m.reserve,offers:m.offers.map(o=>({id:o.id,price:o.price,max:o.max})),cases:cases.map(([label,cart])=>{const r=marketCalc(m.id,cart);return {label,cart,total:r.total,remaining:r.remaining,affordable:r.affordable,reserveMet:r.reserveMet,needsMet:r.needsMet};})};
}
export function w01CoinView(draft){
 if(draft?.mission!==W01.lessonId||draft.step!=='cart')return '';
 const r=marketCalc(W01.lessonId,draft.cart),m=getMarket(W01.lessonId);
 if(!r.affordable)return '';
 const groups=coinGroups(m.budget,r.total);
 return '<section class="panel section w01-coin-support" aria-labelledby="w01-coin-heading" data-budget="'+m.budget+'" data-spent="'+r.total+'" data-remaining="'+r.remaining+'"><h2 id="w01-coin-heading">コインで かぞえよう</h2><p>5こずつの まとまりで、つかう おかねと のこる おかねを くらべよう。</p><div class="w01-coin-grid" role="img" aria-label="'+m.budget+'コインのうち、つかう'+r.total+'、のこる'+r.remaining+'。">'+groups.map(group=>'<div class="w01-five" aria-hidden="true">'+group.map(coin=>'<span class="w01-coin'+(coin.spent?' used':'')+'">'+(coin.spent?'×':'1')+'</span>').join('')+'</div>').join('')+'</div><p class="w01-key">× つかう コイン ／ 1 のこる コイン</p><p class="w01-equation">'+m.budget+' − '+r.total+' ＝ <strong>'+r.remaining+' C</strong></p><p class="subtle">紙や おはじきでも、同じように かぞえてみよう。</p></section>';
}
