import {DEMOS,compareDemo,formatMetric,demoDifference,teacherLinks} from './teacher-model.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#topics'),main=document.querySelector('#demo'),status=document.querySelector('#demo-status');
const requestedTopic=new URLSearchParams(location.search).get('topic');
let topic=DEMOS.find(t=>t.id===requestedTopic)||DEMOS[0],choice=topic.initial,shown=false,ruby=false;
const say=t=>status.textContent=t;
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,action,id,pressed){const b=node('button',text);b.type='button';b.dataset.demoAction=action;if(id!==undefined)b.dataset.id=id;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));return b;}
function drawTopics(){topics.replaceChildren(...DEMOS.map(t=>{const b=button(t.title,'topic',t.id,t.id===topic.id);const small=node('small',t.grade);b.prepend(small);return b;}));}
function compareColumn(r,cls){const section=node('section',undefined,'demo-column '+cls);section.append(node('h3',r.label));for(const m of r.metrics){const line=node('div',undefined,'demo-metric');line.append(node('span',m.label),node('strong',formatMetric(m.value,m.unit)));section.append(line);}return section;}
function differenceTable(){
 const wrap=node('div',undefined,'demo-diff-wrap'),table=node('table',undefined,'demo-difference');table.append(node('caption','数字の差を確かめよう（比較−基準）'));
 const head=node('thead'),hr=node('tr');for(const text of ['項目','基準','比較','差']){const th=node('th',text);th.scope='col';hr.append(th);}head.append(hr);table.append(head);
 const body=node('tbody');for(const m of demoDifference(topic.id,choice)){const tr=node('tr');tr.dataset.before=String(m.before);tr.dataset.after=String(m.after);tr.dataset.delta=String(m.delta);const th=node('th',m.label+'（'+m.unit+'）');th.scope='row';tr.append(th,node('td',m.before.toLocaleString('ja-JP',{maximumFractionDigits:2})),node('td',m.after.toLocaleString('ja-JP',{maximumFractionDigits:2})),node('td',(m.delta>0?'+':'')+m.delta.toLocaleString('ja-JP',{maximumFractionDigits:2})));body.append(tr);}table.append(body);wrap.append(table);return wrap;
}
function learningLinks(){
 const section=node('section',undefined,'demo-next');section.append(node('h3','授業のあとで深めよう'),node('p','関連教材へ移動します。紙ワークは同じ分野の別の条件を含みます。'));
 const data=teacherLinks(topic.id),links=[['ことばを確かめる','glossary.html?term='+data.term],['紙ワークの入口','index.html?worksheet='+data.worksheet],['架空ニュース研究所','research.html?case='+data.research]];
 if(data.map)links.push(['経済のしくみマップ','economy-map.html?case='+data.map]);
 const group=node('div',undefined,'demo-actions');for(const [label,href] of links){const a=node('a',label,'demo-related-link');a.href=href;group.append(a);}section.append(group);return section;
}
function draw(){
 drawTopics();
 const card=node('section',undefined,'demo-card'),intro=node('div',undefined,'demo-intro'),pic=node('img');pic.src='assets/'+topic.art;pic.alt='';pic.addEventListener('error',()=>pic.hidden=true);const copy=node('div');copy.append(node('p','予想する','demo-kicker'),node('h2',topic.question),node('p',topic.fixed,'demo-fixed'));intro.append(pic,copy);card.append(intro);
 const options=node('div',undefined,'demo-choices');options.setAttribute('role','group');options.setAttribute('aria-label','比較する条件');for(const c of topic.choices)options.append(button(c.label,'choice',c.id,c.id===choice));card.append(options);
 const controls=node('div',undefined,'demo-actions');controls.append(button(shown?'結果を隠してもう一度':'結果を見せる','reveal'),button('このテーマを最初に戻す','reset'));controls.firstChild.className='primary';controls.firstChild.setAttribute('aria-expanded',String(shown));controls.firstChild.setAttribute('aria-controls','demo-reveal-content');card.append(controls);
 const revealed=node('div');revealed.id='demo-reveal-content';revealed.hidden=!shown;
 if(shown){const r=compareDemo(topic.id,choice),results=node('div',undefined,'demo-results');results.append(compareColumn(r.baseline,'baseline'),compareColumn(r.selected,'selected'));revealed.append(node('h2','結果をくらべよう'),results,differenceTable());const think=node('div',undefined,'demo-think');think.append(node('h2','みんなで考えよう'),node('p',topic.think));revealed.append(think,learningLinks());const actions=node('div',undefined,'demo-actions');actions.append(button('結果を印刷する','print'));revealed.append(actions);}else{const placeholder=node('div','先に予想しよう。結果は先生がボタンで表示します。','demo-placeholder');card.append(placeholder);}card.append(revealed);
 main.replaceChildren(card);if(ruby)applyFurigana(main,true);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-demo-action]');if(!b)return;const a=b.dataset.demoAction,id=b.dataset.id;
 if(a==='topic'){const t=DEMOS.find(v=>v.id===id);if(!t)return;topic=t;choice=t.initial;shown=false;}
 else if(a==='choice'){if(!topic.choices.some(c=>c.id===id))return;choice=id;shown=false;}
 else if(a==='reveal')shown=!shown;
 else if(a==='reset'){choice=topic.initial;shown=false;}else if(a==='print'&&shown){window.print();return;}else return;
 draw();const selector='[data-demo-action="'+a+'"]'+(id?'[data-id="'+CSS.escape(id)+'"]':'');document.querySelector(selector)?.focus({preventScroll:true});say(shown?'比較結果を表示しました。':'条件を表示しました。');
});
const big=document.querySelector('#big'),full=document.querySelector('#full'),rubyButton=document.querySelector('#demo-ruby'),contrast=document.querySelector('#demo-contrast');
rubyButton.addEventListener('click',()=>{ruby=!ruby;rubyButton.setAttribute('aria-pressed',String(ruby));draw();rubyButton.focus({preventScroll:true});say(ruby?'主なことばにふりがなを表示しました。':'ふりがなを非表示にしました。');});
contrast.addEventListener('click',()=>{const on=document.body.classList.toggle('demo-contrast');contrast.setAttribute('aria-pressed',String(on));say(on?'高コントラスト表示にしました。':'通常の表示に戻しました。');});
big.addEventListener('click',()=>{const on=document.body.classList.toggle('demo-big');big.setAttribute('aria-pressed',String(on));});
if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen){full.hidden=true;}else{
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{say('この端末では全画面にできません。大きく表示を利用してください。');}});
 document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-pressed',String(!!document.fullscreenElement)));
}
draw();
