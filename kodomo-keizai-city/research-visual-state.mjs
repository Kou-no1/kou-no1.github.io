import {getResearch,checkResearchAnswer,compareResearch} from './research.mjs';
export function createResearchState(id){
 const c=getResearch(id);if(!c)throw Error('不明なテーマ');
 return {id:c.id,answers:c.questions.map(()=>null),question:0,value:c.initial,shown:false};
}
export function researchProgress(state){
 const c=getResearch(state.id);
 if(!c)return {correct:[],count:0,complete:false};
 const correct=c.questions.map((_,i)=>checkResearchAnswer(c.id,i,state.answers[i])?.correct===true);
 return {correct,count:correct.filter(Boolean).length,complete:correct.every(Boolean)};
}
export function researchTransition(state,action,id){
 const c=getResearch(state.id);if(!c)return state;
 if(action==='topic')return getResearch(id)?createResearchState(id):state;
 if(action==='reset')return createResearchState(c.id);
 if(action==='question'){
  const n=Number(id);return Number.isInteger(n)&&n>=0&&n<c.questions.length?{...state,question:n}:state;
 }
 if(action==='answer'){
  const raw=String(id??'');if(!/^\d+-\d+$/.test(raw))return state;
  const [i,j]=raw.split('-').map(Number);if(i!==state.question||!checkResearchAnswer(c.id,i,j))return state;
  const answers=[...state.answers];answers[i]=j;return {...state,answers,shown:false};
 }
 if(action==='next'){
  const p=researchProgress(state);if(!p.correct[state.question]||p.complete)return state;
  const next=p.correct.findIndex(x=>!x);return {...state,question:next};
 }
 if(action==='condition'){
  const n=Number(id);if(!researchProgress(state).complete||!c.choices.some(o=>o.value===n))return state;
  return {...state,value:n,shown:false};
 }
 if(action==='reveal')return researchProgress(state).complete?{...state,shown:!state.shown}:state;
 return state;
}
export function researchComparisonRows(id,value){
 const r=compareResearch(id,value);
 if(r.baseline.length!==r.selected.length)throw Error('比較項目が一致しません');
 return {formula:r.formula,rows:r.baseline.map((a,i)=>{
  const b=r.selected[i];if(a.label!==b.label||a.unit!==b.unit)throw Error('比較単位が一致しません');
  return {label:a.label,unit:a.unit,before:a.value,after:b.value,delta:Math.round((b.value-a.value)*100)/100};
 })};
}
