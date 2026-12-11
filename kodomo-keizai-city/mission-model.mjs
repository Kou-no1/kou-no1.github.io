// RC16: four role-based comparisons using canonical fictional models. No storage or scoring.
import {marketCalc,getMarket} from './shopping.mjs';
import {shopReplay} from './shop.mjs';
import {mayorReplay,MAYOR_SERVICES,MAYOR_RATES} from './mayor.mjs';
import {cycleReplay,cycleDefault,CYCLE_DAYS,CYCLE_SCENARIOS} from './cycle.mjs';
import {GRADES} from './core.mjs';
const option=(id,label,desc)=>({id,label,desc});
const metric=(id,label,value,unit)=>({id,label,value,unit});
const familyPlans={needed:{water:1,bread:1},sticker:{water:1,bread:1,sticker:1},cookie:{water:1,bread:1,cookie:1},both:{water:1,bread:1,sticker:1,cookie:1}};
const storePlans=Object.fromEntries([4,7,10].flatMap(qty=>[5,6,8].map(price=>[qty+'-'+price,{qty,price}])));
const cityPlans={wide:[4,4,4,4,4],school:[8,8,0,0,0],roads:[4,0,8,8,4]};
const cyclePlans={normal:()=>Array.from({length:CYCLE_DAYS},()=>cycleDefault()),stock:()=>Array.from({length:CYCLE_DAYS},(_,i)=>({...cycleDefault(),...(i<2?{produce:8,process:8,order:8}:{})})),price:()=>Array.from({length:CYCLE_DAYS},()=>({...cycleDefault(),price:6}))};
const planNames={needed:'水とパンだけ',sticker:'シールも買う',cookie:'クッキーも買う',both:'両方も買いたい',wide:'5分野へ4Cずつ',school:'学校・医療に8Cずつ',roads:'道路・水に8C、学校・文化に4C'};
const priority=(id,label,prompt)=>({id,label,prompt});
const scenarios=[
 {id:'family',title:'20コインでおつかい作戦',role:'住民',grades:['p1','p2'],band:'小1・2の目安',art:'interior-market.webp',
 intro:'水とパンを買って、残すお金も考えよう。どの買い方が自分の目的に合うかな？',
 fixed:'架空の20C。水4C、パン6Cが必要。シール5C、クッキー7C。次のために3Cは残したい。',
 environments:[option('first','20Cの買い物','同じ予算・値段')],initialEnv:'first',
 plans:Object.keys(familyPlans).map(id=>option(id,planNames[id],id==='both'?'予算内かどうかも確かめよう。':'水とパンはどちらも選ぶ。')),initialA:'needed',initialB:'sticker',
 priorities:[priority('reserve','残すお金','何C残る？ 3Cは残せる？'),priority('needs','必要なもの','必要なものはそろった？ 予算を超えていない？'),priority('optional','ほしいもの','何を選び、何を次に回す？')],
 worksheet:'S09-W01',term:'budget',map:null,
 limit:'両方を追加する案は予算超過の計算例であり、実際に購入できません。家庭の事情や子どもの能力を評価しません。',
 run:(e,id)=>{const r=marketCalc(e,familyPlans[id]),m=getMarket(e);return {metrics:[metric('total','使う予定のお金',r.total,'C'),metric('remaining','残るお金（試算）',r.remaining,'C'),metric('needs','足りない必要な品',r.needs.reduce((n,x)=>n+x.missing,0),'個'),metric('reserve-gap','予備のお金の不足',Math.max(0,m.reserve-r.remaining),'C')],note:r.affordable?(r.reserveMet?'予算内で、予備のお金も残せる案です。':'予算内ですが、予備のお金が不足します。'):'予算を超えるため、この案のままでは購入できません。',valid:r.affordable,details:{caption:'かごに入れる予定の品',columns:['品物','個数','代金（C）'],rows:r.lines.map(x=>[{water:'水',bread:'パン',sticker:'シール',cookie:'クッキー'}[x.id],String(x.quantity),String(x.subtotal)])}};}
 },
 {id:'store',title:'文房具屋さんの開店会議',role:'店長',grades:['p3','p4'],band:'小3・4の目安',art:'interior-store.webp',
 intro:'ノートを仕入れて売ろう。お客さんの希望・在庫・利益をいっしょに考える店長会議。',
 fixed:'文房具屋の初日。現金60C、ノートの原価3C、店の費用4C、最初の在庫0冊。希望数は架空の価格別モデル（6Cで7冊）。',
 environments:[option('stationery','初日の文房具屋','同じ原価・費用')],initialEnv:'stationery',
 plans:Object.entries(storePlans).map(([id,p])=>option(id,p.qty+'冊・売値'+p.price+'C','1冊'+p.price+'Cで販売')),initialA:'4-6',initialB:'10-6',
 priorities:[priority('customers','お客さんの希望','買えなかった希望の数と売れ残りを比べよう。'),priority('business','店を続ける費用','売上から原価と店の費用を引くと何C？'),priority('stock','在庫と現金','現金と在庫の原価を区別して考えよう。')],
 worksheet:'S09-W03',term:'profit',map:null,
 limit:'初日だけの模型。売れ行きや実際の商売の収益を予測しません。利益だけで選択の優劣を判定しません。',
 run:(e,id)=>{const r=shopReplay(e,[storePlans[id]]).rows[0];return {metrics:[metric('sold','売れた数',r.sold,'冊'),metric('unmet','満たされなかった希望',r.unmet,'冊'),metric('stock','店に残る在庫',r.stock,'冊'),metric('sales','売上',r.sales,'C'),metric('profit','利益',r.profit,'C'),metric('cash','店の現金残高',r.cash,'C')],note:'売上 '+r.sales+'C − 売れた品の原価 '+r.cogs+'C − 店の費用 '+r.fee+'C ＝ 利益 '+r.profit+'C。',valid:true,details:{caption:'仕入れと販売の帳簿',columns:['項目','金額（C）'],rows:[['仕入れ代金',String(r.purchase)],['売れた品の原価',String(r.cogs)],['在庫の原価',String(r.stockValue)],['店の費用',String(r.fee)]]}};}
 },
 {id:'city',title:'みんなの街の予算会議',role:'市長・住民',grades:['p5','p6'],band:'小5・6の目安',art:'interior-mayor.webp',
 intro:'限られた予算でどんなサービスに追加配分する？ 住民ごとの要望と翌年への備えを比べよう。',
 fixed:'いつもの街の1年目。課税対象200C、年初20C、外部支援20C、基礎サービス費24C。追加要望は学校・医療・道路・水各8C、文化4C。',
 environments:MAYOR_RATES.map(v=>option(String(v),'税率'+v+'%','両案に同じ税率を使う')),initialEnv:'10',
 plans:Object.entries(cityPlans).map(([id,a])=>option(id,planNames[id],'追加配分の合計 '+a.reduce((n,v)=>n+v,0)+'C')),initialA:'wide',initialB:'roads',
 priorities:[priority('education','学校・医療','その分野への配分と、他の分野の未充足額を見よう。'),priority('roads','道路・水の設備','その分野にどれだけ配分し、残る要望は何C？'),priority('future','翌年への備え','今日の要望と翌年に残せる額を比べよう。')],
 worksheet:'S09-W05',term:'allocation',map:'tax',
 limit:'実際の税制・自治体の予算手続ではありません。市長だけで予算を決めるわけではなく、住民の意見や議会の議決が重要です。',
 run:(e,id)=>{const allocation=Object.fromEntries(MAYOR_SERVICES.map((s,i)=>[s.id,cityPlans[id][i]])),r=mayorReplay('everyday',[{rate:Number(e),allocations:allocation}]).rows[0];return {metrics:[metric('tax','税収',r.tax,'C'),metric('available','追加予算',r.available,'C'),metric('extra','追加配分',r.extra,'C'),metric('unfunded','追加要望の未充足額',Object.values(r.gap).reduce((n,v)=>n+v,0),'C'),metric('remaining','翌年への残額',r.closing,'C')],note:'基礎サービス費24Cは両案とも確保。追加配分だけを比べています。',valid:true,details:{caption:'分野ごとの追加要望と配分',columns:['分野','要望（C）','配分（C）','未充足（C）'],rows:MAYOR_SERVICES.map(s=>[s.name,String(r.requests[s.id]),String(r.allocations[s.id]),String(r.gap[s.id])])}};}
 },
 {id:'cycle',title:'5日間の街・総合対策会議',role:'街の経済チーム',grades:['j1','j2','j3','high'],band:'中学・高校の目安',art:'city-map.webp',
 intro:'生産・物流・販売・家計・税・銀行をつなぐ街。収穫や配送の制約があるときに2案を比較しよう。',
 fixed:'7勘定の現金合計300C。最初の在庫0。全案で希望4袋、税率10%、公共サービス4C、預金移動0Cの計画。各日、在庫・支払可能額・供給や配送上限により実行数が制約される。',
 environments:CYCLE_SCENARIOS.map(s=>option(s.id,s.name,s.desc)),initialEnv:'harvest',
 plans:[option('normal','いつもの計画','生産・加工・配送を各6袋、価格8C'),option('stock','最初の2日で多めに準備','最初の2日間の生産・加工・配送を各8袋に'),option('price','5日とも売値を6Cにする','各6袋の予定は同じ、価格だけ6Cに')],initialA:'normal',initialB:'stock',
 priorities:[priority('needs','必要な品を届ける','5日間の不足の合計と、どの日で差が出たかを見よう。'),priority('household','家計の余裕','家計の現金だけでなく、購入できた品も比べよう。'),priority('city','街全体を支える','税・公共サービス・在庫・現金の移動を比べよう。')],
 worksheet:'S09-W07',term:'supply',map:'delivery',
 limit:'すべて既存300C循環モデルの再計算。5日間の結果で現実の経済や経営を予測しません。利益最大化や富の順位を得点にしません。',
 run:(e,id)=>{const r=cycleReplay(e,cyclePlans[id]()),stock=r.created-r.consumed;return {metrics:[metric('bought','購入できた品の合計',r.consumed,'袋'),metric('missing','必要品の不足合計',r.missing,'袋'),metric('inventory','5日後の在庫',stock,'袋分'),metric('home','家計の現金',r.cash.home,'C'),metric('shop','店の現金',r.cash.shop,'C'),metric('tax','納税の合計',r.days.reduce((n,d)=>n+d.tax,0),'C'),metric('service','公共サービス支出',r.days.reduce((n,d)=>n+d.service,0),'C'),metric('cash','7勘定の現金合計',r.total,'C')],note:'生産累計 '+r.created+'袋分 − 購入累計 '+r.consumed+'袋 ＝ 在庫 '+stock+'袋分。現金の合計は300Cです。',valid:true,details:{caption:'5日間の数量と必要品の不足',columns:['日','生産','配送','購入','不足','在庫'],rows:r.days.map(d=>[d.day+'日目',String(d.produced),String(d.shipped),String(d.bought),String(d.missing),String(d.remaining)])}};}
 }
];
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
const byId=id=>scenarios.find(s=>s.id===id);
export const MISSION_CASES=freeze(scenarios.map(({run,...s})=>s));
export const getMission=id=>MISSION_CASES.find(s=>s.id===id);
export function recommendedMission(grade){return MISSION_CASES.find(s=>s.grades.includes(grade))?.id??'family';}
export function missionSelection(search=''){const p=new URLSearchParams(search),grade=p.get('grade'),explicit=getMission(p.get('case'));const validGrade=GRADES.some(g=>g.id===grade)?grade:'free';return {grade:validGrade,id:explicit?.id??recommendedMission(validGrade)};}
export function missionResult(id,environment,plan){const s=byId(id);if(!s||!s.environments.some(x=>x.id===environment)||!s.plans.some(x=>x.id===plan))return null;return s.run(environment,plan);}
export function missionCompare(id,environment,a,b){const first=missionResult(id,environment,a),second=missionResult(id,environment,b);if(!first||!second)return null;const rows=first.metrics.map((m,i)=>{const n=second.metrics[i];if(n.id!==m.id||n.unit!==m.unit)throw Error('比較の不一致');return {id:m.id,label:m.label,unit:m.unit,a:m.value,b:n.value,delta:n.value-m.value};});return {first,second,rows,samePlan:a===b};}
