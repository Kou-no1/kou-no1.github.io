import {visualCard,visualMenu} from './visual-choice.mjs';
import {LESSONS,GRADES} from './core.mjs';
import {MARKETS,marketRecommendations} from './shopping.mjs';
import {SHOPS,shopRecommended} from './shop.mjs';
import {BANK_COURSES,bankRecommended} from './bank.mjs';
import {MAYOR_SCENARIOS,mayorRecommended} from './mayor.mjs';
import {LOGISTICS_SCENARIOS,logisticsRecommended} from './logistics.mjs';
import {CYCLE_SCENARIOS} from './cycle.mjs';
import {STORY_CASES} from './story.mjs';
import {TRADE_COURSES} from './trade.mjs';
const pictures={
 family:{allowance:'interior-family',shop:'interior-store',budget:'glossary/budget',city:'interior-mayor',prices:'glossary/prices',policy:'glossary/tax'},
 market:{first:'products/bread',stationery:'products/notebook',picnic:'products/rice',compare:'products/pencil',outing:'products/ticket','price-normal':'products/bread','price-high':'glossary/prices',weekly:'glossary/budget'},
 shop:{stationery:'products/notebook',snacks:'products/snacks',garden:'products/garden'},
 bank:{account:'glossary/deposit',interest:'glossary/compound',loan:'glossary/repayment'},
 mayor:{everyday:'city-map',growing:'interior-mayor',repair:'glossary/public'},
 logistics:{normal:'interior-logistics',harvest:'glossary/production',fuel:'glossary/prices',route:'glossary/logistics'},
 cycle:{normal:'city-map',harvest:'glossary/production',transport:'trade-port'},
 story:{'bread-price':'products/bread','empty-shelf':'interior-logistics',afford:'interior-market',tax:'glossary/tax',profit:'glossary/profit',savings:'glossary/compound'},
 trade:{import:'trade-port',export:'trade-airport',division:'trade-factory',balance:'glossary/trade-balance'}
};
const notes={
 family:'<p>100コインを家計・お店・行政・街の外の4つの勘定で移動させる模型です。実際の税率や価格ではありません。</p>',
 market:'<p>すべて架空のコイン。必要な品や残す目安を見て、自由に買い方を考えよう。学年はおすすめの目安です。</p>',
 shop:'<p>仕入れ代と毎日の店の費用を支払い、売れた代金が入ります。売れ残りは翌日へ。商品の劣化は扱いません。需要は売価で変わる架空の模型で、現実の需要予測ではありません。</p>',
 bank:'<p>銀行は預金、送金、貸出などを行います。この模型は貯金・利息・返済の学習用です。実際の金利・契約・金融商品ではありません。</p>',
 mayor:'<p>市長役が予算案を考える架空の模型です。実際には議会の議決や住民の意見も重要です。基礎サービス費を先に確保し、追加配分を選びます。追加配分0でもサービス自体はなくなりません。</p>',
 logistics:'<p>原料1単位を袋1個分とする架空の模型。価格は原料・加工・運賃・上乗せ額の合計です。収穫や配送条件の違いで価格・数量がどう変わるか比較します。現実の価格・需要の予測ではありません。</p>',
 cycle:'<p>7つの勘定に合計300Cの、他の施設とは独立した5日間の模型です。</p>',
 story:'<p>資料を根拠に理由を考える架空の調査です。学年は目安。調査の内容・資料・問題は体験画面で確認できます。</p>',
 trade:'<p>架空の外国通貨Fと円を使う模型。実勢相場、手数料、関税、投資、実際の通貨取引ではありません。外国通貨1Fを買う円が増えると、その通貨に対して円安になります。</p>'
};
const short={
 market:{first:'水・パン',stationery:'文房具',picnic:'2人分',compare:'A店・B店',outing:'交通費',weekly:'1週間','price-normal':'いつもの価格','price-high':'値上がり'},
 bank:{account:'4か月の貯金',interest:'単利・複利',loan:'元金・利息'},
 mayor:{everyday:'予算配分',growing:'人口・税収',repair:'修繕・備え'},
 logistics:{normal:'産地から食卓',harvest:'原料が少ない',fuel:'運賃アップ',route:'運べる量'},
 cycle:{normal:'5日間の街',harvest:'生産が減る',transport:'運べる量が減る'},
 story:{'bread-price':'値段のナゾ','empty-shelf':'品不足のナゾ',afford:'予算のナゾ',tax:'税のナゾ',profit:'利益のナゾ',savings:'利息のナゾ'},
 trade:{import:'輸入',export:'輸出',division:'国際分業',balance:'貿易差額'}
};
const ordered=(items,ids)=>[...items].sort((a,b)=>{const rank=x=>ids.includes(x.id)?ids.indexOf(x.id):ids.length;return rank(a)-rank(b);});
export function visualFacilityMenu(kind,state){
 const grade=state.grade;let items,ids=[],title,key=kind,action=kind+'-start',resume=kind+'-resume';
 switch(kind){
 case 'family':items=LESSONS;key=null;title='おうちで学ぶ';action='lesson';resume='resume';ids=GRADES.find(g=>g.id===grade)?.lessons??[];break;
 case 'market':items=MARKETS;key='shopping';title='買い物通り';ids=marketRecommendations(grade);break;
 case 'shop':items=SHOPS;key='store';title='お店を開こう';ids=[shopRecommended(grade)];break;
 case 'bank':items=BANK_COURSES;title='銀行';ids=[bankRecommended(grade)];break;
 case 'mayor':items=MAYOR_SCENARIOS;title='市役所';ids=[mayorRecommended(grade)];break;
 case 'logistics':items=LOGISTICS_SCENARIOS;title='物流ミッション';ids=[logisticsRecommended(grade)];break;
 case 'cycle':items=CYCLE_SCENARIOS;title='街を動かそう';ids=['normal'];break;
 case 'story':items=STORY_CASES;title='経済調査隊';ids=items.filter(x=>x.grades.includes(grade)).map(x=>x.id);break;
 case 'trade':items=TRADE_COURSES;title='世界経済';ids=items.filter(x=>x.grades.includes(grade)).map(x=>x.id);break;
 default:return '';
 }
 const data=key===null?state:state[key];const list=ordered(items,ids);
 const cards=list.map((x,i)=>({id:x.id,title:x.title??x.name,art:pictures[kind][x.id],detail:kind==='market'?short.market[x.id]+' · '+x.budget+'C':kind==='shop'?'5日間 · '+x.start+'C':short[kind]?.[x.id]??x.topic??'',recommended:i===0&&ids.includes(x.id),tag:x.level??'',done:!!data?.history?.some(e=>kind==='family'?e.input?.lesson===x.id:kind==='market'?e.data?.mission===x.id:kind==='shop'?e.data?.shop===x.id:kind==='bank'?e.data?.mode===x.id:kind==='story'?e.data?.caseId===x.id:kind==='trade'?e.data?.course===x.id:e.data?.scenario===x.id)}));
 return visualMenu({title,action,items:cards,hasDraft:!!data?.draft,resume,note:notes[kind]});
}
export function advancedEntrance(){return '<section class="panel section visual-advanced" aria-labelledby="advanced-title"><h2 id="advanced-title">もっと探検！</h2><div class="visual-choice-grid">'+[
 {action:'cycle-menu',title:'街を動かす',art:'city-map',detail:'5日間の経済体験'},
 {action:'story-menu',title:'経済調査隊',art:'interior-market',detail:'資料からナゾを解く'},
 {action:'trade-menu',title:'世界経済',art:'trade-port',detail:'世界と取引する'}
 ].map(visualCard).join('')+'</div></section>';}
