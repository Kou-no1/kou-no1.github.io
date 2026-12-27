(function(g){'use strict';
function draw(x,m,{circle,line,text}){
 if(m.id==='bicycle'){
  const k=88,cx=320,cy=145,xy=([a,b])=>[cx+a*k,cy-b*k];
  for(const [j,r,n,angle,color] of [[0,m.rA,m.a,m.inputAngle,'#97bfd4'],[1,m.rB,m.b,m.outputAngle,'#efd18b']]){const a=cx+m.chain.centers[j]*k;circle(a,cy,r*k,color);for(let i=0;i<n;i++){const t=i*2*Math.PI/n+angle;line(a+Math.cos(t)*r*k*.86,cy-Math.sin(t)*r*k*.86,a+Math.cos(t)*r*k*.98,cy-Math.sin(t)*r*k*.98);}line(a,cy,a+Math.cos(angle)*r*k*.70,cy-Math.sin(angle)*r*k*.70,'#a04425',5);}
  x.beginPath();m.chain.track.forEach((pt,i)=>{const [a,b]=xy(pt);if(!i)x.moveTo(a,b);else x.lineTo(a,b);});x.closePath();x.strokeStyle='#304b61';x.lineWidth=3;x.stroke();
  for(const pt of m.chain.markers){const [a,b]=xy(pt);circle(a,b,3,'#304b61','#304b61',1);}text('前 40歯',20,28);text('後 20歯',490,28);text('同じ向き・ピッチ線と印（リンク形状省略）',100,285);
 }else if(m.id==='hand-pump'){
  const bottom=252,k=65,top=bottom-k*m.height,py=bottom-k*(m.pistonY-m.bottom),handleY=bottom-k*(m.handleY-m.bottom);
  x.fillStyle='#dbeef5';x.fillRect(255,py,130,bottom-py);line(255,top,255,bottom);line(385,top,385,bottom);line(255,bottom,385,bottom);
  x.fillStyle='#dba855';x.fillRect(260,py-8,120,10);line(320,py-8,320,handleY,'#9b7137',7);line(275,handleY,365,handleY,'#9b7137',7);
  for(const [pos,open,title] of [[140,m.inlet==='開','吸入口'],[500,m.outlet==='開','出口']]){line(pos,226,pos<320?255:385,226);circle(pos,226,15,open?'#dcefe6':'#9eabb5');if(!open)line(pos-9,217,pos+9,235,'#304b61',4);text(title+' '+(open?'開':'閉'),pos-60,200);}
  text(m.stageName,18,30);text('空気の部屋',260,280);
 }else if(m.id==='motor'){
  x.fillStyle='#728eaf';x.fillRect(90,68,95,154);x.fillStyle='#b88a66';x.fillRect(455,68,95,154);text('N',127,154);text('S',492,154);
  for(const y of [60,230]){line(185,y,455,y,'#60849c',2);line(444,y-6,455,y,'#60849c',2);line(444,y+6,455,y,'#60849c',2);}
  const dx=Math.cos(m.angle)*110,dy=-Math.sin(m.angle)*110;line(320-dx,145-dy,320+dx,145+dy,'#c79045',13);circle(320,145,12,'#5d6d79');text('コイル（正面投影）',224,35);text(m.direction===0?'停止':m.direction===1?'反時計回りの例':'時計回りの例',245,280);
 }else return false;
 return true;
}
g.S58PHASE2DRAW={draw};
})(globalThis);
