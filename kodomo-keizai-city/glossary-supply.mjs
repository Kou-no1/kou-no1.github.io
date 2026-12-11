// S09 RC13: exact diagrams for a fictional one-batch rice supply chain.
// Reuse the same model as the logistics mission. No storage, networking or new assumptions.
import {logisticsCalc,getLogisticsScenario} from './logistics.mjs';
const fixed={origin:'local',route:'shared',order:16,markup:2};
const calc=(scenario='normal',changes={})=>logisticsCalc(scenario,{...fixed,...changes});
const orderValues=[8,16,20,24].map(v=>({id:v,label:v+'袋分'}));
const supplyCases=[['normal',8],['normal',16],['harvest',8],['harvest',16]];
const routeCases=[['normal','shared'],['route','shared'],['normal','direct'],['route','direct']];
const priceCases=['normal','harvest','fuel','route'];
const option=(id,label)=>({id,label});
const supplyResult=v=>{const [scenario,order]=supplyCases[v];return calc(scenario,{order});};
const routeResult=v=>{const [scenario,route]=routeCases[v];return calc(scenario,{route});};
const priceResult=v=>calc(priceCases[v]);
const demandResult=v=>calc('normal',{markup:v});
const diagram=(caption,max,unit,rows)=>({caption,max,unit,rows:rows.map(([label,amount])=>({label,amount}))});
const flow=r=>diagram('お米の流れ：同じ尺度で比べよう（原料1袋分→製品1袋の模型）',24,'袋換算',[
 ['注文した数',r.plan.order],['産地から受け取った数',r.received],['工場で加工した数',r.processed],['お店に届いた数',r.shipped],['売れた数',r.sold]
]);
const supplyBars=r=>diagram('注文・供給上限・受取数の比較',24,'袋分',[
 ['注文した数',r.plan.order],['産地の供給上限',getLogisticsScenario(r.scenario).supply[r.plan.origin]],['受け取った数',r.received],['受け取れなかった数',r.unfilled]
]);
const demandBars=r=>diagram('買いたい数と実際に買えた数',24,'袋',[
 ['お店に届いた数',r.shipped],['購入希望',r.willing],['売れた数',r.sold],['満たされなかった購入希望',r.unmet],['お店に残った数',r.storeLeft]
]);
const priceBars=r=>diagram('お米1袋の価格の内訳と合計（同じ尺度）',12,'C/袋',[
 ['原料',r.rawUnit],['加工',r.processUnit],['輸送',r.freightUnit],['上乗せ',r.plan.markup],['店頭価格',r.price]
]);
export const supplyExamples={
 production:{
  prompt:'産地から受け取った原料を工場で商品にする。注文を増やしても、いつも同じ数だけ加工できるかな？',
  control:'原料の注文数',values:orderValues,initial:16,
  fixed:'いつもの物流・近くの産地の供給上限20袋分・工場の加工上限20袋・共同配送便・上乗せ2C。原料1袋分から商品1袋にする簡略模型。',
  labels:['注文した原料','受け取った原料','加工した製品','受け取れなかった原料'],units:['袋分','袋分','袋','袋分'],
  calc:v=>{const r=calc('normal',{order:v});return [v,r.received,r.processed,r.unfilled];},
  formula:v=>{const r=calc('normal',{order:v});return v+' − '+r.received+' ＝ '+r.unfilled+' 袋分（注文のうち受け取れなかった分）';},
  diagram:v=>flow(calc('normal',{order:v}))
 },
 logistics:{
  prompt:'工場で同じ数を加工しても、配送方法や道路の混雑で店に届く数は変わる。いつもと混雑した時を同じ便で比べよう。',
  control:'配送方法と道路の条件',values:[option(0,'いつも・共同便'),option(1,'混雑・共同便'),option(2,'いつも・小口便'),option(3,'混雑・小口便')],initial:0,
  fixed:'近くの産地・注文16袋分・加工16袋・上乗せ2C。共同便の積載上限は通常20袋、混雑時8袋。小口便はどちらも12袋。',
  labels:['加工した数','店に届いた数','工場に残った数','店頭価格'],units:['袋','袋','袋','C/袋'],
  calc:v=>{const r=routeResult(v);return [r.processed,r.shipped,r.factoryLeft,r.price];},
  formula:v=>{const r=routeResult(v);return r.processed+' − '+r.shipped+' ＝ '+r.factoryLeft+' 袋（工場に残る分）';},
  diagram:v=>flow(routeResult(v))
 },
 supply:{
  prompt:'近くの産地で収穫が少なかったとき、注文した原料は何袋分届く？ 同じ注文数で比べよう。',
  control:'収穫条件と注文数',values:[option(0,'いつも・8袋分'),option(1,'いつも・16袋分'),option(2,'収穫減・8袋分'),option(3,'収穫減・16袋分')],initial:1,
  fixed:'近くの産地・共同配送便・上乗せ2C。産地から供給できる上限は通常20袋分、収穫減のとき8袋分。',
  labels:['注文数','産地の供給上限','実際に受け取った数','受け取れなかった数'],units:['袋分','袋分','袋分','袋分'],
  calc:v=>{const r=supplyResult(v);return [r.plan.order,getLogisticsScenario(r.scenario).supply.local,r.received,r.unfilled];},
  formula:v=>{const r=supplyResult(v);return r.plan.order+' − '+r.received+' ＝ '+r.unfilled+' 袋分（注文の不足）';},
  diagram:v=>supplyBars(supplyResult(v))
 },
 demand:{
  prompt:'同じ16袋がお店に届く模型で、価格を変えたら買いたい数と売れる数はどうなる？ 品不足と売れ残りを区別しよう。',
  control:'1袋の上乗せ額',values:[0,1,2,4].map(v=>option(v,v+' C')),initial:2,
  fixed:'いつもの物流・店に届く数16袋・原料3C、加工2C、輸送1C。購入希望は8Cのとき18袋、価格1C上昇ごとに2袋減ると仮定。',
  labels:['店頭価格','購入希望','売れた数','満たされなかった購入希望','売れ残り'],units:['C/袋','袋','袋','袋','袋'],
  calc:v=>{const r=demandResult(v);return [r.price,r.willing,r.sold,r.unmet,r.storeLeft];},
  formula:v=>{const r=demandResult(v);return r.willing+' − '+r.sold+' ＝ '+r.unmet+' 袋（購入希望の不足）／ '+r.shipped+' − '+r.sold+' ＝ '+r.storeLeft+' 袋（売れ残り）';},
  diagram:v=>demandBars(demandResult(v))
 },
 prices:{
  prompt:'お米1袋の価格が変わる理由を調べよう。同じ商品でも原料や運ぶ費用が変わる場合がある。ただし一つの品の価格だけでは物価全体はわからないよ。',
  control:'街の条件',values:[option(0,'いつも'),option(1,'収穫が少ない'),option(2,'輸送費が上がる'),option(3,'道路が混雑')],initial:0,
  fixed:'近くの産地・注文16袋分・共同配送便・加工2C・店の上乗せ2C。架空の費用。物価指数ではなく一つの商品の価格。',
  labels:['原料費','加工費','輸送費','上乗せ','店頭価格'],units:Array(5).fill('C/袋'),
  calc:v=>{const r=priceResult(v);return [r.rawUnit,r.processUnit,r.freightUnit,r.plan.markup,r.price];},
  formula:v=>{const r=priceResult(v);return r.rawUnit+' ＋ '+r.processUnit+' ＋ '+r.freightUnit+' ＋ '+r.plan.markup+' ＝ '+r.price+' C/袋（お米1袋の価格）';},
  diagram:v=>priceBars(priceResult(v)),
  table:v=>{const r=priceResult(v),b=priceResult(0);return {caption:'同じ商品について、価格と数量を区別する',columns:['条件','店頭価格（C/袋）','届いた数（袋）','購入希望の不足（袋）'],rows:[['いつも',String(b.price),String(b.shipped),String(b.unmet)],[getLogisticsScenario(r.scenario).title,String(r.price),String(r.shipped),String(r.unmet)]]};}
 }
};
