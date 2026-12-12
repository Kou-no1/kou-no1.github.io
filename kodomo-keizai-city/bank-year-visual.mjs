// RC53: explicit spending objects and read-only yearly playback of canonical bank calculations.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cc=n=>(n/100).toFixed(2)+' C';
export function spendingBoard(spend,allowed){
 if(![0,4,8].includes(spend))throw Error('支出の範囲');
 const n=spend/4;
 return `<section class="bank-spend-board"><div class="bank-spend-head"><h3>その他に使うお金</h3><strong>${spend} C</strong></div><div class="bank-spend-controls"><button type="button" class="bank-spend-source" data-action="bank-adjust" data-key="spend" data-by="${Math.min(8,spend+4)}" data-spend-add ${spend===8||!allowed(spend+4)?'disabled':''} aria-label="その他の支出を4コイン増やす"><span class="bank-spend-coin" aria-hidden="true">4<small>C</small></span><b>＋ 支出へ</b></button><div class="bank-spend-slots" aria-label="その他の支出予定 ${spend}コイン">${[0,1].map(i=>i<n?`<button type="button" data-action="bank-adjust" data-key="spend" data-by="${spend-4}" data-spend-piece="${i}" class="bank-spend-piece" ${allowed(spend-4)?'':'disabled'} aria-label="支出を4コイン戻す"><span class="bank-spend-coin" aria-hidden="true">4<small>C</small></span><small>− 戻す</small></button>`:'<span class="bank-spend-empty" aria-hidden="true">4 C</span>').join('')}</div></div><p class="subtle">4Cずつ選べます。必要な支出とは別の予定です。</p></section>`;
}
export function bankFrames(mode,result){
 if(!['interest','loan'].includes(mode)||!result||!Array.isArray(result.rows)||!result.rows.length)throw Error('不正な計算結果');
 let frames=[];
 if(mode==='interest'){
  frames=[{year:0,simple:result.initial,compound:result.initial,simpleInterest:0,compoundInterest:0}];
  for(const row of result.rows)frames.push({...row});
  for(let i=1;i<frames.length;i++){const p=frames[i-1],n=frames[i];if(n.simple!==p.simple+n.simpleInterest||n.compound!==p.compound+n.compoundInterest)throw Error('利息の帳簿が一致しません');}
 }else{
  let paid=0,interest=0;
  frames=[{year:0,opening:result.initial,principalPaid:0,interest:0,payment:0,remaining:result.initial,paidPrincipal:0,paidInterest:0}];
  for(const row of result.rows){paid+=row.principalPaid;interest+=row.interest;frames.push({...row,paidPrincipal:paid,paidInterest:interest});}
  for(const f of frames)if(f.remaining+f.paidPrincipal!==result.initial||f.principalPaid+f.interest!==f.payment)throw Error('返済の帳簿が一致しません');
 }
 return frames;
}
export function bankFrameMarkup(mode,frame,initial,max,index,length,interactive){
 const bar=(name,base,extra,unitMax)=>`<div class="bank-year-stack"><div class="bank-year-stack-label"><strong>${name}</strong><b>${cc(base+extra)}</b></div><div class="bank-year-track" role="img" aria-label="${name} ${cc(base+extra)}"><span class="bank-year-base" style="width:${base/unitMax*100}%"></span><span class="bank-year-extra" style="width:${extra/unitMax*100}%"></span></div><div class="bank-year-legend"><span>元金 ${cc(base)}</span><span>利息の累計 ${cc(extra)}</span></div></div>`;
 let content;
 if(mode==='interest'){
  content=`<div class="bank-year-pair">${bar('単利',initial,frame.simple-initial,max)}${bar('複利',initial,frame.compound-initial,max)}</div><div class="bank-year-metrics"><div><span>この年の単利の利息</span><strong>${cc(frame.simpleInterest)}</strong></div><div><span>この年の複利の利息</span><strong>${cc(frame.compoundInterest)}</strong></div></div><div class="bank-year-difference"><span>残高の差</span><strong>${cc(frame.compound-frame.simple)}</strong></div>`;
 }else{
  content=`<div class="bank-year-debt"><div class="bank-year-stack-label"><strong>借りた元金の内訳</strong><b>${cc(initial)}</b></div><div class="bank-year-track" role="img" aria-label="返済済み元金 ${cc(frame.paidPrincipal)}、残り ${cc(frame.remaining)}"><span class="bank-year-paid" style="width:${frame.paidPrincipal/initial*100}%"></span><span class="bank-year-debt-left" style="width:${frame.remaining/initial*100}%"></span></div><div class="bank-year-legend"><span>返した元金 ${cc(frame.paidPrincipal)}</span><span>残っている元金 ${cc(frame.remaining)}</span></div></div><div class="bank-year-metrics"><div><span>この年の元金返済</span><strong>${cc(frame.principalPaid)}</strong></div><div><span>この年の利息</span><strong>${cc(frame.interest)}</strong></div></div><div class="bank-year-difference"><span>この年の返済額</span><strong>${cc(frame.payment)}</strong></div><p class="bank-year-note">これまでの利息 ${cc(frame.paidInterest)}（元金返済とは別）</p>`;
 }
 return `<div class="bank-year-frame" data-bank-year="${frame.year}"><div class="bank-year-head"><strong data-bank-year-heading tabindex="-1">${frame.year===0?'スタート':frame.year+'年目'}</strong><span>${frame.year} / ${length-1} 年</span></div><div class="bank-year-progress" role="progressbar" aria-label="経過年数" aria-valuemin="0" aria-valuemax="${length-1}" aria-valuenow="${frame.year}">${Array.from({length:length-1},(_,i)=>`<span class="${i<index?'done':''}"></span>`).join('')}</div>${content}${interactive?`<div class="bank-year-actions actions">${index<length-1?`<button type="button" class="primary" data-bank-year-action="next">${mode==='interest'?'1年進める':'1年分を返す'} →</button><button type="button" data-bank-year-action="all">最後まで</button>`:'<button type="button" data-bank-year-action="reset">最初から見る</button>'}${index>0?'<button type="button" data-bank-year-action="back">← 前の年</button>':''}</div>`:''}</div>`;
}
export function bankYearBoard(mode,r,interactive){
 const frames=bankFrames(mode,r),max=mode==='interest'?Math.max(r.initial,r.compound,r.simple):r.initial,idx=interactive?0:frames.length-1;
 const data=esc(JSON.stringify({mode,frames,initial:r.initial,max}));
 return `<section class="panel section bank-year-board" ${interactive?`data-bank-year-board="${data}"`:''}><h2>${mode==='interest'?'1年ずつ貯金の変化を見よう':'1年ずつ返済の変化を見よう'}</h2><p class="subtle">${interactive?'計算済みの条件で、年ごとの変化をたどる模型。操作は記録に影響しません。':'選んだ条件で計算した最後の年です。'}</p><div data-bank-year-body>${bankFrameMarkup(mode,frames[idx],r.initial,max,idx,frames.length,interactive)}</div></section>`;
}
export function nextBankYear(index,op,length){if(op==='next')return Math.min(length-1,index+1);if(op==='back')return Math.max(0,index-1);if(op==='all')return length-1;if(op==='reset')return 0;return index;}
export function attachBankYear(root,after=()=>{}){
 const board=root.querySelector('[data-bank-year-board]');if(!board)return false;
 const {mode,frames,initial,max}=JSON.parse(board.dataset.bankYearBoard),body=board.querySelector('[data-bank-year-body]');let index=0;
 board.addEventListener('click',e=>{const b=e.target.closest('[data-bank-year-action]');if(!b)return;const next=nextBankYear(index,b.dataset.bankYearAction,frames.length);if(index===next)return;index=next;body.innerHTML=bankFrameMarkup(mode,frames[index],initial,max,index,frames.length,true);after();body.querySelector('[data-bank-year-heading]')?.focus({preventScroll:true});if(typeof window!=='undefined'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){for(const el of body.querySelectorAll('.bank-year-extra,.bank-year-paid'))el.animate?.([{opacity:.4},{opacity:1}],{duration:240});}});
 return true;
}
