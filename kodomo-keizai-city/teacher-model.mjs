// Classroom demonstration uses the existing engines with independent, fictional plans.
// No storage, learner names, accounts, telemetry or real financial transactions.
import {marketCalc} from './shopping.mjs';
import {logisticsCalc} from './logistics.mjs';
import {mayorReplay,MAYOR_SERVICES} from './mayor.mjs';
import {bankInterest} from './bank.mjs';
import {tradeDraft,tradeCalc} from './trade.mjs';
const metric=(label,unit,value)=>({label,unit,value});
const result=(label,metrics)=>({label,metrics});
const topics=[
 {id:'market',grade:'小3・小5',title:'パンの値段が変わったら？',art:'products/bread.webp',question:'同じ品物を同じ数だけ買うと、残るお金はどう変わる？',fixed:'予算50C。パン2個・水2本。水は1本5C。',choices:[{id:'normal',label:'パン1個 8C'},{id:'high',label:'パン1個 11C'}],initial:'high',baseline:'normal',think:'買う物を変える以外に、どんな工夫がある？ 値段だけでお店を選ぶ？',
 calculate(id){const x=marketCalc(id==='high'?'price-high':'price-normal',{bread:2,water:2});return result(id==='high'?'値上がりした場合':'いつもの値段',[metric('買い物合計','C',x.total),metric('残るお金','C',x.remaining)]);}},
 {id:'logistics',grade:'小5',title:'お米が届かないのはなぜ？',art:'interior-logistics.webp',question:'収穫が減ったときと、配送が混雑したとき。店に届く数や値段はどう変わる？',fixed:'近くの産地・共同配送便・注文16袋・上乗せ2C。',choices:[{id:'normal',label:'いつもどおり'},{id:'harvest',label:'収穫が減る'},{id:'fuel',label:'運賃が上がる'},{id:'route',label:'配送が混雑'}],initial:'harvest',baseline:'normal',think:'価格が同じでも品不足になる場合は？ 生産者・運送・お店・消費者の立場で考えよう。',
 calculate(id){const x=logisticsCalc(id,{origin:'local',route:'shared',order:16,markup:2});return result({normal:'通常',harvest:'収穫減',fuel:'運賃上昇',route:'配送混雑'}[id],[metric('店に届く数','袋',x.shipped),metric('店頭価格','C',x.price),metric('購入希望に対する不足','袋',x.unmet)]);}},
 {id:'mayor',grade:'小6',title:'街の予算をどう使う？',art:'interior-mayor.webp',question:'限られた予算をどこに配分する？ 違う立場の住民はどう考える？',fixed:'1年目・税率10%・基礎サービス24Cを確保。追加予算36C。',choices:[{id:'balanced',label:'幅広く配分'},{id:'school',label:'学校・医療を厚く'},{id:'roads',label:'道路・水を厚く'}],initial:'school',baseline:'balanced',think:'どの案にも理由がある。満たせなかった要望や翌年への備えから、次の案を考えよう。',
 calculate(id){const values={balanced:[4,4,4,4,4],school:[8,8,4,0,4],roads:[4,0,8,8,4]}[id];const allocations=Object.fromEntries(MAYOR_SERVICES.map((s,i)=>[s.id,values[i]]));const x=mayorReplay('everyday',[{rate:10,allocations}]);return result({balanced:'幅広く配分',school:'学校・医療を厚く',roads:'道路・水を厚く'}[id],[...MAYOR_SERVICES.map(s=>metric(s.name,'C',allocations[s.id])),metric('翌年への繰越','C',x.balance)]);}},
 {id:'interest',grade:'中学・高校',title:'利息が利息を生む？',art:'interior-bank.webp',question:'期間が長くなると、単利と複利の差はどう変わる？',fixed:'元金100C・架空の年率5%・毎年0.01C未満切捨て。',choices:[{id:'1',label:'1年'},{id:'5',label:'5年'},{id:'10',label:'10年'}],initial:'5',baseline:'1',think:'どの部分に利息がつく？ 実際の金融商品は利率・税・条件が異なることにも注意しよう。',
 calculate(id){const x=bankInterest(100,5,Number(id));return result(id+'年後',[metric('単利の残高','C',x.simple/100),metric('複利の残高','C',x.compound/100),metric('単利・複利の差','C',x.difference/100)]);}},
 {id:'trade',grade:'中学・高校',title:'円高・円安で代金はどう変わる？',art:'trade-port.webp',question:'外国通貨1Fを買うのに必要な円が増えると、輸入代金と輸出代金はどう変わる？',fixed:'輸入5個×8F・国内運賃1個200円。輸出5個×12F。Fは架空通貨。',choices:[{id:'100',label:'1F＝100円（円高）'},{id:'120',label:'1F＝120円（基準）'},{id:'150',label:'1F＝150円（円安）'},{id:'180',label:'1F＝180円（円安）'}],initial:'150',baseline:'120',think:'輸入する側と輸出する側では影響が違うね。受取代金は利益そのものではない。',
 calculate(id){const rate=Number(id),a=tradeCalc({...tradeDraft('import'),rate}),b=tradeCalc({...tradeDraft('export'),rate});return result('1F＝'+id+'円',[metric('輸入の支払総額','円',a.total),metric('輸出の受取代金','円',b.revenue)]);}}
];
export const DEMOS=Object.freeze(topics.map(({calculate,...t})=>Object.freeze({...t,choices:Object.freeze(t.choices.map(Object.freeze))})));
export function compareDemo(topicId,choiceId){
 const t=topics.find(v=>v.id===topicId);if(!t||!t.choices.some(c=>c.id===choiceId))throw Error('不明な授業デモ条件');
 return {baseline:t.calculate(t.baseline),selected:t.calculate(choiceId)};
}
export function formatMetric(value,unit){return value.toLocaleString('ja-JP',{maximumFractionDigits:2})+' '+unit;}

 // RC25: same quantities and units, signed differences in hundredths.
export function demoDifference(topicId,choiceId){
 const {baseline,selected}=compareDemo(topicId,choiceId);
 return baseline.metrics.map((a,i)=>{const b=selected.metrics[i];if(!b||a.label!==b.label||a.unit!==b.unit)throw Error('比較項目が一致しません');const delta=Math.round(b.value*100)-Math.round(a.value*100);return {label:a.label,unit:a.unit,before:a.value,after:b.value,delta:delta/100};});
}
const TEACHER_LINKS=Object.freeze({
 market:Object.freeze({term:'budget',worksheet:'S09-W01',research:'prices',map:null}),
 logistics:Object.freeze({term:'logistics',worksheet:'S09-W06',research:'fuel',map:'delivery'}),
 mayor:Object.freeze({term:'allocation',worksheet:'S09-W05',research:'tax',map:'tax'}),
 interest:Object.freeze({term:'compound',worksheet:'S09-W04',research:'interest',map:null}),
 trade:Object.freeze({term:'exchange',worksheet:'S09-W09',research:'exchange',map:'exchange'})
});
export function teacherLinks(id){return Object.hasOwn(TEACHER_LINKS,id)?TEACHER_LINKS[id]:null;}
