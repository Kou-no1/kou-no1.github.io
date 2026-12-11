import {MISSION_CASES,getMission,missionSelection,missionCompare,recommendedMission} from './mission-model.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#mission-topics'),content=document.querySelector('#mission-case'),status=document.querySelector('#mission-status');
const selection=missionSelection(location.search),recommended=recommendedMission(selection.grade);
let active=getMission(selection.id),env=active.initialEnv,a=active.initialA,b=active.initialB,shown=false,priority=null,ruby=false;
const fmt=n=>n.toLocaleString('ja-JP');
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function button(text,action,id){const n=el('button',text);n.type='button';n.dataset.missionAction=action;if(id!==undefined)n.dataset.id=id;return n;}
function pressed(n,value){n.setAttribute('aria-pressed',String(value));return n;}
function link(text,href){const n=el('a',text,'map-link');n.href=href;return n;}
function group(label){const g=el('div',undefined,'mission-options');g.setAttribute('role','group');g.setAttribute('aria-label',label);return g;}
function reset(){shown=false;priority=null;}
function setCase(s){active=s;env=s.initialEnv;a=s.initialA;b=s.initialB;reset();}
function focus(action,id){document.querySelector('[data-mission-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':''))?.focus({preventScroll:true});}
function drawTopics(){topics.replaceChildren(...MISSION_CASES.map(s=>{const n=pressed(button(undefined,'topic',s.id),active.id===s.id);n.className='map-topic mission-topic';const img=el('img');img.src='assets/'+s.art;img.alt='';img.width=160;img.height=112;img.addEventListener('error',()=>img.hidden=true,{once:true});const copy=el('span');copy.append(el('small',s.band+(s.id===recommended&&selection.grade!=='free'?' · おすすめ':'')),el('strong',s.title),el('span',s.role+'になって考える'));n.append(img,copy);return n;}));}
function choices(list,action,current,label){const g=group(label);for(const o of list){const n=pressed(button(undefined,action,o.id),current===o.id);n.append(el('strong',o.label),el('small',o.desc));g.append(n);}return g;}
function table(data,cls='mission-details'){const wrap=el('div',undefined,'mission-table-wrap'),t=el('table',undefined,cls);t.append(el('caption',data.caption));const head=el('thead'),hr=el('tr');for(const c of data.columns){const th=el('th',c);th.scope='col';hr.append(th);}head.append(hr);t.append(head);const body=el('tbody');for(const row of data.rows){const tr=el('tr');row.forEach((v,i)=>{const cell=el(i===0?'th':'td',v);if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}t.append(body);wrap.append(t);return wrap;}
function result(){
 const r=missionCompare(active.id,env,a,b),s=el('section',undefined,'map-result mission-result');
 const h=el('h3','2つの作戦をくらべよう');h.id='mission-result-heading';h.tabIndex=-1;s.append(h,el('p','共通の条件：'+active.environments.find(x=>x.id===env).label,'map-comparison'));
 if(r.samePlan)s.append(el('p','同じ作戦を選んでいるので、結果も同じになります。','map-notice'));
 const cards=el('div',undefined,'mission-plan-results');for(const [tag,id,data] of [['A',a,r.first],['B',b,r.second]]){const c=el('article',undefined,'map-node');c.dataset.plan=tag;c.dataset.valid=String(data.valid);c.append(el('h4',tag+'：'+active.plans.find(x=>x.id===id).label),el('p',data.note,data.valid?'map-fixed':'map-notice'),table(data.details));cards.append(c);}s.append(cards);
 const wrap=el('div',undefined,'mission-table-wrap'),tab=el('table',undefined,'mission-comparison');tab.append(el('caption','同じ条件での数値比較（差＝B−A）'));const thead=el('thead'),tr=el('tr');for(const name of ['くらべること','A','B','差']){const th=el('th',name);th.scope='col';tr.append(th);}thead.append(tr);tab.append(thead);
 const body=el('tbody');for(const m of r.rows){const row=el('tr');row.dataset.metric=m.id;row.dataset.a=String(m.a);row.dataset.b=String(m.b);row.dataset.delta=String(m.delta);const th=el('th',m.label+'（'+m.unit+'）');th.scope='row';row.append(th,el('td',fmt(m.a)),el('td',fmt(m.b)),el('td',(m.delta>0?'+':'')+fmt(m.delta)));body.append(row);}tab.append(body);wrap.append(tab);s.append(wrap);
 s.append(el('h4','何を大切にする？'),el('p','どちらの作戦も、数字だけで人の能力や優劣を決めません。重視することを選び、理由を考えよう。'));
 const ps=group('大切にすること');for(const p of active.priorities)ps.append(pressed(button(p.label,'priority',p.id),priority===p.id));s.append(ps);
 const chosen=active.priorities.find(p=>p.id===priority);if(chosen){const reflect=el('section',undefined,'mission-reflection');reflect.append(el('h4','説明のヒント'),el('p',chosen.prompt),el('p','「私は '+chosen.label+' を大切にしたい。AとBを比べると、＿＿が＿＿から＿＿になった。だから＿＿。」'),el('p','理由は紙や話し合いで説明しよう。自動採点・記録はありません。','map-fixed'));s.append(reflect);}
 s.append(el('p',active.limit,'map-notice'));const links=el('div',undefined,'map-options');links.append(link('紙ワークで深める','index.html?worksheet='+active.worksheet),link('用語を確かめる','glossary.html?term='+active.term));if(active.map)links.append(link('経済のつながりを見る','economy-map.html?case='+active.map));s.append(links);return s;
}
function draw(){const hero=el('section',undefined,'map-hero'),img=el('img');img.src='assets/'+active.art;img.alt='';img.width=240;img.height=168;img.addEventListener('error',()=>img.hidden=true,{once:true});const copy=el('div'),heading=el('h2',active.title);heading.tabIndex=-1;copy.append(el('small',active.band+' · '+active.role),heading,el('p',active.intro));hero.append(img,copy);
 const c=el('section',undefined,'map-panel');c.append(el('h3','1. 街の条件をえらぶ'),el('p',active.fixed,'map-fixed'),choices(active.environments,'env',env,'共通の条件'),el('h3','2. 作戦A・Bをえらぶ'),el('p','同じ街の条件で2つの作戦を比較します。違うところを確認しよう。'));
 const plans=el('div',undefined,'mission-plan-results');for(const [tag,id,action] of [['A',a,'plan-a'],['B',b,'plan-b']]){const pane=el('section',undefined,'mission-plan');pane.append(el('h4','作戦'+tag),choices(active.plans,action,id,'作戦'+tag));plans.append(pane);}c.append(plans);
 const actions=el('div',undefined,'map-options'),compare=button('3. 作戦を実行してくらべる','compare');compare.className='primary';actions.append(compare,button('はじめの作戦に戻す','reset'),pressed(button('ふりがな','ruby'),ruby));c.append(actions);content.replaceChildren(hero,c);if(shown)content.append(result());else content.append(el('p','2つの作戦をえらんだら、実行して結果をくらべよう。','map-notice mission-locked'));if(ruby)applyFurigana(content,true);
}
document.addEventListener('click',e=>{const n=e.target.closest('[data-mission-action]');if(!n||n.disabled)return;const action=n.dataset.missionAction,id=n.dataset.id;
 if(action==='topic'){const s=getMission(id);if(!s)return;setCase(s);drawTopics();draw();content.querySelector('h2').focus();return;}
 if(action==='env'&&active.environments.some(x=>x.id===id)){env=id;reset();}
 else if(action==='plan-a'&&active.plans.some(x=>x.id===id)){a=id;reset();}
 else if(action==='plan-b'&&active.plans.some(x=>x.id===id)){b=id;reset();}
 else if(action==='compare'){shown=true;draw();document.querySelector('#mission-result-heading').focus();return;}
 else if(action==='reset'){setCase(active);}
 else if(action==='ruby'){ruby=!ruby;}
 else if(action==='priority'&&shown&&active.priorities.some(x=>x.id===id)){priority=id;}
 else return;draw();focus(action,id);status.textContent=action==='priority'?'説明のヒントを表示しました。':action==='ruby'?'読み方を変更しました。':'選択を変更しました。';
});
drawTopics();draw();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
