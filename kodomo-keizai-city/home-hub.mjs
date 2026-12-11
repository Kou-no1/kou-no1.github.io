// RC17: read-only home navigation and resume of all nine engines.
import {GRADES,getLesson} from './core.mjs';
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
 return '<section class="panel section resume-hub" aria-labelledby="resume-heading"><div class="section-head"><h2 id="resume-heading">つづきから学ぶ</h2><span class="subtle">'+rows.length+'つの体験</span></div><p>途中の体験を選んで再開しよう。開くだけでは記録は変わりません。</p><div class="resume-grid">'+rows.map(r=>'<button type="button" class="resume-card" data-action="'+r.action+'" data-resume-kind="'+r.kind+'" data-id="'+escape(r.id)+'"><img src="assets/'+r.art+'.webp" alt="" width="112" height="80" loading="lazy" data-path-art><span><small>'+r.label+'</small><strong>'+escape(r.title)+'</strong><span class="resume-cta">つづきから →</span></span></button>').join('')+'</div></section>';
}
export function learningHub(grade){
 const g=GRADES.some(x=>x.id===grade)?grade:'free',q=encodeURIComponent(g);
 const cards=[
  ['worksheet','紙とアプリ','ワークシートから体験する','紙のワーク番号で同じ体験へ。','interior-market','ワークから体験する →',null],
  ['review','確認・復習','学年別ふりかえり','4問で理解を確かめ、ヒントと解説で復習。','glossary/money-overview','ふりかえりを始める →','review.html?grade='+q],
  ['glossary','ことばから学ぶ','こども経済大図鑑','30語の意味・図・数字を動かして学ぶ。','glossary/shop-overview','図鑑を開く →','glossary.html'],
  ['research','資料から学ぶ','こども経済ニュース研究所','架空の資料を読み、変化の理由を調べる。','interior-logistics','研究所を開く →','research.html'],
  ['map','つながりから学ぶ','経済のしくみマップ','輸送費・為替・税などの影響をたどる。','trade-port','つながりを調べる →','economy-map.html'],
  ['mission','選択・説明','総合経済ミッション','住民・店長・市長などの役割で作戦を比較。','city-map','作戦をくらべる →','mission.html?grade='+q]
 ];
 return '<section class="panel section learning-hub" id="learning-hub" tabindex="-1" aria-labelledby="hub-heading"><div class="eyebrow">LEARNING HUB · もっと学ぶ</div><h2 id="hub-heading">学びを広げよう</h2><p>知りたいこと、やってみたいことから選ぼう。</p><div class="learning-hub-grid">'+cards.map(([id,tag,title,desc,art,cta,href])=>'<article class="learning-hub-card" data-hub-id="'+id+'"><img src="assets/'+art+'.webp" alt="" width="240" height="135" loading="lazy" data-path-art><div class="learning-hub-copy"><span class="eyebrow">'+tag+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+(href?'<a class="pack-download" href="'+href+'">'+cta+'</a>':'<button type="button" class="primary worksheet-entry" data-action="worksheet-menu">'+cta+'</button>')+'</div></article>').join('')+'</div></section>';
}
