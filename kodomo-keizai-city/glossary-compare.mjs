// RC18: across-condition comparison, using existing calculated values without storage.
import {VISUAL_EXAMPLES,visualResult} from './glossary-visual.mjs';
const defaults={budget:1,income:2,spending:1,change:2,saving:0,purchase:0,sales:1,cost:1,profit:3,stock:2,deposit:1,interest:1,simple:2,compound:1,repayment:2,tax:1,public:3,revenue:2,allocation:3,carry:2,production:2,logistics:1,supply:2,demand:1,prices:4,import:3,export:5,exchange:2,'weak-yen':2,'trade-balance':2};
const example=id=>Object.hasOwn(VISUAL_EXAMPLES,id)?VISUAL_EXAMPLES[id]:null;
export function defaultComparisonMetric(id){return Object.hasOwn(defaults,id)?defaults[id]:null;}
export function comparisonSeries(id,index=defaultComparisonMetric(id)){
 const e=example(id);if(!e||!Number.isSafeInteger(index)||index<0||index>=e.labels.length)return null;
 const samples=e.values.map(o=>{const m=visualResult(id,o.id).metrics[index];return {id:o.id,label:o.label,amount:m.amount,unit:m.unit};});
 const unit=samples[0].unit;if(!samples.every(s=>s.unit===unit&&Number.isFinite(s.amount)))throw Error('比較の単位または数値が不正');
 const min=Math.min(0,...samples.map(s=>s.amount));let max=Math.max(0,...samples.map(s=>s.amount));if(max===min)max=1;
 const pct=n=>(n-min)/(max-min)*100,zero=pct(0);
 const rows=samples.map(({unit:_,...s})=>({...s,start:Math.min(zero,pct(s.amount)),width:Math.abs(pct(s.amount)-zero)}));
 return {label:e.labels[index],unit,min,max,zero,rows};
}
// Existing scene art was inspected at RC17. Distinct observations, not new dedicated artwork.
const scenes={
 'mill':{path:'interior-logistics.webp',alt:'米袋を加工・包装する機械と箱を運ぶトラックがある工場。'},
 'market':{path:'interior-market.webp',alt:'食品が並ぶ棚とレジ、買い物かごがある店内。'},
 'bank':{path:'interior-bank.webp',alt:'銀行の窓口と帳簿、貯金箱がある店内。'},
 'port':{path:'trade-port.webp',alt:'コンテナ船、クレーン、荷物を運ぶ車がある港。'},
 'factory':{path:'trade-factory.webp',alt:'工場で作業員が電子部品を組み立てる場面。'},
 'airport':{path:'trade-airport.webp',alt:'空港で貨物機に荷物を積む作業の場面。'}
};
const observations={
 production:[['mill','原料が商品になるまでに、どんな機械や仕事がある？'],['factory','工場では、人や機械が部品を組み合わせて商品を作る。']],
 logistics:[['mill','包装した商品は、次にどこへ運ばれる？'],['market','工場で作った品物を店まで届けるには、どんな仕事が必要？']],
 supply:[['mill','作れる量・運べる量が変わると、店へ届けられる量は？'],['market','店頭の品物は、産地・工場・配送から供給される。']],
 demand:[['market','値段や必要な量によって、買い物かごに入れる品はどう変わる？']],
 prices:[['market','同じ店でも、品物によって値段は違う。'],['mill','加工や輸送の費用も価格を考える手がかりになる。']],
 import:[['port','海外から買い入れた商品が港へ届く場合を考えよう。'],['market','輸入した品が国内の店で売られるまでを想像しよう。']],
 export:[['factory','国内で作った商品を海外に売る場合を考えよう。'],['airport','商品によっては飛行機でも運ばれる。']],
 exchange:[['bank','異なる通貨の金額を比べるとき、換算の基準が必要。']],
 'weak-yen':[['port','外国通貨で代金が決まっている輸入の場面を考えよう。'],['factory','外国通貨で受取代金が決まる輸出の場面ではどうなる？']],
 'trade-balance':[['port','船で運ばれる商品の輸出・輸入を考えよう。'],['airport','空輸もある。貿易差額は運んだ個数ではなく代金で比べる。']]
};
export const SCENE_TERMS=Object.freeze(Object.keys(observations));
export function termScenes(id){if(!Object.hasOwn(observations,id))return [];return observations[id].map(([scene,prompt])=>({...scenes[scene],scene,prompt}));}
