// S09 RC14: fictional trade and exchange comparisons. No live rates, persistence or transactions.
import {TRADE_RATES,TRADE_BASE_RATE,tradeDraft,tradeCalc,tradeCompare} from './trade.mjs';
const draft=(course,rate,changes={})=>({...tradeDraft(course),rate,...changes});
const imp=rate=>tradeCalc(draft('import',rate));
const exp=rate=>tradeCalc(draft('export',rate));
const direction=rate=>tradeCompare(draft('import',rate)).exchange;
const rates=TRADE_RATES.map(rate=>({id:rate,label:'1F = '+rate+'円'}));
const yen=n=>n.toLocaleString('ja-JP');
const graph=(caption,max,rows)=>({caption,max,unit:'円',rows:rows.map(([label,amount])=>({label,amount}))});
const exports=4, balanceImports=[3,6,8,10];
const balance=n=>tradeCalc(draft('balance',150,{quantity:exports,imports:n}));
export const worldExamples={
 import:{
  prompt:'海外の商品を5個買う。同じ外国通貨の代金でも、為替が変わると円で払う金額はどうなる？',
  control:'架空の為替',values:rates,initial:150,
  fixed:'商品1個8F・5個・国内運賃1個200円・予算15,000円・関税などは省略。',
  labels:['外国通貨の代金','円換算の商品代金','国内運賃','支払総額','予算の残り'],units:['F','円','円','円','円'],
  calc:v=>{const r=imp(v);return [r.foreign,r.goods,r.freight,r.total,r.remaining];},
  formula:v=>{const r=imp(v);return r.foreign+'F × '+v+'円/F ＋ '+yen(r.freight)+'円 ＝ '+yen(r.total)+'円（支払総額）';},
  diagram:v=>{const r=imp(v);return graph('輸入の支払額：商品代金・運賃と合計',10000,[['円換算の商品代金',r.goods],['国内運賃',r.freight],['支払総額',r.total]]);}
 },
 export:{
  prompt:'海外へ商品を5個売る。受取代金はそのまま利益ではない。製造費・運賃を引いた差を比べよう。',
  control:'架空の為替',values:rates,initial:150,
  fixed:'商品1個12F・5個・製造費1個1,100円・運賃1個150円。他の費用・税は省略。',
  labels:['外国通貨の受取代金','円換算の受取代金','製造費','運賃','費用の合計','受取代金と費用の差'],units:['F','円','円','円','円','円'],
  calc:v=>{const r=exp(v);return [r.foreign,r.revenue,r.cost,r.freight,r.totalCost,r.difference];},
  formula:v=>{const r=exp(v);return yen(r.revenue)+' − '+yen(r.totalCost)+' ＝ '+yen(r.difference)+' 円（この模型の収支差）';},
  diagram:v=>{const r=exp(v);return graph('受取代金と費用（収支差は上の数字と式で確認）',12000,[['円換算の受取代金',r.revenue],['製造費',r.cost],['運賃',r.freight],['費用の合計',r.totalCost]]);}
 },
 exchange:{
  prompt:'同じ10Fを円に換算する。1Fあたりの円の金額を変えて、必要な円を比べよう。',
  control:'架空の為替',values:rates,initial:150,
  fixed:'外国通貨10F・手数料なし。Fはこの教材だけの架空通貨。',
  labels:['外国通貨の金額','1Fあたりの円','円への換算額'],units:['F','円/F','円'],
  calc:v=>[10,v,10*v],
  formula:v=>'10F × '+v+'円/F ＝ '+yen(10*v)+'円',
  diagram:v=>graph('同じ10Fを円に換算',2000,[['基準（1F＝120円）',10*TRADE_BASE_RATE],['選んだ為替',10*v]])
 },
 'weak-yen':{
  prompt:'同じ外国通貨Fに対して、円安・円高になると輸入の支払いと輸出の受取はどう変わる？',
  control:'比較する為替',values:rates,initial:150,
  fixed:'基準1F＝120円。輸入も輸出も5個。輸入8F/個・輸出12F/個。数量・外国通貨価格・国内費用は固定。売れ行きや全体の経済効果はモデル化しない。',
  labels:['基準の為替','比較する為替','輸入の支払総額','輸出の受取代金'],units:['円/F','円/F','円','円'],
  calc:v=>[TRADE_BASE_RATE,v,imp(v).total,exp(v).revenue],
  formula:v=>'1F＝'+TRADE_BASE_RATE+'円 → 1F＝'+v+'円：'+direction(v)+'（Fに対して）',
  diagram:v=>graph('基準と比較：輸入の支払い／輸出の受取',12000,[['輸入：基準',imp(TRADE_BASE_RATE).total],['輸入：比較',imp(v).total],['輸出：基準',exp(TRADE_BASE_RATE).revenue],['輸出：比較',exp(v).revenue]]),
  table:v=>({caption:'同じ商品数で為替だけを比較（円）',columns:['項目','基準','比較','増減'],rows:[['輸入支払',imp(TRADE_BASE_RATE).total,imp(v).total,imp(v).total-imp(TRADE_BASE_RATE).total],['輸出受取',exp(TRADE_BASE_RATE).revenue,exp(v).revenue,exp(v).revenue-exp(TRADE_BASE_RATE).revenue]].map(row=>[row[0],...row.slice(1).map(yen)])})
 },
 'trade-balance':{
  prompt:'輸出した商品の代金と、輸入した商品の代金の差を考えよう。差が正・ゼロ・負になる条件を比べる。',
  control:'輸入する商品数',values:balanceImports.map(v=>({id:v,label:v+'個'})),initial:6,
  fixed:'輸出4個・1個12F、輸入1個8F、1F＝150円。商品代金のみの模型。運賃・サービスなどは含めない。',
  labels:['輸出の商品代金','輸入の商品代金','商品の貿易差額'],units:['円','円','円'],
  calc:v=>{const r=balance(v);return [r.exports,r.imports,r.balance];},
  formula:v=>{const r=balance(v);return yen(r.exports)+' − '+yen(r.imports)+' ＝ '+yen(r.balance)+' 円（'+(r.balance>0?'輸出超過':r.balance<0?'輸入超過':'同額')+'）';},
  diagram:v=>{const r=balance(v);return graph('商品代金を同じ尺度で比較（差額は符号付きの式で確認）',12000,[['輸出の商品代金',r.exports],['輸入の商品代金',r.imports]]);}
 }
};
