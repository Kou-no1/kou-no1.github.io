import {MAP_CASES,getMapCase,mapResult,mapPrediction} from './economy-map.mjs';
import {getTerm} from './glossary.mjs';
import {applyFurigana} from './reading.mjs';
const topics=document.querySelector('#map-topics'),content=document.querySelector('#map-case'),status=document.querySelector('#map-status');
const requested=getMapCase(new URLSearchParams(location.search).get('case'));
let active=requested??MAP_CASES[0],choice=active.initial,prediction=null,revealed=false,ruby=false;
const directions={up:'増える',same:'変わらない',down:'減る'};
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function button(text,action,id){const b=el('button',text);b.type='button';b.dataset.mapAction=action;if(id!==undefined)b.dataset.id=id;return b;}
function link(text,href){const a=el('a',text,'map-link');a.href=href;return a;}
function group(name){const g=el('div',undefined,'map-options');g.setAttribute('role','group');g.setAttribute('aria-label',name);return g;}
function pressed(b,v){b.setAttribute('aria-pressed',String(v));return b;}
function reset(){prediction=null;revealed=false;}
function announce(s){status.textContent=s;}
const fmt=n=>n.toLocaleString('ja-JP');
function drawTopics(){
 topics.replaceChildren(...MAP_CASES.map(s=>{
  const b=pressed(button(undefined,'topic',s.id),active.id===s.id);b.className='map-topic';
  const img=el('img');img.src='assets/'+s.art;img.alt='';img.width=160;img.height=112;img.addEventListener('error',()=>img.hidden=true,{once:true});
  const copy=el('span');copy.append(el('small',s.grade),el('strong',s.title),el('span',s.intro));b.append(img,copy);return b;
 }));
}
function buildResult(r){
 const section=el('section',undefined,'map-result');section.setAttribute('aria-labelledby','map-result-heading');
 const h=el('h3','変化のつながりをたどろう');h.id='map-result-heading';h.tabIndex=-1;
 const p=mapPrediction(active.id,choice,prediction);
 const feedback=el('p',(p.correct?'予想と同じ結果！':'予想と違う結果になったね。理由を確かめよう。')+' '+p.target.title+'は'+directions[p.direction]+'。','map-feedback');feedback.setAttribute('role','status');
 section.append(h,feedback,el('p','基準：'+active.values.find(o=>o.id===active.baseline).label+' ／ 比較：'+active.values.find(o=>o.id===choice).label,'map-comparison'));
 const names=new Map(r.groups.flat().map(n=>[n.id,n.title]));
 r.groups.forEach((nodes,index)=>{
  const level=el('div',undefined,'map-level');level.dataset.level=String(index+1);
  if(index){const arrow=el('div','↓ つながり','map-arrow');arrow.setAttribute('aria-hidden','true');section.append(arrow);}
  for(const n of nodes){
   const card=el('article',undefined,'map-node');card.dataset.node=n.id;card.dataset.before=String(n.before);card.dataset.after=String(n.value);card.dataset.delta=String(n.delta);
   card.append(el('h4',n.title),el('p',n.from.length?'関係する前の項目：'+n.from.map(id=>names.get(id)).join('・'):'変える条件','map-from'));
   const values=el('div',undefined,'map-values');
   for(const [name,val] of [['基準',n.before],['比較',n.value]]){const cell=el('div');cell.append(el('small',name),el('strong',fmt(val)+' '+n.unit));values.append(cell);}
   const delta=el('p',(n.delta>0?'＋':n.delta<0?'−':'±')+fmt(Math.abs(n.delta))+' '+(n.unit==='%'?'ポイント':n.unit)+'（'+directions[n.delta>0?'up':n.delta<0?'down':'same']+'）','map-delta');
   card.append(values,delta,el('p',n.why),link(getTerm(n.term).title+'を図鑑で確かめる','glossary.html?term='+encodeURIComponent(n.term)));level.append(card);
  }section.append(level);
 });
 section.append(el('p','この模型での条件と結果：'+active.limit,'map-notice'),el('h4','自分の言葉で説明しよう'),el('p','どの数字が変わり、どの条件は変えていない？ 矢印と数字を使って、紙や口頭で理由を説明してみよう。'));
 const links=el('div',undefined,'map-options');links.append(link('紙ワークで体験する','index.html?worksheet='+active.worksheet),link('架空ニュース研究所で深める','research.html?case='+active.research));section.append(links);
 return section;
}
function draw(){
 const result=mapResult(active.id,choice),hero=el('section',undefined,'map-hero'),img=el('img');img.src='assets/'+active.art;img.alt='';img.width=240;img.height=168;img.addEventListener('error',()=>img.hidden=true,{once:true});
 const copy=el('div'),heading=el('h2',active.title);heading.tabIndex=-1;copy.append(el('small',active.grade),heading,el('p',active.intro));hero.append(img,copy);
 const controls=el('section',undefined,'map-panel');controls.append(el('h3','1. 条件を選ぶ'),el('p','変えない条件：'+active.fixed,'map-fixed'));
 const options=group(active.control);for(const o of active.values)options.append(pressed(button(o.label,'choice',o.id),choice===o.id));controls.append(options,el('h3','2. 予想する'),el('p','基準（'+active.values.find(o=>o.id===active.baseline).label+'）に比べて「'+result.target.title+'」はどうなる？'));
 const preds=group('変化の予想');for(const id of ['up','same','down'])preds.append(pressed(button(directions[id],'predict',id),prediction===id));controls.append(preds);
 const reveal=button('3. つながりを見る','reveal');reveal.className='primary';reveal.disabled=prediction===null||revealed;
 const actions=el('div',undefined,'map-options');actions.append(reveal,button('予想をやり直す','reset'),pressed(button('ふりがな','ruby'),ruby));controls.append(actions);
 content.replaceChildren(hero,controls);
 if(revealed)content.append(buildResult(result));else content.append(el('p','予想を選んだら、基準と比較の結果を見られます。','map-notice map-locked'));
 if(ruby)applyFurigana(content,true);
}
function focus(action,id){const selector='[data-map-action="'+action+'"]'+(id!==undefined?'[data-id="'+CSS.escape(id)+'"]':'');document.querySelector(selector)?.focus({preventScroll:true});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-map-action]');if(!b||b.disabled)return;const a=b.dataset.mapAction,id=b.dataset.id;
 if(a==='topic'){const s=getMapCase(id);if(!s)return;active=s;choice=s.initial;reset();drawTopics();draw();content.querySelector('h2').focus();return;}
 if(a==='choice'&&active.values.some(o=>o.id===id)){choice=id;reset();draw();focus(a,id);announce('条件を変更しました。予想を選び直そう。');}
 else if(a==='predict'&&Object.hasOwn(directions,id)){prediction=id;revealed=false;draw();focus(a,id);}
 else if(a==='reveal'&&prediction!==null){revealed=true;draw();document.querySelector('#map-result-heading').focus();}
 else if(a==='reset'){reset();draw();focus(a);announce('予想をリセットしました。');}
 else if(a==='ruby'){ruby=!ruby;draw();focus(a);}
});
drawTopics();draw();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
