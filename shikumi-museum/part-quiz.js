(function(g){'use strict';
// Read-only component role review. No writes to saved progress.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const get=id=>D.objects.find(o=>o.objectId===id);
function fresh(id,first=null){const o=get(id);if(!o||first!==null&&!o.parts.some(p=>p.partId===first))return null;return {id,first:first||o.parts[0].partId,index:0,answers:[],hint:false};}
function order(s){const o=get(s.id),i=o.parts.findIndex(p=>p.partId===s.first);return o.parts.slice(i).concat(o.parts.slice(0,i));}
function valid(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).some(k=>!['id','first','index','answers','hint'].includes(k)))return false;
 const o=get(s.id);if(!o||!o.parts.some(p=>p.partId===s.first)||!Number.isInteger(s.index)||s.index<0||s.index>o.parts.length||!Array.isArray(s.answers)||typeof s.hint!=='boolean')return false;
 const ps=order(s),n=ps.length;
 if((s.answers.length!==s.index&&s.answers.length!==s.index+1)||s.answers.length>n||s.index===n&&s.hint)return false;
 if(!s.answers.every((a,i)=>a&&Object.keys(a).length===3&&a.partId===ps[i].partId&&ps.some(p=>p.partId===a.choice)&&typeof a.hint==='boolean'))return false;
 return !(s.answers.length>s.index&&s.answers[s.index].hint!==s.hint);
}
function normalize(s,id){return valid(s)&&s.id===id?{id:s.id,first:s.first,index:s.index,answers:s.answers.map(a=>({...a})),hint:s.hint}:null;}
function question(s){
 if(!valid(s))return null;const ps=order(s),correctCount=s.answers.filter(a=>a.choice===a.partId).length;
 if(s.index===ps.length)return {complete:true,total:ps.length,correctCount,review:s.answers.map(a=>({part:ps.find(p=>p.partId===a.partId),correct:a.choice===a.partId,hint:a.hint}))};
 const p=ps[s.index],sorted=get(s.id).parts.slice().sort((a,b)=>a.partId.localeCompare(b.partId)),offset=(s.index+get(s.id).parts.findIndex(x=>x.partId===p.partId)+1)%sorted.length;
 const choices=sorted.slice(offset).concat(sorted.slice(0,offset)).map(q=>({id:q.partId,label:q.function}));
 return {complete:false,total:ps.length,number:s.index+1,part:p,choices,answer:s.answers[s.index]||null,correctCount};
}
function transition(s,command,value){
 const q=question(s);if(!q)return null;const n=normalize(s,s.id);
 if(command==='reset')return fresh(s.id,s.first);
 if(q.complete)return null;
 if(command==='hint'&&!q.answer){n.hint=true;return n;}
 if(command==='answer'&&!q.answer&&q.choices.some(c=>c.id===value)){n.answers.push({partId:q.part.partId,choice:value,hint:n.hint});return n;}
 if(command==='next'&&q.answer){n.index++;n.hint=false;return n;}
 return null;
}
const api={fresh,valid,normalize,question,transition};if(typeof module==='object')module.exports=api;else g.PARTQUIZ=api;
})(globalThis);
