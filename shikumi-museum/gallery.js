(function(g){'use strict';
// Gallery uses the same source-checked concept models as the lessons, not generated cutaways.
const C=typeof module==='object'?require('./core.js'):g.CORE,M=typeof module==='object'?require('./mechanisms.js'):g.MECHANISMS;
const gearStages=[{name:'回転前',desc:'前40歯、後ろ20歯の例。回転数はどちらも0。',turns:0},{name:'前を1/4回転',desc:'チェーンが10歯分進み、後ろは1/2回転。',turns:.25},{name:'前を1回転',desc:'チェーンが40歯分進み、後ろは2回転。',turns:1}];
function stages(o){if(!o)return [];if(o.model==='gear')return gearStages;if(o.model==='pump')return C.pumpStages;return M.models[o.objectId]||[];}
function state(o,i){const st=stages(o);if(!Number.isInteger(i)||i<0||i>=st.length)throw RangeError('展示の状態が範囲外です');return {front:40,rear:20,turns:o.model==='gear'?st[i].turns:0,pump:o.model==='pump'?i:0,motion:i};}
function size(o){return o.model==='gear'?[640,290]:o.model==='pump'?[600,430]:[620,340];}
function approvedCutaway(a){return Boolean(a&&a.use==='cutaway'&&a.reviewStatus==='approved-for-learning'&&a.rightsStatus==='cleared-for-app'&&a.sourceChecked===true&&a.filePath&&a.sha256&&/^[a-f0-9]{64}$/.test(a.sha256));}
// Discrete, manual stage navigation; no continuous physical simulation or save writes.
function stepIndex(o,i,command){
 const n=stages(o).length;
 if(!Number.isInteger(i)||i<0||i>=n)return null;
 switch(command){
  case 'next':return (i+1)%n;
  case 'previous':return Math.max(0,i-1);
  case 'reset':return 0;
  case 'swipe-next':return Math.min(n-1,i+1);
  case 'swipe-previous':return Math.max(0,i-1);
  default:return null;
 }
}
function swipeCommand(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.5)return null;
 return dx<0?'swipe-next':'swipe-previous';
}
function playControls(o,i){
 const list=stages(o),next=stepIndex(o,i,'next');
 if(next===null)return null;
 return {current:i,total:list.length,next,previousDisabled:i===0,resetDisabled:i===0,nextLabel:next===0?'もういちど ↻':list[next].name+' →'};
}
const api={stages,state,size,approvedCutaway,stepIndex,swipeCommand,playControls};if(typeof module==='object')module.exports=api;else g.GALLERY=api;
})(globalThis);
