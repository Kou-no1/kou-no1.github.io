// RC77: one opt-in local slot, independent from core.STORAGE_KEY.
// Only plans are stored; all monetary results are re-derived from cycleReplay.
import {CYCLE_DAYS,CYCLE_FIELDS,cycleReplay,getCycleScenario} from './cycle.mjs';
import {inspectSnapshot,replaceSnapshot} from './storage-guard.mjs';
export const FREE_SAVE_KEY='manabitane.s09.free-city.v1';
export const FREE_SAVE_MAX=16384;
const record=(v,keys)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const require=(ok)=>{if(!ok)throw Error('自由経営の保存形式が不正です');};
function cleanPlan(p){
 const fields=Object.keys(CYCLE_FIELDS);require(record(p,fields));
 for(const [k,[lo,hi,step]] of Object.entries(CYCLE_FIELDS)){
  const n=p[k];require(Number.isSafeInteger(n)&&n>=lo&&n<=hi&&(n-lo)%step===0);
 }
 return Object.fromEntries(fields.map(k=>[k,p[k]]));
}
export function validateFreeState(s){
 require(record(s,['scenario','plans','plan','phase'])&&!!getCycleScenario(s.scenario));
 require(Array.isArray(s.plans)&&s.plans.length<=CYCLE_DAYS&&['plan','report','final'].includes(s.phase));
 const n=s.plans.length,plans=s.plans.map(cleanPlan),plan=cleanPlan(s.plan);
 require(s.phase==='plan'?n<CYCLE_DAYS:s.phase==='report'?n>=1:n===CYCLE_DAYS);
 if(s.phase!=='plan')require(Object.keys(plan).every(k=>plan[k]===plans.at(-1)[k]));
 cycleReplay(s.scenario,s.phase==='plan'?[...plans,plan]:plans);
 return {scenario:s.scenario,plans,plan,phase:s.phase};
}
export function encodeFreeSave(s){return JSON.stringify({version:1,state:validateFreeState(s)});}
export function decodeFreeSave(raw){
 require(typeof raw==='string'&&raw.length>0&&raw.length<=FREE_SAVE_MAX);
 const data=JSON.parse(raw);
 require(record(data,['version','state'])&&data.version===1);
 return validateFreeState(data.state);
}
export function readFreeSlot(storage){
 let raw;
 try{raw=storage.getItem(FREE_SAVE_KEY);}catch{return {raw:null,saved:null,error:'unreadable'};}
 if(raw===null)return {raw:null,saved:null,error:null};
 try{return {raw,saved:decodeFreeSave(raw),error:null};}
 catch{return {raw,saved:null,error:'invalid'};}
}
export function checkFreeSlot(storage,expected){return inspectSnapshot(storage,FREE_SAVE_KEY,expected);}
export function writeFreeSlot(storage,expected,state){
 let raw;
 try{raw=encodeFreeSave(state);}catch{return {ok:false,reason:'invalid'};}
 const result=replaceSnapshot(storage,FREE_SAVE_KEY,expected,raw);
 return result.ok?{ok:true,raw,saved:decodeFreeSave(raw)}:result;
}
export function removeFreeSlot(storage,expected){return replaceSnapshot(storage,FREE_SAVE_KEY,expected,null);}
