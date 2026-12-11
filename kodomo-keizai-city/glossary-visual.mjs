// RC19 term-specific illustrations and exact fictional examples. No persistence.
import {shopReplay} from './shop.mjs';
import {bankInterest,bankLoan} from './bank.mjs';
import {mayorReplay,MAYOR_SERVICES} from './mayor.mjs';
import {supplyExamples} from './glossary-supply.mjs';
import {worldExamples} from './glossary-world.mjs';
import {ADDITIONAL_ART} from './glossary-extra-art.mjs';
export const MONEY_ART=Object.freeze(Object.fromEntries(Object.entries({
 "budget": [
  "予算",
  "財布と計画ノート、用途別に分けたコイン、パンと水。",
  "お金を何に使い、何を残すか、買う前に考えよう。"
 ],
 "income": [
  "収入",
  "パン屋で仕事の報酬を受け取る場面。",
  "仕事の報酬など、入ってくるお金を考えよう。"
 ],
 "spending": [
  "支出",
  "買い物客がレジでパンと水の代金を支払う場面。",
  "買い物で財布から出ていくお金を考えよう。"
 ],
 "change": [
  "おつり",
  "レジ係が買い物客の手にコインを返す場面。",
  "出したお金と代金の差が、おつりになるよ。"
 ],
 "saving": [
  "貯蓄",
  "貯金箱にコインを入れる子どもと、カレンダー。",
  "今すぐ使わず、後で使えるように残すお金を考えよう。"
 ]
}).map(([id,[label,alt,caption]])=>[id,Object.freeze({path:'glossary/'+id+'.webp',label,alt,caption})])));
export const MONEY_OVERVIEW='glossary/money-overview.webp';
export const SHOP_ART=Object.freeze(Object.fromEntries(Object.entries({
 "purchase": [
  "仕入れ",
  "文房具店の店主が配送員からノートの入った箱を受け取る。",
  "お店を開く前に、売る品物を用意する。仕入れ代金は先に支払う。"
 ],
 "sales": [
  "売上",
  "文房具店のレジでノートを買う子どもと店主。",
  "売れた品物の代金を合計すると売上になる。"
 ],
 "cost": [
  "原価",
  "仕入れたノートと原価を確認する店主、コインと帳簿。",
  "売れた分の原価と、まだ残っている品物の原価を分けて考えよう。"
 ],
 "profit": [
  "利益",
  "文房具店の店主がコインを用途ごとに分けて収支を確認している。",
  "売上から売れた分の原価と店の費用を引く。結果がマイナスのこともある。"
 ],
 "stock": [
  "在庫",
  "棚に残っているノートを店主が確認している。",
  "売れなかった品物も在庫として残る。数と価値を確かめよう。"
 ]
}).map(([id,[label,alt,caption]])=>[id,Object.freeze({path:'glossary/'+id+'.webp',label,alt,caption})])));
export const SHOP_OVERVIEW='glossary/shop-overview.webp';
export const BANK_ART=Object.freeze(Object.fromEntries(Object.entries({
 "deposit": [
  "預金",
  "銀行の窓口で親子がコインを預ける場面。",
  "財布から銀行へお金を移す。預けるだけで自分のお金の合計は増えないよ。"
 ],
 "interest": [
  "利息",
  "銀行員がコインを使って元金と利息を説明する場面。",
  "預ける側が受け取る利息と、借りる側が払う利息などがある。"
 ],
 "simple": [
  "単利",
  "元金を表すコインの山と、同じ大きさの利息の山、カレンダー。",
  "この単利モデルでは、最初の元金を基準に毎年同じ額の利息を計算する。"
 ],
 "compound": [
  "複利",
  "時間とともに大きくなるコインの山を示すイメージ。",
  "利息を加えた残高を次の年の計算の基準にする。増え方の違いを比べよう。"
 ],
 "repayment": [
  "返済",
  "銀行員と利用者が元金と利息の内訳を確認している。",
  "借りた元金と利息を区別する。支払った全額が元金を減らすわけではない。"
 ]
}).map(([id,[label,alt,caption]])=>[id,Object.freeze({path:'glossary/'+id+'.webp',label,alt,caption})])));
export const BANK_OVERVIEW='glossary/bank-overview.webp';
export const CITY_ART=Object.freeze(Object.fromEntries(Object.entries({
 "tax": [
  "税金",
  "市民が市役所の窓口で架空のコインを納める。",
  "税は国や地方公共団体の活動を支える財源の一つ。"
 ],
 "public": [
  "公共サービス",
  "学校、図書館、道路工事、車いす利用者のいる街の風景。",
  "暮らしを支える公共サービスには、さまざまな仕事と費用がある。"
 ],
 "revenue": [
  "税収",
  "市役所の職員が会計帳簿とコインを確認する。",
  "税収は税による収入。ほかの収入や年初の資金とは区別しよう。"
 ],
 "allocation": [
  "予算配分",
  "住民や職員が街の模型を囲み、学校や道路などの予算を話し合う。",
  "限られた予算で、異なる立場の要望と必要性を考えよう。"
 ],
 "carry": [
  "繰越",
  "職員が翌年のカレンダーと残ったコインを確認する。",
  "この模型では残額を翌年へ持ち越し、次の予算を考える。"
 ]
}).map(([id,[label,alt,caption]])=>[id,Object.freeze({path:'glossary/'+id+'.webp',label,alt,caption})])));
export const CITY_OVERVIEW='glossary/city-overview.webp';
export const TERM_ART=Object.freeze({...MONEY_ART,...SHOP_ART,...BANK_ART,...CITY_ART,...ADDITIONAL_ART.terms});
export const CATEGORY_ART=Object.freeze({money:MONEY_OVERVIEW,shop:SHOP_OVERVIEW,bank:BANK_OVERVIEW,city:CITY_OVERVIEW,...ADDITIONAL_ART.categories});
export const RELATED=Object.freeze(Object.fromEntries(Object.entries({
 "budget": [
  "income",
  "spending",
  "saving"
 ],
 "income": [
  "spending",
  "budget",
  "saving"
 ],
 "spending": [
  "income",
  "budget",
  "change"
 ],
 "change": [
  "spending",
  "budget",
  "sales"
 ],
 "saving": [
  "income",
  "deposit",
  "interest"
 ],
 "purchase": [
  "cost",
  "stock",
  "sales"
 ],
 "sales": [
  "profit",
  "cost",
  "purchase"
 ],
 "cost": [
  "purchase",
  "profit",
  "stock"
 ],
 "profit": [
  "sales",
  "cost",
  "stock"
 ],
 "stock": [
  "purchase",
  "supply",
  "demand"
 ],
 "deposit": [
  "saving",
  "interest",
  "spending"
 ],
 "interest": [
  "deposit",
  "simple",
  "compound"
 ],
 "simple": [
  "interest",
  "compound",
  "repayment"
 ],
 "compound": [
  "interest",
  "simple",
  "saving"
 ],
 "repayment": [
  "interest",
  "simple",
  "budget"
 ],
 "tax": [
  "revenue",
  "public",
  "allocation"
 ],
 "public": [
  "tax",
  "allocation",
  "revenue"
 ],
 "revenue": [
  "tax",
  "allocation",
  "carry"
 ],
 "allocation": [
  "revenue",
  "public",
  "carry"
 ],
 "carry": [
  "allocation",
  "budget",
  "revenue"
 ],
 "production": [
  "logistics",
  "supply",
  "stock"
 ],
 "logistics": [
  "production",
  "supply",
  "prices"
 ],
 "supply": [
  "production",
  "demand",
  "logistics"
 ],
 "demand": [
  "supply",
  "prices",
  "sales"
 ],
 "prices": [
  "supply",
  "demand",
  "exchange"
 ],
 "import": [
  "exchange",
  "logistics",
  "trade-balance"
 ],
 "export": [
  "exchange",
  "sales",
  "trade-balance"
 ],
 "exchange": [
  "weak-yen",
  "import",
  "export"
 ],
 "weak-yen": [
  "exchange",
  "import",
  "export"
 ],
 "trade-balance": [
  "export",
  "import",
  "exchange"
 ]
}).map(([id,links])=>[id,Object.freeze(links)])));
export const relatedTerms=id=>Object.hasOwn(RELATED,id)?RELATED[id]:[];

// Same first-day stationery model as the existing shop game.
// Fixed price 6C and fee 4C; up to 7 notebooks sold; initial cash 60C.
const day=qty=>shopReplay('stationery',[{qty,price:6}]).rows[0];
const atPrice=price=>shopReplay('stationery',[{qty:10,price}]).rows[0];
const purchases=[4,7,10,12].map(v=>({id:v,label:v+'冊'}));
const prices=[3,5,6,8].map(v=>({id:v,label:v+' C'}));
const shopExamples={
 purchase:{prompt:'1冊3Cのノートを何冊仕入れる？ 先に払う代金と、仕入れた数を比べよう。',control:'仕入れる冊数',values:purchases,initial:10,fixed:'初日の文房具店・1冊3C・開店前・仕入れ前の現金60C',labels:['仕入れ代金','仕入れ直後の現金'],calc:v=>[day(v).purchase,60-day(v).purchase],formula:v=>v+'冊 × 3C ＝ '+day(v).purchase+' C。60 − '+day(v).purchase+' ＝ '+(60-day(v).purchase)+' C'},
 sales:{prompt:'売値を変えると売れる数と売上はどう変わる？',control:'ノート1冊の売値',values:prices,initial:6,fixed:'初日・仕入れ10冊・原価3C・店の費用4C。希望数は架空の需要モデルで変化する。',labels:['売れた数','売上'],units:['冊','C'],calc:v=>[atPrice(v).sold,atPrice(v).sales],formula:v=>atPrice(v).sold+'冊 × '+v+'C ＝ '+atPrice(v).sales+' C'},
 cost:{prompt:'仕入れた数を変え、売れた分と残った品の原価を分けよう。',control:'仕入れる冊数',values:purchases,initial:10,fixed:'初日・原価1冊3C・売値6C・最大7冊の購入希望',labels:['仕入れ代金','売れた分の原価','在庫の原価'],calc:v=>[day(v).purchase,day(v).cogs,day(v).stockValue],formula:v=>day(v).purchase+' ＝ '+day(v).cogs+' ＋ '+day(v).stockValue+' C（仕入れ代金＝売れた分の原価＋在庫の原価）'},
 profit:{prompt:'同じ10冊を仕入れて売値を変える。売上と利益はいつも同じ動きをする？',control:'ノート1冊の売値',values:prices,initial:6,fixed:'初日・仕入れ10冊・原価3C・店の費用4C。売れる数は架空の需要モデルで変化する。',labels:['売上','売れた分の原価','店の費用','利益'],calc:v=>[atPrice(v).sales,atPrice(v).cogs,atPrice(v).fee,atPrice(v).profit],formula:v=>atPrice(v).sales+' − '+atPrice(v).cogs+' − '+atPrice(v).fee+' ＝ '+atPrice(v).profit+' C'},
 stock:{prompt:'仕入れる冊数を変えて、売れた数と棚に残る在庫を比べよう。',control:'仕入れる冊数',values:purchases,initial:10,fixed:'初日・仕入れ前の在庫0冊・売値6C・最大7冊の購入希望',labels:['仕入れた数','売れた数','残った在庫','在庫の原価'],units:['冊','冊','冊','C'],calc:v=>[v,day(v).sold,day(v).stock,day(v).stockValue],formula:v=>v+' − '+day(v).sold+' ＝ '+day(v).stock+' 冊。'+day(v).stock+'冊 × 3C ＝ '+day(v).stockValue+' C'}
};

// Bank examples reuse the existing integer-hundredths model for interest and loan.
const rates=[0,2,5,10].map(v=>({id:v,label:v+'%'}));
const years=[1,2,5,10].map(v=>({id:v,label:v+'年'}));
const cfmt=n=>(n/100).toLocaleString('ja-JP',{maximumFractionDigits:2});
const interestYearTable=v=>{const r=bankInterest(100,5,v);return {caption:'毎年の残高・利息（C）',columns:['年','単利の利息','単利残高','複利の利息','複利残高'],rows:[['開始','—','100','—','100'],...r.rows.map(row=>[row.year+'年',cfmt(row.simpleInterest),cfmt(row.simple),cfmt(row.compoundInterest),cfmt(row.compound)])]};};
const loanTable=v=>{const r=bankLoan(100,v,4);return {caption:'返済の内訳（C）',columns:['年','元金返済','利息','支払額','残元金'],rows:r.rows.map(row=>[row.year+'年',cfmt(row.principalPaid),cfmt(row.interest),cfmt(row.payment),cfmt(row.remaining)])};};
const bankExamples={
 deposit:{prompt:'財布に30C、預金は0C。銀行に預ける額を変えて、財布と預金を合わせた合計を見よう。',control:'預ける金額',values:[0,5,10,20].map(v=>({id:v,label:v+' C'})),initial:10,fixed:'財布30C・預金0C・収入、支出、利息、手数料なし',labels:['財布に残るお金','預金','財布と預金の合計'],calc:v=>[30-v,v,30],formula:v=>'30 − '+v+' ＝ '+(30-v)+' C。'+(30-v)+' ＋ '+v+' ＝ 30 C'},
 interest:{prompt:'100Cを1年間預ける架空の条件。年率を変えて、利息と残高を比べよう。',control:'架空の年率',values:rates,initial:5,fixed:'元金100C・1年間・追加入金なし・税・手数料なし',labels:['元金','1年分の利息','1年後の残高'],calc:v=>{const r=bankInterest(100,v,1);return [100,(r.simple-r.initial)/100,r.simple/100];},formula:v=>'100 C × '+v+'% ＝ '+cfmt(bankInterest(100,v,1).simple-10000)+' C（利息）'},
 simple:{prompt:'元金100Cを、架空の年率5%で預けた場合。単利では何年たっても毎年の利息は5C。期間を変えて確かめよう。',control:'預ける期間',values:years,initial:5,fixed:'元金100C・年率5%・追加入金、税、手数料なし',labels:['元金','利息の合計（単利）','単利の残高'],calc:v=>{const r=bankInterest(100,5,v);return [100,(r.simple-r.initial)/100,r.simple/100];},formula:v=>'100 ＋ 5 × '+v+' ＝ '+cfmt(bankInterest(100,5,v).simple)+' C',table:interestYearTable},
 compound:{prompt:'単利と複利の残高は、同じ元金・同じ年率でもどう違う？ 期間を選んで、毎年の利息の基準を確かめよう。',control:'預ける期間',values:years,initial:5,fixed:'元金100C・年率5%・追加入金、税、手数料なし・毎年0.01C未満切捨て',labels:['単利の残高','複利の残高','残高の差'],calc:v=>{const r=bankInterest(100,5,v);return [r.simple/100,r.compound/100,r.difference/100];},formula:v=>{const r=bankInterest(100,5,v);return cfmt(r.compound)+' − '+cfmt(r.simple)+' ＝ '+cfmt(r.difference)+' C（残高の差）';},table:interestYearTable},
 repayment:{prompt:'100Cを4年で元金均等返済する架空の条件。年率を変えて、元金と利息、支払う総額を比べよう。',control:'架空の年率',values:rates,initial:5,fixed:'借入元金100C・4回の年末返済・元金均等・毎年0.01C未満切捨て・手数料なし',labels:['元金返済の合計','利息の合計','支払総額','初回返済後の元金'],calc:v=>{const r=bankLoan(100,v,4);return [100,r.totalInterest/100,r.totalPaid/100,r.rows[0].remaining/100];},formula:v=>{const r=bankLoan(100,v,4);return '100 ＋ '+cfmt(r.totalInterest)+' ＝ '+cfmt(r.totalPaid)+' C（総支払額）';},table:loanTable}
};

// Municipal budget examples reuse the existing first-year model.
// Base 200C, opening cash 20C, external support 20C, basic cost 24C.
const civicRates=[5,10,15].map(v=>({id:v,label:v+'%'}));
const cityKeys=MAYOR_SERVICES.map(s=>s.id);
const cityPlan=(rate,values)=>({rate,allocations:Object.fromEntries(cityKeys.map((id,i)=>[id,values[i]]))});
const noAllocation=[0,0,0,0,0];
const cityRow=(rate,values=noAllocation)=>mayorReplay('everyday',[cityPlan(rate,values)]).rows[0];
const focusPlans=[[8,0,0,0,0],[0,8,0,0,0],[0,0,8,0,0],[0,0,0,8,0]];
const budgetPlans=[[4,4,4,4,4],[8,8,4,0,4],[4,0,8,8,4],[8,8,8,8,4]];
const carryPlans={0:[0,0,0,0,0],12:[4,4,4,0,0],24:[4,4,8,4,4],36:[8,8,8,8,4]};
const gapTotal=r=>Object.values(r.gap).reduce((a,b)=>a+b,0);
const serviceTable=r=>({caption:'追加要望と予算配分（C）・基礎費は別',columns:['サービス','追加要望','配分','未充足額'],rows:MAYOR_SERVICES.map(s=>[s.name,String(r.requests[s.id]),String(r.allocations[s.id]),String(r.gap[s.id])])});
const nextYear=v=>mayorReplay('everyday',[cityPlan(10,carryPlans[v]),cityPlan(10,noAllocation)]).rows;
const carryTable=v=>({caption:'年ごとの追加予算（C）・2年目の配分は未設定（0Cで試算）',columns:['年','年初資金','税収','支援','基礎費','追加予算'],rows:nextYear(v).map(r=>[r.year+'年目',String(r.opening),String(r.tax),String(r.grant),String(r.basic),String(r.available)])});
const cityExamples={
 tax:{prompt:'架空の課税対象200Cに対して税率を変えよう。納める税額と納税する側に残る額はどう変わる？',control:'模型の税率',values:civicRates,initial:10,fixed:'1年目・課税対象200C・税の種類は単純化した模型',labels:['課税対象の額','税額','納税側に残る額'],calc:v=>{const r=cityRow(v);return [r.base,r.tax,r.taxpayerRemaining];},formula:v=>'200 × '+v+'% ＝ '+cityRow(v).tax+' C（税額）'},
 public:{prompt:'学校、医療、道路、水の設備のうち一つに追加で8Cを配分する。基礎サービス費はどの案でも確保しているよ。誰のどんな要望に応えるか、考えよう。',control:'追加で8Cを配分する先',values:MAYOR_SERVICES.slice(0,4).map((s,i)=>({id:i,label:s.name})),initial:0,fixed:'1年目・模型税率10%・基礎費24C・追加予算36C・ほかの追加配分0C',labels:['基礎サービス費','追加配分','追加要望の未充足額','翌年への残額'],calc:v=>{const r=cityRow(10,focusPlans[v]);return [r.basic,r.extra,gapTotal(r),r.closing];},formula:v=>{const r=cityRow(10,focusPlans[v]);return r.available+' − '+r.extra+' ＝ '+r.closing+' C（翌年への残額）';},table:v=>serviceTable(cityRow(10,focusPlans[v]))},
 revenue:{prompt:'税収は行政の収入の一部。税率を変えて、税収と外部支援、収入の合計を比べよう。',control:'模型の税率',values:civicRates,initial:10,fixed:'1年目・課税対象200C・外部支援20C・年初資金は収入に含めない',labels:['税収','外部からの支援','この年の収入合計'],calc:v=>{const r=cityRow(v);return [r.tax,r.grant,r.revenue];},formula:v=>{const r=cityRow(v);return r.tax+' ＋ '+r.grant+' ＝ '+r.revenue+' C（この年の収入）';}},
 allocation:{prompt:'同じ追加予算36Cを、どのサービスにどう配分する？ それぞれの案で満たせない要望と翌年の備えを比較しよう。',control:'追加予算の配分案',values:[{id:0,label:'幅広く配分'},{id:1,label:'学校・医療を厚く'},{id:2,label:'道路・水を厚く'},{id:3,label:'追加要望の全額'}],initial:0,fixed:'1年目・模型税率10%・基礎費24Cを確保・追加予算36C',labels:['追加予算','追加配分合計','追加要望の未充足額','翌年への残額'],calc:v=>{const r=cityRow(10,budgetPlans[v]);return [r.available,r.extra,gapTotal(r),r.closing];},formula:v=>{const r=cityRow(10,budgetPlans[v]);return r.available+' − '+r.extra+' ＝ '+r.closing+' C（翌年への残額）';},table:v=>serviceTable(cityRow(10,budgetPlans[v]))},
 carry:{prompt:'1年目に使う追加予算を変えたら、翌年の年初資金と追加予算はどう変わる？ 今必要な仕事とのバランスも考えよう。',control:'1年目の追加配分の合計',values:[0,12,24,36].map(v=>({id:v,label:v+' C'})),initial:24,fixed:'1年目の追加予算36C・2年間とも模型税率10%・2年目の税収22C、支援20C、基礎費24C',labels:['1年目の追加配分','2年目の年初資金','2年目の追加予算'],calc:v=>{const [a,b]=nextYear(v);return [a.extra,b.opening,b.available];},formula:v=>{const [a,b]=nextYear(v);return a.available+' − '+a.extra+' ＝ '+b.opening+' C（翌年への残額）';},table:carryTable}
};

const examples={
 ...worldExamples,
 ...supplyExamples,
 ...cityExamples,
 ...shopExamples,
 ...bankExamples,
 budget:{prompt:'パン6Cと水4Cを買う。予算20Cで、追加の品を選んでみよう。',control:'追加する品',values:[{id:0,label:'追加しない'},{id:5,label:'5Cのシール'},{id:7,label:'7Cのお菓子'}],initial:0,fixed:'予算20C・パン6C・水4C',labels:['買い物の合計','残るお金'],calc:v=>[10+v,20-10-v],formula:v=>'20 − (6 ＋ 4 ＋ '+v+') ＝ '+(10-v)+' C'},
 income:{prompt:'財布に40C。入ってくるお金の額を変えると、支出前の財布はいくら？',control:'入ってくるお金',values:[10,20,30].map(v=>({id:v,label:v+' C'})),initial:20,fixed:'最初の財布40C・支出なし',labels:['最初の財布','収入','支出前の財布'],calc:v=>[40,v,40+v],formula:v=>'40 ＋ '+v+' ＝ '+(40+v)+' C'},
 spending:{prompt:'財布に30C。使う額によって残るお金がどう変わるか比べよう。',control:'使うお金',values:[4,8,12].map(v=>({id:v,label:v+' C'})),initial:8,fixed:'最初の財布30C・収入なし',labels:['支出','残るお金'],calc:v=>[v,30-v],formula:v=>'30 − '+v+' ＝ '+(30-v)+' C'},
 change:{prompt:'代金6C。出すお金の額を変えて、おつりを確かめよう。',control:'レジで出すお金',values:[6,10,20].map(v=>({id:v,label:v+' C'})),initial:10,fixed:'代金6C',labels:['出すお金','代金','おつり'],calc:v=>[v,6,v-6],formula:v=>v+' − 6 ＝ '+(v-6)+' C'},
 saving:{prompt:'毎月5Cずつ残せるとき、期間を変えると合計はいくら？',control:'残す期間',values:[1,2,3,4].map(v=>({id:v,label:v+'か月'})),initial:4,fixed:'毎月5C・利息なし・最初の貯蓄0C',labels:['貯蓄の合計'],calc:v=>[5*v],formula:v=>'5 × '+v+' ＝ '+5*v+' C'}
};
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
export const VISUAL_EXAMPLES=freeze(Object.fromEntries(Object.entries(examples).map(([id,{calc,formula,table,diagram,...data}])=>[id,data])));
export function visualResult(id,value){
 const e=Object.hasOwn(examples,id)?examples[id]:null;if(!e||!e.values.some(x=>x.id===value))return null;
 return {metrics:e.calc(value).map((amount,i)=>({label:e.labels[i],amount,unit:e.units?.[i]||'C'})),formula:e.formula(value),...(e.table?{table:e.table(value)}:{}),...(e.diagram?{diagram:e.diagram(value)}:{})};
}
