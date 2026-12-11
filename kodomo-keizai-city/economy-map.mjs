// S09 RC15: cross-topic paths from existing fictional calculation engines.
import {logisticsCalc,getLogisticsScenario} from './logistics.mjs';
import {tradeDraft,tradeCalc,TRADE_RATES,TRADE_BASE_RATE} from './trade.mjs';
import {mayorReplay,MAYOR_SERVICES,MAYOR_RATES} from './mayor.mjs';
import {getTerm} from './glossary.mjs';
const opt=(id,label)=>({id,label});
const node=(id,term,title,value,unit,from,why)=>({id,term,title,value,unit,from,why});
const logisticsPlan={origin:'local',route:'shared',order:16,markup:2};
const rice=scenario=>logisticsCalc(scenario,logisticsPlan);
const trade=(course,rate)=>tradeCalc({...tradeDraft(course),rate});
const mayor=rate=>mayorReplay('everyday',[{rate,allocations:Object.fromEntries(MAYOR_SERVICES.map(s=>[s.id,0]))}]).rows[0];
const scenarios=[
 {id:'fuel',title:'運ぶ費用が上がったら？',grade:'小5〜高校',art:'interior-logistics.webp',intro:'お米の価格から、家計とお店までのつながりを考えよう。',control:'運ぶ費用の条件',values:[opt('normal','いつも'),opt('fuel','輸送費が上がる')],baseline:'normal',initial:'fuel',target:'wallet',
 fixed:'近くの産地・注文16袋分・共同配送便・原料3C・加工2C・上乗せ2C。家計は40Cから2袋を買うと仮定（店に届く16袋のうち購入できる例）。',
 limit:'輸送費が上がるという仮定から比較を始めます。実際の原油価格との連動率は設定しません。家計例は市場の売上に足しません。店の粗利益は他の費用を引く前で、最終利益ではありません。',
 worksheet:'S09-W06',research:'fuel',
 make:v=>{const r=rice(v);return [
  [node('freight','logistics','1袋あたりの輸送費',r.freightUnit,'C/袋',[],'模型の運賃条件を変える。')],
  [node('price','prices','お米1袋の店頭価格',r.price,'C/袋',['freight'],'原料3＋加工2＋輸送費＋上乗せ2。個別価格であり物価指数ではない。')],
  [node('spend','spending','家計：2袋の代金',2*r.price,'C',['price'],'同じ数量を買う場合の代金。'),node('demand','demand','市場全体の購入希望',r.willing,'袋',['price'],'8Cで18袋、1C上がるごとに2袋減る架空の仮定。')],
  [node('wallet','budget','家計：残るお金',40-2*r.price,'C',['spend'],'40Cから2袋の代金を引く。'),node('sold','sales','お店：売れた数',r.sold,'袋',['demand'],'届く16袋と購入希望の小さい方。')],
  [node('gross','profit','お店：粗利益',r.gross,'C',['sold'],'売れた数×固定の上乗せ2C。他の費用は含まない。')]
 ];}},
 {id:'delivery',title:'商品が届かなくなったら？',grade:'小3〜高校',art:'interior-market.webp',intro:'値段が同じでも品不足になる理由をたどろう。',control:'道路の条件',values:[opt('normal','いつも'),opt('route','配送ルートが混雑')],baseline:'normal',initial:'route',target:'unmet',
 fixed:'近くの産地・注文16袋分・共同配送便・加工16袋・店頭価格8C・購入希望18袋。',
 limit:'道路の混雑で共同便の積載上限だけが下がる模型です。現実の価格や不足、災害などは予測しません。',
 worksheet:'S09-W06',research:'prices',
 make:v=>{const r=rice(v);return [
  [node('cap','logistics','共同便の積載上限',getLogisticsScenario(v).freight.local.shared.cap,'袋',[],'道路の条件で変わる運べる上限。')],
  [node('arrived','supply','お店に届く数',r.shipped,'袋',['cap'],'加工16袋と積載上限の小さい方。'),node('factory','stock','工場に残る数',r.factoryLeft,'袋',['cap'],'加工16袋から配送した数を引く。')],
  [node('sold','sales','実際に売れた数',r.sold,'袋',['arrived'],'購入希望18袋と届いた数の小さい方。')],
  [node('unmet','demand','満たされない購入希望',r.unmet,'袋',['sold'],'購入希望18袋から売れた数を引く。')]
 ];}},
 {id:'exchange',title:'円安・円高になると？',grade:'小5〜高校',art:'trade-port.webp',intro:'同じ為替の変化を、輸入する側と輸出する側から見る。',control:'架空通貨Fとの為替',values:TRADE_RATES.map(v=>opt(String(v),'1F＝'+v+'円')),baseline:String(TRADE_BASE_RATE),initial:'150',target:'import-remaining',
 fixed:'輸入・輸出は別々の事業者が各5個。輸入8F/個と国内運賃200円/個、輸出12F/個と製造費1,100円/個・運賃150円/個。輸入予算15,000円。',
 limit:'数量・外国通貨価格・国内費用を固定した架空通貨モデル。Fは実在通貨ではなく、現実の為替・事業収益・投資判断を示しません。',
 worksheet:'S09-W09',research:'exchange',
 make:v=>{const rate=Number(v),a=trade('import',rate),b=trade('export',rate);return [
  [node('rate','exchange','1Fあたりの円',rate,'円/F',[],'基準1F＝120円と比較する。')],
  [node('import-total','import','輸入：支払総額',a.total,'円',['rate'],'40Fの円換算＋国内運賃1,000円。'),node('export-revenue','export','輸出：受取代金',b.revenue,'円',['rate'],'60Fを円に換算する。')],
  [node('import-remaining','budget','輸入：予算の残り',a.remaining,'円',['import-total'],'15,000円から輸入支払総額を引く。'),node('export-difference','profit','輸出：模型の収支差',b.difference,'円',['export-revenue'],'受取代金から固定の製造費と運賃6,250円を引く。')]
 ];}},
 {id:'tax',title:'税率が変わると街は？',grade:'小6〜高校',art:'interior-mayor.webp',intro:'納める側と公共サービスを支える予算の両方を見よう。',control:'架空の税率',values:MAYOR_RATES.map(v=>opt(String(v),v+'%')),baseline:'10',initial:'15',target:'available',
 fixed:'課税対象200C・年初20C・外部支援20C・基礎サービス費24C・追加配分を決める前。',
 limit:'実際の税制度・経済行動・政治の是非を示すものではありません。予算増だけで最善の税率を決めません。基礎サービスの費用は全条件で固定。',
 worksheet:'S09-W05',research:'tax',
 make:v=>{const r=mayor(Number(v));return [
  [node('rate','tax','模型の税率',r.rate,'%',[],'課税対象200Cにかける架空の割合。')],
  [node('tax','revenue','行政：税収',r.tax,'C',['rate'],'200C×税率。')],
  [node('remaining','spending','納税側：税引き後の残額',r.taxpayerRemaining,'C',['tax'],'200Cから税額を引く。'),node('revenue','revenue','行政：この年の収入',r.revenue,'C',['tax'],'税収＋外部支援20C。年初資金とは別。')],
  [node('available','allocation','行政：追加予算',r.available,'C',['revenue'],'年初20C＋収入−基礎サービス費24C。')]
 ];}}
];
function deepFreeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(deepFreeze);Object.freeze(v);}return v;}
const find=id=>scenarios.find(s=>s.id===id);
export const MAP_CASES=deepFreeze(scenarios.map(({make,...s})=>s));
export const getMapCase=id=>MAP_CASES.find(s=>s.id===id);
export function mapCasesForTerm(term){return MAP_CASES.filter(s=>find(s.id).make(s.baseline).flat().some(n=>n.term===term));}
export function mapResult(id,choice){
 const s=find(id);if(!s||!s.values.some(o=>o.id===choice))return null;
 const before=s.make(s.baseline),after=s.make(choice),byId=new Map(before.flat().map(n=>[n.id,n]));
 const groups=after.map(group=>group.map(n=>{const b=byId.get(n.id);if(!b||!getTerm(n.term)||b.unit!==n.unit)throw Error('不正なつながり');return {...n,before:b.value,delta:n.value-b.value};}));
 const target=groups.flat().find(n=>n.id===s.target);
 return {groups,target,direction:target.delta>0?'up':target.delta<0?'down':'same'};
}
export function mapPrediction(id,choice,prediction){const r=mapResult(id,choice);if(!r||!['up','same','down'].includes(prediction))return null;return {correct:r.direction===prediction,direction:r.direction,target:r.target};}
