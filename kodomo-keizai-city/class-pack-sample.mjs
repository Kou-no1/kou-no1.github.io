import {classSample} from './class-pack-model.mjs';
const sample=classSample();
function append(id,values){
 const tr=document.createElement('tr');values.forEach((v,i)=>{const el=document.createElement(i===0?'th':'td');if(i===0)el.scope='row';el.textContent=String(v);tr.append(el);});document.querySelector('#'+id).append(tr);
}
for(const t of sample.transactions)append('class-sample-transactions',[t.label,t.fromName,t.toName,t.n]);
for(const r of sample.rows){append('class-sample-questions',[r.name,r.start,'']);append('class-sample-answers',[r.name,r.start,r.end]);}
append('class-sample-answers',['合計',sample.total,sample.total]);
const button=document.querySelector('#print-pack');button.disabled=false;button.addEventListener('click',()=>window.print());
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
