// Original analytic demonstration geometry, not a CAD drawing or an actual product.
import {buildPhase2} from './phase2-geometry.mjs';
import {buildPhase3} from './phase3-geometry.mjs';
export function buildMechanism(T,m,quality='low'){
 const group=new T.Group(),segments=quality==='standard'?64:40;
 function material(color,part){return new T.MeshStandardMaterial({color,roughness:.55,metalness:.16,emissive:m.part===part?0x95600a:0x000000,emissiveIntensity:m.part===part?.35:0});}
 function mesh(geo,part,color,x=0,y=0,z=0,parent=group){const a=new T.Mesh(geo,material(color,part));a.position.set(x,y,z);a.userData.partId=part;parent.add(a);return a;}
 function ring(outer,inner,depth,part,color,z,parent){const shape=new T.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:segments/2});geo.translate(0,0,-depth/2);return mesh(geo,part,color,0,0,z,parent);}
 if(buildPhase2(T,m,quality,{group,mesh,ring,segments})||buildPhase3(T,m,quality,{group,mesh,ring,segments}))return group;
 if(m.id==='gears'){
  const scale=3.1/(m.rA+m.rB),a=m.rA*scale,b=m.rB*scale,centers=[-b,a],gears=[{r:a,n:m.a,angle:m.inputAngle,id:'driver-gear',color:0x5799bd,z:m.exploded?-.75:0},{r:b,n:m.b,angle:m.outputAngle,id:'driven-gear',color:0xdba855,z:m.exploded?.75:0}];
  for(let j=0;j<2;j++){const x=gears[j],p=new T.Group();p.position.set(centers[j],0,x.z);p.rotation.z=x.angle;group.add(p);
   ring(x.r,x.r*.24,.23,x.id,x.color,0,p);
   const marks=new T.BufferGeometry(),points=[];for(let i=0;i<x.n;i++){const a=i*2*Math.PI/x.n;points.push(Math.cos(a)*x.r*.86,Math.sin(a)*x.r*.86,.123,Math.cos(a)*x.r*.98,Math.sin(a)*x.r*.98,.123);}
   marks.setAttribute('position',new T.Float32BufferAttribute(points,3));const lines=new T.LineSegments(marks,new T.LineBasicMaterial({color:0x172435}));lines.userData.partId=x.id;p.add(lines);
   const marker=mesh(new T.BoxGeometry(x.r*.72,.085,.05),x.id,0xf4f4f4,x.r*.59,0,.15,p);
   const shaft=mesh(new T.CylinderGeometry(x.r*.17,x.r*.17,.64,24),'shaft',0x5d6d79,centers[j],0,x.z);shaft.rotation.x=Math.PI/2;
  }
 }else{
  const k=.0205,R=m.R*k,r=m.r*k,outer=m.outerR*k,inner=m.innerR*k,ballZ=m.exploded?0:0;
  ring(outer+.28,outer,.42,'outer-ring',0x8798a5,m.exploded?-.85:0,group);
  const moving=new T.Group();moving.rotation.z=m.innerAngle;moving.position.z=m.exploded?.85:0;group.add(moving);
  ring(inner,inner*.58,.42,'inner-ring',0x5799bd,0,moving);
  mesh(new T.BoxGeometry(inner*.48,.10,.06),'inner-ring',0xf5f4ef,inner*.76,0,.24,moving);
  for(let j=0;j<8;j++){const a=2*Math.PI*j/8+m.orbit,b=mesh(new T.SphereGeometry(r,quality==='standard'?22:16,12),'rolling-element',0xdba855,Math.cos(a)*R,Math.sin(a)*R,ballZ);b.rotation.z=m.spin;
   mesh(new T.BoxGeometry(r*.9,.045,.045),'rolling-element',0x6b4b1e,0,0,r*.93,b);}
 }
 return group;
}
