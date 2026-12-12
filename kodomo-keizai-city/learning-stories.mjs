// RC73–74: four developmental bands, eight chapters, existing deterministic engines.
import {marketCalc} from './shopping.mjs';
import {shopReplay} from './shop.mjs';
import {cycleDefault,cycleReplay} from './cycle.mjs';
import {mayorReplay,MAYOR_SERVICES} from './mayor.mjs';
import {compareDemo} from './teacher-model.mjs';
const metric=(label,value,unit='C')=>({label,value,unit});
const choice=(id,label)=>({id,label});
const numberChoices=(...values)=>values.map(n=>choice(String(n),String(n)+'C'));
const bands=[
 {id:'lower',label:'小1・2',title:'おつかい探検隊',art:'interior-market',goal:'必要な品と残すお金を考える。',chapters:['first-change','next-shopping']},
 {id:'middle',label:'小3・4',title:'お店の仕事を調べよう',art:'interior-store',goal:'商品の価格と売上・利益を比べる。',chapters:['two-shops','shop-profit']},
 {id:'upper',label:'小5・6',title:'みんなの街を支えよう',art:'interior-mayor',goal:'生産・配送・公共サービスのつながりを説明する。',chapters:['delivery','public-budget']},
 {id:'advanced',label:'中学・高校',title:'経済の変化を読み解こう',art:'trade-port',goal:'金融と外国為替を条件をそろえて比較する。',chapters:['interest','exchange']}
];
export const STORY_BANDS=Object.freeze(bands.map(b=>Object.freeze({...b,chapters:Object.freeze(b.chapters)})));
const chapters=[
 {id:'first-change',title:'はじめてのおつかい',art:'products/bread',context:'20Cを持って、水4Cとパン6Cを1つずつ買います。',question:'20Cを出したら、おつりは？',choices:numberChoices(6,10,14),activity:'index.html?worksheet=S09-W01',activityLabel:'コインで買い物を試す',prompt:'代金と出したお金の違いを式で説明しよう。',calculate(){const r=marketCalc('first',{water:1,bread:1});return {answer:String(20-r.total),metrics:[metric('出したお金',20),metric('代金',r.total),metric('おつり',20-r.total)],explanation:'水4C＋パン6C＝10C。20Cから10Cを引くと、おつりは10Cです。'};}},
 {id:'next-shopping',title:'明日のために残そう',art:'products/cookie',context:'20Cから水4C、パン6C、クッキー7Cを買うことにしました。次のために3Cを残したいです。',question:'全部買ったあと、何C残る？',choices:numberChoices(0,3,7),activity:'index.html?worksheet=S09-W01',activityLabel:'買う品を選び直してみる',prompt:'クッキーを買わないといくら残る？ 必要な品とほしい品を話し合おう。',calculate(){const r=marketCalc('first',{water:1,bread:1,cookie:1});return {answer:String(r.remaining),metrics:[metric('予算',20),metric('代金',r.total),metric('残るお金',r.remaining)],explanation:'4＋6＋7＝17C。20−17＝3C。残す目安をちょうど満たしています。必要かどうかは場面で変わります。'};}},
 {id:'two-shops',title:'二つのお店をくらべる',art:'products/notebook',context:'ノート1冊とえんぴつ2本を買います。A店はノート14C・えんぴつ5C、B店はノート11C・えんぴつ4C。',question:'B店でそろえると、A店より何C少なくなる？',choices:numberChoices(3,5,7),activity:'teacher.html?topic=market',activityLabel:'値段が変わる別の例を比べる',prompt:'品物の質や必要な量が同じとは限らない。値段以外に何を確かめる？',calculate(){const a=marketCalc('compare',{'notebook-a':1,'pencil-a':2}),b=marketCalc('compare',{'notebook-b':1,'pencil-b':2});return {answer:String(a.total-b.total),metrics:[metric('A店の代金',a.total),metric('B店の代金',b.total),metric('代金の差',a.total-b.total)],explanation:'同じ商品と個数で比べると、A店24C、B店19C。差は5Cです。'};}},
 {id:'shop-profit',title:'売上と利益は同じ？',art:'interior-store',context:'ノート6冊を1冊3Cで仕入れ、1冊6Cで全部売りました。今日の店の費用は4Cです。',question:'今日の利益はいくら？',choices:numberChoices(14,18,36),activity:'index.html?worksheet=S09-W03',activityLabel:'自分でお店を経営する',prompt:'売れ残りがあったら、仕入れの支払額と売れた品の原価はどう違う？',calculate(){const r=shopReplay('stationery',[{qty:6,price:6}]).rows[0];return {answer:String(r.profit),metrics:[metric('売上',r.sales),metric('売れた品の原価',r.cogs),metric('店の費用',r.fee),metric('利益',r.profit)],explanation:'売上36Cから、売れた品の原価18Cと店の費用4Cを引くと14Cです。'};}},
 {id:'delivery',title:'道路が混雑した日',art:'trade-port',context:'300Cの街の3日目。前の2日間と計画は同じですが、配送上限が8袋から3袋に減り、運賃が1Cから2Cになりました。',question:'いつもの計画で、お店に届くお米は何袋？',choices:[3,6,8].map(n=>choice(String(n),n+'袋')),activity:'city-lab.html?mode=event',activityLabel:'配送イベントを調べる',prompt:'配送予定を増やすだけで届く量は増える？ 在庫が役立つ場合も説明しよう。',calculate(){const plans=Array.from({length:3},cycleDefault),a=cycleReplay('normal',plans).days[2],b=cycleReplay('transport',plans).days[2];return {answer:String(b.shipped),metrics:[metric('通常の配送',a.shipped,'袋'),metric('混雑時の配送',b.shipped,'袋'),metric('工場の残り',b.stock.packed,'袋'),metric('1袋の運賃',b.freight)],explanation:'いつもの配送は6袋。この日は配送上限が3袋のため、予定が6袋でも届くのは3袋です。前の在庫があれば購入できる数も変わります。'};}},
 {id:'public-budget',title:'街のためのお金を配ろう',art:'interior-mayor',context:'追加予算36C。学校8C、医療8C、道路4C、水・防災0C、図書館4Cに配ります。基礎サービス費は先に確保済みです。',question:'翌年に残る追加予算は？',choices:numberChoices(8,12,24),activity:'index.html?worksheet=S09-W05',activityLabel:'市役所の予算会議を体験',prompt:'配分しなかった要望にも理由がある。違う住民の立場から案を考えよう。',calculate(){const allocations=Object.fromEntries(MAYOR_SERVICES.map((s,i)=>[s.id,[8,8,4,0,4][i]])),r=mayorReplay('everyday',[{rate:10,allocations}]).rows[0];return {answer:String(r.closing),metrics:[metric('追加予算',r.available),metric('配分した金額',r.extra),metric('翌年への繰越',r.closing)],explanation:'配分合計は24C。36−24＝12Cが翌年へ残ります。水・防災の基礎サービスまでなくなるという意味ではありません。'};}},
 {id:'interest',title:'利息のつき方を比べよう',art:'interior-bank',context:'元金100C、架空の年率5%、5年間。単利と複利を比べます。利息は毎年0.01C未満切捨て。',question:'5年後、どちらの残高が大きい？',choices:[choice('simple','単利'),choice('compound','複利'),choice('same','同じ')],activity:'teacher.html?topic=interest',activityLabel:'年数を変えて比べる',prompt:'複利では何に利息がつく？ 実際の金融商品は税や条件が異なる点も説明しよう。',calculate(){const r=compareDemo('interest','5').selected.metrics;return {answer:r[1].value>r[0].value?'compound':r[1].value<r[0].value?'simple':'same',metrics:r,explanation:'単利は元金に、複利は元金とそれまでの利息にも利息がつくため、この架空条件では複利の残高が大きくなります。'};}},
 {id:'exchange',title:'外国のお金の値段が変わる',art:'trade-port',context:'架空通貨Fで1個8Fの商品を5個輸入。国内運賃は1個200円で一定。1F＝120円から150円に変わりました。',question:'輸入の支払総額はどう変わる？',choices:[choice('less','少なくなる'),choice('same','同じ'),choice('more','多くなる')],activity:'teacher.html?topic=trade',activityLabel:'輸入と輸出を比べる',prompt:'輸出側の受取代金はどう変わる？ 受取代金と利益は同じではない理由は？',calculate(){const r=compareDemo('trade','150'),a=r.baseline.metrics[0].value,b=r.selected.metrics[0].value;return {answer:b>a?'more':b<a?'less':'same',metrics:[metric('基準の支払総額',a,'円'),metric('変更後の支払総額',b,'円'),metric('差',b-a,'円')],explanation:'同じ40Fを払うための円が増えます。運賃が同じなら、円で支払う輸入代金は増えます。'};}}
];
export const STORY_CHAPTERS=Object.freeze(chapters.map(({calculate,...c})=>Object.freeze({...c,choices:Object.freeze(c.choices.map(Object.freeze))})));
export const getBand=id=>STORY_BANDS.find(b=>b.id===id);
export const getChapter=id=>STORY_CHAPTERS.find(c=>c.id===id);
export function bandForGrade(grade){if(['p1','p2'].includes(grade))return 'lower';if(['p3','p4'].includes(grade))return 'middle';if(['p5','p6'].includes(grade))return 'upper';if(['j1','j2','j3','high'].includes(grade))return 'advanced';return null;}
export function storyRoute(search=''){const p=new URLSearchParams(search),band=p.getAll('band'),grade=p.getAll('grade'),mode=p.getAll('mode');return {teacher:mode.length===1&&mode[0]==='teacher',band:band.length===1&&getBand(band[0])?band[0]:band.length===0&&grade.length===1?bandForGrade(grade[0]):null};}
export function storyResult(id){const c=chapters.find(c=>c.id===id);if(!c)throw Error('不明な学習ストーリー');const result=c.calculate();if(!c.choices.some(x=>x.id===result.answer)||!result.metrics.every(x=>Number.isFinite(x.value)))throw Error('結果の不整合');return result;}
export function storyFresh(id){if(!getBand(id))throw Error('不明な学年');return {band:id,index:0,prediction:null,revealed:false,answers:[]};}
export function currentChapter(state){return getChapter(getBand(state.band)?.chapters[state.index]);}
export function storyPredict(s,id){const c=currentChapter(s);return !s.revealed&&c?.choices.some(x=>x.id===id)?{...s,prediction:id}:null;}
export function storyReveal(s){const c=currentChapter(s);return !s.revealed&&c?.choices.some(x=>x.id===s.prediction)?{...s,revealed:true,answers:[...s.answers,{id:c.id,prediction:s.prediction}]}:null;}
export function storyNext(s){return s.revealed&&currentChapter(s)?{...s,index:s.index+1,prediction:null,revealed:false}:null;}
export const CLASSROOM_STEPS=Object.freeze([
 {minutes:5,label:'導入',activity:'今日の問いを読み、身近な経験を話す。'},
 {minutes:10,label:'予想',activity:'二つの章のうち今日扱う問いを選び、数字や理由を予想する。'},
 {minutes:15,label:'体験・比較',activity:'結果を見せ、関連するアプリで条件を変えて試す。'},
 {minutes:10,label:'対話',activity:'違う案を比較し、根拠となる数字と条件を説明する。'},
 {minutes:5,label:'振り返り',activity:'今日わかったことと、次に変えてみたい条件を書く。'}
].map(Object.freeze));
