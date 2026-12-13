// RC17: read-only home navigation and resume of all nine engines.
import {GRADES,getLesson} from './core.mjs';
import {visualCard} from './visual-choice.mjs';
import {getMarket} from './shopping.mjs';
import {getShop} from './shop.mjs';
import {getBankCourse} from './bank.mjs';
import {getMayorScenario} from './mayor.mjs';
import {getLogisticsScenario} from './logistics.mjs';
import {getCycleScenario} from './cycle.mjs';
import {getStory} from './story.mjs';
import {getTrade} from './trade.mjs';
const entries=[
 ['family',null,'lesson','resume',getLesson,'家計・100コイン','interior-family'],
 ['market','shopping','mission','market-resume',getMarket,'買い物通り','interior-market'],
 ['shop','store','shop','shop-resume',getShop,'お店経営','interior-store'],
 ['bank','bank','mode','bank-resume',getBankCourse,'銀行','interior-bank'],
 ['mayor','mayor','scenario','mayor-resume',getMayorScenario,'市役所','interior-mayor'],
 ['logistics','logistics','scenario','logistics-resume',getLogisticsScenario,'物流','interior-logistics'],
 ['cycle','cycle','scenario','cycle-resume',getCycleScenario,'街全体','city-map'],
 ['story','story','caseId','story-resume',getStory,'経済調査隊','interior-market'],
 ['trade','trade','course','trade-resume',getTrade,'世界経済','trade-port']
];
export function resumeItems(state){
 return entries.flatMap(([kind,key,field,action,get,label,art])=>{
  const d=key===null?state?.draft?.input:state?.[key]?.draft,id=d?.[field],item=get(id);
  return item?[{kind,id,action,label,art,title:item.title??item.name}]:[];
 });
}
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function resumeView(state){
 const rows=resumeItems(state);if(!rows.length)return '';
 return '<section class="panel section resume-hub" aria-labelledby="resume-heading"><div class="section-head"><h2 id="resume-heading">つづきから学ぶ</h2><span class="subtle">'+rows.length+'つの体験</span></div><div class="resume-grid">'+rows.map(r=>'<button type="button" class="resume-card" data-action="'+r.action+'" data-resume-kind="'+r.kind+'" data-id="'+escape(r.id)+'"><img src="assets/'+r.art+'.webp" alt="" width="112" height="80" loading="lazy" data-path-art><span><small>'+r.label+'</small><strong>'+escape(r.title)+'</strong><span class="resume-cta">つづきから →</span></span></button>').join('')+'</div></section>';
}
export function learningHub(grade){
 const g=GRADES.some(x=>x.id===grade)?grade:'free',q=encodeURIComponent(g);
 const cards=[
  ['pack-catalog','3商品の比較','印刷教材を選ぶ','目的別に教材と無料見本を比較。','city-map','教材一覧を見る →','pack-catalog.html'],
  ['pack','家庭・授業用の印刷教材','お金と街の探究ワーク','無料見本と教材セットの案内。','glossary/budget','教材・無料見本を見る →','learning-pack.html'],
  ['shop-pack','第2弾・印刷教材','こども店長・お店経営実践BOOK','お店経営の10ワークと無料見本。','interior-store','店長教材を見る →','shop-pack.html'],
  ['class-pack','第3弾・授業用印刷教材','みんなでつくる街・経済探究授業BOX','7班で行う経済探究の教材と無料見本。','city-map','授業BOXを見る →','class-pack.html'],
  ['passport','体験コレクション','まなびパスポート','体験と自分の振り返りを集める。','city-map','パスポートを見る →','passport.html'],
  ['learning-story','学年別のストーリー','街の学習ストーリー','8つの物語で予想し、数字を確かめる。','city-map','学年別に学ぶ →','learning-stories.html?grade='+q],
  ['free-city','5日間の自由経営','自由にまちを動かそう','7つの役割を操作し、商品とお金を次の日へ。','city-map','自由経営・つづきから →','city-free.html'],
  ['jobs','職業・役割体験','まちの仕事チャレンジ','7つの役割で一つの条件を変えて比べる。','interior-store','仕事を体験する →','city-lab.html?mode=job'],
  ['events','天候・配送の変化','街のイベント研究所','収穫不足や配送障害への対応を比べる。','interior-logistics','街の事件を調べる →','city-lab.html?mode=event'],
  ['journey','7つの仕事をつなぐ','まちの一日チャレンジ','農場から銀行まで、同じ街でお米とお金を動かそう。','city-map','まちの一日を体験する →','city-journey.html'],
  ['worksheet','紙とアプリ','ワークシートから体験する','紙のワーク番号で同じ体験へ。','interior-market','ワークから体験する →',null],
  ['review','確認・復習','学年別ふりかえり','4問で理解を確かめ、ヒントと解説で復習。','glossary/money-overview','ふりかえりを始める →','review.html?grade='+q],
  ['glossary','ことばから学ぶ','こども経済大図鑑','30語の意味・図・数字を動かして学ぶ。','glossary/shop-overview','図鑑を開く →','glossary.html'],
  ['research','資料から学ぶ','こども経済ニュース研究所','架空の資料を読み、変化の理由を調べる。','interior-logistics','研究所を開く →','research.html'],
  ['map','つながりから学ぶ','経済のしくみマップ','輸送費・為替・税などの影響をたどる。','trade-port','つながりを調べる →','economy-map.html'],
  ['mission','選択・説明','総合経済ミッション','住民・店長・市長などの役割で作戦を比較。','city-map','作戦をくらべる →','mission.html?grade='+q]
 ];
 return '<section class="panel section learning-hub" id="learning-hub" tabindex="-1" aria-labelledby="hub-heading"><h2 id="hub-heading">もっと学ぶ</h2><div class="visual-choice-grid">'+cards.map(([id,tag,title,desc,art,cta,href])=>visualCard({action:'worksheet-menu',title,art,detail:tag,cta:cta.replace(' →',''),href:href||''})).join('')+'</div></section>';
}
