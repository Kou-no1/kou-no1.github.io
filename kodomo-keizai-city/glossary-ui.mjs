import {CATEGORIES,TERMS,getTerm,getCategory,searchTerms,checkTerm} from './glossary.mjs';
import {TERM_ART,CATEGORY_ART,relatedTerms,VISUAL_EXAMPLES,visualResult} from './glossary-visual.mjs';
import {applyFurigana} from './reading.mjs';
import {mapCasesForTerm} from './economy-map.mjs';
import {comparisonSeries,defaultComparisonMetric,termScenes} from './glossary-compare.mjs';
const list=document.querySelector('#word-list'),detail=document.querySelector('#word-detail'),search=document.querySelector('#word-search'),cats=document.querySelector('#word-categories'),count=document.querySelector('#word-count');
let category='all',selected=null,answer=null,ruby=false,visualChoice=null,compareOpen=false,compareMetric=null;
let detailTerm=null,openFolds=new Set();
function resetComparison(){compareOpen=false;compareMetric=null;}
function el(tag,value,cls){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;}
function button(text,action,id){const b=el('button',text);b.type='button';b.dataset.wordAction=action;if(id!==undefined)b.dataset.id=id;return b;}
function link(text,href){const a=el('a',text,'glossary-link');a.href=href;return a;}
function image(c,t=null,hero=false){const a=t&&TERM_ART[t.id],scene=t&&termScenes(t.id)[0];const pic=el('img');pic.src='assets/'+(a?.path||scene?.path||(CATEGORY_ART[c.id]||c.art));pic.alt=hero?(a?.alt||scene?.alt||'架空の施設のイメージ'):'';pic.width=a?507:160;pic.height=a?507:112;pic.loading=hero?'eager':'lazy';if(a)pic.classList.add('word-specific-art');pic.addEventListener('error',()=>{if(!pic.dataset.fallback){pic.dataset.fallback='1';pic.src='assets/'+c.art;if(hero){pic.alt='分野のイメージ画像';const caption=pic.closest('figure')?.querySelector('figcaption');if(caption)caption.textContent='専用イラストを読み込めなかったため、分野のイメージ画像を表示しています。';}}else {pic.hidden=true;if(hero){const caption=pic.closest('figure')?.querySelector('figcaption');if(caption)caption.textContent='画像を表示できません。下の説明と数値例で学習できます。';}}});return pic;}
function categoryOverview(){
 const fold=document.querySelector('#word-category-fold'),fig=document.querySelector('#word-category-overview'),c=getCategory(category);
 fig.replaceChildren();fold.hidden=!c;fold.open=false;if(!c)return;
 fig.dataset.category=c.id;const img=image(c,null,true),caption=el('figcaption',c.name+'のイメージ。絵の数と学習用の数値は対応しません。');fig.append(img,caption);
}
function drawCategories(){
 const all=button('すべてのことば','category','all');all.className='word-all-filter';all.setAttribute('aria-pressed',String(category==='all'));
 const cards=CATEGORIES.map(c=>{
  const b=button(undefined,'category',c.id);b.className='word-category-card';b.setAttribute('aria-pressed',String(category===c.id));
  const label=el('span',undefined,'word-category-copy');label.append(el('strong',c.name),el('small',TERMS.filter(t=>t.category===c.id).length+'語'));
  if(category===c.id)label.append(el('span','✓ 選択中','word-category-selected'));
  b.append(image(c),label);return b;
 });
 cats.replaceChildren(all,...cards);categoryOverview();
}
function drawList(){
 const terms=searchTerms(category,search.value);count.textContent=terms.length+' / '+TERMS.length+' 語';
 if(!terms.length){list.replaceChildren(el('p','見つからないよ。別のことばで探してみよう。','glossary-empty'));return;}
 list.replaceChildren(...terms.map(t=>{
  const c=getCategory(t.category),b=button(undefined,'term',t.id);b.className='word-card';b.setAttribute('aria-expanded',String(selected===t.id));
  const copy=el('div',undefined,'word-copy');
  if(category==='all')copy.append(el('small',c.name));
  copy.append(el('strong',t.title));
  if(t.reading!==t.title)copy.append(el('span',t.reading,'word-reading'));
  copy.append(el('span',selected===t.id?'✓ 表示中':'見る →','word-cta'));
  b.append(image(c,t),copy);return b;
 }));
}
function folded(key,label,...nodes){
 const d=el('details',undefined,'word-fold');d.dataset.fold=key;d.open=openFolds.has(key);
 const summary=el('summary',label);d.append(summary,...nodes);return d;
}
function captureFolds(){
 openFolds=new Set(Array.from(detail.querySelectorAll('details[data-fold][open]'),d=>d.dataset.fold));
}

function visualTable(data){if(!data)return null;const wrap=el('div',undefined,'word-table-wrap');const tab=el('table',undefined,'word-year-table');const cap=el('caption',data.caption);tab.append(cap);const thead=el('thead'),hr=el('tr');for(const label of data.columns){const th=el('th',label);th.scope='col';hr.append(th);}thead.append(hr);tab.append(thead);const tb=el('tbody');for(const row of data.rows){const tr=el('tr');row.forEach((v,i)=>{const cell=el(i===0?'th':'td',v);if(i===0)cell.scope='row';tr.append(cell);});tb.append(tr);}tab.append(tb);wrap.append(tab);return wrap;}
function visualDiagram(d){
 const figure=el('figure',undefined,'word-diagram'),cap=el('figcaption',d.caption);
 figure.append(cap,el('p','共通の目盛り：0〜'+d.max+' '+d.unit,'word-diagram-scale'));
 const list=el('ul',undefined,'word-bar-list');
 for(const item of d.rows){
  const li=el('li',undefined,'word-bar-row'),label=el('span',item.label),val=el('strong',String(item.amount)+' '+d.unit);
  const track=el('span',undefined,'word-bar-track'),bar=el('span',undefined,'word-bar-fill');
  track.setAttribute('aria-hidden','true');bar.style.width=(item.amount/d.max*100)+'%';track.append(bar);
  li.dataset.amount=String(item.amount);li.dataset.scale=String(d.max);li.append(label,val,track);list.append(li);
 }
 figure.append(list);return figure;
}
function scenePanel(t){
 const scenes=termScenes(t.id);if(!scenes.length)return null;
 const section=el('section',undefined,'word-scenes');section.append(el('h3','絵から考えよう'),el('p','既存の架空の街のイラストを使った観察です。数や荷物は数値例そのものではありません。','word-fixed'));
 const grid=el('div',undefined,'word-scene-grid');
 for(const s of scenes){const fig=el('figure',undefined,'word-scene');fig.dataset.scene=s.scene;const img=el('img');img.src='assets/'+s.path;img.alt=s.alt;img.width=512;img.height=512;img.loading='lazy';const caption=el('figcaption',s.prompt);img.addEventListener('error',()=>{img.hidden=true;caption.textContent='画像を表示できません。 '+s.prompt;},{once:true});fig.append(img,caption);grid.append(fig);}section.append(grid);return section;
}
function comparisonPanel(t,picked){
 const section=el('section',undefined,'word-comparison-section'),toggle=button(compareOpen?'条件の比較を閉じる':'条件をまとめて比べる','compare-toggle');toggle.setAttribute('aria-expanded',String(compareOpen));toggle.setAttribute('aria-controls','word-all-comparison');section.append(toggle);
 const body=el('div',undefined,'word-comparison');body.id='word-all-comparison';body.hidden=!compareOpen;section.append(body);if(!compareOpen)return section;
 const v=VISUAL_EXAMPLES[t.id],index=compareMetric??defaultComparisonMetric(t.id),s=comparisonSeries(t.id,index);if(!s)return section;
 body.append(el('h4','比べる項目をえらぼう'));
 const opts=el('div',undefined,'word-choices');opts.setAttribute('role','group');opts.setAttribute('aria-label','比べる項目');v.labels.forEach((label,i)=>{const b=button(label,'compare-metric',String(i));b.setAttribute('aria-pressed',String(i===index));opts.append(b);});body.append(opts);
 const chart=el('figure',undefined,'word-comparison-chart');chart.append(el('figcaption',s.label+'（'+s.unit+'）'),el('p','全条件で同じ尺度：'+s.min.toLocaleString('ja-JP')+' 〜 '+s.max.toLocaleString('ja-JP')+' '+s.unit+'。棒は0を起点にしています。','word-fixed'));
 const list=el('ul',undefined,'word-bar-list');list.dataset.min=String(s.min);list.dataset.max=String(s.max);list.dataset.zero=String(s.zero);
 for(const row of s.rows){const li=el('li',undefined,'word-comparison-row');li.dataset.condition=String(row.id);li.dataset.amount=String(row.amount);li.dataset.selected=String(row.id===picked);const label=el('span',row.label),value=el('strong',row.amount.toLocaleString('ja-JP')+' '+s.unit);if(row.id===picked)label.append(el('small','　選択中','word-current'));
 const track=el('span',undefined,'word-comparison-track'),zero=el('span',undefined,'word-zero-line'),bar=el('span',undefined,'word-comparison-fill'+(row.amount<0?' negative':''));track.setAttribute('aria-hidden','true');zero.style.left=s.zero+'%';bar.style.left=row.start+'%';bar.style.width=row.width+'%';track.append(bar,zero);li.append(label,value,track);list.append(li);}
 chart.append(list);body.append(chart);return section;
}
function visualPanel(t){const v=VISUAL_EXAMPLES[t.id];if(!v)return null;const picked=visualChoice??v.initial,r=visualResult(t.id,picked);if(!r)return null;
 const section=el('section',undefined,'word-visual-panel');section.append(el('h3','数字を動かしてみよう'),el('p',v.prompt,'word-visual-task'),el('p','変えない条件：'+v.fixed,'word-fixed'));
 const opts=el('div',undefined,'word-choices');opts.setAttribute('role','group');opts.setAttribute('aria-label',v.control);for(const o of v.values){const b=button(o.label,'visual',String(o.id));b.setAttribute('aria-pressed',String(picked===o.id));opts.append(b);}section.append(el('h4',v.control),opts);
 const metrics=el('div',undefined,'word-metrics');for(const m of r.metrics){const box=el('div',undefined,'word-metric');box.append(el('span',m.label),el('strong',m.amount.toLocaleString('ja-JP')+' '+m.unit));if(m.label==='利益'&&m.amount<0){box.classList.add('word-loss');box.append(el('small','赤字（費用が売上を上回る）'));}if(m.label==='受取代金と費用の差'&&m.amount<0){box.classList.add('word-loss');box.append(el('small','この模型では費用が受取を上回る'));}if(m.label==='商品の貿易差額'){box.classList.add('word-balance');box.append(el('small',m.amount>0?'輸出超過':m.amount<0?'輸入超過':'同額'));}metrics.append(box);}section.append(metrics,el('p',r.formula,'word-formula'));if(r.diagram)section.append(visualDiagram(r.diagram));if(r.table)section.append(folded('table','数値の表を見る',visualTable(r.table)));section.append(comparisonPanel(t,picked),el('p','学習用の架空の数値・条件です。','word-model-note'));if(t.category==='supply')section.append(folded('model','この模型の約束',el('p','架空の一商品・一回の物流模型です。原料1袋分から製品1袋を作る単純化で、現実の生産量や需要、物価を予測しません。','subtle')));if(t.category==='world')section.append(folded('model','この模型の約束',el('p','Fは架空通貨です。為替・数量・価格は学習用の条件で、現実の相場・取引・投資を示しません。貿易差額だけで国の豊かさや政策の良し悪しを決めることはできません。','subtle')));if(t.category==='bank')section.append(folded('model','この模型の約束',el('p','架空の学習条件です。実際の金利・商品・契約・税・手数料とは異なります。','subtle')));if(t.category==='city')section.append(folded('model','この模型の約束',el('p','税率・費用・翌年への残額は架空の学習条件です。実際の税法や自治体の予算制度とは異なります。金額だけで政策の優劣を決めません。','subtle')));return section;
}
function relatedPanel(t){const section=el('section',undefined,'word-related');section.append(el('h3','つながることば'));const options=el('div',undefined,'word-choices');for(const id of relatedTerms(t.id)){const term=getTerm(id);if(!term)continue;const b=button(term.title+' →','related',id);options.append(b);}section.append(options);const paths=mapCasesForTerm(t.id);if(paths.length){section.append(el('h4','経済のつながりをたどる'));for(const s of paths)section.append(link(s.title,'economy-map.html?case='+encodeURIComponent(s.id)));}return section;}
function openTerm(id,clear=false){const t=getTerm(id);if(!t)return;if(clear){category=t.category;search.value='';drawCategories();}selected=id;answer=null;visualChoice=null;resetComparison();if(detailTerm!==id)openFolds.clear();drawList();drawDetail();detail.querySelector('h2')?.focus({preventScroll:true});detail.scrollIntoView({block:'start'});}
function drawDetail(){
 const t=getTerm(selected);
 if(!t){detail.hidden=true;detail.replaceChildren();detailTerm=null;openFolds.clear();return;}
 if(detailTerm===t.id)captureFolds();else openFolds.clear();
 detailTerm=t.id;
 const c=getCategory(t.category),article=el('article',undefined,'word-detail-card'),head=el('div',undefined,'word-detail-head word-has-hero');
 const heading=el('div'),h=el('h2',t.title);h.id='selected-word-title';h.tabIndex=-1;
 heading.append(el('small',c.name),h,el('p',t.reading,'word-reading'));
 const controls=el('div',undefined,'word-top-controls'),toggle=button('ふりがな','ruby');toggle.setAttribute('aria-pressed',String(ruby));controls.append(toggle,button('閉じる','close'));head.append(heading,controls);article.append(head);
 const intro=el('div',undefined,'word-intro'),figure=el('figure',undefined,'word-figure'),dedicated=TERM_ART[t.id],scene=termScenes(t.id)[0];
 figure.append(image(c,t,true),el('figcaption',dedicated?.caption||scene?.prompt||c.name+'のイメージ'));
 const meaning=el('div',undefined,'word-meaning');meaning.append(el('span','意味','word-step-label'),el('p',t.short,'word-definition'),el('span','たとえば','word-step-label'),el('p',t.example,'word-example-short'));
 intro.append(figure,meaning);article.append(intro);
 const visual=visualPanel(t);if(visual)article.append(visual);
 const quiz=el('section',undefined,'word-quiz');quiz.append(el('h3','わかったかな？'),el('p',t.question,'word-question'));const choices=el('div',undefined,'word-choices');
 t.choices.forEach((v,i)=>{const b=button(v,'answer',String(i));b.setAttribute('aria-pressed',String(answer===i));choices.append(b);});quiz.append(choices);
 if(answer!==null){const r=checkTerm(t.id,answer);const feedback=el('p',r.correct?'正解！ '+r.why:r.why,r.correct?'word-correct':'word-retry');feedback.setAttribute('role','status');quiz.append(feedback);if(!r.correct)quiz.append(button('もう一度えらぶ','retry'));}
 article.append(quiz);
 const more=folded('explanation','くわしい説明',el('p',t.detail),el('p','画像は生成イラストによる架空の場面です。絵のコイン・品物の数は数値例と対応しません。','subtle'));
 const scenes=scenePanel(t);if(scenes)more.append(scenes);article.append(more);
 const next=el('section',undefined,'word-next');next.append(el('h3','体験してみる'),el('p','街で「'+c.lesson+'」をえらぼう。'),link('街へ戻る','index.html'),link('比較デモ','teacher.html?topic='+encodeURIComponent(c.demo)),link('ニュース研究所','research.html?case='+({money:'wages',shop:'prices',bank:'interest',city:'tax',supply:'fuel',world:'exchange'}[c.id]||'prices')));
 if(c.id==='supply')next.append(link('紙ワークW06で体験','index.html?worksheet=S09-W06'));if(c.id==='world')next.append(link('紙ワークW09で体験','index.html?worksheet=S09-W09'));
 article.append(next,folded('related','関連することばをもっと見る',relatedPanel(t)));
 detail.replaceChildren(article);detail.hidden=false;if(ruby)applyFurigana(article,true);
}
function filter(){selected=null;answer=null;visualChoice=null;resetComparison();drawDetail();drawList();}
search.addEventListener('input',filter);
document.querySelector('#word-clear').addEventListener('click',()=>{search.value='';filter();search.focus();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-word-action]');if(!b)return;const a=b.dataset.wordAction,id=b.dataset.id;
 if(a==='category'){if(id!=='all'&&!getCategory(id))return;category=id;drawCategories();filter();cats.querySelector('[data-id="'+CSS.escape(id)+'"]')?.focus();}
 else if(a==='term'||a==='related'){openTerm(id,a==='related');}
 else if(a==='visual'){const value=Number(id);if(!visualResult(selected,value))return;visualChoice=value;drawDetail();detail.querySelector('[data-word-action=visual][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});}
 else if(a==='compare-toggle'&&getTerm(selected)){compareOpen=!compareOpen;drawDetail();detail.querySelector('[data-word-action=compare-toggle]')?.focus({preventScroll:true});}
 else if(a==='compare-metric'&&compareOpen&&comparisonSeries(selected,Number(id))){compareMetric=Number(id);drawDetail();detail.querySelector('[data-word-action=compare-metric][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});}
 else if(a==='close'){const old=selected;selected=null;answer=null;visualChoice=null;resetComparison();drawDetail();drawList();list.querySelector('[data-id="'+CSS.escape(old)+'"]')?.focus();}
 else if(a==='ruby'){ruby=!ruby;drawDetail();detail.querySelector('[data-word-action=ruby]')?.focus();}
 else if(a==='answer'){if(!checkTerm(selected,Number(id)))return;answer=Number(id);drawDetail();detail.querySelector('[data-word-action=answer][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});}
 else if(a==='retry'){answer=null;drawDetail();detail.querySelector('[data-word-action=answer]')?.focus();}
});
const requestedTerm=getTerm(new URLSearchParams(location.search).get('term'));
if(requestedTerm){selected=requestedTerm.id;category=requestedTerm.category;}
drawCategories();drawList();drawDetail();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
