import {RESEARCH_CASES,getResearch,checkResearchAnswer,compareResearch,formatResearch} from './research.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#research-topics'),root=document.querySelector('#research-case'),status=document.querySelector('#research-status');
let c=getResearch(new URLSearchParams(location.search).get('case'))||RESEARCH_CASES[0],answers=[null,null],value=c.initial,shown=false,ruby=false;
function el(tag,t,cls){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e;}
function button(t,a,id){const b=el('button',t);b.type='button';b.dataset.researchAction=a;if(id!==undefined)b.dataset.id=String(id);return b;}
function link(t,href){const a=el('a',t,'research-link');a.href=href;return a;}
function selected(b,yes){b.setAttribute('aria-pressed',String(yes));return b;}
function correctAt(i){return answers[i]!==null&&checkResearchAnswer(c.id,i,answers[i])?.correct===true;}
function reset(){answers=[null,null];value=c.initial;shown=false;}
function drawTopics(){topics.replaceChildren(...RESEARCH_CASES.map(t=>{const b=selected(button(t.icon+' '+t.title,'topic',t.id),t.id===c.id);b.append(el('small',t.grade));return b;}));}
function chart(){const section=el('section',undefined,'research-panel research-chart');section.append(el('h3',c.chartTitle));section.append(el('p','単位：'+c.unit+' ／ 棒の長さは0からの比較。すべて架空の値。','subtle'));
 const max=Math.max(1,...c.points.flatMap(p=>p.values)),legend=el('div',undefined,'research-legend');c.series.forEach((s,i)=>legend.append(el('span',s,'series-'+i)));section.append(legend);
 const table=el('table',undefined,'research-table'),head=el('thead'),hr=el('tr');const label=el('th','時点・条件');label.scope='col';hr.append(label);for(const s of c.series){const th=el('th',s);th.scope='col';hr.append(th);}head.append(hr);table.append(head);
 const body=el('tbody');for(const p of c.points){const tr=el('tr'),th=el('th',p.label);th.scope='row';tr.append(th);p.values.forEach((v,i)=>{const td=el('td');const n=el('strong',formatResearch(v)),track=el('div',undefined,'research-track'),fill=el('div',undefined,'research-fill series-'+i);fill.style.width=(v/max*100)+'%';track.setAttribute('aria-hidden','true');track.append(fill);td.append(n,track);tr.append(td);});body.append(tr);}table.append(body);section.append(table);return section;}
function questions(){const panel=el('section',undefined,'research-panel');panel.append(el('h2','2. 資料を読み解こう'));c.questions.forEach((q,i)=>{const box=el('section',undefined,'research-question');box.append(el('h3',(i+1)+'. '+q.prompt));const opts=el('div',undefined,'research-options');opts.setAttribute('role','group');opts.setAttribute('aria-label','問題'+(i+1));q.choices.forEach((opt,j)=>opts.append(selected(button(opt,'answer',i+'-'+j),answers[i]===j)));box.append(opts);if(answers[i]!==null){const r=checkResearchAnswer(c.id,i,answers[i]);const feedback=el('p',(r.correct?'正解！ ':'もう一度。 ')+r.message,r.correct?'research-correct':'research-retry');feedback.setAttribute('role','status');box.append(feedback);}panel.append(box);});return panel;}
function results(r,label){const div=el('section',undefined,'research-result');div.append(el('h3',label));for(const m of r){const line=el('div',undefined,'research-metric');line.append(el('span',m.label),el('strong',formatResearch(m.value)+' '+m.unit));div.append(line);}return div;}
function comparison(){const panel=el('section',undefined,'research-panel research-comparison');panel.append(el('h2','3. 条件を変えて確かめよう'));
 if(!c.questions.every((_,i)=>correctAt(i))){panel.append(el('p','資料の2問を考えると、比較実験が開きます。何度でも答え直せるよ。','research-locked'));return panel;}
 panel.append(el('p','変えない条件：'+c.fixed),el('h3',c.control));const opts=el('div',undefined,'research-options');opts.setAttribute('role','group');opts.setAttribute('aria-label',c.control);for(const o of c.choices)opts.append(selected(button(o.label,'condition',o.value),value===o.value));panel.append(opts);
 const reveal=button(shown?'結果を隠す':'予想したら結果を見よう','reveal');reveal.className='primary';panel.append(reveal);
 if(shown){const r=compareResearch(c.id,value),wrap=el('div',undefined,'research-results');wrap.append(results(r.baseline,'基準：'+c.choices.find(o=>o.value===c.baseline).label),results(r.selected,'選んだ条件：'+c.choices.find(o=>o.value===value).label));panel.append(wrap,el('p',r.formula,'research-formula'));const think=el('section',undefined,'research-think');think.append(el('h3','4. どこまで分かる？'),el('p',c.limit),el('h3','さらに考えよう'),el('p',c.think));panel.append(think);}return panel;}
function draw(){drawTopics();const head=el('section',undefined,'research-hero');const pic=el('img');pic.src='assets/'+c.art;pic.alt='';pic.width=320;pic.height=220;pic.addEventListener('error',()=>pic.hidden=true);const copy=el('div');copy.append(el('small','架空ニュース · '+c.grade),el('h2',c.headline),el('p',c.context));head.append(pic,copy);const actions=el('div',undefined,'research-actions');actions.append(selected(button('説明のふりがな','ruby'),ruby),button('このテーマを最初から','reset'));
 const evidence=el('section',undefined,'research-panel');evidence.append(el('h2','1. 資料を読む'),chart());
 const next=el('section',undefined,'research-panel research-next');next.append(el('h2','ことば・体験につなげよう'),el('p','図鑑で「'+c.word+'」を調べたり、関連する授業デモで比較したりできるよ。'),link('経済大図鑑へ','glossary.html'),link('関連する授業デモへ','teacher.html?topic='+encodeURIComponent(c.demo)));
 root.replaceChildren(head,actions,evidence,questions(),comparison(),next);
 if(ruby)applyFurigana(root,true);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-research-action]');if(!b)return;const a=b.dataset.researchAction,id=b.dataset.id;
 if(a==='topic'){const next=getResearch(id);if(!next)return;c=next;reset();}
 else if(a==='answer'){const [i,j]=id.split('-').map(Number);if(!checkResearchAnswer(c.id,i,j))return;answers[i]=j;shown=false;}
 else if(a==='condition'){if(!c.questions.every((_,i)=>correctAt(i))||!c.choices.some(o=>o.value===Number(id)))return;value=Number(id);shown=false;}
 else if(a==='reveal'){if(!c.questions.every((_,i)=>correctAt(i)))return;shown=!shown;}
 else if(a==='reset')reset();else if(a==='ruby')ruby=!ruby;else return;
 draw();const sel='[data-research-action="'+a+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'');document.querySelector(sel)?.focus({preventScroll:true});status.textContent=a==='reveal'?(shown?'結果を表示しました。':'結果を隠しました。'):a==='answer'?(correctAt(Number(id.split('-')[0]))?'正解しました。':'もう一度考えよう。'):'表示を更新しました。';
});
draw();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
