// All lengths are illustrative. The ball radius is the unit of the nib.
export function buildNib(T,m,quality,studio=null){
 const root=new T.Group(),items=[],n=quality==='standard'?56:32;
 const group=(parent=root)=>{const g=new T.Group();parent.add(g);return g;};
 function add(parent,id,geo,color,x=0,y=0,z=0,metal=.18){
   const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:metal,roughness:.36,side:T.DoubleSide}));
   if(studio&&m.kind==='ink'&&id==='tip')Object.assign(obj.material,{metalness:.62,roughness:.32,envMap:studio,envMapIntensity:.70});
   obj.position.set(x,y,z);obj.userData.partId=id;parent.add(obj);items.push(obj);return obj;
 }
 const box=(g,id,w,h,d,c,x,y,z=0)=>add(g,id,new T.BoxGeometry(w,h,d),c,x,y,z);
 const dot=(g,id,r,c,x,y,z=0)=>add(g,id,new T.SphereGeometry(r,16,10),c,x,y,z);
 const cyl=(g,id,r,h,c,y)=>add(g,id,new T.CylinderGeometry(r,r,h,n),c,0,y);
 function shell(g,id,profile,c,start=Math.PI/2,arc=Math.PI){
   const pts=profile.map(([r,y])=>new T.Vector2(r,y));
   add(g,id,new T.LatheGeometry([...pts,pts[0]],n,start,arc),c);
   if(arc>=Math.PI*2)return;
   for(const angle of [start,start+arc]){
     const cut=add(g,id,new T.ShapeGeometry(new T.Shape(pts)),c);
     cut.rotation.y=angle-Math.PI/2;
   }
 }
 const steel=0xc0d0df,blue=0x1546db,gold=0xffb539,mint=0x34dfb0;
 function ink(){
   const pen=group(),tank=group(pen),seat=group(pen),supply=group(tank),ball=group(pen);
   shell(tank,'reservoir',[[.51,1.64],[.72,1.64],[.72,3.1],[.51,3.1]],0x79adc6);
   cyl(supply,'reservoir',.50,1.45,blue,2.375);
   add(supply,'reservoir',new T.CylinderGeometry(.50,.28,.55,n),blue,0,1.39);
   cyl(supply,'reservoir',.28,.16,blue,1.06);
   // The socket neck is narrower than the ball. Its inner wall follows the ball.
   const inner=Array.from({length:17},(_,i)=>{
     const y=.98-i*.10;return [Math.sqrt(1.065**2-y*y),y];
   });
   const contour=[[.52,1.65],[.82,1.65],[.85,1.24],[1.31,.64],[1.31,-.22],[1.04,-.67],[.87,-.67],...inner.reverse(),[.34,1.12]];
   shell(seat,'tip',contour,steel);
   
   const core=add(ball,'ball',new T.SphereGeometry(1,n,n/2),0x92adc4,0,0,0,.48);
   if(studio)Object.assign(core.material,{metalness:1,roughness:.34,envMap:studio,envMapIntensity:.45});
   const spinning=group(ball);
   // A contrasting face mark rotates with the surface, never through the ball.
   for(let k=0;k<8;k++){
     const a=k*Math.PI/4;
     dot(spinning,'ball',k?.053:.128,k?0x354d65:gold,.8*Math.sin(a),.8*Math.cos(a),.60);
   }
   const film=group(ball);
   add(film,'ball',new T.TorusGeometry(1.003,.054,8,50,Math.PI),0x167bff).rotation.set(0,-.46,-Math.PI/2,'YXZ');
   const flecks=Array.from({length:7},()=>dot(film,'ball',.061,0x6ee9ff,0,0));
   const paper=group(),line=box(paper,null,1,.018,.265,blue,0,-.991);
   box(paper,null,10,.13,3.4,0xfff9e8,0,-1.066);
   for(const z of [-1.17,1.17])box(paper,null,10,.006,.022,0x88a5be,0,-.998,z);
   const ticks=Array.from({length:12},()=>box(paper,null,.028,.007,.25,0x607f98,0,-.994,1.41));
   let shadow;
   if(studio){
     const size=64,rgba=new Uint8Array(size*size*4);
     for(let y=0;y<size;y++)for(let x=0;x<size;x++){
       const r2=((x+.5)*2/size-1)**2+((y+.5)*2/size-1)**2,i=(y*size+x)*4;
       rgba.set([30,35,45,Math.round(235*Math.max(0,1-r2)**2)],i);
     }
     const map=new T.DataTexture(rgba,size,size);
     map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
     const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
     material.userData.nibContactShadow=true;
     shadow=new T.Mesh(new T.PlaneGeometry(1.8,1.4),material);
     shadow.rotation.x=-Math.PI/2;shadow.position.y=-.997;
     shadow.raycast=()=>{};paper.add(shadow);
   }
   return s=>{
     if(shadow)shadow.material.opacity=1-s.lift;
     pen.position.y=s.lift;
     tank.position.x=s.apart?-2.08:0;
     seat.position.x=s.apart?2.04:0;
     ball.position.y=s.apart?.45:0;
     spinning.rotation.z=core.rotation.z=s.angle;

     supply.visible=s.wet;film.visible=s.wet&&!s.apart;
     flecks.forEach((o,i)=>{
       const a=(i/7-s.angle/Math.PI)%1*Math.PI;
       o.position.set(1.019*Math.sin(a)*Math.cos(.46),1.019*Math.cos(a),1.019*Math.sin(a)*Math.sin(.46)+.038);
     });
     paper.visible=!s.apart;
     line.visible=s.trace>0;line.scale.x=s.trace;line.position.x=-s.trace/2;
     ticks.forEach((o,i)=>{o.position.x=(i*.8+9.6-s.distance)%9.6-4.8;});
   };
 }
 function pencil(){
   const button=group(),ring=group(),jaw=group(),stop=group(),lead=group();
   cyl(button,'knock',.50,.57,0xff8941,3.37);
   cyl(button,'knock',.36,1.73,0x8fb1c7,2.23);
   cyl(button,'knock',.47,.14,steel,2.94);
   cyl(lead,'lead',.114,5.12,0x8996a8,-.48);
   shell(stop,'retainer',[[.115,-2.17],[.46,-2.17],[.46,-1.71],[.115,-1.71]],mint);
   shell(stop,'retainer',[[.14,-3.04],[.235,-3.04],[.235,-2.17],[.14,-2.17]],steel);
   shell(ring,'ring',[[.46,-.14],[.71,-.14],[.71,.20],[.46,.20]],0x77c3ff,.56,Math.PI*2-1.12);
   const fingers=[];
   for(let i=0;i<3;i++){
     const g=group(jaw);g.rotation.y=i*2*Math.PI/3+Math.PI/3;
     const tooth=group(g);fingers.push(tooth);
     shell(tooth,'chuck',[[.115,1.42],[.28,1.42],[.28,.33],[.45,.14],[.45,-.46],[.115,-.46]],gold,-.94,1.88);
   }
   return s=>{
     button.position.set(s.apart?-2.35:0,-s.jaw*.50,0);
     jaw.position.set(s.apart?-1.29:0,-s.jaw*.50,0);
     ring.position.set(s.apart?1.18:0,-.50*s.jaw+.53*s.gap,0);
     stop.position.x=s.apart?2.34:0;
     lead.position.y=-s.feed*.50;
     fingers.forEach(o=>o.position.z=.164*s.gap);
   };
 }
 root.userData.ink=m.kind==="ink";
 if(m.kind==='pencil')root.scale.set(1.28,1,1.28);
 const apply=m.kind==='ink'?ink():pencil();
 root.userData.pose=s=>{
   apply(s);
   for(const o of items)o.material.emissive.setHex(s.part&&s.part===o.userData.partId?0x78500e:0);
 };
 root.userData.pose(m);
 return root;
}
export const view={
 yaw:-.08,pitch:.22,
 frame(camera,content,w,h,zoom,yaw,pitch){
   const ink=content?.userData.ink;
   const span=Math.max(ink?6.65:8.35,(ink?7.9:8.4)*h/w)/zoom;
   const y=ink?.65:0;
   Object.assign(camera,{left:-span*w/h/2,right:span*w/h/2,top:span/2,bottom:-span/2});
   camera.position.set(14*Math.sin(yaw)*Math.cos(pitch),y+14*Math.sin(pitch),14*Math.cos(yaw)*Math.cos(pitch));
   camera.lookAt(0,y,0);camera.updateProjectionMatrix();
 }
};
