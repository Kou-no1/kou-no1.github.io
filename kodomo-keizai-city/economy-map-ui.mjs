import {MAP_CASES,getMapCase,mapResult,mapPrediction} from './economy-map.mjs';
import {getTerm} from './glossary.mjs';
import {mapGraph,createMapState,mapTransition,signedDelta} from './economy-map-visual-state.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#map-topics'),content=document.querySelector('#map-case'),status=document.querySelector('#map-status');
const requested=getMapCase(new URLSearchParams(location.search).get('case'));
let state=createMapState(requested?.id??MAP_CASES[0].id),ruby=false;
const directions={up:'増える',same:'変わらない',down:'減る'},symbols={up:'↑',same:'→',down:'↓'};
const topicLabels={fuel:'運賃・値段・家計',delivery:'配送・品不足',exchange:'輸入・輸出',tax:'税金・公共サービス'};
const choiceArt={fuel:{normal:'interior-logistics.webp',fuel:'glossary/logistics.webp'},delivery:{normal:'interior-logistics.webp',route:'glossary/supply.webp'},exchange:{},tax:{}};
function el(tag,t,cls){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e;}
function button(t,a,id){const b=el('button',t);b.type='button';b.dataset.mapAction=a;if(id!==undefined)b.dataset.id=String(id);return b;}
function link(t,href,cls='map-link'){const a=el('a',t,cls);a.href=href;return a;}
function group(name,cls='map-options'){const g=el('div',undefined,cls);g.setAttribute('role','group');g.setAttribute('aria-label',name);return g;}
function pressed(b,v){b.setAttribute('aria-pressed',String(v));return b;}
function image(path,w,h){const img=el('img');img.src='assets/'+path;img.alt='';img.width=w;img.height=h;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.hidden=true,{once:true});return img;}
function fold(key,label,...nodes){const d=el('details',undefined,'map-fold');d.dataset.fold=key;d.append(el('summary',label),...nodes);return d;}
function announce(s){status.textContent=s;}
const fmt=n=>n.toLocaleString('ja-JP');
const nodeLabel=n=>String(n.number).padStart(2,'0');
function drawTopics(){
 topics.replaceChildren(...MAP_CASES.map(c=>{
  const b=pressed(button(undefined,'topic',c.id),state.id===c.id);b.className='map-topic';
  const copy=el('span',undefined,'map-topic-copy');copy.append(el('strong',c.title),el('small',topicLabels[c.id]),el('span',state.id===c.id?'✓ 選択中':'調べる →','map-topic-cta'));
  b.append(image(c.art,240,160),copy);return b;
 }));
}
function buildNode(n,target){
 const card=el('article',undefined,'map-node');card.id='map-node-'+n.id;card.tabIndex=-1;card.dataset.node=n.id;card.dataset.before=String(n.before);card.dataset.after=String(n.value);card.dataset.delta=String(n.delta);if(target)card.classList.add('map-target-node');
 const heading=el('div',undefined,'map-node-heading'),copy=el('div'),h=el('h4',n.title);
 copy.append(el('small',(target?'予想した項目 · ':'')+'項目 '+nodeLabel(n)),h);
 heading.append(image('glossary/'+n.term+'.webp',84,84),copy);card.append(heading);
 const parent=el('div',undefined,'map-parents');
 if(!n.parents.length)parent.append(el('span','変えた条件','map-origin-label'));
 else{
  parent.append(el('span','つながる元：','map-parent-label'));
  for(const p of n.parents){const a=link(nodeLabel(p)+' '+p.title,'#map-node-'+p.id,'map-parent-chip');a.setAttribute('aria-label','元の項目 '+p.title+' へ');parent.append(a);}
 }
 card.append(parent);
 const values=el('div',undefined,'map-values');for(const [label,val] of [['基準',n.before],['選んだ条件',n.value]]){const box=el('div');box.append(el('small',label),el('strong',fmt(val)+' '+n.unit));values.append(box);}card.append(values);
 const delta=signedDelta(n.delta,n.unit),d=el('p',undefined,'map-delta map-delta-'+delta.direction);
 d.append(el('span',symbols[delta.direction],'map-delta-symbol'),el('span',delta.sign+fmt(delta.amount)+' '+delta.unit+' · '+directions[delta.direction]));card.append(d);
 const info=fold('node-'+n.id,'なぜ？',el('p',n.why),link(getTerm(n.term).title+'を図鑑で見る','glossary.html?term='+encodeURIComponent(n.term)));card.append(info);
 return card;
}
function buildResult(c,g){
 const section=el('section',undefined,'map-result');section.setAttribute('aria-labelledby','map-result-heading');
 const h=el('h3','変化をたどってみよう');h.id='map-result-heading';h.tabIndex=-1;
 const progress=el('div',undefined,'map-trace-progress');progress.append(el('span','つながり'),el('strong',state.visibleLevels+' / '+g.groups.length+' 段階'));
 const bar=el('div',undefined,'map-trace-track');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','つながりの表示段階');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(g.groups.length));bar.setAttribute('aria-valuenow',String(state.visibleLevels));const fill=el('i');fill.style.width=(state.visibleLevels/g.groups.length*100)+'%';bar.append(fill);progress.append(bar);
 section.append(h,progress,el('p','基準：'+c.values.find(o=>o.id===c.baseline).label+' ／ 選んだ条件：'+c.values.find(o=>o.id===state.choice).label,'map-comparison'));
 const graph=el('div',undefined,'map-trace');
 for(const [i,nodes] of g.groups.slice(0,state.visibleLevels).entries()){
  const level=el('section',undefined,'map-level-block');level.dataset.level=String(i+1);
  const label=el('h4',i===0?'はじまりの条件':'変化 '+i,'map-level-title');label.id='map-level-'+(i+1);label.tabIndex=-1;
  level.append(label);const cards=el('div',undefined,'map-level');
  for(const n of nodes)cards.append(buildNode(n,n.id===g.target.id));
  level.append(cards);graph.append(level);
 }
 section.append(graph);
 if(state.visibleLevels<g.groups.length){const controls=el('div',undefined,'map-options map-trace-actions'),next=button('次のつながりへ ↓','next');next.className='primary';controls.append(next,button('すべて表示','all'));section.append(controls);}
 else{
  const p=mapPrediction(c.id,state.choice,state.prediction),target=el('div',undefined,'map-final-answer');target.id='map-final-answer';target.tabIndex=-1;
  target.append(el('h4','予想の答え'),el('strong',p.target.title+'は'+directions[p.direction]+'。'),el('p',p.correct?'✓ 予想と同じ結果！':'予想と違ったね。どの数字が変わったか見てみよう。'));
  section.append(target);
  const more=fold('limits','この模型で分かること・限界',el('p',c.limit),el('h4','自分の言葉で説明しよう'),el('p','どの数字が変わり、どの条件は変えていない？ 矢印と数字を使って、紙や口頭で理由を説明してみよう。'));section.append(more);
  const links=el('div',undefined,'map-options map-more-links');links.append(link('紙ワークで体験','index.html?worksheet='+encodeURIComponent(c.worksheet)),link('ニュース研究所で調べる','research.html?case='+encodeURIComponent(c.research)));section.append(links);
 }
 return section;
}
function draw(keepFolds=true){
 const openFolds=new Set(keepFolds?Array.from(content.querySelectorAll('details[data-fold][open]'),d=>d.dataset.fold):[]);
 const c=getMapCase(state.id),raw=mapResult(c.id,state.choice),g=mapGraph(raw),hero=el('section',undefined,'map-hero'),copy=el('div'),heading=el('h2',c.title);heading.id='map-theme-heading';heading.tabIndex=-1;copy.append(el('small',c.grade),heading,el('p',c.intro));hero.append(image(c.art,240,168),copy);
 const controls=el('section',undefined,'map-panel map-control-panel');
 controls.append(el('h3','1. 条件を選ぶ'),el('p',c.control,'map-control-label'));
 const opts=group(c.control,'map-options map-condition-options');for(const o of c.values){
  const b=pressed(button(undefined,'choice',o.id),state.choice===o.id),art=choiceArt[c.id]?.[o.id];if(art)b.append(image(art,100,80));
  b.append(el('strong',o.label));if(o.id===c.baseline)b.append(el('small','基準'));if(state.choice===o.id)b.append(el('small','✓ 選択中'));opts.append(b);
 }controls.append(opts,fold('fixed','変えない条件を確認',el('p',c.fixed)));
 const predict=el('div',undefined,'map-predict-panel');predict.append(el('h3','2. 予想する'));
 const question=el('div',undefined,'map-predict-target');question.append(image('glossary/'+raw.target.term+'.webp',90,90),el('strong',raw.target.title+'はどうなる？'));predict.append(question,el('p','基準：'+c.values.find(o=>o.id===c.baseline).label,'map-fixed'));
 const preds=group('変化の予想','map-options map-prediction-options');for(const id of ['up','same','down']){const b=pressed(button(undefined,'predict',id),state.prediction===id);b.append(el('span',symbols[id],'map-prediction-symbol'),el('strong',directions[id]));preds.append(b);}predict.append(preds);controls.append(predict);
 const reveal=button('3. つながりを見る ↓','reveal');reveal.className='primary map-start-trace';reveal.disabled=state.prediction===null||state.visibleLevels>0;
 const actions=el('div',undefined,'map-options map-control-actions');actions.append(reveal,button('やり直す','reset'),pressed(button('ふりがな','ruby'),ruby));controls.append(actions);
 content.replaceChildren(hero,controls);
 if(state.visibleLevels>0)content.append(buildResult(c,g));else content.append(el('p','予想を選ぶと、街の変化をたどれるよ。','map-notice map-locked'));
 for(const d of content.querySelectorAll('details[data-fold]'))d.open=openFolds.has(d.dataset.fold);
 if(ruby){applyFurigana(content,true);applyFurigana(topics,true);}
}
function focus(action,id){const sel='[data-map-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'');document.querySelector(sel)?.focus({preventScroll:true});}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-map-action]');if(!b||b.disabled)return;const a=b.dataset.mapAction,id=b.dataset.id;
 if(a==='ruby'){ruby=!ruby;drawTopics();draw();focus(a);return;}
 const old=state;state=mapTransition(state,a,id);if(old===state)return;
 if(a==='topic'){drawTopics();draw(false);document.querySelector('#map-theme-heading')?.focus();announce('テーマを変更しました。');return;}
 draw(a!=='reset'&&a!=='choice');
 if(a==='reveal'){document.querySelector('#map-result-heading')?.focus();announce('はじまりの条件を表示しました。');}
 else if(a==='next'||a==='all'){const complete=state.visibleLevels===mapResult(state.id,state.choice).groups.length;document.querySelector(complete?'#map-final-answer':'#map-level-'+state.visibleLevels)?.focus();announce(complete?'すべてのつながりを表示しました。':'次のつながりを表示しました。');}
 else{focus(a,id);if(a==='choice')announce('条件を変更しました。予想を選び直そう。');if(a==='reset')announce('予想をリセットしました。');}
});
drawTopics();draw(false);
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
