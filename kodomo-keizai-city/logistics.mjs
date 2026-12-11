// S09 Phase 6A. Original, fictional, one-batch rice supply chain, integer coins.
// One lot of raw rice -> one equivalent bag of finished rice (simplified unit; no yield loss).
export const LOGISTICS_ORIGINS=Object.freeze([{id:'local',name:'近くの産地',icon:'🌾'},{id:'outside',name:'遠くの産地',icon:'🚢'}]);
export const LOGISTICS_ROUTES=Object.freeze([{id:'direct',name:'小口便',icon:'🚚',description:'小さな便で運ぶ。運べる数は少ないが、混雑時も比較的動きやすい模型。'},{id:'shared',name:'共同配送便',icon:'🚛',description:'荷物をまとめて運ぶ。運賃や最大積載数は条件で変わる模型。'}]);
export const LOGISTICS_ORDERS=Object.freeze([4,8,12,16,20,24]);
export const LOGISTICS_MARKUPS=Object.freeze([0,1,2,3,4]);
export const LOGISTICS_PREDICTIONS=Object.freeze([{id:'more',label:'いつもより高くなる'},{id:'same',label:'同じになる'},{id:'less',label:'いつもより安くなる'},{id:'unknown',label:'まだ分からない'}]);
// supply and raw cost per equivalent bag by origin. freight and caps by origin + route.
const route=(cap,fee)=>({cap,fee});
export const LOGISTICS_SCENARIOS=Object.freeze([
 {id:'normal',title:'いつもの物流',icon:'🌾',level:'入門',goal:'品物が産地から食卓に届く流れをたどる。',event:'いつもどおり収穫でき、道路も通れます。',supply:{local:20,outside:24},raw:{local:3,outside:4},factory:20,processing:2,freight:{local:{direct:route(12,2),shared:route(20,1)},outside:{direct:route(12,3),shared:route(20,2)}},demand:18,reference:8},
 {id:'harvest',title:'収穫が少ない年',icon:'🌱',level:'比較',goal:'仕入れ先を変え、供給の減少と価格を比較する。',event:'近くの産地の収穫量が減り、仕入れ単価が上がりました。遠くの産地からの購入も選べます。',supply:{local:8,outside:24},raw:{local:5,outside:4},factory:20,processing:2,freight:{local:{direct:route(12,2),shared:route(20,1)},outside:{direct:route(12,3),shared:route(20,2)}},demand:18,reference:8},
 {id:'fuel',title:'運ぶ費用が上がった',icon:'⛽',level:'比較',goal:'同じ品物でも運送費で価格が変わる理由を考える。',event:'輸送にかかる費用が上がりました。産地や加工の条件は変わりません。',supply:{local:20,outside:24},raw:{local:3,outside:4},factory:20,processing:2,freight:{local:{direct:route(12,4),shared:route(20,3)},outside:{direct:route(12,6),shared:route(20,4)}},demand:18,reference:8},
 {id:'route',title:'配送ルートが混雑',icon:'🚧',level:'発展',goal:'価格だけでなく、運べる量と店頭の不足を考える。',event:'道路の混雑で共同配送便の積載上限が下がりました。小口便の上限と費用は変わりません。',supply:{local:20,outside:24},raw:{local:3,outside:4},factory:20,processing:2,freight:{local:{direct:route(12,2),shared:route(8,1)},outside:{direct:route(12,3),shared:route(8,2)}},demand:18,reference:8}
]);
export const getLogisticsScenario=id=>LOGISTICS_SCENARIOS.find(s=>s.id===id);
export const logisticsRecommended=grade=>grade==='high'||grade==='j3'?'route':grade?.startsWith('j')?'fuel':grade==='p5'||grade==='p6'?'harvest':'normal';
const logisticsRequire=(ok,msg='物流モデルの入力が不正です')=>{if(!ok)throw Error(msg);};
export function validateLogisticsPlan(p){
 logisticsRequire(p&&LOGISTICS_ORIGINS.some(x=>x.id===p.origin)&&LOGISTICS_ROUTES.some(x=>x.id===p.route)&&LOGISTICS_ORDERS.includes(p.order)&&LOGISTICS_MARKUPS.includes(p.markup));
 return {origin:p.origin,route:p.route,order:p.order,markup:p.markup};
}
export function logisticsCalc(scenario,plan){
 const s=getLogisticsScenario(scenario);logisticsRequire(s);const p=validateLogisticsPlan(plan),origin=p.origin,transport=s.freight[origin][p.route],rawUnit=s.raw[origin],processUnit=s.processing,freightUnit=transport.fee;
 const received=Math.min(p.order,s.supply[origin]),processed=Math.min(received,s.factory),shipped=Math.min(processed,transport.cap);
 const unfilled=p.order-received,rawLeft=received-processed,factoryLeft=processed-shipped;
 const shelfUnit=rawUnit+processUnit+freightUnit,price=shelfUnit+p.markup;
 // Explicitly a stylized demand curve, not measured elasticities or actual price forecasting.
 const willing=Math.max(0,s.demand-2*(price-s.reference)),sold=Math.min(shipped,willing),storeLeft=shipped-sold,unmet=willing-sold;
 const rawCost=received*rawUnit,processingCost=processed*processUnit,freightCost=shipped*freightUnit,totalCost=rawCost+processingCost+freightCost;
 const rawValue=rawLeft*rawUnit,factoryValue=factoryLeft*(rawUnit+processUnit),storeValue=storeLeft*shelfUnit,inventoryValue=rawValue+factoryValue+storeValue;
 const costSold=sold*shelfUnit,sales=sold*price,gross=sales-costSold;
 const verified= p.order===received+unfilled&&received===rawLeft+factoryLeft+storeLeft+sold&&processed===factoryLeft+shipped&&shipped===storeLeft+sold&&willing===sold+unmet&&totalCost===costSold+inventoryValue&&gross===sold*p.markup;
 logisticsRequire(verified,'物流帳簿の不整合');
 return {scenario,plan:p,received,processed,shipped,unfilled,rawLeft,factoryLeft,storeLeft,sold,willing,unmet,rawUnit,processUnit,freightUnit,shelfUnit,price,rawCost,processingCost,freightCost,totalCost,rawValue,factoryValue,storeValue,inventoryValue,costSold,sales,gross,verified};
}
export function logisticsDraft(scenario,plan={origin:'local',route:'shared',order:16,markup:2}){logisticsRequire(getLogisticsScenario(scenario));return {model:1,scenario,stage:'plan',plan:validateLogisticsPlan(plan),prediction:'unknown',note:''};}
export function validateLogisticsDraft(d){logisticsRequire(d&&d.model===1&&getLogisticsScenario(d.scenario)&&['plan','reflect'].includes(d.stage)&&LOGISTICS_PREDICTIONS.some(p=>p.id===d.prediction)&&typeof d.note==='string'&&d.note.length<=400);const plan=validateLogisticsPlan(d.plan);logisticsCalc(d.scenario,plan);return {model:1,scenario:d.scenario,stage:d.stage,plan,prediction:d.prediction,note:d.note};}
export function logisticsAdjust(d,key,value){if(d?.stage!=='plan')return null;try{if(!['origin','route','order','markup','prediction','scenario'].includes(key))return null;const candidate=['prediction','scenario'].includes(key)?{...d,[key]:value}:{...d,plan:{...d.plan,[key]:key==='order'||key==='markup'?Number(value):value}};return validateLogisticsDraft(candidate);}catch{return null;}}
export function logisticsAdvance(d){if(d?.stage!=='plan')return null;try{return validateLogisticsDraft({...d,stage:'reflect'});}catch{return null;}}
export function logisticsFresh(){return {draft:null,history:[]};}
export function validateLogisticsSave(v){if(v===undefined)return logisticsFresh();logisticsRequire(v&&Array.isArray(v.history)&&v.history.length<=30);const history=v.history.map(e=>{logisticsRequire(e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=100&&typeof e.time==='string'&&Number.isFinite(Date.parse(e.time)));const data=validateLogisticsDraft(e.data);logisticsRequire(data.stage==='reflect');return {id:e.id,time:e.time,data};});logisticsRequire(new Set(history.map(e=>e.id)).size===history.length);return {draft:v.draft===null?null:validateLogisticsDraft(v.draft),history};}
