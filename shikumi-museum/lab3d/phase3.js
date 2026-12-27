(function(g){'use strict';
// Function-model drafts only; no reconstruction of a particular product or actual disassembly.
const node=typeof module==='object',D=node?require('../data.js'):g.MUSEUM,M=node?require('../mechanisms.js'):g.MECHANISMS;
const ids=['ballpoint','mechanical-pencil','zipper','umbrella'],defaults={ballpoint:'writing','mechanical-pencil':'lead-feed',zipper:'guide',umbrella:'hand-open'},obj=id=>D.objects.find(o=>o.objectId===id);
const names=Object.fromEntries(ids.map(id=>[id,obj(id).name])),parts=Object.fromEntries(ids.map(id=>[id,obj(id).parts.map(p=>({id:p.partId,name:p.name,role:p.function+'。'+p.detail}))]));
const max=id=>2;
function question(id){const q=obj(id).quiz;return {prompt:q.q,choices:q.a.map((text,i)=>({id:String(i),text})),correct:String(q.correct),reason:q.reason};}
const limits={ballpoint:'筆記部の機能模式。ノック機構、受座の精密形状、インクの流量は再現しない。', 'mechanical-pencil':'同軸の機能を記号で表す。実機の寸法・内部形状・接続・ノック機構の詳細は再現しない。',zipper:'左右の歯列を交互の印で表す。実際の歯形・かみ合い接触・内部通路・歯数は再現しない。',umbrella:'手開き傘の理想リンク。8方向は説明用の仮数で、布、はじき、製品寸法は省略。'};
function model(id,step){
 if(!ids.includes(id)||!Number.isInteger(step)||step<0||step>2)return null;
 const p=M.models[id][step],base={stageName:p.name,description:p.desc,limit:limits[id]};
 if(id==='ballpoint'){const radius=.38,ballY=-1.08,angle=-step*Math.PI/2;return {...base,radius,ballY,angle,paperY:ballY-radius,marker:[-radius*Math.sin(angle),ballY+radius*Math.cos(angle),0],trace:step===2,inkVisible:step!==0};}
 if(id==='mechanical-pencil'){const advanced=step>0,open=step===1;return {...base,advanced,open,leadBottom:advanced?-1.43:-1.13,chuckY:open?.04:.34,ringY:.65,retainerY:-.76,knockY:open?1.29:1.60,leadRadius:.115,chuckBore:open?.21:.115};}
 if(id==='zipper'){
  const sliderY=[-1.66,0,1.66][step],count=8,pitch=.40;
  const rows=Array.from({length:count},(_,i)=>{const y=-1.48+i*pitch,joined=y+.12<sliderY,gap=joined?.14:.65;return {i,y,gap,joined,left:[-gap,y,0],right:[gap,y+.12,0]};});
  return {...base,sliderY,count,pitch,rows,joined:rows.filter(r=>r.joined).length};
 }
 const u=M.umbrellaGeometry(step),k=.012,anchorY=1.40,convert=([x,y])=>[(x-u.anchor[0])*k,anchorY-(y-u.anchor[1])*k];
 const anchor=convert(u.anchor),runner=convert(u.runner),joint=convert(u.joint),tip=convert(u.tip);
 return {...base,anchor,runner,joint,tip,ribLength:u.ribLength*k,stretcherLength:u.stretcherLength*k,count:8,shaftBottom:-1.52};
}
function describe(m){
 const extra=m.id==='ballpoint'?(m.trace?'線が残る（記号表示）。':'球の印の位置を観察。') : m.id==='mechanical-pencil'?'芯チャック：'+(m.open?'開く状態':'保持する状態')+'。芯の位置：'+(m.advanced?'送り出した後':'送り出す前')+'。':m.id==='zipper'?'閉じた側の印：'+m.joined+' / '+m.count+'組（模型上の数）。': '親骨と受骨の長さは一定。下ろくろの位置と骨の広がりが変わる。';
 return m.stageName+'。'+m.description+' '+extra+' '+m.limit;
}
const api={ids,defaults,names,parts,max,question,model,describe};if(node)module.exports=api;else g.S58PHASE3=api;
})(globalThis);
