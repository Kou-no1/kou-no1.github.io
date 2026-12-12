(()=>{'use strict';
const G=MUSEUMGUIDE,D=MUSEUM;
const $=id=>document.getElementById(id);
const text=(id,value)=>{$(id).textContent=value;};
const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
let current=G.selected(new URLSearchParams(location.search).get('object')),activePlan=null;
const objectButtons=new Map(),planButtons=new Map();
function choose(id,focus=false){
 const c=G.card(id);if(!c)return;
 current=c;
 // Keep the selected worksheet shareable and restore it after browser Back or reload.
 // This is a stable content ID, not a learning record or personal identifier.
 if(focus){try{const url=new URL(location.href);url.searchParams.set('object',c.id);history.replaceState(history.state,'',url);}catch{}}
 for(const [key,b] of objectButtons)b.setAttribute('aria-pressed',String(key===id));
 text('guide-status',c.name+' の観察ワーク');
 text('guide-title',c.name+' のしくみ');
 const fig=$('guide-sheet-image');fig.hidden=false;fig.alt=c.name+'の生成外観イラスト';fig.src=c.image;
 text('guide-print-id','S58 / '+c.id);
 $('guide-sources').replaceChildren(...c.sources.map(s=>{const li=make('li'),a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,make('small','','（資料確認日：'+s.checkedAt+'）'));return li;}));
 text('guide-intro','先に予想し、模型を動かしてから答えを考えよう。');
 text('guide-question',c.question);
 $('guide-choices').replaceChildren(...c.choices.map(q=>make('li','',q)));
 text('guide-parts','注目する部品：'+c.parts.map(p=>p.name).join('・'));
 text('guide-safety',c.safety);
 const answer='答え：'+c.choices[c.answer]+'。 '+c.explanation;
 text('guide-answer',answer);text('guide-print-answer',answer);
 $('guide-work').querySelector('details').open=false;
 for(const [element,route] of [['guide-gallery','gallery'],['guide-open','open'],['guide-workbook','workbook'],['guide-quiz','part-quiz']])$(element).href=c.routes[route];
 if(focus){$('guide-title').focus({preventScroll:true});$('guide-work').scrollIntoView({block:'start',behavior:'instant'});}
}
function choosePlan(id){
 const p=G.plan(id);if(!p)return;activePlan=id;
 for(const [key,b] of planButtons)b.setAttribute('aria-pressed',String(key===activePlan));
 const box=$('guide-plan-detail');box.hidden=false;box.className='guide-plan-detail';
 const actions=make('div','guide-choices');
 for(const objectId of p.ids){const c=G.card(objectId);if(!c)continue;const b=make('button','guide-entry guide-secondary',c.name+' を観察する');b.type='button';b.addEventListener('click',()=>choose(objectId,true));actions.append(b);}
 box.replaceChildren(make('h3','',p.title+'｜'+p.time),make('p','',p.goal),make('p','','声かけ：'+p.talk),actions);
}
for(const p of G.allPlans()){
 const b=make('button','guide-card');b.type='button';b.setAttribute('aria-pressed','false');
 b.append(make('strong','',p.title),make('small','',p.level+' · '+p.time),make('span','',p.goal));
 b.addEventListener('click',()=>choosePlan(p.id));planButtons.set(p.id,b);$('guide-plans').append(b);
}
for(const c of G.list()){
 const b=make('button','guide-card');b.type='button';b.setAttribute('aria-pressed','false');
 const img=make('img');img.src=c.image;img.alt='';img.width=160;img.height=120;img.loading='lazy';img.addEventListener('error',()=>img.hidden=true);
 b.append(img,make('strong','',c.name));b.addEventListener('click',()=>choose(c.id,true));objectButtons.set(c.id,b);$('guide-objects').append(b);
}
async function print(mode){const img=$('guide-sheet-image');try{await img.decode();}catch{}document.body.dataset.print=mode;window.print();}
$('guide-print-learner').addEventListener('click',()=>print('learner'));
$('guide-print-teacher').addEventListener('click',()=>print('teacher'));
window.addEventListener('afterprint',()=>delete document.body.dataset.print);
$('guide-sheet-image').addEventListener('error',e=>{e.currentTarget.hidden=true;});
choose(current.id);
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
