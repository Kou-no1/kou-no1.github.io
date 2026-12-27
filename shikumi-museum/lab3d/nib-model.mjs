import {frame} from './pair-model.mjs';
export const radius=1;
export function sample(kind,position,condition='write',apart=false,part=null){
 const t=Math.min(1,Math.max(0,position));
 if(kind==='ink'){
   const lifted=condition==='lift',wet=condition!=='dry';
   const distance=t*Math.PI*radius;
   return {kind,t,apart,part,wet,lift:lifted?.68:0,distance,
     angle:lifted?0:-distance/radius,trace:wet&&!lifted?distance:0};
 }
 // Interpolate the same four phases as the side-by-side demonstration.
 const u=t*4,i=Math.floor(u),a=frame(i),b=frame(Math.min(i+1,4));
 const mix=(x,y)=>x+(y-x)*(u-i);
 return {kind,t,apart,part,feed:mix(a.fed,b.fed),
   jaw:mix(a.jawX,b.jawX)/26,gap:mix(+a.open,+b.open),phase:i};
}
