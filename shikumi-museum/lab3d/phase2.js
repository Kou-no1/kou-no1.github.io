(function(g){'use strict';
// Existing lesson data is authoritative. Dimensions below are illustrative, not product dimensions.
const node=typeof module==='object',D=node?require('../data.js'):g.MUSEUM,C=node?require('../core.js'):g.CORE,M=node?require('../mechanisms.js'):g.MECHANISMS,TAU=2*Math.PI;
const ids=['bicycle','hand-pump','motor'],defaults={bicycle:'40-20','hand-pump':'single-action',motor:'simple-dc'},obj=id=>D.objects.find(o=>o.objectId===id);
const names=Object.fromEntries(ids.map(id=>[id,obj(id).name])),parts=Object.fromEntries(ids.map(id=>[id,obj(id).parts.map(p=>({id:p.partId,name:p.name,role:p.function+'。'+p.detail}))]));
function question(id){if(id==='motor')return {prompt:'磁界を変えず、コイルの電流の向きを逆にすると、単純な直流モーターの回転の向きは？',choices:['同じ向き','逆向き','必ず止まる'].map((text,i)=>({id:String(i),text})),correct:'1',reason:M.models.motor[2].desc+' 整流・実際の速度・トルクは扱わない。'};const q=obj(id).quiz;return {prompt:q.q,choices:q.a.map((text,i)=>({id:String(i),text})),correct:String(q.correct),reason:q.reason+(id==='bicycle'?' 前後は同じ向き。実走速度や効率は扱わない。':' 吸入・圧縮・排出を区別する。圧力の数値は予測しない。')};}
const max=id=>id==='bicycle'?4:2;
// Continuous pitch-line approximation of an open chain. Common external tangents and circular arcs.
function chainTrack(rA,rB,d,travel){
 if(![rA,rB,d,travel].every(Number.isFinite)||rA<=0||rB<=0||d<=rA+rB||travel<0)return null;
 const a=-d/2,b=d/2,nx=(rA-rB)/d,ny=Math.sqrt(1-nx*nx),theta=Math.acos(nx),line=Math.sqrt(d*d-(rA-rB)**2),arcB=2*theta*rB,arcA=(TAU-2*theta)*rA,total=2*line+arcB+arcA;
 const topA=[a+rA*nx,rA*ny],topB=[b+rB*nx,rB*ny],bottomA=[a+rA*nx,-rA*ny],bottomB=[b+rB*nx,-rB*ny],lerp=(x,y,t)=>[x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t];
 function point(distance){let s=((distance%total)+total)%total;if(s<line)return lerp(topA,topB,s/line);s-=line;if(s<arcB){const t=theta-s/rB;return [b+rB*Math.cos(t),rB*Math.sin(t)];}s-=arcB;if(s<line)return lerp(bottomB,bottomA,s/line);s-=line;const t=-theta-s/rA;return [a+rA*Math.cos(t),rA*Math.sin(t)];}
 return {total,travel,phase:travel%total,centers:[a,b],track:Array.from({length:128},(_,i)=>point(total*i/128)),markers:Array.from({length:24},(_,i)=>point(total*i/24+travel)),tangents:[topA,topB,bottomB,bottomA],segments:[line,arcB,line,arcA]};
}
function model(id,step){
 if(!ids.includes(id)||!Number.isInteger(step)||step<0||step>max(id))return null;
 if(id==='bicycle'){const a=40,b=20,input=step/4,p=C.gear(a,b,input),rA=1.18,rB=rA*b/a,distance=3.05,travel=TAU*rA*input;return {a,b,rA,rB,distance,inputAngle:-TAU*input,outputAngle:-TAU*p.rearTurns,inputTurns:input,outputTurns:p.rearTurns,links:p.links,ratio:p.ratio,chain:chainTrack(rA,rB,distance,travel)};}
 if(id==='hand-pump'){const p=C.pumpStages[step],bottom=-1.35,height=1.8,volumeFraction=1-p.piston,rodLength=1.7,pistonY=bottom+height*volumeFraction,handleY=pistonY+.16+rodLength;return {stageId:p.id,stageName:p.name,piston:p.piston,inlet:p.inlet,outlet:p.outlet,flow:p.flow,description:p.desc,bottom,height,pistonY,rodLength,handleY,volumeFraction};}
 const p=M.models.motor[step],direction=[0,1,-1][step];return {stageName:p.name,description:p.desc,direction,angle:direction*.65,current:direction===0?'なし':direction===1?'基準方向':'逆方向'};
}
function describe(m){
 if(m.id==='bicycle')return '前 '+m.a+'歯：'+m.inputTurns+'回転 ／ 後 '+m.b+'歯：'+m.outputTurns+'回転。チェーンの移動 '+m.links+'歯分。前後は同方向。連続ピッチ線と観察用の印（実際のリンク数・歯形ではない）。';
 if(m.id==='hand-pump')return m.stageName+'。吸入口 '+m.inlet+' ／ 出口 '+m.outlet+'。流れ：'+m.flow+'。'+m.description+' 部屋の広さは概念値、圧力・実寸ではない。';
 return m.stageName+'。電流：'+m.current+'。磁界はN極からS極の向き（左→右の模型）。正面から見た回転方向の例：'+(m.direction===0?'停止':m.direction===1?'反時計回り':'時計回り')+'。'+m.description+' 角度は方向を示す模式表示で、実際の回転量・速度ではない。';
}
const api={ids,defaults,names,parts,max,model,question,describe,chainTrack};if(node)module.exports=api;else g.S58PHASE2=api;
})(globalThis);
