(()=>{'use strict';
const L=S58LESSON3D,$=id=>document.getElementById(id),access=S58ACCESS.mount({host:$('lab-access'),status:$('lab-speech')});
let s=L.fresh(),engine=null,want3d=false,quality='low',loadSerial=0,loading=false;
const label=(id,text)=>$(id).textContent=text;
function group(id,items,selected,fn){$(id).replaceChildren(...items.map(o=>{const b=document.createElement('button');b.type='button';b.dataset.value=o.id;b.textContent=o.text||o.label||o.name;b.setAttribute('aria-pressed',String(o.id===selected));b.onclick=()=>{fn(o.id);$(id).querySelector('[aria-pressed=true]')?.focus();};return b;}));}
function fallback(msg){loadSerial++;loading=false;want3d=false;if(engine){engine.dispose();engine=null;} $('lab-viewport').hidden=true;$('lab-fallback').hidden=false;$('lab-camera').hidden=true;$('lab-enable').setAttribute('aria-pressed','false');$('lab-2d').setAttribute('aria-pressed','true');$('lab-enable').disabled=false;label('lab-render-status',msg||'2D・文字で学習できます。');document.body.dataset.renderer='2d';}
async function enable(){
 if(loading||engine||s.stage<2)return;const token=++loadSerial;loading=true;want3d=true;$('lab-enable').disabled=true;label('lab-render-status','3Dを読み込み中…');
 try{
  const [{mountEngine},{buildMechanism}]=await Promise.all([import('./engine.mjs'),import('./mechanisms.mjs')]);if(token!==loadSerial||s.stage<2)return;
  $('lab-viewport').hidden=false;
  const instance=await mountEngine({host:$('lab-viewport'),build:buildMechanism,onSelect:id=>change('part',id),onFailure:msg=>fallback(msg),quality});
  if(token!==loadSerial||s.stage<2){instance.dispose();return;}
  engine=instance;loading=false;engine.update(L.model(s));$('lab-fallback').hidden=true;$('lab-camera').hidden=false;$('lab-enable').setAttribute('aria-pressed','true');$('lab-2d').setAttribute('aria-pressed','false');document.body.dataset.renderer='three';label('lab-render-status','Three.js r'+engine.revision+' · '+(quality==='low'?'軽量':'標準')+' · '+engine.stats().triangles+' 三角形');
 }catch{if(token===loadSerial)fallback('3Dを利用できません。2D・文字で同じ課題を続けられます。');}
}
function change(action,value){const n=L.act(s,action,value);if(!n)return;access.stop();if(n.stage<2)fallback('2D表示。予想の後で3Dを選べます。');s=n;render();if(action==='explain')$('lab-answer').focus();}
function lesson(id){access.stop();fallback();s=L.fresh(id);render();$('lab-question-title').focus();}
function draw(m){const c=$('lab-diagram'),x=c.getContext('2d');if(!x)return;x.clearRect(0,0,640,300);
 const circle=(a,b,r,fill,stroke='#354f62',w=3)=>{x.beginPath();x.arc(a,b,r,0,Math.PI*2);if(fill){x.fillStyle=fill;x.fill();}x.strokeStyle=stroke;x.lineWidth=w;x.stroke();};
 const line=(a,b,d,e,color='#354f62',w=3)=>{x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.strokeStyle=color;x.lineWidth=w;x.stroke();};
 const text=(t,a,b)=>{x.font='600 19px sans-serif';x.fillStyle='#172435';x.fillText(t,a,b);};
 if(S58PHASE2DRAW.draw(x,m,{circle,line,text})||S58PHASE3DRAW.draw(x,m,{circle,line,text})){}else if(m.id==='gears'){const {ra,rb,a,b}=L.layout2d(m);for(const [cx,r,n,angle,color] of [[a,ra,m.a,m.inputAngle,'#97bfd4'],[b,rb,m.b,m.outputAngle,'#efd18b']]){circle(cx,145,r,color);for(let i=0;i<n;i++){const t=i*2*Math.PI/n+angle;line(cx+Math.cos(t)*r*.85,145-Math.sin(t)*r*.85,cx+Math.cos(t)*r*.98,145-Math.sin(t)*r*.98);}line(cx,145,cx+Math.cos(angle)*r*.75,145-Math.sin(angle)*r*.75,'#a04425',5);}text('入力 '+m.a+'歯',20,30);text('出力 '+m.b+'歯',430,30);text('ピッチ円と歯位置の印（歯形は省略）',105,285);}
 else{const k=1.02,cx=320,cy=145;circle(cx,cy,(m.outerR+10)*k,'#bcc9d2');circle(cx,cy,m.outerR*k,'#eef3f6');circle(cx,cy,m.innerR*k,'#97bfd4');circle(cx,cy,m.innerR*k*.58,'#eef3f6');line(cx+Math.cos(m.innerAngle)*55,cy-Math.sin(m.innerAngle)*55,cx+Math.cos(m.innerAngle)*78,cy-Math.sin(m.innerAngle)*78,'#a04425',5);for(let j=0;j<8;j++){const a=j*Math.PI/4+m.orbit,px=cx+Math.cos(a)*m.R*k,py=cy-Math.sin(a)*m.R*k;circle(px,py,m.r*k,'#efd18b');line(px,py,px+Math.cos(m.spin)*10,py-Math.sin(m.spin)*10);}text('外輪：固定',25,30);text('内輪：回転',450,30);text('玉の間隔を保つ保持器の形は省略',135,285);}
 if(m.exploded)text('分離中：2D正面投影では奥行き省略',90,60);
}
function render(){
 const v=L.view(s),m=v.observation;group('lab-lessons',Object.entries(L.names).map(([id,name])=>({id,name})),s.id,lesson);group('lab-conditions',s.id==='gears'?L.cases:[],s.condition,id=>change('condition',id));
 label('lab-question',v.prompt);group('lab-choices',v.choices,s.prediction,id=>change('predict',id));for(const b of $('lab-choices').children)b.disabled=s.stage>=2;
 $('lab-observe').disabled=s.stage!==1;$('lab-observation').hidden=!m;if(!m)return;
 label('lab-hint',S58OBSERVE.hint(s.id));
 label('lab-compare-question',S58COMPARE.get(s.id));
 $('lab-cross').replaceChildren(...S58CROSS.forLesson(s.id).map(p=>{const el=document.createElement('p');el.textContent=p[2]+'：'+L.names[p[0]===s.id?p[1]:p[0]]+'と比較。'+p[3];return el;}));
 label('lab-result',!['gears','bearing'].includes(m.id)?L.describe(m):m.id==='gears'?'入力 '+m.a+'歯：'+m.inputTurns+'回転 ／ 出力 '+m.b+'歯：'+m.outputTurns+'回転。外歯車の向きは反対。歯形は省略したピッチ円模型。':'外輪固定・内輪 '+Math.round(m.innerAngle*180/Math.PI)+'°。玉の中心の移動と自転を理想転がりで表示。保持器の形は省略。');
 if(m.exploded)$('lab-result').textContent+=' 部品を離した説明表示で、実際の運転状態ではありません。';
 $('lab-diagram').setAttribute('aria-label',$('lab-result').textContent);draw(m);if(engine){try{engine.update(m);label('lab-render-status','Three.js r'+engine.revision+' · '+(quality==='low'?'軽量':'標準')+' · '+engine.stats().triangles+' 三角形');}catch{fallback('描画できません。2Dで学習を続けられます。');}}
 label('lab-step','状態 '+(v.step+1)+' / '+(v.max+1)+(m.stageName?' ・ '+m.stageName:''));label('lab-next',v.nextLabel);$('lab-prev').disabled=s.exploded||s.step===0;$('lab-next').disabled=s.exploded||s.step===v.max;
 $('lab-explode').setAttribute('aria-pressed',String(s.exploded));label('lab-explode',s.exploded?'元の配置に戻す':'部品を離して見る');
 group('lab-parts',v.parts,s.part,id=>change('part',id));const p=v.parts.find(x=>x.id===s.part);label('lab-part-role',p?p.name+'：'+p.role:'構成要素のボタンで働きを確認できます。');
 $('lab-explain').disabled=!v.canExplain;$('lab-answer').hidden=!v.answer;label('lab-answer',v.answer?(v.answer.matched?'予想と一致！ ':'予想と比べよう。 ')+v.answer.reason:'');
}
$('lab-observe').onclick=()=>{change('observe');$('lab-enable').focus();};$('lab-enable').onclick=enable;$('lab-2d').onclick=()=>fallback();$('lab-quality').onclick=()=>{quality=quality==='low'?'standard':'low';$('lab-quality').setAttribute('aria-pressed',String(quality==='standard'));label('lab-quality',quality==='standard'?'軽量表示にする':'高画質にする');const was=!!engine||loading;if(was){fallback();enable();}};
$('lab-camera').addEventListener('click',e=>{if(e.target.dataset.camera)engine?.control(e.target.dataset.camera);});
$('lab-prev').onclick=()=>change('step',s.step-1);$('lab-next').onclick=()=>change('step',s.step+1);$('lab-explode').onclick=()=>change('explode');$('lab-explain').onclick=()=>change('explain');$('lab-reset').onclick=()=>change('reset');
$('lab-read').onclick=()=>{const v=L.view(s);access.speak(v.answer?v.answer.reason:v.observation?$('lab-result').textContent+(s.part?'。'+$('lab-part-role').textContent:''):v.prompt+'。'+v.choices.map(x=>x.text).join('。'));};
window.addEventListener('pagehide',()=>{fallback();access.stop();});
if(S58LabOffline.available()){$('lab-offline').hidden=false;$('lab-offline').onclick=async()=>{try{label('lab-offline-status','準備中');const ok=await S58LabOffline.prepare();label('lab-offline-status',ok?'2Dと3Dのオフライン準備完了':'2Dのオフライン準備完了。3Dの素材は未準備。');}catch{label('lab-offline-status','準備できませんでした。オンラインで再試行してください。');}};}
render();
})();
