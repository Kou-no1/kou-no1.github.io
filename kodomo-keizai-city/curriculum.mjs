// App-authored learning routes, not official grade requirements. No new saved state.
import {getMarket} from './shopping.mjs';
import {getShop} from './shop.mjs';
import {getBankCourse} from './bank.mjs';
import {getMayorScenario} from './mayor.mjs';
import {getLogisticsScenario} from './logistics.mjs';
import {getCycleScenario} from './cycle.mjs';
import {getStory} from './story.mjs';
import {getTrade} from './trade.mjs';
import {getLesson} from './core.mjs';
const routes={
 p1:['おかねをつかう','生活の中の金銭・数の基礎（入門）',[['market','first','ひつようなものを えらぼう'],['market','stationery','かいものの おつりを かぞえよう'],['market','picnic','ふたりぶんを かんがえよう'],['story','afford','おかねと かうものを くらべよう']]],
 p2:['買い物の計画','生活・算数への関連学習',[['market','compare','同じ品物の値段をくらべよう'],['market','outing','交通費と残すお金を考えよう'],['market','weekly','1週間の予算を立てよう'],['story','afford','資料から買えない理由を考えよう']]],
 p3:['店と地域の仕事','社会：地域の販売・仕事への関連学習',[['market','compare','お客さんは何を見て選ぶ？'],['shop','stationery','仕入れと売上のしくみを知ろう'],['logistics','normal','品物が店に届くまでを追おう'],['story','empty-shelf','商品が足りない理由を調べよう']]],
 p4:['くらしを支える街','社会：地域の暮らし・公共サービスへの関連学習',[['family','budget','くらしの予算を考えよう'],['shop','snacks','在庫と売れた数をくらべよう'],['mayor','everyday','街を支えるサービスを選ぼう'],['story','tax','図書館の予算を調べよう']]],
 p5:['産業・物流と買い物','社会：食料生産・産業／家庭：金銭と買物への関連学習',[['logistics','normal','産地から消費者まで追おう'],['logistics','harvest','収穫が減ると何が変わる？'],['market','price-high','値上がりした時の買い物を考えよう'],['trade','import','外国からの商品と費用を比べよう']]],
 p6:['家計・政治と税','家庭：計画的な買物／社会：政治の働きへの関連学習',[['family','budget','家計の支出を決めよう'],['mayor','everyday','公共サービスと税を考えよう'],['story','tax','資料で行政予算の根拠を示そう'],['cycle','normal','街の7勘定の流れを追おう']]],
 j1:['市場・分業への橋渡し','社会・技術家庭への関連・先取り（公民の配当ではない）',[['shop','garden','価格・需要・利益を比べよう'],['logistics','route','供給の制約と価格を区別しよう'],['trade','division','国内外の調達費用を比較しよう'],['cycle','harvest','収穫減少の波及を考えよう']]],
 j2:['家計と金融への橋渡し','技術・家庭、社会への関連・先取り（公民の配当ではない）',[['bank','account','収入・支出・預金を区別しよう'],['bank','interest','単利と複利を比較しよう'],['bank','loan','元金と利息の返済を確認しよう'],['story','savings','残高の差を資料から説明しよう']]],
 j3:['経済・財政・国際経済','社会（公民的分野）への関連・発展学習',[['cycle','normal','生産・消費・金融をつなげよう'],['mayor','growing','税収と行政支出の配分を考えよう'],['trade','export','為替と輸出代金の関係を比べよう'],['trade','balance','輸出額と輸入額の差を計算しよう']]],
 high:['家計管理と社会経済','家庭科・公共等への関連・発展学習（科目・履修年次を固定しない）',[['bank','loan','返済計画と負担を検討しよう'],['trade','division','調達費用と供給の安定を考えよう'],['mayor','repair','修繕と次年度の予算を比較しよう'],['trade','balance','貿易差額だけで判断しない理由を考えよう']]],
 free:['はじめての経済探検','学年を決めず、身近な体験から自由に学ぶ',[['market','first','まずは買い物をしてみよう'],['shop','stationery','次にお店を開いてみよう'],['family','budget','家計と店のコインを追おう'],['cycle','normal','街全体の流れを確かめよう']]]
};
const kinds={family:{key:null,field:'lesson',start:'lesson',resume:'resume',get:getLesson,icon:'🏡',art:'interior-family'},market:{key:'shopping',field:'mission',start:'market-start',resume:'market-resume',get:getMarket,icon:'🧺',art:'interior-market'},shop:{key:'store',field:'shop',start:'shop-start',resume:'shop-resume',get:getShop,icon:'🏪',art:'interior-store'},bank:{key:'bank',field:'mode',start:'bank-start',resume:'bank-resume',get:getBankCourse,icon:'🏦',art:'interior-bank'},mayor:{key:'mayor',field:'scenario',start:'mayor-start',resume:'mayor-resume',get:getMayorScenario,icon:'🏛️',art:'interior-mayor'},logistics:{key:'logistics',field:'scenario',start:'logistics-start',resume:'logistics-resume',get:getLogisticsScenario,icon:'🚚',art:'interior-logistics'},cycle:{key:'cycle',field:'scenario',start:'cycle-start',resume:'cycle-resume',get:getCycleScenario,icon:'🏘️',art:'city-map'},story:{key:'story',field:'caseId',start:'story-start',resume:'story-resume',get:getStory,icon:'🔎',art:'interior-market'},trade:{key:'trade',field:'course',start:'trade-start',resume:'trade-resume',get:getTrade,icon:'🌏',art:'trade-port'}};
export const CURRICULUM_GRADES=Object.freeze(Object.keys(routes));
export function learningRoute(grade){const [title,basis,rows]=routes[grade]??routes.free;return {title,basis,steps:rows.map(([kind,id,goal],i)=>{const k=kinds[kind],c=k.get(id);if(!c)throw Error('Unknown lesson '+kind+':'+id);return {kind,id,goal,step:i+1,title:c.title??c.name,icon:k.icon,art:kind==='trade'&&id==='division'?'trade-factory':k.art,start:k.start,resume:k.resume};})};}
export function learningStatus(state,step){const k=kinds[step.kind],s=k.key?state[k.key]:state;const match=d=>(k.key?d:d?.input)?.[k.field]===step.id;const draft=!!s?.draft&&match(s.draft);const done=!!s?.history?.some(e=>match(k.key?e.data:e));return {draft,done};}
export function recommendStep(state,steps){const list=steps.map(step=>({...step,...learningStatus(state,step)}));return list.find(s=>s.draft)??list.find(s=>!s.done)??list[0];}
