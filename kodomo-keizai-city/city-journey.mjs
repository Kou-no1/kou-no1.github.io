// RC68: guided one-day journey over the existing seven-account, 300-coin model.
import {CYCLE_SCENARIOS,CYCLE_FIELDS,cycleDefault,cycleReplay,getCycleScenario} from './cycle.mjs';
const stages=[
{id:'farm',name:'農場',art:'products/rice',question:'お米を何袋分作ろう？',fields:[{id:'produce',label:'作る量',unit:'袋分',values:[0,2,4,6,8]}]},
{id:'factory',name:'工場',art:'interior-logistics',question:'お米を何袋に加工しよう？',fields:[{id:'process',label:'加工する量',unit:'袋',values:[0,2,4,6,8]}]},
{id:'carrier',name:'運送会社',art:'trade-port',question:'お店へ何袋届けよう？',fields:[{id:'order',label:'届けたい量',unit:'袋',values:[0,2,4,6,8]}]},
{id:'shop',name:'お店',art:'interior-store',question:'お米をいくらで売ろう？',fields:[{id:'price',label:'1袋の売値',unit:'C',values:[5,8,10,12]}]},
{id:'home',name:'家計',art:'interior-family',question:'お米を何袋買おう？',fields:[{id:'buy',label:'買いたい量',unit:'袋',values:[0,2,4,6]}]},
{id:'city',name:'市役所',art:'interior-mayor',question:'税と公共サービスを決めよう。',fields:[{id:'tax',label:'モデル税率',unit:'%',values:[0,10,20]},{id:'service',label:'公共サービスに使うお金',unit:'C',values:[0,4,8]}]},
{id:'bank',name:'銀行',art:'interior-bank',question:'お金をいくら預けよう？',fields:[{id:'deposit',label:'預けたいお金',unit:'C',values:[0,5,10]}]}
];
export const JOURNEY_STAGES=Object.freeze(stages.map(s=>Object.freeze({...s,fields:Object.freeze(s.fields.map(f=>Object.freeze({...f,values:Object.freeze(f.values)})))})));
export const JOURNEY_DAY=3;
export const JOURNEY_SCENARIOS=CYCLE_SCENARIOS;
// Same two days in every scenario; the third day is chosen by the learner.
export function journeyPrefix(){return Array.from({length:JOURNEY_DAY-1},cycleDefault);}
export function journeyFresh(scenario){if(!getCycleScenario(scenario))throw Error('不明な街');return {scenario,step:0,plan:cycleDefault(),chosen:[]};}
export function journeyChoose(state,field,value){const stage=JOURNEY_STAGES[state.step],spec=stage?.fields.find(f=>f.id===field);if(!spec?.values.includes(value))return null;const [lo,hi,inc]=CYCLE_FIELDS[field];if(!Number.isSafeInteger(value)||value<lo||value>hi||(value-lo)%inc!==0)return null;return {...state,plan:{...state.plan,[field]:value},chosen:[...new Set([...state.chosen,field])]};}
export function journeyReady(state){const stage=JOURNEY_STAGES[state.step];return !!stage&&stage.fields.every(f=>state.chosen.includes(f.id));}
export function journeyNext(state){return journeyReady(state)?{...state,step:state.step+1}:null;}
export function journeyBack(state){return state.step>0?{...state,step:state.step-1}:null;}
export function journeyPreview(state){return cycleReplay(state.scenario,[...journeyPrefix(),state.plan]).days.at(-1);}
const metric=(id,label,value,unit)=>({id,label,value,unit});
export function journeyMetrics(state,day=journeyPreview(state)){const s=getCycleScenario(state.scenario),i=JOURNEY_DAY-1;
 switch(JOURNEY_STAGES[state.step]?.id){
 case 'farm':return [metric('capacity','今日の生産上限',s.caps[i],'袋分'),metric('produced','作れるお米',day.produced,'袋分'),metric('wage','家計に入る仕事の報酬',day.produced,'C')];
 case 'factory':return [metric('raw','使える原料',day.stockBefore.raw+day.produced,'袋分'),metric('processed','加工できるお米',day.processed,'袋'),metric('raw-payment','農場へ払う代金',day.processed*2,'C')];
 case 'carrier':return [metric('packed','工場にある加工済みのお米',day.stockBefore.packed+day.processed,'袋'),metric('route-cap','今日の配送上限',s.routes[i],'袋'),metric('shipped','お店に届くお米',day.shipped,'袋'),metric('freight','お店が払う運賃',day.shipped*day.freight,'C')];
 case 'shop':return [metric('shelf','お店の棚に並ぶお米',day.stockBefore.retail+day.shipped,'袋'),metric('price','1袋の売値',day.plan.price,'C')];
 case 'home':return [metric('wallet','買い物前の家計のお金',day.before.home+day.produced,'C'),metric('shelf','お店にあるお米',day.stockBefore.retail+day.shipped,'袋'),metric('bought','買えるお米',day.bought,'袋'),metric('sales','お店へ払う代金',day.sales,'C')];
 case 'city':return [metric('tax','お店から入るモデル税',day.tax,'C'),metric('service','家計に戻る公共サービスの報酬',day.service,'C'),metric('city','市役所に残るお金',day.cash.city,'C')];
 case 'bank':return [metric('before','預金前の家計のお金',day.cash.home+day.deposit,'C'),metric('deposit','実際に預けられるお金',day.deposit,'C'),metric('wallet','家計に残るお金',day.cash.home,'C'),metric('savings','家計の銀行預金',day.savings,'C')];
 default:return [];
 }
}
