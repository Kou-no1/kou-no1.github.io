(function(g){'use strict';
const node=typeof module==='object',R=node?require('../ratio-lab.js'):g.RATIOLAB,E=node?require('../expansion-data.js'):g.S58EXPANSION,P2=node?require('./phase2.js'):g.S58PHASE2,P3=node?require('./phase3.js'):g.S58PHASE3;
const select=id=>P3.ids.includes(id)?P3:P2;
const P={ids:[...P2.ids,...P3.ids],names:{...P2.names,...P3.names},defaults:{...P2.defaults,...P3.defaults},parts:{...P2.parts,...P3.parts},max:id=>select(id).max(id),question:id=>select(id).question(id),model:(id,i)=>select(id).model(id,i),describe:m=>select(m.id).describe(m)};
const cases=['slow','equal','fast','slow3','fast3'],copy=x=>JSON.parse(JSON.stringify(x));
const bearing=E.get('ball-bearing');
const lessonNames={gears:'かみ合う歯車',bearing:'ボールベアリング',...P.names};
const defaults={gears:'slow',bearing:'fixed-outer',...P.defaults};
function conditions(id){return id==='gears'?cases.slice():Object.hasOwn(defaults,id)?[defaults[id]]:[];}
function fresh(id='gears',condition=defaults[id]){if(!conditions(id).includes(condition))return null;return {id,condition,prediction:null,step:0,stage:0,exploded:false,part:null};}
function question(s){if(P.ids.includes(s.id))return P.question(s.id);if(s.id==='gears'){const q=R.state(s.condition,0);return {prompt:'入力の歯車を1回転させたら、出力の歯車は何回転？',choices:q.choices.map(x=>({id:x,text:x+'回転'})),correct:q.correct};}return {prompt:bearing.question,choices:bearing.choices.map((text,i)=>({id:String(i),text})),correct:String(bearing.correct)};}
const parts={gears:[{id:'driver-gear',name:'入力歯車',role:'動きを伝え始める歯車'},{id:'driven-gear',name:'出力歯車',role:'かみ合う相手から回転を受け取る'},{id:'shaft',name:'軸',role:'歯車の回転の中心'}],bearing:[{id:'outer-ring',name:'外輪',role:'玉の外側の軌道。この模型では固定する'},{id:'inner-ring',name:'内輪',role:'軸側の回転を伝える'},{id:'rolling-element',name:'転動体（玉）',role:'内外輪の間を転がる'},{id:'cage',name:'保持器（説明のみ）',role:'玉の間隔を保つ。形状は模型で省略'}],...P.parts};
function max(s){return P.ids.includes(s.id)?P.max(s.id):s.id==='gears'?4:2;}
const minExplain=s=>P.ids.includes(s.id)?max(s):1;
const ready=s=>s.stage===2&&!s.exploded&&s.step>=minExplain(s);
function valid(s){if(!s||!Object.hasOwn(lessonNames,s.id)||!conditions(s.id).includes(s.condition)||!Number.isInteger(s.step)||s.step<0||s.step>max(s)||!Number.isInteger(s.stage)||s.stage<0||s.stage>3||typeof s.exploded!=='boolean'||!(s.part===null||parts[s.id].some(p=>p.id===s.part)))return false;const q=question(s);return (s.prediction===null||q.choices.some(o=>o.id===s.prediction))&&(s.stage===0||s.prediction!==null)&&(s.stage<2?s.step===0&&!s.exploded&&s.part===null:true)&&(s.stage!==3||s.step>=minExplain(s));}
function act(s,a,v){if(!valid(s))return null;const n=copy(s);
 if(a==='reset')return fresh(s.id,s.condition);
 if(a==='condition'&&s.id==='gears'&&cases.includes(v))return fresh('gears',v);
 if(a==='predict'&&s.stage<2&&question(s).choices.some(x=>x.id===v)){n.prediction=v;n.stage=1;return n;}
 if(a==='observe'&&s.stage===1){n.stage=2;return n;}
 if(a==='step'&&s.stage>=2&&!s.exploded&&Number.isInteger(v)&&v>=0&&v<=max(s)){n.step=v;if(n.stage===3&&v<minExplain(n))n.stage=2;return n;}
 if(a==='explode'&&s.stage>=2){n.exploded=!s.exploded;return n;}
 if(a==='part'&&s.stage>=2&&(v===null||parts[s.id].some(p=>p.id===v))){n.part=v;return n;}
 if(a==='explain'&&ready(s)){n.stage=3;return n;}
 return null;
}
function model(s){if(!valid(s))return null;
 if(P.ids.includes(s.id))return {...P.model(s.id,s.step),id:s.id,exploded:s.exploded,part:s.part};
 if(s.id==='gears'){const q=R.state(s.condition,0),p=R.at(q,s.step),rA=q.a/12,rB=q.b/12;return {id:s.id,a:q.a,b:q.b,rA,rB,distance:rA+rB,inputAngle:-p.inputAngle*Math.PI/180,outputAngle:-p.outputAngle*Math.PI/180,inputTurns:R.format(p.inputTurns),outputTurns:R.format(p.outputTurns),ratio:R.format(q.speed),exploded:s.exploded,part:s.part};}
 const p=E.model('ball-bearing',s.step);return {...p,id:s.id,exploded:s.exploded,part:s.part};
}
function view(s){if(!valid(s))return null;const q=question(s),m=s.stage>=2?model(s):null;return {id:s.id,name:lessonNames[s.id],condition:s.condition,stage:s.stage,step:s.step,max:max(s),prediction:s.prediction,prompt:q.prompt,choices:q.choices,parts:s.stage>=2?parts[s.id].map(p=>({id:p.id,name:p.name,role:s.part===p.id?p.role:null})):[],observation:m,canExplain:ready(s),nextLabel:P3.ids.includes(s.id)||s.id==='hand-pump'||s.id==='motor'?'次の状態':'少し回す',answer:s.stage===3?{correct:q.correct,matched:s.prediction===q.correct,reason:P.ids.includes(s.id)?q.reason:s.id==='gears'?'外歯車の回る向きは反対。出力の回転数は入力の回転数×入力歯数÷出力歯数。':'外輪を固定した理想模型では内輪と外輪の間の玉が転がる。摩擦は完全にはなくならない。'}:null};}
// The orthographic fallback must keep every pitch circle within the canvas.
function layout2d(m){if(!m||m.id!=='gears'||![m.rA,m.rB].every(r=>Number.isFinite(r)&&r>0))return null;const k=155/(m.rA+m.rB),ra=m.rA*k,rb=m.rB*k;return {ra,rb,a:320-rb,b:320+ra,cy:145};}
const api={fresh,valid,act,model,view,layout2d,conditions,describe:P.describe,cases:cases.map(id=>{const q=R.state(id,0);return {id,label:q.a+'歯 → '+q.b+'歯'};}),names:{...lessonNames}};
if(node)module.exports=api;else g.S58LESSON3D=api;
})(globalThis);
