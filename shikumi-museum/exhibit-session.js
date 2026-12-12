(function(g){'use strict';
// A resume point is navigation state, not an extra completion or ability record.
// No storage, clocks or DOM access: all writes continue through the app's save guard.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const M=typeof module==='object'?require('./mechanisms.js'):g.MECHANISMS;
const exhibits=new Map(D.objects.map(o=>[o.objectId,o]));
const fields=['step','pred','part','revealed','quiz','front','rear','turns','pump','motion','used','partView','zoom'];
const frontTeeth=Object.freeze([24,36,40,48]),rearTeeth=Object.freeze([12,20,24,36]);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const choice=(n,options)=>n===null||integer(n,0,options.length-1);

function initial(id){
 if(!exhibits.has(id))return null;
 return {step:0,pred:null,part:0,revealed:0,quiz:null,front:40,rear:20,turns:0,pump:0,motion:0,used:false,partView:'map',zoom:1};
}

function normalize(value){
 if(!record(value)||value.schemaVersion!==1||typeof value.id!=='string'||!exhibits.has(value.id)||!record(value.state))return null;
 const o=exhibits.get(value.id),s=value.state,last=o.parts.length-1;
 if(fields.some(key=>!Object.hasOwn(s,key)))return null;
 if(!integer(s.step,0,4)||!choice(s.pred,o.choices)||!choice(s.quiz,o.quiz.a))return null;
 if(!integer(s.revealed,0,last)||!integer(s.part,0,s.revealed))return null;
 if(typeof s.used!=='boolean'||!['map','exterior','zoom'].includes(s.partView)||![1,2].includes(s.zoom))return null;
 if(!frontTeeth.includes(s.front)||!rearTeeth.includes(s.rear)||!Number.isFinite(s.turns)||s.turns<0||s.turns>12||!Number.isInteger(s.turns*4))return null;
 const kind=o.model==='gear'?'gear':o.model==='pump'?'pump':M.models[o.objectId]?.length?'motion':'static';
 if(!integer(s.motion,0,kind==='motion'?M.models[o.objectId].length-1:0)||!integer(s.pump,0,kind==='pump'?2:0))return null;
 if(kind!=='gear'&&(s.front!==40||s.rear!==20||s.turns!==0))return null;
 if(kind==='gear'&&s.used!==(s.turns>0))return null;
 if(kind==='static'&&s.used)return null;
 if(!s.used&&(s.motion!==0||s.pump!==0))return null;

 // Backtracking keeps earlier answers and observations. Do not reset them merely
 // because the current screen is an earlier step.
 if(s.pred===null){
  const start=initial(value.id);
  if(fields.some(key=>s[key]!==start[key]))return null;
 }
 if(s.step>=1&&s.pred===null)return null;
 if(s.step>=2&&s.revealed!==last)return null;
 if(s.step>=3&&kind!=='static'&&!s.used)return null;
 if(s.step===4&&s.quiz!==o.quiz.correct)return null;
 const hasMotionState=s.used||s.motion!==0||s.pump!==0||s.front!==40||s.rear!==20||s.turns!==0||s.quiz!==null;
 if(hasMotionState&&(s.pred===null||s.revealed!==last))return null;

 // Copy only the known serializable state; caller mutations cannot alter a checkpoint.
 const state={};for(const key of fields)state[key]=s[key];
 return {schemaVersion:1,id:value.id,state};
}

function capture(id,state){return normalize({schemaVersion:1,id,state});}
function restore(value){const point=normalize(value);return point?{id:point.id,state:point.state}:null;}
const api={initial,capture,normalize,restore,frontTeeth,rearTeeth};
if(typeof module==='object')module.exports=api;else g.EXHIBITSESSION=api;
})(globalThis);
