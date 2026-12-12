// RC69–70. All numbers come from cycleReplay; no storage or real-world forecasts.
import {CYCLE_NAMES,cycleDefault,cycleReplay,getCycleScenario} from './cycle.mjs';
import {JOURNEY_STAGES,journeyPrefix,journeyMetrics} from './city-journey.mjs';
const JOBS={farm:['農家','食べ物を作り、工場に原料を届ける。'],factory:['工場の人','原料を加工して商品にする。'],carrier:['運送会社の人','商品をお店に届ける。'],shop:['お店の人','売値を考え、商品を買う人に届ける。'],home:['買い物をする人','家計の予算で必要な品を選ぶ。'],city:['市役所の人','税と公共サービスを考える。'],bank:['銀行の窓口・利用者','財布から銀行へお金を移す仕組みを考える。']};
export const LAB_JOBS=Object.freeze(JOURNEY_STAGES.map((stage,index)=>Object.freeze({...stage,index,title:JOBS[stage.id][0],intro:JOBS[stage.id][1]})));
const day=(scenario,plan)=>cycleReplay(scenario,[...journeyPrefix(),plan]).days.at(-1);
export function labJob(id){return LAB_JOBS.find(x=>x.id===id);}
export function jobFresh(id){const job=labJob(id);if(!job)throw Error('不明な役割');return {id,field:job.fields[0].id,value:null};}
export function jobField(state,field){const spec=labJob(state.id)?.fields.find(x=>x.id===field);return spec?{...state,field,value:null}:null;}
export function jobChoose(state,value){const spec=labJob(state.id)?.fields.find(x=>x.id===state.field);return spec?.values.includes(value)?{...state,value}:null;}
export function jobExperiment(state){
 const job=labJob(state.id),field=job?.fields.find(f=>f.id===state.field);if(!field||!field.values.includes(state.value))return null;
 const base=cycleDefault(),plan={...base,[field.id]:state.value},a=day('normal',base),b=day('normal',plan);
 const stage={scenario:'normal',step:job.index};
 const rows=compareMetrics(journeyMetrics(stage,a),journeyMetrics(stage,b));
 return {field,base,plan,a,b,rows,changed:base[field.id]!==plan[field.id]};
}
function compareMetrics(a,b){return a.map((m,i)=>({id:m.id,label:m.label,unit:m.unit,before:m.value,after:b[i].value,delta:b[i].value-m.value}));}
export function townMetrics(d){return [
 {id:'produced',label:'作れたお米',unit:'袋分',value:d.produced},
 {id:'processed',label:'加工できたお米',unit:'袋',value:d.processed},
 {id:'shipped',label:'お店に届いたお米',unit:'袋',value:d.shipped},
 {id:'bought',label:'家計が買えたお米',unit:'袋',value:d.bought},
 {id:'missing',label:'必要な品の不足',unit:'袋',value:d.missing},
 {id:'price',label:'1袋の売値',unit:'C',value:d.plan.price},
 {id:'freight',label:'1袋の運賃',unit:'C',value:d.freight},
 {id:'retail',label:'お店に残ったお米',unit:'袋',value:d.stock.retail},
 {id:'factory-stock',label:'工場に残った商品',unit:'袋',value:d.stock.packed},
 {id:'home',label:'家計に残ったお金',unit:'C',value:d.cash.home},
 {id:'shop',label:'お店に残ったお金',unit:'C',value:d.cash.shop},
 {id:'savings',label:'家計の預金',unit:'C',value:d.savings},
 {id:'tax',label:'モデル税',unit:'C',value:d.tax},
 {id:'service',label:'公共サービスの報酬',unit:'C',value:d.service}
 ];}
export function jobTownRows(experiment){return compareMetrics(townMetrics(experiment.a),townMetrics(experiment.b));}
const response=(id,field,value,title,detail)=>Object.freeze({id,field,value,title,detail});
const shared=[response('lower-price','price',5,'売値を下げる','8Cから5Cへ。家計が買える数は変わる？'),response('buy-less','buy',2,'買う予定を減らす','4袋から2袋へ。必要な4袋との違いも見よう。'),response('service-more','service',8,'公共サービスの予算を増やす','4Cから8Cへ。この模型では仕事の報酬になる。')];
export const LAB_EVENTS=Object.freeze([
 Object.freeze({id:'harvest',title:'雨が少なく、収穫が減った！',art:'products/rice',detail:'3日目の生産上限が8袋分から3袋分に減った。',responses:Object.freeze([response('produce-more','produce',8,'生産予定を増やす','6袋分から8袋分へ。上限があるとどうなる？'),...shared])}),
 Object.freeze({id:'transport',title:'道路が混雑して、配送が難しい！',art:'trade-port',detail:'3日目の配送上限が8袋から3袋に減り、運賃が1Cから2Cに変わった。',responses:Object.freeze([response('order-more','order',8,'配送予定を増やす','6袋から8袋へ。配送上限があるとどうなる？'),...shared])})
]);
export function labEvent(id){return LAB_EVENTS.find(e=>e.id===id);}
export function eventFresh(id){if(!labEvent(id))throw Error('不明なイベント');return {id,prediction:null,revealed:false,response:null};}
export function eventPredict(state,prediction){return !state.revealed&&['less','same','more'].includes(prediction)?{...state,prediction}:null;}
export function eventReveal(state){return !state.revealed&&['less','same','more'].includes(state.prediction)?{...state,revealed:true}:null;}
export function eventRespond(state,id){return state.revealed&&labEvent(state.id)?.responses.some(r=>r.id===id)?{...state,response:id}:null;}
export function eventExperiment(state){
 if(!state.revealed)return null;const event=labEvent(state.id);if(!event)throw Error('不明なイベント');
 const base=cycleDefault(),normal=day('normal',base),shock=day(event.id,base),chosen=event.responses.find(r=>r.id===state.response);
 const plan=chosen?{...base,[chosen.field]:chosen.value}:null,after=plan?day(event.id,plan):null;
 const answer=shock.shipped<normal.shipped?'less':shock.shipped>normal.shipped?'more':'same';
 return {event,base,normal,shock,chosen,plan,after,answer,correct:state.prediction===answer,impact:compareMetrics(townMetrics(normal),townMetrics(shock)),responseRows:after?compareMetrics(townMetrics(shock),townMetrics(after)):[]};
}
