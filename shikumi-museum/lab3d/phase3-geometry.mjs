import {buildNib} from './nib-geometry.mjs';
import {sample} from './nib-model.mjs';
// Original illustrative primitives. No product-specific precision or disassembly geometry.
export function buildPhase3(T,m,quality,{group,mesh,segments}){
 const cyl=(radius,length,part,color,x,y,z,parent=group)=>mesh(new T.CylinderGeometry(radius,radius,length,segments),part,color,x,y,z,parent);
 const rod=(a,b,r,part,color)=>{const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va),p=va.clone().add(vb).multiplyScalar(.5);if(d.length()<1e-8)return null;const o=mesh(new T.CylinderGeometry(r,r,d.length(),10),part,color,p.x,p.y,p.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 if(m.id==='ballpoint'){
  const state=sample('ink',-m.angle/Math.PI,'write',m.exploded,m.part);
  if(!m.trace)state.trace=0;
  const nib=buildNib(T,state,quality);
  nib.scale.setScalar(m.radius);nib.position.y=m.ballY;
  group.add(nib);
 }else if(m.id==='mechanical-pencil'){
  const state=sample('pencil',m.open?.5:m.advanced?1:0,'write',m.exploded,m.part);
  const pencil=buildNib(T,state,quality);
  pencil.scale.setScalar(.44);
  pencil.traverse(o=>{if(o.userData.partId==='lead')o.userData.partId=null;});
  group.add(pencil);
 }else if(m.id==='zipper'){
  const ze=m.exploded?.6:0,zt=m.exploded?-.6:0,zs=m.exploded?1.15:0;
  for(const row of m.rows){for(const [point,color] of [[row.left,0x5799bd],[row.right,0xdba855]])mesh(new T.SphereGeometry(.095,12,8),'elements',color,point[0],point[1],ze);}
  for(const side of [-1,1])for(let i=1;i<m.rows.length;i++){const a=m.rows[i-1],b=m.rows[i];rod([side*(a.gap+.19),a.y+(side===1?.12:0),zt],[side*(b.gap+.19),b.y+(side===1?.12:0),zt],.09,'tape',0x6f9da1);}
  // A frame indicates slider position, not its actual internal shape.
  for(const side of [-1,1])mesh(new T.BoxGeometry(.09,.33,.16),'slider',0x7d8c95,side*.37,m.sliderY,zs+.17);
  mesh(new T.BoxGeometry(.78,.08,.16),'slider',0x7d8c95,0,m.sliderY-.15,zs+.17);
 }else if(m.id==='umbrella'){
  const shift=m.exploded?.65:0;
  cyl(.07,m.anchor[1]-m.shaftBottom,'shaft',0x81929e,-shift,(m.anchor[1]+m.shaftBottom)/2,0);
  const runner=cyl(.18,.18,'runner',0xdba855,-shift,m.runner[1],0);
  for(let i=0;i<m.count;i++){
   const theta=i*2*Math.PI/m.count,rot=([r,y],off)=>[r*Math.cos(theta)+off*Math.cos(theta),y,r*Math.sin(theta)+off*Math.sin(theta)];
   rod(rot(m.anchor,shift),rot(m.tip,shift),.038,'rib',0x5799bd);
   rod(rot(m.runner,m.exploded?.26:0),rot(m.joint,m.exploded?.26:0),.032,'stretcher',0xdba855);
  }
 }else return false;
 return true;
}

