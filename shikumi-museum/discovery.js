(function(g){'use strict';
// Educational observation tray, not a physical disassembly sequence. Never writes saved progress.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const O=typeof module==='object'?require('./observation.js'):g.OBSERVATION;
const get=id=>D.objects.find(o=>o.objectId===id);
function fresh(id){if(!get(id))return null;return {objectId:id,opened:[],selected:null};}
function valid(s){
 const o=get(s?.objectId);
 return !!o&&Array.isArray(s.opened)&&new Set(s.opened).size===s.opened.length&&s.opened.every(id=>o.parts.some(p=>p.partId===id))&&(s.selected===null?s.opened.length===0:s.opened.includes(s.selected));
}
function summary(s){
 if(!valid(s))return null;
 const o=get(s.objectId),parts=o.parts.map((p,i)=>({...p,number:i+1,open:s.opened.includes(p.partId),hasRegion:!!O.inspect(o.objectId,p.partId).region}));
 return {objectId:o.objectId,parts,opened:parts.filter(p=>p.open),count:s.opened.length,total:parts.length,complete:s.opened.length===parts.length,next:parts.find(p=>!p.open)?.partId??null};
}
function transition(s,command,id){
 if(!valid(s))return null;
 const o=get(s.objectId),p=o.parts.find(p=>p.partId===id),copy={objectId:s.objectId,opened:s.opened.slice(),selected:s.selected};
 if(command==='reset')return fresh(s.objectId);
 if(command==='next'){const next=summary(s).next;return next===null?copy:transition(s,'open',next);}
 if(!p)return null;
 if(command==='open'){
  if(!copy.opened.includes(id))copy.opened.push(id);
  copy.selected=id;
 }else if(command==='close'){
  copy.opened=copy.opened.filter(x=>x!==id);
  if(copy.selected===id)copy.selected=copy.opened.at(-1)??null;
 }else return null;
 return copy;
}
const api={fresh,valid,summary,transition};if(typeof module==='object')module.exports=api;else g.DISCOVERY=api;
})(globalThis);
