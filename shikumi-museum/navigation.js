(function(g){'use strict';
// Only registered learning entrances are addressable. A URL cannot invoke a save,
// reset, import, arbitrary command or external redirect.
const node=typeof module==='object';
const D=node?require('./data.js'):g.MUSEUM;
const C=node?require('./courses.js'):g.COURSES;
const R=node?require('./research.js'):g.RESEARCH;
const P=node?require('./discovery-paths.js'):g.DISCOVERYPATHS;
const B=node?require('./compare.js'):g.COMPARE;
const F=node?require('./fluid-lab.js'):g.FLUID;
const W=node?require('./water-lab.js'):g.WATER;
const O=node?require('./instrument-lab.js').combined:g.OPTICS_PLUS;
const G=node?require('./gallery.js'):g.GALLERY;
const labs={
 'section-lab':'section-lab','part-lab':'part-lab','motion-lab':'motion-lab',
 'transfer-lab':'transfer-lab','ratio-lab':'ratio-lab','invention-lab':'invention-lab',
 'force-lab':'force-lab','compound-lab':'compound-lab','energy-lab':'energy-open',
 'induction-lab':'induction-open','ac-lab':'ac-open','tf-lab':'tf-open',
 'rect-lab':'rect-open','reg-lab':'reg-open','light-mission':'light-mission-open',
 'daily-mission':'daily-mission-open',journey:'journey-open','journey-device':'journey-device'
};
const actions=new Set(['home','settings','collection','path-hub','assembly-hub',...Object.values(labs)]);
for(const o of D.objects)for(const prefix of ['open','gallery','assembly','discover','part-quiz'])actions.add(prefix+':'+o.objectId);
for(const o of D.objects)for(const p of o.parts)actions.add('part-view:'+o.objectId+'~'+p.partId);
for(const u of D.units)actions.add('unit:'+u.id);
for(const c of C.courses)actions.add('theme-open:'+c.id);
for(const r of R.missions)actions.add('research:'+r.id);
for(const o of D.objects)actions.add('workbook:'+o.objectId);
for(const a of P.list())actions.add('path-open:'+a.id);
for(const p of B.pairs)actions.add('compare:'+p.id);
for(const mode of ['air','hydro'])actions.add('fluid-open:'+mode);
for(const mode of ['pressure','buoy','pump','spray'])actions.add('water-open:'+mode);
for(const mode of ['reflection','refraction','lens','soundtravel','microscope','telescope'])actions.add('optics-open:'+mode);
function accepts(action){return typeof action==='string'&&actions.has(action);}
function hash(action){return accepts(action)?'#/'+action.split(':').map(encodeURIComponent).join('/'):null;}
function parse(value){
 if(typeof value!=='string'||value.length>256||!value.startsWith('#/'))return null;
 try{const pieces=value.slice(2).split('/');if(!pieces.length||pieces.length>2)return null;const action=pieces.map(decodeURIComponent).join(':');return accepts(action)&&hash(action)===value?action:null;}catch{return null;}
}
// Small, checked snapshots prevent browser Back from resetting an experiment
// merely because the learner opened its printable worksheet.
function labState(route,value){
 if(!accepts(route)||!value||typeof value!=='object'||Array.isArray(value))return null;
 const [kind,mode]=route.split(':'),s=value,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 if(kind==='fluid-open'){
  if(!(mode==='air'?F.volumes:F.areas).includes(s.a)||!F.forces.includes(s.b)||!int(s.k,0,F.steps)||![null,'less','same','more'].includes(s.pred)||typeof s.result!=='boolean')return null;
  if((s.k>0&&s.pred===null)||(s.result&&(s.pred===null||s.k!==F.steps)))return null;
  return {a:s.a,b:s.b,pred:s.pred,k:s.k,result:s.result};
 }
 if(kind==='water-open'){
  const validA=mode==='pressure'?W.depths.includes(s.a):mode==='buoy'?W.densities.includes(s.a):int(s.a,0,3);
  const validB=mode==='pressure'?W.shapes.includes(s.b):mode==='buoy'?W.volumes.includes(s.b):s.b===0;
  if(!validA||!validB||!(s.pred===null||W.options[mode].some(o=>o[0]===s.pred))||typeof s.reveal!=='boolean'||(s.reveal&&s.pred===null))return null;
  return {a:s.a,b:s.b,pred:s.pred,reveal:s.reveal};
 }
 if(kind==='optics-open'){
  const m=O.meta[mode];
  if(!m.values.includes(s.a)||!(m.choices?m.choices.includes(s.b):s.b===null)||!(s.pred===null||O.options[mode].some(o=>o[0]===s.pred))||typeof s.reveal!=='boolean'||(s.reveal&&s.pred===null))return null;
  return {a:s.a,b:s.b,pred:s.pred,reveal:s.reveal};
 }
 if(kind==='compare'){
  const p=B.find(mode);if(s.id!==mode||!int(s.left,0,G.stages(D.objects.find(o=>o.objectId===p.left)).length-1)||!int(s.right,0,G.stages(D.objects.find(o=>o.objectId===p.right)).length-1)||!(s.answer===null||int(s.answer,0,p.choices.length-1)))return null;
  return {id:s.id,left:s.left,right:s.right,answer:s.answer};
 }
 return null;
}
const api={accepts,hash,parse,labs,labState,entries:()=>Array.from(actions)};
if(node)module.exports=api;else g.MUSEUMNAV=api;
})(globalThis);
