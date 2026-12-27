(function(g){'use strict';
const C=typeof module==='object'?require('./cards-data.js'):g.S58CARDS;
// Teacher chooses each reveal; there is no automatic answer, countdown, or pupil score.
const modes=['name','role','compare'],counts=[5,10],shelves=['all',...Object.keys(C.labels)];
function create(mode,shelf,count,seed){
 if(!modes.includes(mode)||!shelves.includes(shelf)||!counts.includes(count)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)return null;
 const ids=mode==='compare'?C.pairs().map(p=>p.id):C.deck(C.search('',shelf).map(c=>c.code),count,seed);
 return ids.length?{mode,ids,index:0,revealed:false}:null;
}
function valid(s){
 if(!s||typeof s!=='object'||!modes.includes(s.mode)||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>10||new Set(s.ids).size!==s.ids.length||!s.ids.every(id=>s.mode==='compare'?!!C.pair(id):!!C.get(id)&&C.get(id).code===id)||!Number.isInteger(s.index)||s.index<0||s.index>s.ids.length||typeof s.revealed!=='boolean'||s.index===s.ids.length&&s.revealed)return false;
 return true;
}
function step(s,action){
 if(!valid(s))return null;
 const n={mode:s.mode,ids:s.ids.slice(),index:s.index,revealed:s.revealed};
 if(action==='reveal'&&n.index<n.ids.length)n.revealed=!n.revealed;
 else if(action==='next'&&n.index<n.ids.length){n.index++;n.revealed=false;}
 else if(action==='prev'&&n.index>0){n.index--;n.revealed=false;}
 else return null;
 return n;
}
function question(s){
 if(!valid(s)||s.index===s.ids.length)return null;
 if(s.mode==='compare'){const p=C.pair(s.ids[s.index]);return {prompt:p.question,answer:s.revealed?p.answer:null,cards:p.cards.map(c=>({code:c.code,objectName:c.objectName,partName:c.partName,image:c.image,partView:s.revealed?c.partView:null})),detail:null};}
 const c=C.get(s.ids[s.index]),name=s.mode==='name';
 return {prompt:name?c.partName+' は、何をする部品？':c.role+' 部品は、どれ？',answer:s.revealed?(name?c.role:c.partName):null,detail:s.revealed?c.detail:null,cards:[{code:c.code,objectName:c.objectName,partName:name?c.partName:null,image:c.image,partView:s.revealed?c.partView:null}]};
}
const api={create,step,question,valid};if(typeof module==='object')module.exports=api;else g.S58CLASSROOM=api;
})(globalThis);
