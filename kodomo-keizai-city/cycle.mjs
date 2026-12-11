// A separate, deterministic teaching model; no real prices, financial products or tax law.
export const CYCLE_DAYS=5;
export const CYCLE_TOTAL=300;
export const CYCLE_START=Object.freeze({home:70,farm:30,factory:35,carrier:25,shop:65,city:25,bank:50});
export const CYCLE_NAMES=Object.freeze({home:'家計',farm:'農場',factory:'工場',carrier:'運送会社',shop:'お店',city:'市役所',bank:'銀行'});
export const CYCLE_SCENARIOS=Object.freeze([
{id:'normal',name:'いつもの街',desc:'商品・給料・買い物・税・預金の流れを追おう。',caps:[8,8,8,8,8],routes:[8,8,8,8,8],freight:1},
{id:'harvest',name:'収穫が少ない街',desc:'3日目から農場の生産上限が下がる。前の日の在庫はどう役立つ？',caps:[8,8,3,3,5],routes:[8,8,8,8,8],freight:1},
{id:'transport',name:'配送がむずかしい街',desc:'3日目から配送上限が下がり、1袋の運賃は2Cになる。',caps:[8,8,8,8,8],routes:[8,8,3,3,5],freight:2}
]);
export const CYCLE_FIELDS=Object.freeze({produce:[0,8,1],process:[0,8,1],order:[0,8,1],price:[5,12,1],buy:[0,6,1],tax:[0,20,10],service:[0,8,4],deposit:[-10,10,5]});
export function cycleDefault(){return {produce:6,process:6,order:6,price:8,buy:4,tax:10,service:4,deposit:0};}
export const getCycleScenario=id=>CYCLE_SCENARIOS.find(s=>s.id===id);
function cycleCheckPlan(p){if(!p||Object.keys(p).length!==Object.keys(CYCLE_FIELDS).length)throw Error('計画の形式');for(const [k,[lo,hi,step]] of Object.entries(CYCLE_FIELDS)){if(!Number.isSafeInteger(p[k])||p[k]<lo||p[k]>hi||(p[k]-lo)%step!==0)throw Error('計画の範囲: '+k);}return Object.fromEntries(Object.keys(CYCLE_FIELDS).map(k=>[k,p[k]]));}
export function cycleReplay(scenario,plans){const s=getCycleScenario(scenario);if(!s||!Array.isArray(plans)||plans.length>CYCLE_DAYS)throw Error('街の条件');const cash={...CYCLE_START},stock={raw:0,packed:0,retail:0};let savings=0,created=0,consumed=0;const days=[];
for(const [i,p0] of plans.entries()){const p=cycleCheckPlan(p0),before={...cash},stockBefore={...stock},depositBefore=savings,ledger=[];function move(from,to,n,label){if(!Number.isSafeInteger(n)||n<0||cash[from]<n)throw Error('残高不足: '+label);if(n){cash[from]-=n;cash[to]+=n;ledger.push({from,to,n,label});}}
// Production represents new rice; each unit incurs one coin of farm wages.
const produced=Math.min(p.produce,s.caps[i],cash.farm);stock.raw+=produced;created+=produced;move('farm','home',produced,'農場の仕事の報酬');
const processed=Math.min(p.process,stock.raw,Math.floor(cash.factory/2));move('factory','farm',processed*2,'原料の仕入れ');stock.raw-=processed;stock.packed+=processed;
const freight=scenario==='transport'&&i>=2?s.freight:1;const shipped=Math.min(p.order,stock.packed,s.routes[i],Math.floor(cash.shop/(4+freight)));move('shop','factory',shipped*4,'加工品の仕入れ');move('shop','carrier',shipped*freight,'運賃');stock.packed-=shipped;stock.retail+=shipped;
const bought=Math.min(p.buy,stock.retail,Math.floor(cash.home/p.price));const sales=bought*p.price;move('home','shop',sales,'買い物');stock.retail-=bought;consumed+=bought;
const tax=Math.floor(sales*p.tax/100);move('shop','city',tax,'モデル税（売上を基準）');const service=Math.min(p.service,cash.city);move('city','home',service,'公共サービスで働く人への報酬');
const deposit=p.deposit>=0?Math.min(p.deposit,cash.home):-Math.min(-p.deposit,savings,cash.bank);if(deposit>=0)move('home','bank',deposit,'預金');else move('bank','home',-deposit,'引き出し');savings+=deposit;
const total=Object.values(cash).reduce((a,b)=>a+b,0),remaining=Object.values(stock).reduce((a,b)=>a+b,0);const verified=total===CYCLE_TOTAL&&created===consumed+remaining&&savings>=0&&savings<=cash.bank&&Object.values(cash).every(n=>Number.isSafeInteger(n)&&n>=0)&&Object.values(stock).every(n=>Number.isSafeInteger(n)&&n>=0)&&Object.keys(cash).every(k=>before[k]+ledger.filter(t=>t.to===k).reduce((a,t)=>a+t.n,0)-ledger.filter(t=>t.from===k).reduce((a,t)=>a+t.n,0)===cash[k]);if(!verified)throw Error('帳簿検算エラー');
days.push({day:i+1,plan:p,before,stockBefore,depositBefore,cash:{...cash},stock:{...stock},savings,ledger,produced,processed,shipped,bought,sales,tax,service,deposit,freight,need:4,missing:Math.max(0,4-bought),total,remaining,created,consumed,verified});}
return {days,cash:{...cash},stock:{...stock},savings,created,consumed,total:CYCLE_TOTAL,missing:days.reduce((a,d)=>a+d.missing,0)};}
export function cycleFresh(){return {draft:null,history:[]};}
export function cycleDraft(id){if(!getCycleScenario(id))throw Error('不明な街');return {scenario:id,plans:[],plan:cycleDefault(),note:''};}
export function cycleAdjust(d,key,delta){if(d.plans.length>=CYCLE_DAYS||!Object.hasOwn(CYCLE_FIELDS,key))return null;const [lo,hi,step]=CYCLE_FIELDS[key];if(delta!==step&&delta!==-step)return null;const n=d.plan[key]+delta;if(n<lo||n>hi)return null;return {...d,plan:{...d.plan,[key]:n}};}
export function cycleAdvance(d){if(d.plans.length>=CYCLE_DAYS)return null;const plans=[...d.plans,cycleCheckPlan(d.plan)];cycleReplay(d.scenario,plans);return {...d,plans,plan:{...d.plan}};}
export function validateCycleDraft(d){if(!d||!getCycleScenario(d.scenario)||!Array.isArray(d.plans)||d.plans.length>CYCLE_DAYS||typeof d.note!=='string'||d.note.length>400)throw Error('不正な街の記録');const plans=d.plans.map(cycleCheckPlan),plan=cycleCheckPlan(d.plan);cycleReplay(d.scenario,plans);return {scenario:d.scenario,plans,plan,note:d.note};}
export function validateCycleSave(s){if(s===undefined)return cycleFresh();if(!s||!Array.isArray(s.history)||s.history.length>30)throw Error('不正な街の保存');const history=s.history.map(e=>{if(!e||typeof e.id!=='string'||!e.id||e.id.length>100||typeof e.time!=='string'||!Number.isFinite(Date.parse(e.time)))throw Error('不正な記録');const data=validateCycleDraft(e.data);if(data.plans.length!==CYCLE_DAYS)throw Error('未完了の記録');return {id:e.id,time:e.time,data};});if(new Set(history.map(e=>e.id)).size!==history.length)throw Error('重複記録');return {draft:s.draft===null?null:validateCycleDraft(s.draft),history};}
