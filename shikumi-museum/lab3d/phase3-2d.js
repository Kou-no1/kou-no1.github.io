(function(g){'use strict';
function draw(x,m,{circle,line,text}){
 const rect=(a,b,w,h,color)=>{x.fillStyle=color;x.fillRect(a,b,w,h);};
 const label=(t,a,b)=>text(t,a,b);
 if(m.id==='ballpoint'){
  const k=75,cx=320,cy=145,yy=y=>cy-y*k;
  rect(290,yy(1.55),60,112,'#c3d7df');rect(303,yy(1.45),34,98,'#357eac');
  rect(287,yy(-.59),66,16,'#8c9eaa');circle(cx,yy(m.ballY),m.radius*k,'#adb8be');circle(cx+m.marker[0]*k,yy(m.marker[1]),4,'#2368a0');
  line(170,yy(m.paperY),470,yy(m.paperY),'#81929e',4);if(m.trace)line(251,yy(m.paperY)-2,320,yy(m.paperY)-2,'#2368a0',4);
  label('収容部',385,50);label('球',375,224);label('筆記部の機能模式（実寸ではない）',130,285);
 }else if(m.id==='mechanical-pencil'){
  const yy=y=>145-y*70;rect(312,yy(1.14),16,yy(m.leadBottom)-yy(1.14),'#475463');
  rect(288,yy(m.knockY)-8,64,16,'#dba855');rect(282,yy(m.ringY)-7,76,14,'#b0b9be');
  const gap=m.chuckBore*70;rect(290,yy(m.chuckY)-10,30-gap,20,'#5799bd');rect(320+gap,yy(m.chuckY)-10,30-gap,20,'#5799bd');
  rect(291,yy(m.retainerY)-7,21,14,'#8ba587');rect(328,yy(m.retainerY)-7,21,14,'#8ba587');
  label('ノック部',390,35);label('リング',390,yy(m.ringY));label('チャック：'+(m.open?'開':'保持'),380,yy(m.chuckY)+8);label('芯戻り止め',385,yy(m.retainerY));label('機能記号・製品内部図ではない',148,285);
 }else if(m.id==='zipper'){
  const k=72,cx=320,cy=147,xy=p=>[cx+p[0]*k,cy-p[1]*k];
  for(const side of [-1,1])for(let i=1;i<m.rows.length;i++){const a=m.rows[i-1],b=m.rows[i],dy=side===1?.12:0;const u=xy([side*(a.gap+.19),a.y+dy]),v=xy([side*(b.gap+.19),b.y+dy]);line(...u,...v,'#6f9da1',12);}
  for(const row of m.rows){circle(...xy(row.left),7,'#5799bd');circle(...xy(row.right),7,'#dba855');}
  const y=cy-m.sliderY*k;line(290,y-12,290,y+12,'#7d8c95',5);line(350,y-12,350,y+12,'#7d8c95',5);line(290,y+12,350,y+12,'#7d8c95',5);label('スライダー位置',375,y+5);
  label('歯列を印で表す・歯形なし',170,285);
 }else if(m.id==='umbrella'){
  const cx=320,k=77,cy=145,xy=([r,y],side)=>[cx+side*r*k,cy-y*k];line(...xy(m.anchor,1),cx,cy-m.shaftBottom*k,'#81929e',7);
  for(const side of [-1,1]){line(...xy(m.anchor,side),...xy(m.tip,side),'#5799bd',5);line(...xy(m.runner,side),...xy(m.joint,side),'#b2843d',4);}
  circle(...xy(m.runner,1),9,'#dba855');label('親骨と受骨の長さは一定',170,285);
 }else return false;
 return true;
}
g.S58PHASE3DRAW={draw};
})(globalThis);
