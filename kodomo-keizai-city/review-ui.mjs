import {REVIEW_COURSES,getReviewCourse,startReview,reviewAction,reviewSummary,OUTCOME_LABELS} from './review-model.mjs';
import {applyFurigana} from './reading.mjs';
const grades=document.querySelector('#review-grades'),courseText=document.querySelector('#review-course'),root=document.querySelector('#review-question'),status=document.querySelector('#review-status');
let state=startReview(new URLSearchParams(location.search).get('grade')||'free'),ruby=false;
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function btn(text,action,id){const b=el('button',text);b.type='button';b.dataset.reviewAction=action;if(id!==undefined)b.dataset.id=String(id);return b;}
function link(text,href){const a=el('a',text,'review-link');a.href=href;return a;}
const termLink=(q)=>link('図鑑で復習する','glossary.html?term='+encodeURIComponent(q.term));
function drawGrades(){grades.replaceChildren(...REVIEW_COURSES.map(c=>{const b=btn(c.label,'grade',c.grade);b.setAttribute('aria-pressed',String(c.grade===state.grade));return b;}));const c=getReviewCourse(state.grade);courseText.textContent=c.title+'：'+c.basis+'。4つの体験に対応する確認問題です。';}
function progress(c){const list=el('ol',undefined,'review-steps');c.questions.forEach((q,i)=>{const li=el('li',String(i+1));if(state.answers[i].outcome){li.classList.add('checked');li.textContent='✓ '+(i+1);}if(!state.done&&state.index===i){li.classList.add('current');li.setAttribute('aria-current','step');}list.append(li);});return list;}
function result(c){const panel=el('section',undefined,'review-panel');const h=el('h2','ふりかえり完了！');h.tabIndex=-1;panel.append(h,el('p','4つの問題を確認できたね。ヒントや解説を使うことも大切な学びです。'),progress(c));const list=el('div',undefined,'review-summary');reviewSummary(state).forEach((r,i)=>{const card=el('article',undefined,'review-summary-card');card.append(el('h3',(i+1)+'. '+r.skill),el('p',r.label,'review-outcome '+r.outcome),el('p',c.questions[i].why),termLink(c.questions[i]));list.append(card);});panel.append(list,btn('もう一度このコースを学ぶ','again'),link('街の体験へ戻る','index.html'));return panel;}
function question(c){const q=c.questions[state.index],a=state.answers[state.index];const panel=el('section',undefined,'review-panel');panel.dataset.questionId=q.id;panel.append(progress(c));const top=el('div',undefined,'review-question-head');const pic=el('img');pic.src='assets/'+q.lesson.art+'.webp';pic.alt='';pic.width=160;pic.height=120;pic.addEventListener('error',()=>pic.hidden=true);const info=el('div');const h=el('h2',(state.index+1)+' / 4　'+q.skill);h.tabIndex=-1;info.append(el('small','関連する体験：'+q.lesson.title),h);top.append(pic,info);panel.append(top,el('p',q.prompt,'review-prompt'));
 const opts=el('div',undefined,'review-options');opts.setAttribute('role','group');opts.setAttribute('aria-label','答えをえらぶ');q.choices.forEach((v,i)=>{const b=btn(v,'answer',i);b.setAttribute('aria-pressed',String(a.choice===i));if(a.outcome){b.disabled=true;if(i===q.correct)b.classList.add('review-right');}opts.append(b);});panel.append(opts);
 if(!a.outcome){
  if(a.wrong){const msg=el('p','もう一度、考えてみよう。','review-retry');msg.setAttribute('role','status');panel.append(msg);}
  if(a.hint)panel.append(el('p','ヒント：'+q.hint,'review-hint'));
  const actions=el('div',undefined,'review-actions');actions.append(btn('ヒントを見る','hint'),btn('解説を見て進む','explain'));panel.append(actions);
 }else{
  const feedback=el('section',undefined,'review-feedback');feedback.append(el('h3',OUTCOME_LABELS[a.outcome]),el('p','答え：'+q.choices[q.correct]),el('p',q.why),termLink(q));panel.append(feedback);
  const next=btn(state.index===c.questions.length-1?'ふりかえりをまとめる →':'次の問題へ →','next');next.className='primary review-next';panel.append(next);
 }return panel;}
function draw(){drawGrades();const c=getReviewCourse(state.grade);root.replaceChildren(state.done?result(c):question(c));if(ruby)applyFurigana(root,true);}
function focusHeading(){root.querySelector('h2')?.focus({preventScroll:true});root.scrollIntoView({block:'start'});}
document.querySelector('#review-ruby').addEventListener('click',e=>{ruby=!ruby;draw();e.currentTarget.setAttribute('aria-pressed',String(ruby));});
document.querySelector('#review-restart').addEventListener('click',()=>{state=startReview(state.grade);draw();focusHeading();});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-review-action]');if(!b||b.disabled)return;const action=b.dataset.reviewAction,id=b.dataset.id;
 if(action==='grade'||action==='again'){state=startReview(action==='grade'?id:state.grade);draw();focusHeading();status.textContent='コースを開始しました。';return;}
 const next=reviewAction(state,action,action==='answer'?Number(id):undefined);if(!next)return;state=next;draw();
 if(action==='next'){focusHeading();status.textContent=state.done?'ふりかえりを完了しました。':'次の問題です。';}
 else if(state.answers[state.index].outcome){root.querySelector('.review-next')?.focus({preventScroll:true});status.textContent='解説を表示しました。';}
 else{root.querySelector('[data-review-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'') )?.focus({preventScroll:true});status.textContent='ヒントを表示しました。';}
});
draw();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
