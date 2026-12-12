(function(g){'use strict';
// Part discoveries are observations, not test scores or ability assessments.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const ids=D.objects.flatMap(o=>o.parts.map(p=>o.objectId+':'+p.partId)),allowed=new Set(ids);
const fresh=()=>({schemaVersion:1,found:[]});
function decode(value){
 if(value===undefined)return fresh();
 if(!value||typeof value!=='object'||Array.isArray(value)||value.schemaVersion!==1||Object.keys(value).some(k=>!['schemaVersion','found'].includes(k))||!Array.isArray(value.found)||value.found.length>ids.length||new Set(value.found).size!==value.found.length||value.found.some(id=>typeof id!=='string'||!allowed.has(id)))throw Error('対応する部品発見記録ではありません');
 return {schemaVersion:1,found:ids.filter(id=>value.found.includes(id))};
}
function mark(value,objectId,partId){
 const state=decode(value);
 if(typeof objectId!=='string'||typeof partId!=='string')return {state,added:false};
 const id=objectId+':'+partId;
 if(!allowed.has(id)||state.found.includes(id))return {state,added:false};
 return {state:decode({schemaVersion:1,found:[...state.found,id]}),added:true};
}
function has(value,objectId,partId){return !!value?.found?.includes(objectId+':'+partId);}
function summary(value){
 const state=decode(value),set=new Set(state.found);
 const exhibits=D.objects.map(o=>{const parts=o.parts.map(p=>({id:p.partId,found:set.has(o.objectId+':'+p.partId)}));const count=parts.filter(p=>p.found).length;return {id:o.objectId,parts,count,total:parts.length,complete:count===parts.length};});
 return {count:state.found.length,total:ids.length,complete:exhibits.filter(o=>o.complete).length,exhibits};
}
const api={fresh,decode,mark,has,summary};if(typeof module==='object')module.exports=api;else g.PARTCOLLECTION=api;
})(globalThis);
