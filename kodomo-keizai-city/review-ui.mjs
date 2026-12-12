import {REVIEW_COURSES,getReviewCourse,startReview,reviewAction,reviewSummary,OUTCOME_LABELS} from './review-model.mjs';
import {reviewVisual} from './review-visual.mjs';
import {applyFurigana} from './reading.mjs';
const grades=document.querySelector('#review-grades'),courseText=document.querySelector('#review-course'),root=document.querySelector('#review-question'),status=document.querySelector('#review-status');
let state=startReview(new URLSearchParams(location.search).get('grade')||'free'),ruby=false;
function el(tag,t,cls){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e;}
function btn(text,action,id){const b=el('button',text);b.type='button';b.dataset.reviewAction=action;if(id!==undefined)b.dataset.id=String(id);return b;}
function link(t,href){const a=el('a',t,'review-link');a.href=href;return a;}
function img(path,w,h){const p=el('img');p.src='assets/'+path+'.webp';p.alt='';p.width=w;p.height=h;p.loading='lazy';p.decoding='async';p.addEventListener('error',()=>p.hidden=true,{once:true});return p;}
function termLink(q){return link('図鑑でたしかめる','glossary.html?term='+encodeURIComponent(q.term));}
function drawGrades(){
 const groups=[['小学生',REVIEW_COURSES.filter(c=>/^p[1-6]$/.test(c.grade))],['中学生・高校生',REVIEW_COURSES.filter(c=>/^j[1-3]$/.test(c.grade)||c.grade==='high')],['自由に学ぶ',REVIEW_COURSES.filter(c=>c.grade==='free')]];
 grades.replaceChildren(...groups.filter(([,items])=>items.length).map(([name,items])=>{
  const section=el('section',undefined,'review-grade-group');section.append(el('h3',name));const row=el('div',undefined,'review-grade-buttons');
  for(const c of items){const b=btn(c.label,'grade',c.grade);b.setAttribute('aria-pressed',String(state.grade===c.grade));if(state.grade===c.grade)b.append(el('small','✓ 選択中'));row.append(b);}
  section.append(row);return section;
 }));
 const c=getReviewCourse(state.grade);courseText.replaceChildren(el('strong',c.title),el('span','4つのチャレンジ'));
 const basis=document.querySelector('#review-basis');basis.textContent=c.basis+'。学年はアプリ独自の目安です。';
}
function progress(c){
 const count=state.answers.filter(a=>a.outcome).length,wrap=el('div',undefined,'review-progress-wrap'),header=el('div',undefined,'review-progress-head');header.append(el('span','確認した問題'),el('strong',count+' / '+c.questions.length));wrap.append(header);
 const list=el('ol',undefined,'review-steps');list.setAttribute('aria-label','問題の確認状況');
 c.questions.forEach((q,i)=>{const a=state.answers[i],li=el('li',undefined);if(a.outcome)li.classList.add('checked');if(!state.done&&state.index===i){li.classList.add('current');li.setAttribute('aria-current','step');}li.append(el('span',a.outcome?'✓':String(i+1)),el('small',a.outcome?'確認済み':!state.done&&state.index===i?'いま':'これから'));list.append(li);});wrap.append(list);return wrap;
}
function fold(label,...nodes){const d=el('details',undefined,'review-fold');d.append(el('summary',label),...nodes);return d;}
function result(c){
 const panel=el('section',undefined,'review-panel review-finished'),h=el('h2','4つのチャレンジを完了！');h.tabIndex=-1;panel.append(h,progress(c),el('p','ヒントや解説で確かめたことも、大切な学びだよ。'));
 const list=el('div',undefined,'review-summary');
 reviewSummary(state).forEach((r,i)=>{
  const q=c.questions[i],card=el('article',undefined,'review-summary-card'),head=el('div',undefined,'review-summary-head');head.append(img(reviewVisual(q.id).art,80,80),el('h3',r.skill));card.append(head,el('p',r.label,'review-outcome '+r.outcome),fold('解説をもう一度',el('p',q.why)),termLink(q));list.append(card);
 });panel.append(list);
 const actions=el('div',undefined,'review-actions');const again=btn('もう一度チャレンジ','again');again.className='primary';actions.append(again,link('街の体験へ戻る','index.html'));panel.append(actions);return panel;
}
function factCards(q){
 const visual=reviewVisual(q.id),box=el('div',undefined,'review-facts');if(!visual?.facts.length)return null;
 box.setAttribute('role','group');box.setAttribute('aria-label','問題に出てくる数や条件');
 for(const [label,value,art] of visual.facts){const card=el('div',undefined,'review-fact');if(art)card.append(img(art,88,72));card.append(el('span',label),el('strong',value));box.append(card);}
 return box;
}
function choiceCards(q,a){
 const opts=el('div',undefined,'review-options review-choice-grid');opts.setAttribute('role','group');opts.setAttribute('aria-label','答えをえらぶ');
 q.choices.forEach((v,i)=>{
  const b=btn(undefined,'answer',i);b.setAttribute('aria-pressed',String(a.choice===i));
  const letter=el('span',String.fromCharCode(65+i),'review-choice-letter'),copy=el('span',v,'review-choice-text');b.append(letter,copy);
  if(a.outcome){b.disabled=true;if(i===q.correct){b.classList.add('review-right');b.append(el('span','✓ 答え','review-choice-mark'));}}
  else if(a.choice===i&&a.wrong){b.classList.add('review-try-again');b.append(el('span','もう一度','review-choice-mark'));}
  opts.append(b);
 });return opts;
}
function question(c){
 const q=c.questions[state.index],a=state.answers[state.index],visual=reviewVisual(q.id),panel=el('section',undefined,'review-panel review-challenge');panel.dataset.questionId=q.id;panel.append(progress(c));
 const top=el('div',undefined,'review-question-head'),info=el('div'),h=el('h2',q.skill);h.tabIndex=-1;
 info.append(el('small','チャレンジ '+(state.index+1)+'／'+c.questions.length),h);top.append(img(visual?.art||q.lesson.art,160,120),info);panel.append(top);
 const facts=factCards(q);if(facts)panel.append(facts);
 panel.append(el('p',q.prompt,'review-prompt'),choiceCards(q,a));
 if(!a.outcome){
  if(a.wrong){const msg=el('p','もう一度、考えてみよう。','review-retry');msg.setAttribute('role','status');panel.append(msg);}
  if(a.hint)panel.append(el('p','ヒント：'+q.hint,'review-hint'));
  const actions=el('div',undefined,'review-actions');actions.append(btn('ヒント','hint'),btn('解説を見て進む','explain'));panel.append(actions);
 }else{
  const feedback=el('section',undefined,'review-feedback');feedback.append(el('h3',OUTCOME_LABELS[a.outcome]),el('p','答え：'+q.choices[q.correct],'review-correct-answer'),el('p',q.why),termLink(q));panel.append(feedback);
  const next=btn(state.index===c.questions.length-1?'まとめを見る →':'次のチャレンジ →','next');next.className='primary review-next';panel.append(next);
 }
 panel.append(fold('関連する街の体験',el('p',q.lesson.title),link('街へ戻る','index.html')));return panel;
}
function draw(){drawGrades();const c=getReviewCourse(state.grade);root.replaceChildren(state.done?result(c):question(c));if(ruby){applyFurigana(root,true);applyFurigana(grades,true);}}
function focusHeading(){root.querySelector('h2')?.focus({preventScroll:true});root.scrollIntoView({block:'start'});}
document.querySelector('#review-ruby').addEventListener('click',e=>{ruby=!ruby;draw();e.currentTarget.setAttribute('aria-pressed',String(ruby));});
document.querySelector('#review-restart').addEventListener('click',()=>{state=startReview(state.grade);draw();focusHeading();status.textContent='はじめからチャレンジします。';});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-review-action]');if(!b||b.disabled)return;const action=b.dataset.reviewAction,id=b.dataset.id;
 if(action==='grade'||action==='again'){state=startReview(action==='grade'?id:state.grade);draw();focusHeading();status.textContent='コースを開始しました。';return;}
 const next=reviewAction(state,action,action==='answer'?Number(id):undefined);if(!next)return;state=next;draw();
 if(action==='next'){focusHeading();status.textContent=state.done?'ふりかえりを完了しました。':'次のチャレンジです。';}
 else if(state.answers[state.index].outcome){root.querySelector('.review-next')?.focus({preventScroll:true});status.textContent='解説を表示しました。';}
 else{root.querySelector('[data-review-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'') )?.focus({preventScroll:true});status.textContent=action==='answer'?'もう一度考えてみよう。ヒントを表示しました。':'ヒントを表示しました。';}
});
draw();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
