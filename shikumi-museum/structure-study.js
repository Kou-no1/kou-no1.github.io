(function(g){'use strict';
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const ids=['ballpoint','zipper','pencil-sharpener'];
const lessons={
 ballpoint:{title:'小さな球がインクを運ぶ',type:'先端の縦断面・拡大',stages:[['インクが届く','インクは収容部からチップの細い通路を通って、球の外側の表面に届く。'],['球が回る','ペンを右へ動かすと、紙との接触で球が回る。球そのものの中にインクが入るわけではない。'],['紙に線が残る','球の表面に付いたインクが紙へ移る。青い線はインクの移動を示す模式表現。']],note:'球・受座・インク通路の位置関係を強調した縦断面の概念図。内部寸法・インク流量・実物の断面形状は再現していません。'},
 zipper:{title:'Y字の通路が歯を導く',type:'スライダーの正面・内部通路',stages:[['開いた部分を見る','スライダーの上では左右の歯が離れている。下にはかみ合った歯がある。'],['スライダーを上げる','左右の歯がスライダー内部のY字状の通路へ案内され、順番にかみ合う。'],['閉じた部分が増える','スライダーの位置が上がると、かみ合った部分が長くなる。下げると逆に開く。']],note:'金属歯型の一般化した通路・歯列モデル。歯形やスライダー内部の実寸は再現していません。'},
 'pencil-sharpener':{title:'自転と公転で鉛筆の周りを削る',type:'端面の回転モデル・機能関係図',stages:[['回す前','固定された内歯車の内側に小歯車がある。鉛筆は中央にある。'],['ハンドルを30°回す','小歯車の中心が鉛筆の周りを30°公転する。このモデルでは小歯車は逆向きに90°自転する。'],['60°まで回す','小歯車の中心は60°公転し、自転角は逆向き180°になる。'],['90°まで回す','小歯車の中心は90°公転し、自転角は逆向き270°になる。同じ軸に取り付けられた刃も回転する。刃の回転と公転を区別しよう。']],note:'固定内歯車48歯・小歯車12歯の説明用理想モデル（ハンドルとキャリアは同じ角度と仮定）。小歯車の円は、同軸のらせん刃の動きを代表しています。端面から見たピッチ円の関係であり、刃の外形や取り付け位置、歯形・実機の歯数・切削量は再現しません。'}
};
// S58 v0.12.6: qualitative functional diagrams; not engineering drawings.
const applianceLessons={
 refrigerator:{title:'冷媒が熱を庫内から外へ運ぶ',type:'冷媒の循環・熱の移動',stages:[['圧縮する','圧縮機が電気を使って気体の冷媒を圧縮する。冷媒の圧力と温度が高くなる。'],['外へ熱を出す','凝縮器で冷媒が庫外へ熱を放出し、液体へ変わる。'],['圧力を下げる','減圧部で圧力を下げると冷媒の温度が下がる。液体と気体が混ざることがある。'],['庫内の熱を受け取る','蒸発器で冷媒が蒸発し、庫内の熱を受け取る。気体は圧縮機に戻り、循環する。']],note:'蒸気圧縮式の機能関係図。冷媒は循環し、熱は庫内から庫外へ移ります。圧縮機への電気エネルギーも必要です。実際の配管、温度、圧力、冷媒量は再現しません。分解・配管への接触はしません。'},
 'rice-cooker':{title:'内釜を通って米と水へ熱が届く',type:'直接加熱式の機能断面',stages:[['熱をつくる','底ヒーターが電気エネルギーを熱に変える。'],['米と水を温める','内釜を通じて米と水に熱が伝わる。米は水を吸いながら加熱される。'],['蒸気が出る','ふたは上部を覆う。非圧力式でも蒸気は出口から外へ出る。出口をふさがない。']],note:'非圧力・底ヒーター式の概念断面。米の吸水や蒸気は模式表現です。IH式、圧力式、温度制御、調理時間・手順は扱いません。熱い釜や蒸気に触れず、分解・通電実験はしません。'},
 'washing-machine':{title:'ドラムが衣類を動かし、水を外へ出す',type:'ドラム式の機能断面',stages:[['給水して洗う','給水部から水が入り、モーターでドラムが回る。衣類を持ち上げて落とし、汚れを落とす。'],['すすぐ','使った水を排水し、新しい水を取り入れて衣類に残った洗剤などを洗い流す。図は給水後の一場面。'],['高速で脱水する','ドラムの高速回転で衣類に含まれる水が穴を通って外槽へ移り、排水部から外へ出る。']],note:'ドラム式の洗い・すすぎ・脱水の機能関係図。図の衣類・水量・回転は模式表現です。実機の速度、給排水のタイミング、配管、乾燥方式は再現しません。中に入らず、運転中に開けず、分解しません。'}
};
Object.assign(lessons,applianceLessons);ids.push(...Object.keys(applianceLessons));
const applianceStates={refrigerator:[{active:'compressor',phase:'高温・高圧の気体',heat:'work'},{active:'condenser',phase:'高圧の液体へ',heat:'out'},{active:'restriction',phase:'低圧の液体・気体',heat:'none'},{active:'evaporator',phase:'低圧の気体へ',heat:'in'}], 'rice-cooker':[{active:'heater',heat:'generate',steam:false},{active:'pot',heat:'transfer',steam:false},{active:'lid',heat:'transfer',steam:true}], 'washing-machine':[{active:'motor',phase:'wash',waterIn:true,waterOut:false,fast:false},{active:'supply',phase:'rinse',waterIn:true,waterOut:false,fast:false},{active:'drum',phase:'spin',waterIn:false,waterOut:true,fast:true}]};
function applianceState(id,step){return {step,...applianceStates[id][step]};}
function drawAppliance(id,s){
 const hot='#a84f28',cold='#267b99',gray='#789099',dark=C.ink;
 const route=(d,color,active)=>`<path d="${d}" fill="none" stroke="${active?color:gray}" stroke-width="${active?5:2.5}" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#st-${active?(color===cold?'cool':'warm'):'muted'})"/>`;
 const plate=(x,y,w,h,label,active)=>`${rect(x,y,w,h,active?'#fff0db':'#edf2f2',active?hot:dark,10)}${txt(x+w/2,y+h/2+6,label,19)}`;
 let content='',anchors=[];
 if(id==='refrigerator'){
  content=`${rect(22,25,300,354,'#f7eadd','#c6a688',15)}${rect(438,25,300,354,'#e4f2f5','#90b8c4',15)}${txt(172,52,'庫外',22)}${txt(588,52,'庫内',22)}<path d="M380 20V389" stroke="#a1b1b4" stroke-width="4" stroke-dasharray="7 7"/>${txt(380,405,'太い矢印：注目工程 ／ 細い矢印：ほかの経路',16)}
 ${route('M124 285V173',hot,s.step===0)}${route('M225 119H314',hot,s.step===1)}${route('M414 119H588V199',cold,s.step===2)}${route('M588 277V339H124V335',cold,s.step===3)}
 ${plate(64,285,120,50,'圧縮機',s.step===0)}${plate(43,72,182,101,'凝縮器',s.step===1)}${plate(314,87,100,64,'減圧部',s.step===2)}${plate(493,199,190,78,'蒸発器',s.step===3)}
 <path d="M70 86h130M70 157h130M510 212h156M510 263h156" stroke="#a8b8ba" stroke-width="2" stroke-dasharray="5 5"/>
 ${route('M30 310H60',hot,s.heat==='work')}${txt(35,281,'電気',15,'start')}${route('M134 72V58',hot,s.heat==='out')}${txt(238,69,'熱を外へ',16)}${route('M695 189L650 199',hot,s.heat==='in')}${txt(624,166,'庫内の熱',16)}
 ${txt(380,211,'冷媒の状態',17)}${txt(380,237,s.phase,18)}${txt(380,261,'（注目工程の出口）',14)}`;
 anchors=[[165,321],[208,85],[403,91],[669,207]];
 }else if(id==='rice-cooker'){
  content=`${rect(126,75,508,305,'url(#st-metal)',dark,39)}${rect(145,92,470,265,'#f0f3f2',dark,29)}
 <path d="M215 111H545L517 306Q380 345 243 306Z" fill="url(#st-metal)" stroke="${dark}" stroke-width="4"/><path d="M230 142H530L503 289Q380 321 257 289Z" fill="#d9e8ed" stroke="#698c99" stroke-width="2"/>
 <path d="M257 255Q380 239 503 255L498 287Q380 312 262 287Z" fill="#f2e4bc" stroke="#c7b78f" stroke-width="2"/>${Array.from({length:36},(_,i)=>`<ellipse cx="${275+(i%12)*19}" cy="${258+Math.floor(i/12)*11}" rx="6" ry="3" fill="#fff7df" stroke="#ad976d" transform="rotate(-20 ${275+(i%12)*19} ${258+Math.floor(i/12)*11})"/>`).join('')}
 ${rect(249,330,262,21,s.heat==='generate'?'#d27b42':'#ba815d',dark,8)}${rect(122,61,516,41,'url(#st-metal)',dark,16)}<path d="M463 78H506V49H530" stroke="#546f76" stroke-width="8" stroke-linejoin="round" fill="none"/>${txt(380,46,'非圧力・底ヒーター式',22)}${txt(380,183,'水と米',21)}${txt(380,374,'底ヒーター',18)}${txt(165,216,'内釜',16)}${txt(568,53,'蒸気出口',15)}
 ${s.heat==='generate'?route('M85 340H245',hot,true)+txt(79,316,'電気',16):[285,380,475].map(x=>route(`M${x} 327V218`,hot,true)).join('')}
 ${s.steam?route('M480 142V111H506V35',hot,true)+route('M530 49H577',hot,true):''}${txt(380,400,'熱の移動を強調した断面モデル',16)}`;
 anchors=[[495,345],[521,233],[602,78]];
 }else{
  const wash=s.phase!=='spin';const clothes=wash?[[295,170,-25],[360,275,10],[455,218,35]]:[[380,123,0],[284,241,-90],[476,241,90]];
  content=`${rect(128,39,504,340,'url(#st-metal)',dark,24)}${circ(380,210,151,'#b9d4de',dark,3)}${circ(380,210,129,'#eef3f2',dark,3)}${wash?`<path d="M266 260Q380 247 494 260A129 129 0 0 1 266 260Z" fill="#a4d5e4" opacity=".9"/>`:''}
 ${Array.from({length:32},(_,i)=>{let a=i*Math.PI/16;return circ(380+117*Math.cos(a),210+117*Math.sin(a),3,'#6b8b96','none',0)}).join('')}
 ${clothes.map(([x,y,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-24 -15L-8 -27Q0 -16 8 -27L24 -15L16 0L12 -5V21H-12V-5L-16 0Z" fill="${['#e6b66b','#8bb4bd','#b8a5c8'][i]}" stroke="${dark}" stroke-width="2"/></g>`).join('')}
 ${route('M322 100A130 130 0 0 1 506 194',hot,true)}${wash?route('M292 190V246',hot,s.phase==='wash'): [0,1,2,3].map(i=>{let a=(i+.5)*Math.PI/2;return route(`M${380+103*Math.cos(a)} ${210+103*Math.sin(a)}L${380+146*Math.cos(a)} ${210+146*Math.sin(a)}`,cold,true)}).join('')}
 ${plate(20,185,112,50,'モーター',s.active==='motor')}${route('M132 210H226',hot,true)}${plate(22,62,112,48,'給水部',s.waterIn)}${route('M134 86H250V151H273',cold,s.waterIn)}${plate(625,314,115,49,'排水部',s.waterOut)}${route('M530 301V338H625',cold,s.waterOut)}${txt(380,25,wash?'ゆっくり回転':'高速回転',21)}${txt(380,399,'外槽と穴のあるドラム（正面から見た概念図）',16)}${txt(558,99,'外槽',16)}`;
 anchors=[[109,225],[489,132],[121,69],[728,321]];
 }
 return {content,anchors};
}

function get(id){return Object.hasOwn(lessons,id)?lessons[id]:null;}
function state(id,step){const l=get(id);if(!l||!Number.isInteger(step)||step<0||step>=l.stages.length)throw RangeError('invalid structure stage');if(Object.hasOwn(applianceStates,id))return applianceState(id,step);if(id==='ballpoint')return {step,angle:[0,75,150][step],line:45*[0,75,150][step]*Math.PI/180};if(id==='zipper')return {step,slider:[260,190,120][step],closed:[0,70,140][step]};const carrier=step*30,spin=carrier===0?0:-3*carrier,angle=carrier*Math.PI/180;return {step,carrier,spin,ring:48,planet:12,cx:360+81*Math.cos(angle),cy:205+81*Math.sin(angle)};}
const C={ink:'#123d55',metal:'#a7b8bf',accent:'#b8662f',blue:'#267fba',paper:'#f7f5ec',teal:'#257b7e'};
const arrow=(d,color=C.accent,head='arrow')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#st-${head})"/>`;
const txt=(x,y,s,size=19,anchor='middle',fill=C.ink)=>`<text x="${x}" y="${y}" fill="${fill}" font-family="sans-serif" font-size="${size}" text-anchor="${anchor}" font-weight="600">${s}</text>`;
const rect=(x,y,w,h,fill,stroke=C.ink,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const circ=(x,y,r,fill,stroke=C.ink,sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const marker=(x,y,n,active)=>`${circ(x,y,active?19:15,active?'#a94e20':'#fff',active?'#fff':C.ink,active?3:2)}${txt(x,y+5,n,active?16:14,'middle',active?'white':C.ink)}`;
function draw(id,step,part){const l=get(id),o=D.objects.find(o=>o.objectId===id);const s=state(id,step);const index=o.parts.findIndex(p=>p.partId===part);if(index<0)throw RangeError('unknown part');let content='',anchors=[];
 if(Object.hasOwn(applianceStates,id)){({content,anchors}=drawAppliance(id,s));}
 else if(id==='ballpoint'){
 // Ink channel lies behind the opaque ball, never painted inside it. Paper is tangent to the ball.
 const x=380,y=264,r=45;
 content=`${rect(302,32,156,133,'url(#st-plastic)',C.ink,12)}${rect(321,41,118,122,'url(#st-ink)',C.blue,6)}
 <path d="M302 145H458L432 219L418 249L412 278L405 283Q425 249 399 224L397 165H363L361 224Q335 249 355 283L348 278L342 249L328 219Z" fill="url(#st-metal)" stroke="${C.ink}" stroke-width="2.5"/>
 <path d="M345 155H415L402 224Q414 231 420 251L413 254Q401 224 380 221Q359 224 347 254L340 251Q346 231 358 224Z" fill="#2380b5" opacity=".88"/>
 <path d="M380 62V207" stroke="#a1e1fa" stroke-width="5" opacity=".7" stroke-dasharray="9 9"/>${circ(x,y,r,'url(#st-ball)')}
 <g transform="rotate(${s.angle} ${x} ${y})"><path d="M${x-12} ${y-r+2}Q${x} ${y-r-1} ${x+12} ${y-r+2}" stroke="#1375b8" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y-29}" r="4" fill="#123d55"/></g>
 ${rect(95,309,570,20,'#fff','#a39e88',2)}${s.line?`<path d="M${380-s.line} 309H380" stroke="#236ba5" stroke-width="5" stroke-linecap="round"/>`:''}
 ${s.step?arrow('M492 178H610')+arrow('M439 242A64 64 0 0 1 413 316'):''}${txt(380,360,'紙',18)}${txt(111,95,'インク',20,'start')}${txt(540,220,'金属のチップ',18)}${txt(540,273,'金属球',19)}${txt(380,386,'球の表面から紙へ',17)}`;
 anchors=[[320,78],[429,191],[380,264]];
 }else if(id==='zipper'){
 const y=s.slider,center=380,offset=(yy)=>yy<y?Math.min(120,24+(y-yy)*.54):24;
 for(const side of [-1,1]){
 const xAt=yy=>center+side*(offset(yy)+32);let path='';for(let yy=36;yy<=357;yy+=3)path+=(yy===36?'M':'L')+xAt(yy)+' '+yy+' ';
 content+=`<path d="${path}" stroke="#345b78" stroke-width="70" fill="none" stroke-linejoin="round"/><path d="${path}" stroke="#759cb4" stroke-width="52" stroke-dasharray="2 6" opacity=".55" fill="none"/>`;
 for(let yy=42+(side===1?9:0);yy<355;yy+=18){const base=center+side*offset(yy),tip=yy>=y+26?center-side*6:base-side*9;const lx=Math.min(base+side*12,tip),rw=Math.abs(base+side*12-tip);content+=rect(lx,yy-4.5,rw,9,'url(#st-gold)','#6c5430',2);}
 }
 content+=`<path d="M${center-75} ${y-42}L${center+75} ${y-42}L${center+42} ${y+37}Q${center} ${y+53} ${center-42} ${y+37}Z" fill="url(#st-metal)" stroke="${C.ink}" stroke-width="3"/><path d="M${center-51} ${y-31}L${center-20} ${y+12}L${center-13} ${y+37}M${center+51} ${y-31}L${center+20} ${y+12}L${center+13} ${y+37}" stroke="#674e29" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${center} ${y-30}L${center-15} ${y+9}H${center+15}Z" fill="#b59755" stroke="#674e29" stroke-width="2"/>${arrow(`M${center-47} ${y-29}L${center-21} ${y+12}L${center-15} ${y+30}`)}${arrow(`M${center+47} ${y-29}L${center+21} ${y+12}L${center+15} ${y+30}`)}${s.step?arrow(`M595 ${y+35}V${y-45}`):''}${txt(110,68,'離れた歯',18)}${txt(110,338,'かみ合う歯',18)}${txt(380,390,'左右の歯が交互にかみ合う',18)}`;
 anchors=[[380,y-13],[380,Math.min(y+65,344)],[center-64,334]];
 }else{
 // In an internal gear mesh, ωp = (1-Nr/Np)ωc for a stationary ring. Pitch circles touch exactly.
 content+=`<rect x="20" y="110" width="126" height="106" rx="12" fill="#e2e9e8" stroke="${C.ink}" stroke-width="2"/><g transform="rotate(${s.carrier} 83 160)"><path d="M83 160H113V130" stroke="${C.ink}" stroke-width="8" fill="none" stroke-linecap="round"/>${circ(113,130,10,'url(#st-metal)')}</g>${txt(83,202,'ハンドル',16)}${arrow('M150 160H224')}
 ${circ(360,205,119,'#d8e3e4')}${circ(360,205,108,'#fff',C.ink,1.5)}<circle cx="360" cy="205" r="81" fill="none" stroke="#91a6a9" stroke-width="2" stroke-dasharray="5 6"/>`;
 for(let i=0;i<48;i++){const a=i*Math.PI/24;content+=`<path d="M${360+108*Math.cos(a)} ${205+108*Math.sin(a)}L${360+118*Math.cos(a)} ${205+118*Math.sin(a)}" stroke="${C.ink}" stroke-width="2"/>`;}
 content+=`${circ(360,205,22,'#dfb373','#76542e')}${circ(360,205,5,'#40535c')}${txt(360,243,'鉛筆',16)}<path d="M360 205L${s.cx} ${s.cy}" stroke="#95a7aa" stroke-width="3" stroke-dasharray="6 4"/><g transform="translate(${s.cx} ${s.cy}) rotate(${s.spin})">${circ(0,0,27,'url(#st-metal)')}`;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;content+=`<path d="M${20*Math.cos(a)} ${20*Math.sin(a)}L${27*Math.cos(a)} ${27*Math.sin(a)}" stroke="${C.ink}" stroke-width="2"/>`;}
 content+=`<path d="M0 0H23" stroke="#b8662f" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="0" r="4" fill="${C.ink}"/></g>${txt(360,58,'固定内歯車：48歯',21)}${txt(600,111,'小歯車：12歯',18)}${txt(600,133,'刃と同じ軸',15)}${txt(600,160,'公転 '+s.carrier+'°',20)}${txt(600,190,'自転 '+s.spin+'°',20)}${txt(600,222,'（逆向き）',15)}
 <rect x="535" y="270" width="185" height="76" rx="10" fill="#e2e9e8" stroke="${C.ink}" stroke-width="2"/>${txt(628,297,'削りかす受け',17)}<path d="M551 328l12 -11 11 7 15 -10 20 10 17 -13 13 10 14 -8 20 12 22 -10 12 11" stroke="#a87a45" stroke-width="3" fill="none"/>${txt(380,390,'端面の回転モデル（ピッチ円）',18)}`;
 anchors=[[83,160],[360,97],[s.cx,s.cy],[628,331]];
 }
 content+=anchors.map(([x,y],i)=>marker(x,y,i+1,i===index)).join('');
 const p=o.parts[index];return `<svg class="structure-graphic" viewBox="0 0 760 414" role="img" aria-label="${o.name} ${l.stages[step][0]}。注目する部品：${p.name}。${p.function}。" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="st-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8fbfc"/><stop offset=".48" stop-color="#b3c4ca"/><stop offset=".68" stop-color="#8aa1a9"/><stop offset="1" stop-color="#e6edef"/></linearGradient><linearGradient id="st-plastic"><stop stop-color="#c7dbe6"/><stop offset=".5" stop-color="#f6fafb"/><stop offset="1" stop-color="#a7c5d4"/></linearGradient><linearGradient id="st-ink"><stop stop-color="#18578c"/><stop offset=".5" stop-color="#318cc1"/><stop offset="1" stop-color="#18578c"/></linearGradient><radialGradient id="st-ball" cx=".32" cy=".27" r=".8"><stop stop-color="#fff"/><stop offset=".45" stop-color="#c4d4da"/><stop offset="1" stop-color="#627e8c"/></radialGradient><linearGradient id="st-gold"><stop stop-color="#e8d2a0"/><stop offset="1" stop-color="#a98543"/></linearGradient><marker id="st-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" fill="${C.accent}"/></marker><marker id="st-cool" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="6" refY="3" orient="auto" viewBox="0 0 6 6"><path d="M0 0L6 3L0 6Z" fill="#267b99"/></marker><marker id="st-warm" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="6" refY="3" orient="auto" viewBox="0 0 6 6"><path d="M0 0L6 3L0 6Z" fill="#a84f28"/></marker><marker id="st-muted" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="6" refY="3" orient="auto" viewBox="0 0 6 6"><path d="M0 0L6 3L0 6Z" fill="#789099"/></marker></defs><rect x="1" y="1" width="758" height="412" rx="14" fill="#f8f7f1" stroke="#c5d2d4" stroke-width="2"/>${content}</svg>`;
}
const api={ids,get,state,draw};if(typeof module==='object')module.exports=api;else g.STRUCTURESTUDY=api;
})(globalThis);
