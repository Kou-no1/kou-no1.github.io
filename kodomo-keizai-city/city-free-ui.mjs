import {attachLocalReading} from './local-reading.mjs';
import {stampPanel,bindStampActions} from './passport-stamp.mjs';
import {FREE_FIELDS,FREE_SCENARIOS,FREE_DAYS,freeFresh,freeChoose,freePreview,freeConfirm,freeNext,freeUndo,freeReplay,freeScenarios,flowRows,stockRows} from './city-free.mjs';
import {CYCLE_FIELDS,CYCLE_NAMES,getCycleScenario} from './cycle.mjs';
import {cycleBalanceView} from './experience-visual.mjs';
import {applyFurigana} from './reading.mjs';
import {FREE_SAVE_KEY,FREE_SAVE_MAX,encodeFreeSave,decodeFreeSave,readFreeSlot,checkFreeSlot,writeFreeSlot,removeFreeSlot} from './city-free-save.mjs';
const root=document.querySelector('#free-app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art={normal:'city-map',harvest:'products/rice',transport:'trade-port'};
const pic=(a,cls='')=>`<img class="${cls}" src="assets/${esc(a)}.webp" alt="" width="120" height="100" loading="lazy" data-path-art>`;
const note='<p class="journey-note">架空の300Cモデル。「この街を保存」したときだけ、自由経営専用の端末保存に残ります。ほかの学習記録とは別です。保存していない変更はページを閉じると消えます。振り返りスタンプは別に記録できます。</p>';
let state=null,ruby=false;
let storage=null;
try{storage=window.localStorage;}catch{/* The game remains usable in memory. */}
let slot=readFreeSlot(storage),stale=false,ownsSlot=false;
const saveTools=document.querySelector('#free-save-tools'),saveStatus=document.querySelector('#free-save-status'),saveFile=document.querySelector('#free-save-file');
const tell=message=>{saveStatus.textContent=message;};
function savedLabel(s){
 const name=getCycleScenario(s.scenario).name;
 return name+' · '+(s.phase==='final'?'5日間の結果':s.phase==='report'?s.plans.length+'日目の結果':(s.plans.length+1)+'日目の計画');
}
function sameSaved(){return !!state&&!!slot.saved&&encodeFreeSave(state)===encodeFreeSave(slot.saved);}
function renderSave(){
 const blocked=stale||slot.error==='unreadable',same=sameSaved();
 const message=stale?'別のタブで保存が変わりました。このタブからは上書き・削除できません。原本を保存するかページを開き直してください。':slot.error==='unreadable'?'端末保存を利用できません。体験は続けられます。':slot.error==='invalid'?'保存原本を読み込めません。自動で上書きしません。原本を退避してください。':slot.saved?'保存済み：'+savedLabel(slot.saved):'自由経営の保存はまだありません。';
 const status=state?(same?'今の画面は保存済み':'今の画面には未保存の内容があります'):'';
 saveTools.innerHTML='<h2>街の保存・再開</h2><p data-free-save-message>'+esc(message)+'</p>'+(status?'<p data-free-save-state="'+(same?'saved':'unsaved')+'">'+esc(status)+'</p>':'')+
 '<div class="free-save-actions">'+(!state&&slot.saved&&!stale?'<button type="button" class="primary" data-free-resume>つづきから →</button>':'')+
 (state?'<button type="button" data-free-save '+(blocked||slot.error==='invalid'||same?'disabled':'')+'>この街を保存</button><button type="button" data-free-export-current>今の画面のJSON</button>':'')+
 (slot.raw!==null||stale?'<button type="button" data-free-export-original>端末保存の原本を保存</button>':'')+
 '<button type="button" data-free-import '+(blocked?'disabled':'')+'>自由経営のJSONを読み込む</button>'+
 (slot.raw!==null?'<button type="button" data-free-delete '+(blocked?'disabled':'')+'>自由経営の保存を削除</button>':'')+
 (stale?'<button type="button" data-free-reload>ページを開き直す</button>':'')+'</div><p class="journey-note">保存枠は1つ。同じ端末・ブラウザで再開できます。別の学習記録の管理画面とは独立しています。</p>';
}
function failure(result){
 if(result.reason==='changed')stale=true;
 tell(result.reason==='changed'?'保存が別のタブで変更されています。今の画面は保持し、上書きしません。':result.reason==='write-failed'?'保存できませんでした。画面は保持しています。必要ならJSONを保存してください。':'保存を安全に処理できませんでした。元の記録は変更しません。');
 renderSave();
}
function write(candidate){
 if(stale||slot.error==='unreadable')return false;
 const result=writeFreeSlot(storage,slot.raw,candidate);
 if(!result.ok){failure(result);return false;}
 slot={raw:result.raw,saved:result.saved,error:null};ownsSlot=true;renderSave();tell('自由経営をこの端末に保存しました。');return true;
}
function exportRaw(raw,name){
 if(typeof raw!=='string'){tell('保存する原本はありません。');return;}
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
saveTools.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||!saveTools.contains(b))return;const d=b.dataset;
 if(Object.hasOwn(d,'freeResume')){
  const check=checkFreeSlot(storage,slot.raw);if(!check.ok){failure(check);return;}
  if(slot.saved){state=decodeFreeSave(slot.raw);ownsSlot=true;render();tell('保存した街を再開しました。');}
 }else if(Object.hasOwn(d,'freeSave')){
  if(!state||slot.error==='invalid')return;
  if(slot.raw!==null&&!ownsSlot&&!confirm('保存済みの別の街を、今の街で置き換えますか？'))return;
  write(state);
 }else if(Object.hasOwn(d,'freeExportCurrent')){
  if(state)exportRaw(encodeFreeSave(state),'kodomo-keizai-free-city.json');
 }else if(Object.hasOwn(d,'freeExportOriginal')){
  const current=readFreeSlot(storage);if(current.error==='unreadable'){tell('保存原本を読み出せません。');return;}
  exportRaw(current.raw,'kodomo-keizai-free-city-original.json');
 }else if(Object.hasOwn(d,'freeImport')){
  if(!stale&&slot.error!=='unreadable')saveFile.click();
 }else if(Object.hasOwn(d,'freeDelete')){
  if(stale||slot.error==='unreadable'||slot.raw===null)return;
  if(!confirm('自由経営の端末保存だけを削除しますか？ 必要なら先に原本を保存してください。ほかの学習記録は残ります。'))return;
  const result=removeFreeSlot(storage,slot.raw);if(!result.ok){failure(result);return;}
  slot={raw:null,saved:null,error:null};ownsSlot=false;renderSave();tell('自由経営の端末保存を削除しました。今の画面はそのままです。');
 }else if(Object.hasOwn(d,'freeReload')){
  if(!state||sameSaved()||confirm('未保存の変更は消えます。ページを開き直しますか？'))location.reload();
 }
});
saveFile.addEventListener('change',async()=>{
 const file=saveFile.files?.[0];saveFile.value='';if(!file)return;
 const expected=slot.raw,screen=state;
 try{
  if(file.size>FREE_SAVE_MAX)throw Error('size');
  const candidate=decodeFreeSave(await file.text());
  if(stale||slot.raw!==expected||state!==screen){tell('読み込み中に状態が変わりました。もう一度選んでください。');return;}
  if(!confirm('今の街と自由経営の保存枠を、このJSONの街で置き換えますか？ ほかの学習記録は変更しません。'))return;
  if(write(candidate)){state=candidate;render();tell('自由経営のバックアップを読み込みました。');}
 }catch{tell('有効な自由経営のJSONではありません。今の街と保存原本は変更しません。');}
});
window.addEventListener('storage',e=>{
 if(e.key!==FREE_SAVE_KEY&&e.key!==null)return;
 const check=checkFreeSlot(storage,slot.raw);
 if(!check.ok)failure(check);
});
function start(){return `<section class="journey-hero">${pic('city-map','journey-hero-art')}<div><span class="eyebrow">FREE CITY · 5 DAYS</span><h1 id="free-title" tabindex="-1">自由にまちを動かそう！</h1><p>5日間、街の7つの役割を自由に操作しよう。商品とお金を次の日へ引き継ぎます。</p></div></section><h2>どんな街にする？</h2><div class="journey-scenarios">${FREE_SCENARIOS.map(s=>`<button type="button" data-free-scenario="${s.id}">${pic(art[s.id])}<strong>${esc(s.name)}</strong><small>${esc(s.desc)}</small><span>始める →</span></button>`).join('')}</div>${note}`;}
function progress(){const index=state.plans.length;return `<ol class="free-days" aria-label="5日間の進み方">${Array.from({length:FREE_DAYS},(_,i)=>`<li ${state.phase==='plan'&&i===index?'aria-current="step"':''} class="${i<index?'done':i===index&&state.phase==='plan'?'current':''}">${i+1}日目${i<index?' ✓':''}</li>`).join('')}</ol>`;}
function news(n){const s=getCycleScenario(state.scenario),i=n-1,freight=s.id==='transport'&&i>=2?s.freight:1;return `<section class="free-news" data-free-news data-cap="${s.caps[i]}" data-route="${s.routes[i]}" data-freight="${freight}"><h2>今日の街の条件</h2><div class="free-metrics"><div><small>生産上限</small><strong>${s.caps[i]}袋分</strong></div><div><small>配送上限</small><strong>${s.routes[i]}袋</strong></div><div><small>1袋の運賃</small><strong>${freight}C</strong></div></div>${s.id!=='normal'&&n>=3?'<p>いつもの街と条件が違うよ。在庫や売値も考えて計画しよう。</p>':''}</section>`;}
function label(f,n){return f.id==='deposit'?(n<0?'引き出す '+Math.abs(n)+'C':n>0?'預ける '+n+'C':'移動なし'):n+f.unit;}
function controls(){return `<div class="free-controls">${FREE_FIELDS.map(f=>{const [lo,hi,step]=CYCLE_FIELDS[f.id],n=state.plan[f.id];return `<section class="free-control" data-free-control="${f.id}">${pic(f.art)}<div><small>${esc(f.place)}</small><h3>${esc(f.name)}</h3></div><div class="free-counter" role="group" aria-label="${esc(f.name)}"><button type="button" data-free-field="${f.id}" data-free-value="${n-step}" data-free-dir="down" ${n<=lo?'disabled':''} aria-label="${esc(f.name)}を減らす">−</button><output data-free-plan="${f.id}" data-value="${n}">${esc(label(f,n))}</output><button type="button" data-free-field="${f.id}" data-free-value="${n+step}" data-free-dir="up" ${n>=hi?'disabled':''} aria-label="${esc(f.name)}を増やす">＋</button></div></section>`;}).join('')}</div>`;}
function flow(d,preview){return `<section class="free-flow-section" data-free-flow><h2>${preview?'今日の見通し':'今日のお米の流れ'}</h2><div class="free-flow">${flowRows(state.scenario,d).map(r=>`<article data-free-flow-row="${r.id}" data-planned="${r.planned}" data-actual="${r.actual}">${pic(r.art)}<h3>${esc(r.label)}</h3><small>予定 ${r.planned}${r.unit}</small><strong>${r.actual}<small>${r.unit}</small></strong><div class="free-pieces" aria-hidden="true">${Array.from({length:r.planned},(_,i)=>`<span class="${i<r.actual?'filled':''}">${i<r.actual?'●':'○'}</span>`).join('')}</div>${r.limited?`<p class="free-limit">制限：${r.reason.map(x=>esc(x.label)+' '+x.value+r.unit).join('／')}</p>`:'<p class="free-ok">予定どおり</p>'}</article>`).join('')}</div><p class="journey-note">必要な4袋に対して不足 ${d.missing}袋。予定と実際の違いは、在庫や予算・上限で決まります。</p></section>`;}
function stocks(d){return `<section class="free-stock-section"><h2>次の日へ残る商品</h2><div class="free-stocks">${stockRows(d).map(r=>`<article data-free-stock="${r.id}" data-before="${r.before}" data-added="${r.added}" data-used="${r.used}" data-after="${r.after}">${pic(r.art)}<h3>${esc(r.label)}</h3><p>${r.before} + ${r.added} − ${r.used}</p><strong>${r.after}<small>${r.id==='raw'?'袋分':'袋'}</small></strong><small>開始 ＋ 入る − 出る</small></article>`).join('')}</div><p class="experience-total">残った在庫 ${d.remaining}袋分</p></section>`;}
function outcome(d){return `<div class="free-metrics free-outcome" data-free-outcome data-total="${d.total}" data-bought="${d.bought}" data-missing="${d.missing}" data-savings="${d.savings}"><div><small>家計の買えた量</small><strong>${d.bought}袋</strong></div><div><small>家計の残金</small><strong>${d.cash.home}C</strong></div><div><small>お店の残金</small><strong>${d.cash.shop}C</strong></div><div><small>家計の預金</small><strong>${d.savings}C</strong></div><div><small>必要な品の不足</small><strong>${d.missing}袋</strong></div><div><small>街の現金合計</small><strong>${d.total}C</strong></div></div>`;}
function plan(){const n=state.plans.length+1,d=freePreview(state);return `<section data-free-phase="plan" data-day="${n}">${progress()}<h1 id="free-title" tabindex="-1">${n}日目の計画</h1>${news(n)}<h2>街の仕事を動かそう</h2>${controls()}${flow(d,true)}${stocks(d)}${outcome(d)}<div class="free-actions"><button type="button" class="primary" data-free-confirm>今日の計画を確定 →</button></div><details class="visual-help"><summary>お金の動きを見る（試算）</summary>${cycleBalanceView(d.before,d.cash,CYCLE_NAMES,{savings:d.savings})}</details><button type="button" data-free-reset>街を選び直す</button>${note}</section>`;}
function report(){const d=freeReplay(state).days.at(-1);return `<section data-free-phase="report" data-day="${d.day}">${progress()}<h1 id="free-title" tabindex="-1">${d.day}日目の結果</h1>${outcome(d)}${flow(d,false)}${stocks(d)}<details class="visual-help"><summary>7つの役割のお金を比べる</summary>${cycleBalanceView(d.before,d.cash,CYCLE_NAMES,{title:'今日のお金の動き',savings:d.savings})}</details><div class="journey-actions"><button type="button" data-free-undo>← 今日をやり直す</button><button type="button" class="primary" data-free-next>${d.day===FREE_DAYS?'5日間の結果へ':'次の日へ'} →</button></div>${note}</section>`;}
function finish(){const r=freeReplay(state);return `<section data-free-phase="final" data-total="${r.total}" data-missing="${r.missing}">${progress()}<h1 id="free-title" tabindex="-1">5日間の街の記録</h1><div class="free-metrics"><div><small>作ったお米</small><strong>${r.created}袋分</strong></div><div><small>買えたお米</small><strong>${r.consumed}袋</strong></div><div><small>残った商品</small><strong>${r.created-r.consumed}袋分</strong></div><div><small>必要な品の不足（合計）</small><strong>${r.missing}袋</strong></div></div><h2>毎日の変化</h2><div class="free-history">${r.days.map(d=>`<article data-free-history="${d.day}"><h3>${d.day}日目</h3><p>生産 ${d.produced}・購入 ${d.bought}袋</p><p>不足 ${d.missing}袋・在庫 ${d.remaining}袋分</p><p>売値 ${d.plan.price}C・家計 ${d.cash.home}C</p><details class="visual-help"><summary>その日の計画</summary>${FREE_FIELDS.map(f=>`<p>${esc(f.name)}：${esc(label(f,d.plan[f.id]))}</p>`).join('')}</details></article>`).join('')}</div>${cycleBalanceView(r.days[0].before,r.cash,CYCLE_NAMES,{title:'5日間でお金はどう動いた？',savings:r.savings})}<h2>同じ計画で、別の街なら？</h2><p>5日分の計画を変えず、街の条件だけを変えて再計算します。</p><div class="free-scenarios-result">${freeScenarios(state).map(s=>`<article data-free-compare="${s.id}" data-total="${s.total}" data-missing="${s.missing}"><h3>${esc(s.name)}${s.id===state.scenario?'（今回）':''}</h3><p>購入 ${s.bought}袋・不足 ${s.missing}袋</p><p>在庫 ${s.stock}袋分・家計 ${s.home}C</p><p>家計の預金 ${s.savings}C</p></article>`).join('')}</div><p>残高や不足の数で人を評価しません。どの選択がどんな結果につながったか説明しよう。</p>${stampPanel('free-city')}<button type="button" class="primary" data-free-reset>別の街で試す →</button> <a href="index.html">街へ戻る</a>${note}</section>`;}
function narrationText(){if(!state)return '自由にまちを動かそう。街を選び、五日間の経営を体験しよう。';if(state.phase==='plan')return (state.plans.length+1)+'日目の計画。生産、加工、配送、売値、買い物、税、公共サービス、預金の条件を選び、今日の見通しを確かめよう。';if(state.phase==='report')return state.plans.length+'日目の結果。予定と実際の数を比べ、残る在庫とお金を確かめよう。';return '五日間の街の結果。同じ計画で別の街を比べ、選択と結果のつながりを説明しよう。';}
const localReading=attachLocalReading(document,narrationText);
function render(focus=true){localReading.beforeRender();root.innerHTML=!state?start():state.phase==='plan'?plan():state.phase==='report'?report():finish();for(const img of root.querySelectorAll('img')){const fail=()=>img.hidden=true;img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();}applyFurigana(root,ruby);renderSave();if(focus){document.querySelector('#free-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!root.contains(b))return;const d=b.dataset;if(d.freeScenario){state=freeFresh(d.freeScenario);ownsSlot=false;render();return;}if(!state)return;if(Object.hasOwn(d,'freeReset')){if(!sameSaved()&&!confirm('今の未保存の選択を消して、街を選び直しますか？ 端末に保存済みの街は残ります。'))return;state=null;ownsSlot=false;render();return;}if(d.freeField){const next=freeChoose(state,d.freeField,Number(d.freeValue));if(!next)return;state=next;render(false);const button=root.querySelector(`[data-free-field="${d.freeField}"][data-free-dir="${d.freeDir}"]`);if(button&&!button.disabled)button.focus({preventScroll:true});else root.querySelector(`[data-free-field="${d.freeField}"]:not(:disabled)`)?.focus({preventScroll:true});return;}let next=null;if(Object.hasOwn(d,'freeConfirm'))next=freeConfirm(state);else if(Object.hasOwn(d,'freeNext'))next=freeNext(state);else if(Object.hasOwn(d,'freeUndo'))next=freeUndo(state);if(next){state=next;render();}});
const contrast=document.querySelector('#free-contrast');contrast.addEventListener('click',()=>{const on=document.body.classList.toggle('contrast');contrast.setAttribute('aria-pressed',String(on));});
const rubyButton=document.querySelector('#free-ruby');rubyButton.addEventListener('click',()=>{ruby=!ruby;rubyButton.setAttribute('aria-pressed',String(ruby));applyFurigana(root,ruby);});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
bindStampActions(root);
render(false);
