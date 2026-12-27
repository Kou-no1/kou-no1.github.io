// Analytic educational geometry; no actual wiring, valve construction or disassembly instructions.
export function buildPhase2(T,m,quality,{group,mesh,ring,segments}){
 if(m.id==='bicycle'){
  const [a,b]=m.chain.centers,discs=[{x:a,r:m.rA,n:m.a,angle:m.inputAngle,id:'front',color:0x5799bd},{x:b,r:m.rB,n:m.b,angle:m.outputAngle,id:'rear',color:0xdba855}],discZ=m.exploded?-.7:0,chainZ=m.exploded?.75:0;
  for(const d of discs){const p=new T.Group();p.position.set(d.x,0,discZ);p.rotation.z=d.angle;group.add(p);ring(d.r,d.r*.28,.22,d.id,d.color,0,p);
   const marks=new T.BufferGeometry(),points=[];for(let i=0;i<d.n;i++){const a=i*2*Math.PI/d.n;points.push(Math.cos(a)*d.r*.84,Math.sin(a)*d.r*.84,.12,Math.cos(a)*d.r*.97,Math.sin(a)*d.r*.97,.12);}
   marks.setAttribute('position',new T.Float32BufferAttribute(points,3));const lines=new T.LineSegments(marks,new T.LineBasicMaterial({color:0x172435}));lines.userData.partId=d.id;p.add(lines);mesh(new T.BoxGeometry(d.r*.62,.07,.04),d.id,0xf5f4ef,d.r*.59,0,.14,p);
  }
  const track=new T.BufferGeometry().setFromPoints(m.chain.track.map(([x,y])=>new T.Vector3(x,y,chainZ))),loop=new T.LineLoop(track,new T.LineBasicMaterial({color:m.part==='chain'?0xae6a09:0x304b61}));loop.userData.partId='chain';group.add(loop);
  for(const [x,y] of m.chain.markers)mesh(new T.SphereGeometry(.045,8,6),'chain',0x3e566a,x,y,chainZ);
 }else if(m.id==='hand-pump'){
  const z=m.exploded?-.75:0,r=.82,h=m.height,mid=m.bottom+h/2,py=m.pistonY;
  const shell=mesh(new T.CylinderGeometry(r,r,h,segments,1,true,Math.PI/2,Math.PI),'cylinder',0x96b8c6,0,mid,z);shell.material.side=T.DoubleSide;
  mesh(new T.CylinderGeometry(r,r,.13,segments),'cylinder',0x78929e,0,m.bottom-.065,z);
  const pz=m.exploded?.85:0;mesh(new T.CylinderGeometry(.75,.75,.16,segments),'piston',0xdba855,0,py+.08,pz);
  // Fixed-length rod follows the piston. Top handle height changes with the state.
  const rodH=m.rodLength;mesh(new T.CylinderGeometry(.105,.105,rodH,16),'piston',0x9b7137,0,py+.16+rodH/2,pz);mesh(new T.BoxGeometry(1.03,.12,.23),'piston',0xdba855,0,m.handleY,pz);
  if(!m.exploded){const ch=mesh(new T.CylinderGeometry(.67,.67,Math.max(.02,py-m.bottom),segments),'cylinder',0x80c5e6,0,(py+m.bottom)/2,0);ch.material.transparent=true;ch.material.opacity=.22;ch.material.depthWrite=false;}
  // Open ring versus closed block are symbols, not reconstructed valve shapes.
  for(const [id,x,open] of [['inlet',-1.5,m.inlet==='開'],['outlet',1.5,m.outlet==='開']]){
   const vz=m.exploded?1.1:0,sign=Math.sign(x),color=open?0x348562:0x687b8a;
   mesh(new T.BoxGeometry(.48,.13,.18),id,0x91a8b7,sign*1.06,m.bottom+.19,vz);
   if(open){const valve=mesh(new T.TorusGeometry(.19,.045,8,24),id,color,x,m.bottom+.19,vz);valve.rotation.y=Math.PI/2;}
   else mesh(new T.BoxGeometry(.12,.43,.43),id,color,x,m.bottom+.19,vz);
   if(open&&!m.exploded)group.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(x-.30,m.bottom+.48,vz),.60,0x246eae,.16,.12));
  }
 }else if(m.id==='motor'){
  const gap=m.exploded?.45:0,rz=m.exploded?.8:0,sz=m.exploded?-.8:0;
  mesh(new T.BoxGeometry(.65,2.15,1.5),'magnet',0x728eaf,-1.75-gap,0,0);mesh(new T.BoxGeometry(.65,2.15,1.5),'magnet',0xb88a66,1.75+gap,0,0);
  const rotor=new T.Group();rotor.rotation.z=m.angle;rotor.position.z=rz;group.add(rotor);
  const corners=[[-1.03,0,-.69],[1.03,0,-.69],[1.03,0,.69],[-1.03,0,.69]];
  for(let i=0;i<4;i++){const a=new T.Vector3(...corners[i]),b=new T.Vector3(...corners[(i+1)%4]),delta=b.clone().sub(a),c=a.clone().add(b).multiplyScalar(.5);const rod=mesh(new T.CylinderGeometry(.085,.085,delta.length(),12),'coil',0xc79045,c.x,c.y,c.z,rotor);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());}
  const axis=mesh(new T.CylinderGeometry(.12,.12,2.28,20),'shaft',0x5d6d79,0,0,sz);axis.rotation.x=Math.PI/2;
  if(!m.exploded){const p=new T.Group();p.rotation.z=m.angle;group.add(p);mesh(new T.BoxGeometry(.23,.045,.04),'shaft',0xf4f4f4,.06,0,1.16,p);for(const y of [-1.14,1.14])group.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-1.30,y,-.40),2.60,0x60849c,.20,.13));}
 }else return false;
 return true;
}
