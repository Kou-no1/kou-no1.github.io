// S09 Research lab: fictional authored datasets, not live news or forecasts.
// No storage, network, user-entered financial information or external data.
import {tradeCalc,tradeDraft} from './trade.mjs';
import {bankInterest} from './bank.mjs';
import {mayorReplay,MAYOR_SERVICES} from './mayor.mjs';
const round=v=>Math.round(v*100)/100;
const metric=(label,value,unit)=>({label,value,unit});
const question=(prompt,choices,correct,why,hint)=>({prompt,choices,correct,why,hint});
const zeros=()=>Object.fromEntries(MAYOR_SERVICES.map(s=>[s.id,0]));
const taxCalc=rate=>mayorReplay('everyday',[{rate,allocations:zeros()}]).rows[0];
const importCost=rate=>tradeCalc({...tradeDraft('import'),rate}).total;
const exportReceipt=rate=>tradeCalc({...tradeDraft('export'),rate}).revenue;
const basket=price=>2*price+2*5;
const retail=freight=>3+2+freight+2;
const cases=[
 {id:'prices',title:'パンが値上がりしたら？',grade:'小5・中学への橋渡し',art:'interior-market.webp',icon:'🛒',headline:'同じ買い物かごの代金が増えた',context:'架空の街で、パン2個と水2本の値段を3回調べました。水は1本5Cで同じです。パンの値段は8C、9C、11Cでした。',chartTitle:'同じ買い物かごの代金',unit:'C',series:['買い物合計'],points:[8,9,11].map((n,i)=>({label:'時点'+['A','B','C'][i],values:[basket(n)]})),questions:[
 question('時点AとCで、同じ買い物かごの代金はいくら増えた？',['6C','3C','32C'],0,'32−26＝6C。買う数と水の値段は同じです。','AとCの合計金額を引き算しよう。'),
 question('この資料だけで、街のすべての物価が上がったと言える？',['言える','言えない'],1,'同じかごの代金が上がったことは分かります。街全体の物価にはほかの品物やサービスの資料も必要です。','何種類の品物を調べた資料かな？')],
 control:'パン1個の値段',choices:[8,9,11,14].map(v=>({value:v,label:v+' C'})),baseline:8,initial:11,fixed:'予算50C・パン2個・水2本（水1本5C）',demo:'market',word:'物価',
 compare(v){return [metric('買い物合計',basket(v),'C'),metric('残るお金',50-basket(v),'C')];},formula:v=>'パン2個×'+v+'C＋水2本×5C＝'+basket(v)+'C。予算から代金を引くと残るお金。',limit:'このかごだけの比較です。実際の物価指数や家計全体の支出とは異なります。',think:'同じ品を買う場合と、買う数を変える場合を分けて考えよう。'},
 {id:'exchange',title:'円安で代金はどう変わる？',grade:'小5・中高の発展',art:'trade-port.webp',icon:'🚢',headline:'外国通貨に対する円の価値が変わった',context:'架空通貨Fを使う街の資料です。時点Aは1F＝120円、Bは150円、Cは180円。輸入5個×8Fと国内運賃1,000円、輸出5個×12Fは同じ条件です。',chartTitle:'輸入の支払額と輸出の受取額（円換算）',unit:'円',series:['輸入の支払額','輸出の受取額'],points:[120,150,180].map((v,i)=>({label:'時点'+['A','B','C'][i],values:[importCost(v),exportReceipt(v)]})),questions:[
 question('AからCに変わると、輸入の支払額は何円増える？',['1,200円','2,400円','3,600円'],1,'8,200−5,800＝2,400円。数量と国内運賃は同じです。','輸入の系列のAとCだけを比べよう。'),
 question('輸出の受取額が増えれば、利益も必ず同じ額だけ増える？',['必ず増える','断定できない'],1,'受取額は利益そのものではありません。実際は製造費、輸入部品、数量なども変わり得ます。','受け取る代金と必要な費用は別だよ。')],
 control:'1Fと交換する円',choices:[100,120,150,180].map(v=>({value:v,label:'1F＝'+v+'円'})),baseline:120,initial:150,fixed:'輸入5個×8F＋国内運賃1,000円、輸出5個×12F',demo:'trade',word:'為替',
 compare(v){return [metric('輸入の支払額',importCost(v),'円'),metric('輸出の受取額',exportReceipt(v),'円')];},formula:v=>'輸入：40F×'+v+'円＋1,000円。輸出：60F×'+v+'円。',limit:'Fは架空通貨です。為替だけを変える模型であり、実際の相場や売買の判断を示しません。',think:'輸入する人、輸出する人、商品を買う人の立場で考えてみよう。'},
 {id:'fuel',title:'原油・燃料と運送費のつながり',grade:'小5・中高の発展',art:'interior-logistics.webp',icon:'🚚',headline:'運送費と店頭価格が変わった',context:'架空の運送会社は燃料にかかる費用が増えたと説明しています。この教材では、原料3C・加工2C・上乗せ2Cを固定し、1袋あたりの運送費を1C、2C、3Cに変えた記録を比べます。',chartTitle:'1袋あたりの運送費と店頭価格',unit:'C／袋',series:['運送費','店頭価格'],points:[1,2,3].map((v,i)=>({label:'条件'+['A','B','C'][i],values:[v,retail(v)]})),questions:[
 question('条件AからCにすると、1袋の店頭価格はいくら増える？',['1C','3C','2C'],2,'10−8＝2C。この模型では運送費が2C増え、ほかは固定です。','店頭価格のAとCを比べよう。'),
 question('現実でも原油価格が上がれば、すべての商品が必ず同じ割合で値上がりする？',['しないとは限らず、資料が必要','必ず同じ割合で上がる'],0,'原油価格、燃料費、契約、輸送方法、在庫、需要などが関係します。値上がりの時期や大きさは商品ごとに異なり得ます。','実際は運送費以外も変わることがあるね。')],
 control:'1袋あたりの運送費',choices:[1,2,3,4].map(v=>({value:v,label:v+' C'})),baseline:1,initial:3,fixed:'原料3C＋加工2C＋店の上乗せ2C（1袋）',demo:'logistics',word:'物流',
 compare(v){return [metric('運送費',v,'C／袋'),metric('店頭価格',retail(v),'C／袋')];},formula:v=>'原料3C＋加工2C＋運送'+v+'C＋上乗せ2C＝'+retail(v)+'C。',limit:'原油と燃料の実際の価格・運賃のデータは使用しません。費用転嫁を単純化した模型で、実際の価格予測ではありません。',think:'費用をすぐに価格へ上乗せできないお店には、どんな課題がある？'},
 {id:'interest',title:'金利が変わると？',grade:'中学・高校',art:'interior-bank.webp',icon:'🏦',headline:'同じ元金でも年率で利息が違う',context:'架空の元金100Cを1年間預ける場合の、年率2%、5%、10%という3条件を比べます。追加入金・税・手数料はありません。',chartTitle:'1年間の利息（異なる年率の比較）',unit:'C',series:['利息'],points:[2,5,10].map(v=>({label:'年率'+v+'%',values:[v]})),questions:[
 question('年率2%と10%の1年間の利息の差は？',['8C','12C','10C'],0,'10−2＝8C。元金と期間は同じです。','2つの利息の差を求めよう。'),
 question('実際の預金や借入を比較する際、金利だけ見れば十分？',['十分','期間・条件・費用なども必要'],1,'金利のほか、期間、利息の付き方、税・手数料、借入の返済条件なども重要です。','お金を預ける場合と借りる場合も考えよう。')],
 control:'架空の年率（5年間）',choices:[0,2,5,10].map(v=>({value:v,label:v+'%'})),baseline:2,initial:5,fixed:'元金100C・5年間・毎年0.01C未満切捨て',demo:'interest',word:'利息',
 compare(v){const r=bankInterest(100,v,5);return [metric('単利の残高',r.simple/100,'C'),metric('複利の残高',r.compound/100,'C')];},formula:v=>'単利は100Cに毎年'+v+'%の利息。複利は前年の残高を基準に、毎年の利息を計算。',limit:'架空の一定金利です。現実の金利や商品選び・投資判断を示しません。',think:'預ける人と借りる人で、金利の変化がもつ意味はどう違う？'},
 {id:'wages',title:'給料が増えても買い物は楽になる？',grade:'小6・中高の発展',art:'interior-family.webp',icon:'👛',headline:'受け取るお金と買い物かごの代金がどちらも増えた',context:'架空の月ごとの給料と、同じ品物を集めた買い物かごの価格を比べます。給料は100C、105C、110C。かごの価格は100C、108C、120Cです。実際の家庭の収入は使いません。',chartTitle:'給料と固定した買い物かごの価格',unit:'C',series:['給料','買い物かごの価格'],points:[{label:'時点A',values:[100,100]},{label:'時点B',values:[105,108]},{label:'時点C',values:[110,120]}],questions:[
 question('時点AからCで増えた金額を比べると？',['給料20C・かご10C','給料10C・かご20C','どちらも10C'],1,'給料は110−100＝10C、かごは120−100＝20C増えました。','それぞれのAとCの差を計算しよう。'),
 question('この買い物かごを買える力は、AよりCでどうなった？',['高くなった','低くなった'],1,'Aでは給料でかご1つを買えます。Cでは110÷120で約0.92かご分。給料が増えても、このかごに対する購買力は下がりました。','給料の金額だけでなく同じかごの価格も比べよう。')],
 control:'給料の額',choices:[100,110,120,130].map(v=>({value:v,label:v+' C'})),baseline:100,initial:110,fixed:'買い物かごの価格120C（同じ品物・数量）',demo:'market',word:'収入',
 compare(v){return [metric('買い物後の差額',v-120,'C'),metric('かごに対する購買力',round(v/120*100),'%')];},formula:v=>v+'÷120×100＝'+round(v/120*100)+'%。かご1つを100%とした割合です。',limit:'特定のかごだけの模型です。実際の実質賃金・消費者物価指数・家計の余裕を示すものではありません。',think:'給料と価格を同時に見る理由を、自分の言葉で説明しよう。'},
 {id:'tax',title:'税収が変わると街の予算は？',grade:'小6・中高の発展',art:'interior-mayor.webp',icon:'🏛️',headline:'税収と追加で使える予算の関係',context:'既存の市長予算モデルの1年目を使います。年初の資金20C、課税対象200C、外部からの支援20C、基礎サービス費24Cは固定します。税率だけを5%、10%、15%に変えた記録です。',chartTitle:'税収と追加で使える予算',unit:'C',series:['税収','追加予算'],points:[5,10,15].map(v=>{const r=taxCalc(v);return {label:'税率'+v+'%',values:[r.tax,r.available]};}),questions:[
 question('この模型で税率10%から15%に変えたとき、追加予算は何C増える？',['5C','15C','10C'],2,'46−36＝10C。税収の増加10Cと同じです。','追加予算の10%と15%の値を比べよう。'),
 question('税収が増えたことだけで、どの税率が最善か決められる？',['決められる','決められない'],1,'公共サービスの必要性だけでなく、負担する側の暮らしや使い方なども考える必要があります。','街の予算と住民の負担の両方を見よう。')],
 control:'架空の税率',choices:[5,10,15].map(v=>({value:v,label:v+'%'})),baseline:10,initial:15,fixed:'課税対象200C・年初20C・支援20C・基礎費24C',demo:'mayor',word:'税収',
 compare(v){const r=taxCalc(v);return [metric('税収',r.tax,'C'),metric('追加予算',r.available,'C'),metric('納税側の残額',r.taxpayerRemaining,'C')];},formula:v=>'税収：200C×'+v+'%。追加予算：20C＋税収＋20C−24C。',limit:'税率・課税対象・外部支援は教育用の仮定です。実際の税制度や政策の是非を決めるものではありません。',think:'税収や負担だけでなく、どんなサービスを支えたいかも話し合おう。'}
];
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
const byId=id=>cases.find(c=>c.id===id);
export const RESEARCH_CASES=freeze(cases.map(({compare,formula,...c})=>c));
export const getResearch=id=>RESEARCH_CASES.find(c=>c.id===id);
export function checkResearchAnswer(id,index,choice){const c=getResearch(id),q=c?.questions[index];if(!Number.isInteger(index)||!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return null;const correct=q.correct===choice;return {correct,message:correct?q.why:q.hint};}
export function compareResearch(id,value){const c=byId(id);if(!c||!c.choices.some(o=>o.value===value))throw Error('不明な研究条件');return {baseline:c.compare(c.baseline),selected:c.compare(value),formula:c.formula(value)};}
export function formatResearch(value){return value.toLocaleString('ja-JP',{maximumFractionDigits:2});}
