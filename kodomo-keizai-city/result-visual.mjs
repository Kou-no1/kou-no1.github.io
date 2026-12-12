// RC40: presentation helpers; no learning state or calculations.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function resultMetrics(items,label='体験の結果'){
 return `<div class="result-metrics" role="group" aria-label="${esc(label)}">${items.map(({label,value,unit='',art='',note='',emphasis=false})=>`<div class="result-metric${emphasis?' result-emphasis':''}">${art?`<img src="assets/${esc(art)}.webp" alt="" width="88" height="88" decoding="async" data-path-art>`:''}<span>${esc(label)}</span><strong>${esc(value)}${unit?`<small>${esc(unit)}</small>`:''}</strong>${note?`<span class="result-metric-note">${esc(note)}</span>`:''}</div>`).join('')}</div>`;
}
export function resultFold(label,html,open=false){return `<details class="result-fold"${open?' open':''}><summary>${esc(label)}</summary><div class="result-fold-body">${html}</div></details>`;}
export function resultEquation({payment,total,change}){
 return `<div class="result-equation" role="group" aria-label="出したお金から代金を引くとおつり"><div><span>出した</span><strong>${esc(payment)}<small>C</small></strong></div><b aria-hidden="true">−</b><div><span>代金</span><strong>${esc(total)}<small>C</small></strong></div><b aria-hidden="true">＝</b><div class="result-equation-answer"><span>おつり</span><strong>${esc(change)}<small>C</small></strong></div></div>`;
}
export function installResultPrint(target,root){
 let opened=[];
 const before=()=>{if(opened.length)return;opened=Array.from(root.querySelectorAll('details.result-fold:not([open])'));for(const d of opened)d.open=true;};
 const after=()=>{for(const d of opened)d.open=false;opened=[];};
 target.addEventListener('beforeprint',before);target.addEventListener('afterprint',after);
 return ()=>{after();target.removeEventListener('beforeprint',before);target.removeEventListener('afterprint',after);};
}
