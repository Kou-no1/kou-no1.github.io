import {sample} from './nib-model.mjs';
import {mountEngine} from './engine.mjs';
import {buildNib,view} from './nib-geometry.mjs';
const $=id=>document.getElementById(id);
const access=S58ACCESS.mount({host:$('access'),status:$('speech')});
const parts={
 ink:{reservoir:['インクの管','青いインクが細い道を通って、玉の上まで来るよ。'],
 tip:['玉の受け皿','玉がぬけないように支えるよ。手前を切って、中を見せているよ。'],
 ball:['玉','紙にふれて回ると、表面についたインクを紙にうつすよ。']},
 pencil:{knock:['ボタン','おすと、つめを前に動かすよ。'],chuck:['つめ','チャックともいうよ。しんをつかんで送り、開いてもどるよ。'],
 ring:['リング','つめを外からしめて、しんをつかませるよ。'],retainer:['しんもどり止め','つめが開いた間も、しんを支えるよ。'],lead:['しん','つめがもどっても、しんは前に残るよ。']}
};
let kind,part,t,condition,apart,engine,serial=0,raf=0,prefer3D=true;
function flat(s){
 const spread=s.apart?115:0;
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
 const blue='#287bff',gold='#ffbd40',steel='#b5cfdf';
 let body;
 if(s.kind==='ink'){
   body=`<g transform="translate(0 ${-s.lift*48})">
   <g transform="translate(${-spread} 0)">
   ${rect(-34,-138,68,64,steel)}${s.wet?'<path d="M-24 -138H24V-78L13 -55V-46H-13V-55L-24 -78Z" fill="#287bff"/>':''}</g>
   <g transform="translate(${spread} 0)"><path d="M-36 -79H-25L-18 -47Q-63 -27 -40 33L-55 30L-66 -20Z M36 -79H25L18 -47Q63 -27 40 33L55 30L66 -20Z" fill="#bed4e4"/></g>
   <circle r="48" fill="#91adc7"/>${s.wet&&!spread?'<path d="M0 -48A48 48 0 0 1 0 48" stroke="#329bff" stroke-width="6" fill="none"/>':''}
   <circle cx="${-38*Math.sin(s.angle)}" cy="${-38*Math.cos(s.angle)}" r="7" fill="${gold}"/></g>
   ${spread?'':rect(-188,48,376,20,'#fff8df')+rect(-48*s.trace,47,48*s.trace,7,blue)+Array.from({length:10},(_,i)=>rect((i*36+360-s.distance*48)%360-180,59,2,8,'#677f94')).join('')}`;
 }else{
   const dy=s.jaw*20;
   body=rect(-20-spread,-166+dy,40,32,'#ff9148')+rect(-14-spread,-135+dy,28,78,steel)+rect(-5,-85+s.feed*20,10,207,'#edf3fa');
   for(const side of [-1,1]){
     const x=side===1?5:-19;
     body+=rect(x-spread*.48+side*s.gap*10,-57+dy,14,75,gold)+rect(side===1?20+spread*.48:-29+spread*.48,-10+dy-21*s.gap,9,19,blue)+rect(x+spread,69,14,21,'#48dcad')+rect(x+spread,90,14,32,steel);
   }
 }
 $('flat').innerHTML=`<svg viewBox="-195 -176 390 350" aria-hidden="true"><g transform="translate(0 ${kind==='ink'?34:0})">${body}</g></svg>`;
}
function select(id){
 if(!Object.hasOwn(parts[kind],id))return;
 part=part===id?null:id;render();
}
function stop(){
 cancelAnimationFrame(raf);raf=0;access.stop();
}
function fallback(msg=''){
 serial++;engine?.dispose();engine=null;
 $('notice').textContent=msg;$('dimension').disabled=false;render();
}
async function enable(){
 const token=++serial;
 $('dimension').disabled=true;
 try{
   const instance=await mountEngine({host:$('model'),build:buildNib,profile:view,appearance:kind==='ink'?'nib':null,quality:'standard',onSelect:select,
    onFailure:()=>{if(token===serial)fallback('立体表示が止まったので、同じ場面を図で表示しています。');}});
   if(token!==serial){instance.dispose();return;}
   engine=instance;$('notice').textContent='';$('dimension').disabled=false;render();
 }catch{if(token===serial)fallback('この端末では、同じ動きを図で見られます。');}
}
function draw(){
 const s=sample(kind,t,condition,apart,part);
 if(engine)engine.update(s);else flat(s);
 $('slide').value=Math.round(t*100);
 $('label').textContent=kind==='ink'?'ペンを右へ動かす　→　'+Math.round(-s.angle*180/Math.PI)+'°':
 ['つかむ','送る','開く','もどる','またつかむ'][s.phase]+'　'+s.phase+' / 4';
}
function render(){
 const ink=kind==='ink';
 $('model').hidden=$('camera').hidden=!engine;$('flat').hidden=!!engine;
 $('mode').textContent=(engine?'3D':'2D')+(apart?' ・ 分解':' ・ 断面');
 $('dimension').textContent=engine?'2Dにする':'3Dにする';
 $('apart').textContent=apart?'組み立てる':'分ける';
 for(const id of ['play','step','slide'])$(id).disabled=apart;
 $('play').textContent=raf?'とめる':t===1?'もう一度':t?'つづき':ink?'書いてみる':'おしてみる';
 $('trial').hidden=!ink;
 for(const b of document.querySelectorAll('[data-test]')){
   b.setAttribute('aria-pressed',b.dataset.test===condition);b.disabled=apart;
 }
 for(const b of $('parts').children)b.setAttribute('aria-pressed',b.dataset.part===part);
 $('role').textContent=part?parts[kind][part][1]:ink?'黄色の点は玉の目印。青い帯はインクが紙に向かう道すじだよ。':'金色のつめと、緑のしんもどり止めを見てね。';
 $('hint').textContent=apart?'部品を選んで、はたらきを見てみよう。':!ink?
 ['おしたあと、どうしてしんはもどらないのかな？','金色のつめがしんをつかんで送るよ。','つめが開いた！ 緑の部品がしんを支えるよ。','つめだけがもどるよ。しんの先を見てね。','つめがまたしんをつかんだ。しんは前に残ったね。'][Math.floor(t*4)]:
 condition==='lift'?(t?'紙にふれないので、玉は回らず、線も残らないね。':'紙からはなしたまま動かすと、玉は回るかな？'):
 condition==='dry'?(t?'玉は回っているけれど、紙にうつすインクがないね。':'インクがないと、玉が回っても書けるかな？'):
 t===0?'ペンを動かすと、玉の黄色の点はどこへ行くかな？':t===1?'玉が半回転！ 玉についたインクが紙にうつり、線が残ったよ。':'玉が右に回って、インクを紙まで運ぶよ。';
 draw();
}
function reset(){
 stop();part=null;apart=false;condition='write';t=0;engine?.control('reset');render();
}
function choose(id){
 if(kind===id)return;
 stop();serial++;engine?.dispose();engine=null;kind=id;
 for(const k of Object.keys(parts))$(k).setAttribute('aria-pressed',k===id);
 $('title').textContent=id==='ink'?'どうして線が書けるの？':'しんを送るのはどこ？';
 $('parts').replaceChildren(...Object.entries(parts[id]).map(([key,[label]])=>{
   const b=document.createElement('button');b.dataset.part=key;b.textContent=label;b.onclick=()=>select(key);return b;
 }));
 $('dimension').disabled=false;reset();if(prefer3D)enable();
}
for(const id of Object.keys(parts))$(id).onclick=()=>choose(id);
$('dimension').onclick=()=>{prefer3D=!engine;if(engine)fallback();else enable();};
$('reset').onclick=reset;
$('apart').onclick=()=>{stop();apart=!apart;render();};
for(const b of document.querySelectorAll('[data-camera]'))b.onclick=()=>engine?.control(b.dataset.camera);
for(const b of document.querySelectorAll('[data-test]'))b.onclick=()=>{stop();t=0;condition=b.dataset.test;render();};
$('slide').oninput=e=>{stop();t=+e.target.value/100;render();};
function step(){stop();t=t>=1?0:(Math.floor(t*4)+1)/4;render();}
$('step').onclick=step;
$('play').onclick=()=>{
 if(raf){stop();render();return;}
 if(t===1)t=0;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){t=1;render();return;}
 const start=performance.now()-t*4400;
 function tick(now){
   const prev=t;t=Math.min(1,Math.max(t,(now-start)/4400));
   raf=t<1?requestAnimationFrame(tick):0;
   if(!prev||Math.floor(prev*4)!==Math.floor(t*4))render();else draw();
 }
 raf=requestAnimationFrame(tick);render();
};
$('read').onclick=()=>access.speak(['title','hint','label','role'].map(id=>$(id).textContent).join('。'));
window.addEventListener('pagehide',()=>{stop();fallback();});
window.addEventListener('pageshow',e=>{if(e.persisted&&prefer3D)enable();});
choose(location.hash==='#pencil'?'pencil':'ink');
