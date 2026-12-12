import {MISSION_CASES,getMission,missionSelection,recommendedMission} from './mission-model.mjs';
import {startMission,missionTransition,missionPresentation} from './mission-visual-state.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#mission-topics'),content=document.querySelector('#mission-case'),status=document.querySelector('#mission-status');
const selection=missionSelection(location.search),recommended=recommendedMission(selection.grade);
let state=startMission(selection.id),ruby=false;
const fmt=n=>n.toLocaleString('ja-JP');
const roles={family:'買い物をする人',store:'文房具屋の店長',city:'市長・住民',cycle:'街の経済チーム'};
const pictures={family:{needed:['products/water','products/bread'],sticker:['products/water','products/bread','products/sticker'],cookie:['products/water','products/bread','products/cookie'],both:['products/water','products/bread','products/sticker','products/cookie']},city:{wide:['glossary/public'],school:['interior-mayor'],roads:['glossary/allocation']},cycle:{normal:['city-map'],stock:['glossary/stock'],price:['glossary/prices']}};
const metricArt={total:'glossary/spending',remaining:'glossary/budget',needs:'products/basket',sold:'glossary/sales',unmet:'glossary/demand',stock:'glossary/stock',sales:'glossary/sales',profit:'glossary/profit',cash:'glossary/saving',tax:'glossary/tax',available:'glossary/allocation',extra:'glossary/public',unfunded:'glossary/public',bought:'interior-market',missing:'glossary/supply',inventory:'glossary/stock',home:'interior-family',shop:'interior-store',service:'glossary/public'};
function el(tag,t,cls){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;}
function button(t,a,id){const n=el('button',t);n.type='button';n.dataset.missionAction=a;if(id!==undefined)n.dataset.id=String(id);return n;}
function pressed(n,v){n.setAttribute('aria-pressed',String(v));return n;}
function link(t,href){const n=el('a',t,'map-link');n.href=href;return n;}
function group(label,cls='mission-options'){const g=el('div',undefined,cls);g.setAttribute('role','group');g.setAttribute('aria-label',label);return g;}
function image(path,w=160,h=112){const img=el('img');img.src='assets/'+path;img.alt='';img.width=w;img.height=h;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.hidden=true,{once:true});return img;}
function fold(key,t,...nodes){const d=el('details',undefined,'map-fold mission-fold');d.dataset.fold=key;d.append(el('summary',t),...nodes);return d;}
function focus(action,id){document.querySelector('[data-mission-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':''))?.focus({preventScroll:true});}
function drawTopics(){
 topics.replaceChildren(...MISSION_CASES.map(c=>{
  const n=pressed(button(undefined,'topic',c.id),state.id===c.id);n.className='map-topic mission-topic';
  const copy=el('span',undefined,'map-topic-copy');copy.append(el('strong',roles[c.id]),el('small',c.title),el('span',c.band+(c.id===recommended&&selection.grade!=='free'?' · おすすめ':''),'mission-band'),el('span',state.id===c.id?'✓ 選択中':'挑戦する →','map-topic-cta'));
  n.append(image(c.art,240,160),copy);return n;
 }));
}
function summary(c){const rows=el('div',undefined,'mission-selected');for(const [i,label,list,id] of [[0,'街の条件',c.environments,state.env],[1,'作戦A',c.plans,state.a],[2,'作戦B',c.plans,state.b]]){const b=button(undefined,'step',i);b.append(el('small',label),el('strong',list.find(x=>x.id===id).label),el('span','変更 →','mission-edit'));rows.append(b);}return rows;}
function steps(){const steps=el('ol',undefined,'mission-progress');['条件','作戦A','作戦B','比較'].forEach((t,i)=>{const li=el('li',undefined,state.step===i?'current':state.step>i?'done':'');if(state.step===i)li.setAttribute('aria-current','step');li.append(el('span',String(i+1)),el('strong',t));steps.append(li);});return steps;}
function optionCards(c,list,action,current,label){
 const g=group(label,'mission-options mission-visual-options');
 for(const o of list){
  const n=pressed(button(undefined,action,o.id),current===o.id);n.className='mission-choice';
  if(action!=='env'){
   const art=c.id==='store'?['products/notebook']:pictures[c.id]?.[o.id];
   if(art){const pics=el('span',undefined,'mission-choice-art');for(const path of art)pics.append(image(path+'.webp',80,80));n.append(pics);}
  }
  if(c.id==='store'&&action!=='env'){const [qty,price]=o.id.split('-');const values=el('span',undefined,'mission-store-values');values.append(el('strong',qty+'冊'),el('strong',price+'C／冊'));n.append(values);}
  else n.append(el('strong',o.label));
  if(action==='env'||c.id==='city'||c.id==='cycle')n.append(el('small',o.desc));
  if(current===o.id)n.append(el('span','✓ 選択中','mission-choice-state'));g.append(n);
 }
 return g;
}
function table(data,cls='mission-details'){const wrap=el('div',undefined,'mission-table-wrap'),t=el('table',undefined,cls);t.append(el('caption',data.caption));const head=el('thead'),hr=el('tr');for(const c of data.columns){const th=el('th',c);th.scope='col';hr.append(th);}head.append(hr);t.append(head);const body=el('tbody');for(const row of data.rows){const tr=el('tr');row.forEach((v,i)=>{const cell=el(i===0?'th':'td',v);if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}t.append(body);wrap.append(t);return wrap;}
function result(c){
 const r=missionPresentation(state),s=el('section',undefined,'map-result mission-result');
 const h=el('h3','2つの作戦をくらべよう');h.id='mission-result-heading';h.tabIndex=-1;s.append(h,el('p','共通の条件：'+r.labels.env,'map-comparison'));
 if(r.samePlan)s.append(el('p','同じ作戦なので、結果も同じだよ。','map-notice'));
 const cards=el('div',undefined,'mission-plan-results');
 for(const [tag,title,data] of [['A',r.labels.a,r.first],['B',r.labels.b,r.second]]){
  const card=el('article',undefined,'map-node mission-plan-result');card.dataset.plan=tag;card.dataset.valid=String(data.valid);
  card.append(el('span','作戦 '+tag,'mission-plan-tag'),el('h4',title),el('p',data.valid?'試算結果':'予算オーバー・実行できない案',data.valid?'mission-valid':'mission-invalid'),el('p',data.note,'map-fixed'),fold('plan-'+tag,'作戦の内訳',table(data.details)));cards.append(card);
 }s.append(cards);
 const metrics=el('div',undefined,'mission-metric-grid');
 for(const m of r.rows){
  const card=el('article',undefined,'mission-metric-card');card.dataset.metric=m.id;card.dataset.a=String(m.a);card.dataset.b=String(m.b);card.dataset.delta=String(m.delta);
  const heading=el('div',undefined,'mission-metric-heading');if(metricArt[m.id])heading.append(image(metricArt[m.id]+'.webp',60,60));heading.append(el('h4',m.label));card.append(heading);
  const pair=el('div',undefined,'map-values');for(const [label,value] of [['A',m.a],['B',m.b]]){const box=el('div');box.append(el('small','作戦 '+label),el('strong',fmt(value)+' '+m.unit));pair.append(box);}
  card.append(pair,el('p','B−A：'+(m.delta>0?'+':'')+fmt(m.delta)+' '+(m.unit==='%'?'ポイント':m.unit),'mission-delta'));metrics.append(card);
 }
 s.append(metrics);
 const wrap=el('div',undefined,'mission-table-wrap'),tab=el('table',undefined,'mission-comparison');tab.append(el('caption','同じ条件での数値比較（差＝B−A）'));const thead=el('thead'),tr=el('tr');for(const name of ['くらべること','A','B','差']){const th=el('th',name);th.scope='col';tr.append(th);}thead.append(tr);tab.append(thead);
 const body=el('tbody');for(const m of r.rows){const row=el('tr'),th=el('th',m.label+'（'+m.unit+'）');th.scope='row';row.append(th,el('td',fmt(m.a)),el('td',fmt(m.b)),el('td',(m.delta>0?'+':'')+fmt(m.delta)));body.append(row);}tab.append(body);wrap.append(tab);s.append(fold('comparison-table','数値を表で見る',wrap));
 s.append(el('h3','何を大切にする？'),el('p','数字だけで優劣を決めないよ。','map-fixed'));
 const ps=group('大切にすること','mission-options mission-priorities');for(const p of c.priorities)ps.append(pressed(button(p.label,'priority',p.id),state.priority===p.id));s.append(ps);
 const chosen=c.priorities.find(p=>p.id===state.priority);if(chosen){const reflect=el('section',undefined,'mission-reflection');reflect.append(el('h4',chosen.label),el('p',chosen.prompt),el('p','私は＿＿を大切にしたい。AとBを比べると、＿＿が＿＿から＿＿になった。だから＿＿。'),el('p','紙や話し合いで説明しよう。自動採点・記録はありません。','map-fixed'));s.append(reflect);}
 s.append(el('p','架空の条件による比較。現実の経済・政策・能力の評価ではありません。','map-fixed'),fold('limits','この模型の約束',el('p',c.limit)));
 const links=el('div',undefined,'map-options');links.append(link('紙ワークで深める','index.html?worksheet='+encodeURIComponent(c.worksheet)),link('図鑑で確かめる','glossary.html?term='+encodeURIComponent(c.term)));if(c.map)links.append(link('しくみマップ','economy-map.html?case='+encodeURIComponent(c.map)));s.append(links);return s;
}
function draw(keep=true){
 const opened=new Set(keep?Array.from(content.querySelectorAll('details[data-fold][open]'),d=>d.dataset.fold):[]);
 const c=getMission(state.id),hero=el('section',undefined,'map-hero'),copy=el('div'),heading=el('h2',c.title);heading.tabIndex=-1;copy.append(el('small',c.role+' · '+c.band),heading,el('p',c.intro));hero.append(image(c.art,240,168),copy);
 const controls=el('section',undefined,'map-panel mission-wizard');controls.append(steps(),summary(c));
 const title=el('h3',['1. 街の条件を選ぶ','2. 作戦Aを選ぶ','3. 作戦Bを選ぶ','4. 作戦の結果'][state.step]);title.id='mission-step-heading';title.tabIndex=-1;controls.append(title);
 if(state.step===0){controls.append(optionCards(c,c.environments,'env',state.env,'街の条件'),fold('fixed','変えない条件を確認',el('p',c.fixed)));}
 if(state.step===1)controls.append(optionCards(c,c.plans,'plan-a',state.a,'作戦A'));
 if(state.step===2)controls.append(optionCards(c,c.plans,'plan-b',state.b,'作戦B'));
 const actions=el('div',undefined,'map-options mission-actions');
 if(state.step>0&&state.step<3)actions.append(button('← 戻る','back'));
 if(state.step<3){const next=button(state.step===2?'2つの作戦を実行 →':'次へ →',state.step===2?'compare':'next');next.className='primary';actions.append(next);}
 actions.append(button('はじめから','reset'),pressed(button('ふりがな','ruby'),ruby));controls.append(actions);
 content.replaceChildren(hero,controls);if(state.shown)content.append(result(c));
 for(const d of content.querySelectorAll('details[data-fold]'))d.open=opened.has(d.dataset.fold);
 if(ruby){applyFurigana(content,true);applyFurigana(topics,true);}
}
document.addEventListener('click',e=>{
 const n=e.target.closest('[data-mission-action]');if(!n||n.disabled)return;const action=n.dataset.missionAction,id=n.dataset.id;
 if(action==='ruby'){ruby=!ruby;drawTopics();draw();focus(action);return;}
 const old=state;state=missionTransition(state,action,id);if(old===state)return;
 if(action==='topic'){drawTopics();draw(false);content.querySelector('h2')?.focus();status.textContent='ミッションを変更しました。';return;}
 draw(action!=='reset');
 if(action==='compare')document.querySelector('#mission-result-heading')?.focus();
 else if(['next','back','step','reset'].includes(action))document.querySelector('#mission-step-heading')?.focus();
 else focus(action,id);
 status.textContent=action==='priority'?'説明のヒントを表示しました。':action==='compare'?'作戦の結果を表示しました。':'選択を変更しました。';
});
drawTopics();draw(false);
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
