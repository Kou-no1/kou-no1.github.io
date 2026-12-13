import {shopSample} from './shop-pack-model.mjs';
for(const row of shopSample()){
 for(const [id,values] of [['shop-sample-questions',[row.label,'','']],['shop-sample-answers',[row.label,row.a,row.b]]]){
  const tr=document.createElement('tr');values.forEach((v,i)=>{const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=String(v);tr.append(cell);});document.querySelector('#'+id).append(tr);
 }
}
document.querySelector('#print-pack').addEventListener('click',()=>window.print());
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
