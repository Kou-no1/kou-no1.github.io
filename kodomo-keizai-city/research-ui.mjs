import {RESEARCH_CASES,getResearch,checkResearchAnswer,formatResearch} from './research.mjs';
import {createResearchState,researchProgress,researchTransition,researchComparisonRows} from './research-visual-state.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#research-topics'),root=document.querySelector('#research-case'),status=document.querySelector('#research-status');
let state=createResearchState(getResearch(new URLSearchParams(location.search).get('case'))?.id||RESEARCH_CASES[0].id),ruby=false;
const visualFacts={
 prices:[['パン','2個'],['水','2本'],['水1本','5C'],['パンの値段','8 → 9 → 11C']],
 exchange:[['輸入','5個 × 8F'],['国内運賃','1,000円'],['輸出','5個 × 12F'],['為替','120 → 150 → 180円/F']],
 fuel:[['原料','3C'],['加工','2C'],['上乗せ','2C'],['運送費','1 → 2 → 3C／袋']],
 interest:[['元金','100C'],['期間','1年'],['年率','2・5・10%'],['追加入金・税・手数料','なし']],
 wages:[['給料','100 → 105 → 110C'],['かごの価格','100 → 108 → 120C'],['買う品・数量','同じ']],
 tax:[['年初の資金','20C'],['課税対象','200C'],['外部支援','20C'],['基礎サービス費','24C']]
};
const wordIds={prices:'prices',exchange:'exchange',fuel:'logistics',interest:'interest',wages:'income',tax:'revenue'};
function el(tag,t,cls){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e;}
function button(t,a,id){const b=el('button',t);b.type='button';b.dataset.researchAction=a;if(id!==undefined)b.dataset.id=String(id);return b;}
function link(t,href){const a=el('a',t,'research-link');a.href=href;return a;}
function selected(b,yes){b.setAttribute('aria-pressed',String(yes));return b;}
function image(path,w,h){const pic=el('img');pic.src='assets/'+path;pic.alt='';pic.width=w;pic.height=h;pic.loading='lazy';pic.decoding='async';pic.addEventListener('error',()=>pic.hidden=true,{once:true});return pic;}
function fold(label,...nodes){const d=el('details',undefined,'research-fold');d.append(el('summary',label),...nodes);return d;}
function drawTopics(){
 topics.replaceChildren(...RESEARCH_CASES.map(t=>{
  const b=selected(button(undefined,'topic',t.id),t.id===state.id);b.className='research-topic-card';
  const copy=el('span',undefined,'research-topic-copy');copy.append(el('strong',t.title),el('small',t.grade),el('span',t.id===state.id?'✓ 選択中':'調べる →','research-topic-cta'));
  b.append(image(t.art,240,160),copy);return b;
 }));
}
function progressBar(p){
 const steps=el('div',undefined,'research-progress');steps.setAttribute('role','group');steps.setAttribute('aria-label','研究の進み方');
 const labels=['資料を見る','2問に答える','比較実験'];
 labels.forEach((label,i)=>{const a=el('a',undefined,'research-progress-step');a.href=['#research-evidence','#research-questions','#research-comparison'][i];a.append(el('small',String(i+1)),el('strong',label));if(i===1)a.append(el('span',p.count+'/2'));if(i===2)a.append(el('span',p.complete?'実験OK':'2問のあと'));steps.append(a);});
 return steps;
}
function chart(c){
 const section=el('section',undefined,'research-chart');section.append(el('h3',c.chartTitle),el('p','単位：'+c.unit+' ／ 共通の尺度・0起点','research-scale'));
 const max=Math.max(1,...c.points.flatMap(p=>p.values));
 const table=el('table',undefined,'research-table'),head=el('thead'),hr=el('tr'),label=el('th','時点・条件');label.scope='col';hr.append(label);
 for(const s of c.series){const th=el('th',s);th.scope='col';hr.append(th);}head.append(hr);table.append(head);
 const body=el('tbody');
 for(const p of c.points){const tr=el('tr'),th=el('th',p.label);th.scope='row';tr.append(th);p.values.forEach((v,i)=>{const td=el('td'),n=el('strong',formatResearch(v)),track=el('div',undefined,'research-track'),fill=el('div',undefined,'research-fill series-'+i);fill.style.width=(v/max*100)+'%';track.setAttribute('aria-hidden','true');track.append(fill);td.append(n,track);tr.append(td);});body.append(tr);}
 table.append(body);section.append(table);return section;
}
function evidence(c,wasOpen){
 const panel=el('section',undefined,'research-panel');panel.id='research-evidence';
 panel.append(el('h2','1. 資料を見る'));const facts=el('div',undefined,'research-facts');
 for(const [label,value] of visualFacts[c.id]){const box=el('div');box.append(el('span',label),el('strong',value));facts.append(box);}
 panel.append(facts,chart(c));const context=fold('資料の説明を読む',el('p',c.context));context.id='research-context';context.open=wasOpen;panel.append(context);return panel;
}
function questions(c,p){
 const panel=el('section',undefined,'research-panel research-question-panel');panel.id='research-questions';
 const head=el('div',undefined,'research-section-head');const h=el('h2','2. ナゾを解く');head.append(h,el('strong',p.count+' / '+c.questions.length+' 問','research-score'));panel.append(head);
 const tabs=el('div',undefined,'research-question-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','問題を選ぶ');
 c.questions.forEach((_,i)=>tabs.append(selected(button('問題 '+(i+1)+(p.correct[i]?' ✓':''),'question',i),state.question===i)));panel.append(tabs);
 const i=state.question,q=c.questions[i],box=el('section',undefined,'research-question');const title=el('h3',q.prompt);title.tabIndex=-1;title.id='research-question-title';box.append(title);
 const opts=el('div',undefined,'research-options research-answer-options');opts.setAttribute('role','group');opts.setAttribute('aria-label','問題'+(i+1));
 q.choices.forEach((opt,j)=>{const b=selected(button(opt,'answer',i+'-'+j),state.answers[i]===j);if(state.answers[i]===j)b.append(el('small','選択中'));opts.append(b);});box.append(opts);
 if(state.answers[i]!==null){
  const result=checkResearchAnswer(c.id,i,state.answers[i]),feedback=el('p',(result.correct?'✓ 正解！ ':'もう一度。 ')+result.message,result.correct?'research-correct':'research-retry');feedback.setAttribute('role','status');box.append(feedback);
  if(result.correct){const next=button(p.complete?'比較実験へ →':'次の問題へ →',p.complete?'jump-compare':'next');next.className='primary research-next-step';box.append(next);}
 }
 panel.append(box);return panel;
}
function comparison(c,p,wasOpen){
 const panel=el('section',undefined,'research-panel research-comparison');panel.id='research-comparison';
 const h=el('h2','3. 数字を動かす');h.id='research-comparison-heading';h.tabIndex=-1;panel.append(h);
 if(!p.complete){panel.append(el('p','問題を2問クリアすると実験できるよ。','research-locked'));return panel;}
 panel.append(el('p','変えない条件：'+c.fixed,'research-fixed'),el('h3',c.control));
 const opts=el('div',undefined,'research-options research-condition-options');opts.setAttribute('role','group');opts.setAttribute('aria-label',c.control);
 for(const o of c.choices)opts.append(selected(button(o.label,'condition',o.value),state.value===o.value));panel.append(opts);
 const reveal=button(state.shown?'結果を閉じる':'結果を見る →','reveal');reveal.className='primary research-reveal';panel.append(reveal);
 if(state.shown){
  const result=researchComparisonRows(c.id,state.value),title=el('h3','どう変わった？');title.id='research-result-heading';title.tabIndex=-1;
  panel.append(title,el('p','基準：'+c.choices.find(o=>o.value===c.baseline).label+' ／ 選んだ条件：'+c.choices.find(o=>o.value===state.value).label,'research-fixed'));
  const grid=el('div',undefined,'research-metric-grid');
  for(const row of result.rows){const card=el('article',undefined,'research-comparison-card'),values=el('div',undefined,'research-paired-values');
   card.append(el('h4',row.label));for(const [label,v] of [['基準',row.before],['選んだ条件',row.after]]){const box=el('div');box.append(el('small',label),el('strong',formatResearch(v)+' '+row.unit));values.append(box);}
   const delta=(row.delta>0?'+':'')+formatResearch(row.delta)+' '+(row.unit==='%'?'ポイント':row.unit);
   card.append(values,el('p','差 '+delta+' · '+(row.delta>0?'増えた':row.delta<0?'減った':'変わらない'),'research-delta'));grid.append(card);
  }
  panel.append(grid,el('p',result.formula,'research-formula'));
  const think=fold('この模型の範囲・さらに考える',el('h3','どこまで分かる？'),el('p',c.limit),el('h3','さらに考えよう'),el('p',c.think));think.id='research-think';think.open=wasOpen;panel.append(el('p','架空の条件での比較。実際の相場・統計・政策の判断には使いません。','research-fixed'),think);
 }
 return panel;
}
function draw(keepFolds=true){
 const contextOpen=keepFolds&&!!root.querySelector('#research-context')?.open,thinkOpen=keepFolds&&!!root.querySelector('#research-think')?.open;
 const c=getResearch(state.id),p=researchProgress(state),head=el('section',undefined,'research-hero'),copy=el('div'),title=el('h2',c.headline);
 title.id='research-headline';title.tabIndex=-1;copy.append(el('small','架空ニュース · '+c.grade),title);head.append(image(c.art,320,220),copy);
 const actions=el('div',undefined,'research-actions');actions.append(selected(button('ふりがな','ruby'),ruby),button('はじめから','reset'));
 const next=el('section',undefined,'research-panel research-next');next.append(el('h2','もっと調べる'),link('図鑑：'+c.word,'glossary.html?term='+encodeURIComponent(wordIds[c.id])),link('比較デモ','teacher.html?topic='+encodeURIComponent(c.demo)),link('街へ戻る','index.html'));
 root.replaceChildren(head,actions,progressBar(p),evidence(c,contextOpen),questions(c,p),comparison(c,p,thinkOpen),next);
 if(ruby)applyFurigana(root,true);
}
function focusAction(a,id){
 const selector='[data-research-action="'+a+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'');document.querySelector(selector)?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-research-action]');if(!b||b.disabled)return;
 const a=b.dataset.researchAction,id=b.dataset.id;
 if(a==='jump-compare'){document.querySelector('#research-comparison-heading')?.focus();return;}
 if(a==='ruby'){ruby=!ruby;draw();focusAction(a);return;}
 const previous=state;state=researchTransition(state,a,id);if(previous===state)return;
 if(a==='topic'){drawTopics();draw(false);document.querySelector('#research-headline')?.focus();}
 else if(a==='reset'){draw(false);focusAction(a);status.textContent='研究をはじめからやり直します。';}
 else{draw();if(a==='next'||a==='question')document.querySelector('#research-question-title')?.focus();else if(a==='reveal'&&state.shown)document.querySelector('#research-result-heading')?.focus();else focusAction(a,id);
 if(a==='answer')status.textContent=researchProgress(state).correct[state.question]?'正解しました。':'もう一度考えよう。';
 else if(a==='reveal')status.textContent=state.shown?'結果を表示しました。':'結果を閉じました。';
 else if(a==='condition')status.textContent='条件を変更しました。';}
});
drawTopics();draw(false);
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
