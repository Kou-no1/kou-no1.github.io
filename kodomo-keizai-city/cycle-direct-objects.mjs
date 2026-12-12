// RC47: object-based plans and exact, read-only transaction trace.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CYCLE_ART={"home":"interior-family","farm":"glossary/production","factory":"interior-logistics","carrier":"glossary/logistics","shop":"interior-store","city":"interior-mayor","bank":"interior-bank"};
const FIELD_INFO={"produce":["農場","つくる","袋分","glossary/production"],"process":["工場","加工する","袋","interior-logistics"],"order":["運送会社","運ぶ","袋","glossary/logistics"],"buy":["家計","買いたい","袋","interior-market"]};
const TRACE_LABELS=[[],["農場の仕事の報酬"],["原料の仕入れ"],["加工品の仕入れ","運賃"],["買い物"],["モデル税（売上を基準）"],["公共サービスで働く人への報酬"],["預金","引き出し"]];
const TRACE_TITLES=["朝の街","農場で生産","工場で加工","お店へ配送","家計が買い物","税を納める","公共サービスの報酬","銀行の預金・引き出し"];
export function cycleObjectPlan(p,fields){
 const cards=Object.entries(FIELD_INFO).map(([key,[place,verb,unit,art]])=>{
  const [lo,hi,step]=fields[key],n=p[key],img='<img src="assets/products/rice.webp" alt="" width="60" height="60" data-path-art draggable="false">';
  if(lo!==0||step!==1)throw Error('数量の仕様が変わりました');
  return `<section class="cycle-plan-place" data-cycle-plan="${key}"><div class="cycle-plan-heading"><img src="assets/${art}.webp" alt="" width="68" height="68" data-path-art><div><h3>${place}</h3><strong>${verb} ${n}${unit}</strong></div></div><button type="button" class="cycle-rice-source" data-action="cycle-adjust" data-key="${key}" data-by="1" data-city-source="cycle-${key}" draggable="${n<hi}" ${n>=hi?'disabled':''} aria-label="${verb}予定を1${unit}増やす">${img}<b>${n>=hi?'予定数の上限':'＋ 1'+unit}</b></button><div class="cycle-plan-slots" data-city-drop="cycle-${key}" aria-label="${place}の予定数量 ${n}${unit}">${Array.from({length:hi},(_,i)=>i<n?`<button type="button" class="cycle-plan-rice" data-action="cycle-adjust" data-key="${key}" data-by="-1" data-city-piece="${key}-${i}" aria-label="${verb}予定を1${unit}減らす">${img}<span aria-hidden="true">−</span></button>`:'<span class="cycle-plan-empty" aria-hidden="true"></span>').join('')}</div><small>予定数 · 押して追加・取り消し</small></section>`;
 }).join('');
 const money=[['price','店頭の売値','C／袋'],['tax','モデル税率','%'],['service','公共サービス','C'],['deposit','預金・引き出し','C']].map(([key,label,unit])=>{
  const [lo,hi,step]=fields[key],n=p[key],value=key==='deposit'?(n===0?'移動なし':(n>0?'預ける ':'引き出す ')+Math.abs(n)+' C'):n+' '+unit;
  return `<section class="cycle-money-choice"><h3>${label}</h3><div class="cycle-money-adjust"><button type="button" data-action="cycle-adjust" data-key="${key}" data-by="${-step}" ${n<=lo?'disabled':''} aria-label="${label}を${step}減らす">−</button><strong>${value}</strong><button type="button" data-action="cycle-adjust" data-key="${key}" data-by="${step}" ${n>=hi?'disabled':''} aria-label="${label}を${step}増やす">＋</button></div></section>`;
 }).join('');
 return `<div class="cycle-object-plan"><div class="cycle-plan-places">${cards}</div><div class="cycle-money-choices">${money}</div></div>`;
}
export function cycleTrace(day){
 const cash={...day.before},stock={...day.stockBefore},all=day.ledger,frames=[];let used=0,savings=day.depositBefore,sold=0;
 for(let i=0;i<TRACE_LABELS.length;i++){
  const tx=all.filter(t=>TRACE_LABELS[i].includes(t.label));
  for(const t of tx){if(cash[t.from]<t.n)throw Error('取引残高');cash[t.from]-=t.n;cash[t.to]+=t.n;used++;}
  if(i===1)stock.raw+=day.produced;
  if(i===2){stock.raw-=day.processed;stock.packed+=day.processed;}
  if(i===3){stock.packed-=day.shipped;stock.retail+=day.shipped;}
  if(i===4){stock.retail-=day.bought;sold=day.bought;}
  if(i===7)savings+=day.deposit;
  if(Object.values(cash).reduce((a,b)=>a+b,0)!==300||Object.values(stock).some(v=>v<0)||savings<0||savings>cash.bank)throw Error('不正な移動');
  frames.push({cash:{...cash},stock:{...stock},savings,sold,transactions:tx.map(t=>({...t})),title:TRACE_TITLES[i]});
 }
 const last=frames.at(-1);
 if(used!==all.length||Object.keys(cash).some(k=>last.cash[k]!==day.cash[k])||Object.keys(stock).some(k=>last.stock[k]!==day.stock[k])||last.savings!==day.savings)throw Error('最終状態が一致しません');
 return frames;
}
export function traceFrameView(frame,i,total,names,interactive){
 const stockAt={farm:frame.stock.raw,factory:frame.stock.packed,shop:frame.stock.retail},stockLabels={farm:'原料',factory:'加工済み',shop:'店頭'};
 const units=n=>[...Array.from({length:Math.floor(n/5)},()=>5),...Array.from({length:n%5},()=>1)];
 const places=Object.entries(frame.cash).map(([id,n])=>{
  const hasStock=Object.hasOwn(stockAt,id),pile=hasStock?units(stockAt[id]):[];
  return `<article class="cycle-trace-place" data-trace-place="${esc(id)}"><div class="cycle-trace-place-head"><img src="assets/${CYCLE_ART[id]}.webp" alt="" width="68" height="68" data-path-art><div><h4>${esc(names[id])}</h4><strong>${n} C</strong></div></div>${hasStock?`<div class="cycle-trace-stock"><b>${stockLabels[id]} ${stockAt[id]}${id==='farm'?'袋分':'袋'}</b><div class="cycle-trace-rice" aria-label="${stockAt[id]}単位">${pile.map(v=>`<span><img src="assets/products/rice.webp" alt="" width="38" height="38" data-path-art><small>×${v}</small></span>`).join('')||'<span>0</span>'}</div></div>`:''}${id==='home'?`<small>今日買った ${frame.sold}袋</small>`:''}${id==='bank'?`<small>家計の預金 ${frame.savings} C（内数）</small>`:''}</article>`;
 }).join('');
 const tx=frame.transactions.length?`<div class="cycle-trace-transfers">${frame.transactions.map(t=>`<div class="cycle-trace-transfer"><span>${esc(names[t.from])}</span><div><small>${esc(t.label)}</small><strong>${t.n} C →</strong></div><span>${esc(names[t.to])}</span></div>`).join('')}</div>`:'<p class="subtle">この段階のお金の移動なし</p>';
 return `<div class="cycle-trace-frame"><div class="cycle-trace-title"><strong tabindex="-1" data-cycle-trace-heading>${esc(frame.title)}</strong><span>${i+1} / ${total}</span></div><div class="cycle-trace-progress" role="progressbar" aria-label="取引の段階" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${i+1}">${Array.from({length:total},(_,j)=>`<span class="${j<=i?'done':''}"></span>`).join('')}</div>${tx}<div class="cycle-trace-places">${places}</div><p class="cycle-trace-total">街の現金合計 300 C · 預金は銀行現金の内数</p>${interactive?`<div class="actions cycle-trace-actions">${i<total-1?'<button type="button" class="primary" data-cycle-trace-action="next">次の取引へ ↓</button><button type="button" data-cycle-trace-action="all">最後まで見る</button>':'<button type="button" data-cycle-trace-action="reset">もう一度たどる</button>'}${i>0?'<button type="button" data-cycle-trace-action="back">← 戻る</button>':''}</div>`:''}</div>`;
}
export function cycleTraceBoard(day,names,interactive=true){
 const frames=cycleTrace(day),data=esc(JSON.stringify({frames,names}));
 return `<section class="panel section cycle-trace-board" ${interactive?`data-cycle-trace="${data}"`:''}><h2>${interactive?'街のお金と商品の動き（試算）':'確定した取引の結果'}</h2><p class="subtle">${interactive?'今日の計画を順番に再現する試算。取引をたどっても記録は変わりません。':'その日の最後の残高・在庫です。'}</p><div data-cycle-trace-body>${traceFrameView(frames[interactive?0:frames.length-1],interactive?0:frames.length-1,frames.length,names,interactive)}</div></section>`;
}
export function nextTraceIndex(i,op,length){
 if(op==='next')return Math.min(length-1,i+1);if(op==='back')return Math.max(0,i-1);if(op==='all')return length-1;if(op==='reset')return 0;return i;
}
export function attachCycleTrace(root,afterTrace=()=>{}){
 const board=root.querySelector('[data-cycle-trace]');if(!board)return;
 const {frames,names}=JSON.parse(board.dataset.cycleTrace),body=board.querySelector('[data-cycle-trace-body]');let i=0;
 board.addEventListener('click',e=>{
  const btn=e.target.closest('[data-cycle-trace-action]');if(!btn)return;const op=btn.dataset.cycleTraceAction,old=i;
  i=nextTraceIndex(i,op,frames.length);if(i===old)return;
  body.innerHTML=traceFrameView(frames[i],i,frames.length,names,true);
  for(const img of body.querySelectorAll('[data-path-art]')){const fail=()=>img.hidden=true;img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();}
  afterTrace();body.querySelector('[data-cycle-trace-heading]')?.focus({preventScroll:true});
  if(op==='next'&&typeof window!=='undefined'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   for(const el of body.querySelectorAll('.cycle-trace-transfer strong'))el.animate?.([{transform:'translateX(-10px)',opacity:.3},{transform:'translateX(0)',opacity:1}],{duration:250,easing:'ease-out'});
  }
 });
}
