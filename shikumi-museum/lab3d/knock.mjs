import {start,change,pose,parts,outcome,finding} from './knock-model.mjs';
import {defs,diagram,tipView,icon,track} from './knock-diagram.mjs';

const $=id=>document.getElementById(id);
const access=S58ACCESS.mount({host:$('access'),status:$('speech')});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.body.insertAdjacentHTML('afterbegin','<svg style="position:absolute;width:0;height:0" aria-hidden="true">'+defs+'</svg>');
let light=false, stepping=false, state=start(), engine=null, loadId=0, loading=false, frame=0;
const say=(id,message)=>$(id).textContent=message;
const buttons=(selector,fn)=>document.querySelectorAll(selector).forEach(fn);
function draw(t){
  const m=pose(state,t);
  if(engine)engine.update(m);
  else $('drawing').innerHTML=diagram(m);
  $('lens').innerHTML=tipView(m);
  $('track').hidden=state.part!=='rotor'||state.test!=='normal'||m.separated;
  if(!$('track').hidden)$('slots').innerHTML=track(m);
}
function controls(){
  const asking=state.test==='ask', fixed=asking||state.held, apart=state.mode==='apart';
  $('choices').hidden=!asking;
  $('press').hidden=asking||(!apart&&state.test==='observed');
  $('press').classList.toggle('hint',!state.clicks);
  $('press').innerHTML=state.held?'はなす':apart?'組み立てる':'おす <b aria-hidden="true">➜</b>';
  $('press').setAttribute('aria-disabled',String(!!frame));
  $('step').disabled=state.held;
  say('track-press',state.held?'はなす':'おす');
  $('track-press').setAttribute('aria-disabled',String(!!frame));
  $('step').setAttribute('aria-pressed',String(stepping));
  $('experiment').hidden=state.held;
  $('experiment').disabled=!!frame&&state.test!=='observed';
  $('experiment').textContent=state.test==='normal'?'ばねをはずす':'ばねをつける';
  $('experiment').classList.toggle('primary',state.test==='observed');
  buttons('[data-mode]',b=>{
    b.disabled=fixed;
    b.setAttribute('aria-pressed',b.dataset.mode===state.mode);
  });
  buttons('[data-part]',b=>{
    b.setAttribute('aria-pressed',state.part===b.dataset.part);b.disabled=fixed;
  });
  say('outcome',frame?'カチッ！':outcome(state));
  say('info',frame?'':finding(state));$('info').hidden=!$('info').textContent;
  $('drawing').setAttribute('aria-label',outcome(state)+'。'+finding(state));
}
function fallback(msg=''){
  ++loadId;loading=false;
  if(engine){engine.dispose();engine=null;}
  $('dimension').disabled=false;
  $('dimension').setAttribute('aria-pressed','false');
  $('camera').hidden=$('webgl').hidden=true;
  $('drawing').hidden=false;say('dimension','3Dで見る');say('notice',msg);draw();
}
async function enable(){
  if(engine||loading)return;
  const token=++loadId;
  loading=true;$('dimension').disabled=true;say('notice','3Dを準備中');
  try{
    const [{mountEngine},{buildPen,profile}]=await Promise.all([import('./engine.mjs'),import('./knock-geometry.mjs')]);
    if(token!==loadId)return;
    light=(navigator.hardwareConcurrency||4)<=4;
    const view=await mountEngine({host:$('webgl'),profile,quality:light?'low':'standard',
      build:buildPen,onSelect:select,onFailure:()=>fallback('2Dでつづけられるよ')});
    if(token!==loadId){view.dispose();return;}
    engine=view;loading=false;$('dimension').disabled=false;
    $('dimension').setAttribute('aria-pressed','true');
    $('camera').hidden=$('webgl').hidden=false;$('drawing').hidden=true;
    say('dimension','2Dで見る');say('notice','');draw();
    $('webgl').dataset.triangles=engine.stats().triangles;
  }catch{if(token===loadId)fallback('2Dでつづけられるよ');}
}
function act(action,value){
  const next=change(state,action,value);
  if(state===next)return;
  access.stop();say('speech','');
  if(frame&&light)engine?.resolution(1);
  cancelAnimationFrame(frame);frame=0;state=next;
  if(action==='reset'){stepping=false;fallback();}
  if(['view','remove','attach'].includes(action))engine?.control('reset');
  if(action==='press'&&!reduced.matches){
    const begin=performance.now();
    let previous=begin;
    if(light)engine?.resolution(.6);
    function step(){
      const now=performance.now();
      const t=Math.min(1,(now-begin)/760);
      if(engine&&!light&&now-previous>90&&t<1){
        light=true;
        engine.resolution(.6);
      }
      previous=now;
      if(t>=1&&light)engine?.resolution(1);
      draw(t);
      if(t<1)frame=requestAnimationFrame(step);
      else {frame=0;controls();}
    }
    frame=requestAnimationFrame(step);draw(0);
  }else draw();
  controls();
  if(action==='remove')$('choices').firstElementChild.focus({preventScroll:true});
  if(action==='guess'||action==='attach')$('press').focus({preventScroll:true});
  if(state.test==='observed'&&['press','release'].includes(action))$('experiment').focus({preventScroll:true});
}
function press(){
  if(frame)return;
  if(state.held)act('release');
  else if(state.mode==='apart')act('view','inside');
  else act(stepping?'hold':'press');
}
function select(id){
  if(frame||state.test==='ask')return;
  if(id==='button'&&state.mode!=='apart'&&state.test!=='observed')press();
  else if(id==='shell'||id==='back')act('view',state.mode==='outside'?'inside':'outside');
  else act('part',id);
}
for(const [id,[title]] of Object.entries(parts)){
  const b=document.createElement('button');b.dataset.part=id;b.innerHTML=icon(id)+(id==='rotor'?'<ruby>回転子<rt>かいてんし</rt></ruby>':title);
  b.onclick=()=>act('part',id);$('parts').append(b);
}
buttons('[data-mode]',b=>{
  b.onclick=()=>act('view',b.dataset.mode);
});
buttons('[data-guess]',b=>b.onclick=()=>act('guess',b.dataset.guess));
buttons('[data-turn]',b=>b.onclick=()=>engine?.control(b.dataset.turn));
$('drawing').onclick=e=>select(e.target.closest('[data-piece]')?.dataset.piece);
$('press').onclick=press;
$('track-press').onclick=press;
$('step').onclick=()=>{stepping=!stepping;controls();};
$('experiment').onclick=()=>act(state.test==='normal'?'remove':'attach');
$('reset').onclick=()=>act('reset');
$('dimension').onclick=()=>{if(engine)fallback();else enable();};
$('read').onclick=()=>access.speak([outcome(state),state.test==='ask'?'もどる、もどらない。':'',finding(state)].join('。'));
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;fallback();controls();});
if(S58LabOffline.available()){
  $('offline').hidden=false;
  $('offline').onclick=async()=>{
    try{
      say('offline-status','準備中');
      const ok=await S58LabOffline.prepare();
      say('offline-status',ok?'2Dと3Dの準備ができました':'2Dのみ準備できました');
    }catch{say('offline-status','研究室のタブを閉じて、もう一度お試しください。');}
  };
}
controls();draw();
