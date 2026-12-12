(function(g){'use strict';
// A massless lever / rope, frictionless pulleys, quasistatic movement, vertical forces.
// The model lifts a 12 N load by exactly 4 cm. These are invented classroom constraints.
const load=12, rise=4;
const configs=[
 {id:'lever1',kind:'lever',name:'てこ・同じ長さ',arm:10,loadArm:10},
 {id:'lever2',kind:'lever',name:'てこ・力点を遠く',arm:20,loadArm:10},
 {id:'lever3',kind:'lever',name:'てこ・力点をもっと遠く',arm:30,loadArm:10},
 {id:'fixed',kind:'pulley',name:'定滑車',strands:1},
 {id:'moving',kind:'pulley',name:'定滑車＋動滑車',strands:2}
];
const missions=[
 {id:'lever',name:'てこで持ち上げる',goal:'6 N 以下の力で持ち上げたい。',choices:['lever1','lever2','lever3'],maxForce:6,maxTravel:null,hint:'支点から力を加える位置までの距離を比べよう。'},
 {id:'pulley',name:'滑車で持ち上げる',goal:'6 N 以下の力で持ち上げたい。',choices:['fixed','moving'],maxForce:6,maxTravel:null,hint:'荷物と一緒に動く部分を支えるロープは何本かな？'},
 {id:'tradeoff',name:'力と距離の両方を考える',goal:'6 N 以下の力、かつ手を動かす距離は 8 cm 以下にしたい。',choices:configs.map(c=>c.id),maxForce:6,maxTravel:8,hint:'力が小さいだけでは十分ではないよ。手の移動距離も比べよう。'}
];
function config(id){const c=configs.find(x=>x.id===id);if(!c)throw RangeError('configuration');return c;}
function mission(id){const m=missions.find(x=>x.id===id);if(!m)throw RangeError('mission');return m;}
function ratio(c){return c.kind==='lever'?c.arm/c.loadArm:c.strands;}
function state(mid,id){const m=mission(mid),c=config(id);if(!m.choices.includes(id))throw RangeError('choice');const r=ratio(c);return {activityId:'s58-force-'+mid,schemaVersion:1,missionId:mid,configId:id,name:c.name,kind:c.kind,ratio:r,loadN:load,outputCm:rise,effortN:load/r,inputCm:rise*r};}
function at(mid,id,step){if(!Number.isInteger(step)||step<0||step>rise)throw RangeError('step');const q=state(mid,id);return {step,outputCm:step,inputCm:step*q.ratio,effortN:q.effortN,workJ:q.effortN*step*q.ratio/100};}
function evaluate(mid,id){const q=state(mid,id),m=mission(mid);return {q,forceOK:q.effortN<=m.maxForce,travelOK:m.maxTravel===null||q.inputCm<=m.maxTravel,pass:q.effortN<=m.maxForce&&(m.maxTravel===null||q.inputCm<=m.maxTravel)};}
function explain(mid,id){const {q,pass}=evaluate(mid,id),c=config(id);return `${c.kind==='lever'?`支点からの距離の比 ${c.arm} ÷ ${c.loadArm}`:`動く荷物を支えるロープ部分 ${c.strands} 本`} から、必要な力は 12 ÷ ${q.ratio} = ${q.effortN} N。手の移動距離は 4 × ${q.ratio} = ${q.inputCm} cm。力 × 距離は同じ（0.48 J）。${pass?'条件を満たす。':'条件に届かない。'}`;}
const ink='#234b55',warm='#a34724',fill='#dcebe9';
const line=(x1,y1,x2,y2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ink}" stroke-width="${extra.includes('stroke-width')?8:3}" stroke-linecap="round" ${extra.replace('stroke-width="8"','')}/>`;
const text=(x,y,s,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${extra.includes('font-size')?11:12}" fill="${ink}" ${extra.replace('font-size="11"','')}>${s}</text>`;
const wheel=(x,y)=>`<circle cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${ink}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="${ink}"/>`;
const weight=(x,y)=>`<rect x="${x-23}" y="${y}" width="46" height="24" rx="3" fill="${fill}" stroke="${ink}" stroke-width="2"/>${text(x,y+16,'12 N','font-size="11" font-weight="bold"')}`;
const down=(x,y)=>`<path d="M${x} ${y}v22m-5 -6 5 6 5 -6" fill="none" stroke="${warm}" stroke-width="2.5" stroke-linecap="round"/>`;
function diagram(mid,id,step=0){const q=state(mid,id),c=config(id),s=at(mid,id,step);let art='',label='';if(c.kind==='lever'){
 // Rigid lever; vertical displacement is arm length * sin(theta).
 const cx=187,cy=94,px=4.3,angle=Math.asin(step/c.loadArm),dxL=c.arm*px*Math.cos(angle),dxR=c.loadArm*px*Math.cos(angle),lx=cx-dxL,ly=cy+s.inputCm*px,rx=cx+dxR,ry=cy-step*px;
 art=`<path d="M${cx-12} ${cy+23}L${cx} ${cy}L${cx+12} ${cy+23}Z" fill="${fill}" stroke="${ink}" stroke-width="2"/>${line(36,cy,250,cy,'stroke-dasharray="4 5" opacity=".38"')}${line(lx,ly,rx,ry,'stroke-width="8"')}${weight(rx,ry-27)}${down(lx,ly-27)}<circle cx="${cx}" cy="${cy}" r="4" fill="${ink}"/>${text(cx,cy+39,'支点')}${text(lx,ly+19,'力点')}${text(rx,ry-34,'作用点')}${text(150,22,`力点側 ${c.arm} cm　／　荷物側 ${c.loadArm} cm`)}`;label=`てこ、力点側 ${c.arm} cm、荷物側 ${c.loadArm} cm`;
 }else{const y=95-step*4;const end=105+s.inputCm*4;
 if(c.strands===1){art=`${line(65,27,235,27)}${line(150,27,150,52)}${wheel(150,52)}<path d="M128 ${y+12}V52 A22 22 0 0 1 172 52 V${end}" fill="none" stroke="${ink}" stroke-width="3"/>${weight(128,y+12)}${down(172,end)}${text(194,end+13,'手')} ${text(150,17,'定滑車・向きを変える')}`;label='定滑車、荷物につながるロープ1本';}
 else{const mx=112,fx=156;art=`${line(62,27,234,27)}${line(fx,27,fx,52)}${wheel(fx,52)}${wheel(mx,y+18)}<path d="M90 27V${y+18} A22 22 0 0 0 134 ${y+18} V52 A22 22 0 0 1 178 52 V${end}" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="90" cy="27" r="4" fill="${ink}"/>${line(mx,y+18,mx,y+43)}${weight(mx,y+43)}${down(178,end)}${text(200,end+13,'手')}${text(150,17,'定滑車＋動滑車')}`;label='定滑車と動滑車、荷物を支えるロープ2本';}}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 215" role="img" aria-label="${label}。荷物 ${step} cm 上昇。手 ${s.inputCm} cm 移動。"><rect x="1" y="1" width="298" height="213" rx="9" fill="white" stroke="#9eafb1"/>${art}${text(150,204,step?`荷物 ${step} cm 上昇　／　手 ${s.inputCm} cm 移動`:'学習用の概念図')}</svg>`;
}
function worksheet(mode){if(!['learner','guide'].includes(mode))throw RangeError('mode');const guide=mode==='guide';return missions.map((m,i)=>`<article class="force-sheet" data-mission="${m.id}"><header class="ratio-sheet-head"><small>まなびたね / S58　力と距離の発明ラボ　${i+1}/3</small><h1>${guide?'解答・指導ガイド':'小さな力で持ち上げよう'}</h1><p>${guide?'理想モデルの答えと理由を確認しよう。':'荷物の重さは12 N。4 cm 持ち上げる模型を考えよう。'}</p></header>${guide?'':'<p>名前：__________________　日付：____________</p>'}<h2>${m.name}</h2><p><strong>目標：</strong>${m.goal}</p><div class="force-print-cards">${m.choices.map(id=>{const c=config(id),q=state(m.id,id);return `<div>${diagram(m.id,id,0)}<b>${c.name}</b><span>${guide?`${q.effortN} N / ${q.inputCm} cm<br>${evaluate(m.id,id).pass?'○ 達成':'△ 未達'}`:'力 ______ N<br>手の移動 ______ cm'}</span></div>`;}).join('')}</div>${guide?`<p><strong>考え方：</strong>${m.hint} ${m.choices.filter(id=>evaluate(m.id,id).pass).map(id=>config(id).name+'：'+explain(m.id,id)).join(' ')}${m.id==='tradeoff'?' 30 cmの力点を使うてこは4 Nで力の条件は満たすが、手を12 cm動かすので距離の条件は満たさない。':''}</p><div class="force-writing"><b>指導のポイント</b><p>同じ荷物を同じ高さまで上げても、必要な力と手の移動距離は異なる。力が半分なら手の移動距離は2倍。力 × 距離（仕事）は増減しない。摩擦等を含む実機にはそのまま適用できない。</p></div>`:`<div class="force-writing"><b>予想：どの方法を選ぶ？　理由は？</b><div class="force-blank"></div><b>観察：アプリで荷物を4 cm上げ、図の下に結果を書こう。</b><div class="force-blank"></div><b>考察：力と手の移動距離にはどんな関係があった？</b><div class="force-blank"></div></div>`}<p class="invention-note">摩擦や部品の重さを無視した、ゆっくり動かす理想モデル。N は力の単位。実物の持ち上げ・分解・改造には使わない。アプリ「力と距離の発明ラボ」で復習。</p></article>`).join('');}
const api={configs,missions,config,mission,state,at,evaluate,diagram,explain,worksheet};if(typeof module==='object')module.exports=api;else g.FORCELAB=api;
})(globalThis);
