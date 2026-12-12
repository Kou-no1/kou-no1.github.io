// RC71–72. A five-day sandbox over the original conserved model. No storage.
import {CYCLE_DAYS,CYCLE_FIELDS,CYCLE_SCENARIOS,cycleDefault,cycleReplay,getCycleScenario} from './cycle.mjs';
export const FREE_FIELDS=Object.freeze([
 {id:'produce',name:'生産する量',unit:'袋分',art:'products/rice',place:'農場'},
 {id:'process',name:'加工する量',unit:'袋',art:'interior-logistics',place:'工場'},
 {id:'order',name:'配送する量',unit:'袋',art:'trade-port',place:'運送会社'},
 {id:'price',name:'1袋の売値',unit:'C',art:'interior-store',place:'お店'},
 {id:'buy',name:'買う予定の量',unit:'袋',art:'interior-family',place:'家計'},
 {id:'tax',name:'モデル税率',unit:'%',art:'interior-mayor',place:'市役所'},
 {id:'service',name:'公共サービス費',unit:'C',art:'interior-mayor',place:'市役所'},
 {id:'deposit',name:'預ける・引き出す金額',unit:'C',art:'interior-bank',place:'銀行'}
].map(Object.freeze));
export const FREE_SCENARIOS=CYCLE_SCENARIOS;
export const FREE_DAYS=CYCLE_DAYS;
export function freeFresh(scenario){
 if(!getCycleScenario(scenario))throw Error('不明な街');
 return {scenario,plans:[],plan:cycleDefault(),phase:'plan'};
}
export function freeChoose(state,key,value){
 if(state.phase!=='plan'||state.plans.length>=FREE_DAYS||!Object.hasOwn(CYCLE_FIELDS,key))return null;
 const [lo,hi,step]=CYCLE_FIELDS[key];
 if(!Number.isSafeInteger(value)||value<lo||value>hi||(value-lo)%step)return null;
 return {...state,plan:{...state.plan,[key]:value}};
}
export function freePreview(state){
 if(state.phase!=='plan')return null;
 return cycleReplay(state.scenario,[...state.plans,state.plan]).days.at(-1);
}
export function freeConfirm(state){
 if(state.phase!=='plan'||state.plans.length>=FREE_DAYS)return null;
 const plans=[...state.plans,{...state.plan}];
 cycleReplay(state.scenario,plans);
 return {...state,plans,phase:'report'};
}
export function freeNext(state){
 if(state.phase!=='report')return null;
 return {...state,phase:state.plans.length===FREE_DAYS?'final':'plan',plan:{...state.plan}};
}
export function freeUndo(state){
 if(state.phase!=='report'||!state.plans.length)return null;
 return {...state,plans:state.plans.slice(0,-1),plan:{...state.plans.at(-1)},phase:'plan'};
}
export function freeReplay(state){return cycleReplay(state.scenario,state.plans);}
export function freeScenarios(state){
 if(state.phase!=='final')return [];
 return FREE_SCENARIOS.map(s=>{
  const r=cycleReplay(s.id,state.plans);
  return {id:s.id,name:s.name,produced:r.created,bought:r.consumed,missing:r.missing,stock:r.created-r.consumed,home:r.cash.home,savings:r.savings,total:r.total};
 });
}
// Derive available quantities independently from the transaction order in cycleReplay.
// Reasons are factual constraints, not guesses about real-world behavior.
export function flowRows(scenario,day){
 const s=getCycleScenario(scenario),i=day.day-1,p=day.plan,b=day.before,st=day.stockBefore;
 const specs=[
  {id:'produce',label:'生産',art:'products/rice',unit:'袋分',planned:p.produce,actual:day.produced,limits:[['生産上限',s.caps[i]],['農場の支払える報酬',b.farm]]},
  {id:'process',label:'加工',art:'interior-logistics',unit:'袋',planned:p.process,actual:day.processed,limits:[['使える原料',st.raw+day.produced],['工場の予算で買える原料',Math.floor(b.factory/2)]]},
  {id:'order',label:'配送',art:'trade-port',unit:'袋',planned:p.order,actual:day.shipped,limits:[['加工済みの商品',st.packed+day.processed],['配送上限',s.routes[i]],['お店の予算で仕入れ・配送できる数',Math.floor(b.shop/(4+day.freight))]]},
  {id:'buy',label:'購入・消費',art:'interior-family',unit:'袋',planned:p.buy,actual:day.bought,limits:[['店頭の商品',st.retail+day.shipped],['家計の予算で買える数',Math.floor((b.home+day.produced)/p.price)]]}
 ];
 return specs.map(x=>{
  const expected=Math.min(x.planned,...x.limits.map(([,n])=>n));
  if(expected!==x.actual)throw Error('物流の表示と計算が一致しません');
  const limited=x.actual<x.planned,reason=limited?x.limits.filter(([,n])=>n===x.actual).map(([label,n])=>({label,value:n})):[];
  return {...x,limited,reason};
 });
}
export function stockRows(d){
 const rows=[
  {id:'raw',label:'原料',art:'products/rice',before:d.stockBefore.raw,added:d.produced,used:d.processed,after:d.stock.raw},
  {id:'packed',label:'加工済み',art:'interior-logistics',before:d.stockBefore.packed,added:d.processed,used:d.shipped,after:d.stock.packed},
  {id:'retail',label:'店頭',art:'interior-market',before:d.stockBefore.retail,added:d.shipped,used:d.bought,after:d.stock.retail}
 ];
 if(rows.some(r=>r.before+r.added-r.used!==r.after))throw Error('在庫の表示と計算が一致しません');
 return rows;
}
