(function(g){'use strict';
// Independent educational diagrams; coordinates are conceptual, not actual dimensions.
const models={
 ballpoint:[{name:'インクが届く',desc:'インクがチップを通ってボールの表面に付く。'},{name:'ペンを動かす',desc:'紙との接触でボールが回転し、表面のインクが紙の方へ運ばれる。'},{name:'線が残る',desc:'紙にインクが移り、線になる。筆記線の幅はボールの直径と同じとは限らない。'}],
 'mechanical-pencil':[{name:'筆記できる状態',desc:'チャックが芯をつかみ、筆記中に芯が戻らないようにする。'},{name:'ノックして送る',desc:'チャックと芯が前へ移動し、リングとの相対位置が変わるとチャックが開く。'},{name:'ノックを離す',desc:'芯戻り止めが芯を保ち、チャックが戻って再び芯を固定する。'}],
 stapler:[{name:'押す前',desc:'紙の上に針があり、紙の下に曲げ台がある。'},{name:'紙を通す',desc:'ドライバに押された針の先が紙を通る。'},{name:'針が曲がる',desc:'針先が曲げ台の溝に沿って内側へ曲がり、紙をとじる。内側に曲げるタイプの例。'}],
 zipper:[{name:'開いている',desc:'スライダーの上は左右の歯が離れている。'},{name:'半分閉じる',desc:'スライダーを上げると、内部の分岐した通路が左右の歯を合わせる。'},{name:'閉じる',desc:'左右の歯が下から順にかみ合う。スライダーを下げると逆に開く。'}]
};
Object.assign(models,{
 umbrella:[{name:'閉じた状態',desc:'下ろくろが下にあり、親骨が中棒に近い。'},{name:'開いている途中',desc:'下ろくろが上がり、長さの変わらない受骨が親骨を押し広げる。'},{name:'開いた状態',desc:'親骨が広がって生地を支える。実物でははじきなどで固定する。'}],
 scissors:[{name:'刃を開く',desc:'2枚の刃と持ち手が同じ支点を中心に回転する。'},{name:'持ち手を近づける',desc:'手の力によるモーメントが刃へ伝わる。'},{name:'根元と先を比べる',desc:'同じモーメントなら支点に近い位置で大きな力を得やすい。力は垂直方向の理想比較。'}],
 'music-box':[{name:'ピンが近づく',desc:'ゼンマイの力でシリンダーが回り、ピンが櫛歯に近づく。'},{name:'歯を押す',desc:'ピンが櫛歯を押してたわませる。'},{name:'歯が離れて振動',desc:'ピンが通り過ぎ、櫛歯が振動して音が生じる。振動は誇張した概念表示。'}],
 fan:[{name:'停止中',desc:'モーターと羽根は止まっている。'},{name:'羽根が回る',desc:'モーターの軸が羽根を回し、空気に力を加える。'},{name:'空気が流れる',desc:'空気が後方から前方へ流れる。矢印は流れの向きで風速を示さない。'}],
 camera:[{name:'光が入る',desc:'被写体の一点から出た光がレンズに向かう。'},{name:'像をつくる',desc:'光が屈折し、センサー面の一点へ集まる。単レンズの理想モデル。'},{name:'信号を処理する',desc:'センサーが光を電気信号へ変え、画像処理部が画像データを作る。'}],
 refrigerator:[{name:'圧縮',desc:'電気で動く圧縮機が気体の冷媒を圧縮する。'},{name:'凝縮・放熱',desc:'凝縮器で冷媒が熱を庫外へ放出し、液体になる。'},{name:'減圧',desc:'減圧部を通過して圧力が下がる。液体と気体が混ざる場合がある。'},{name:'蒸発・吸熱',desc:'蒸発器で冷媒が蒸発して庫内側から熱を受け取る。気体は圧縮機へ戻る。'}]
});
Object.assign(models,{
 'spur-gears':[{name:'回転前',desc:'12歯の入力歯車と24歯の出力歯車。直接かみ合う外歯車の一例。'},{name:'入力を1/4回転',desc:'入力が時計回りに1/4回転すると、出力は反時計回りに1/8回転。'},{name:'入力を1/2回転',desc:'入力が時計回りに1/2回転すると、出力は反時計回りに1/4回転。'}],
 'pulley-system':[{name:'定滑車',desc:'ロープを下に引くと荷物は上がる。理想的な力の倍率は1。'},{name:'動滑車を加える',desc:'荷物と一緒に動く滑車を2本のロープ部分が支える。理想的な力は半分。'},{name:'20 cm引く',desc:'理想的にロープを20 cm引くと荷物が10 cm上がる。'}],
 hydraulic:[{name:'押す前',desc:'入力面積1、出力面積4の理想モデル。'},{name:'圧力が伝わる',desc:'入力面積が小さい側を押す。液体の圧力変化は出力側にも伝わる。'},{name:'大きな力で短く動く',desc:'入力を4単位動かすと出力は1単位動く。出力の力は4倍。仕事は増えない。'}]
});
// Adapted numerical kernels from denki-no-hoshi experiments.js v0.6.1 (generator.calc and coil.calc).
function generatorVoltage(rpm){if(!Number.isFinite(rpm)||rpm<0||rpm>180)throw RangeError('invalid rpm');return rpm/60;}
function coilEstimate(n){if(!Number.isInteger(n)||n<10||n>200)throw RangeError('invalid turns');return n*.5;}
Object.assign(models,{
 motor:[{name:'停止中',desc:'電流が流れないと、このモデルでは回転を始める力が生じない。'},{name:'電流を流す',desc:'磁界内のコイルが力を受けて回転する。整流の詳細は省略。'},{name:'電流を逆にする',desc:'磁界を変えずに電流の向きを逆にすると、単純な直流モーターの回転方向が逆になる。'}],
 generator:[{name:'止める',desc:'回転数0回/分。磁束が変化しなければ誘導起電力は生じない。'},{name:'ゆっくり回す',desc:'60回/分で1 Vと仮定した無負荷電圧のモデル。'},{name:'速く回す',desc:'120回/分なら無負荷電圧の目安は2 V。実機の値ではない。'}],
 electromagnet:[{name:'電流なし',desc:'電流が流れていない。鉄心の残留磁化は省略。'},{name:'40回巻き',desc:'0.5 A固定。巻き数×電流の目安は20（相対値）。'},{name:'120回巻き',desc:'同じ0.5 Aなら目安は60。鉄心や距離などは同じと仮定。'}],
 switch:[{name:'接点を開く',desc:'接点が離れ、ほかに通り道がない回路では電流が流れない。'},{name:'接点を閉じる',desc:'接点が触れる。回路全体がつながっていれば電流が流れる。'},{name:'もう一度開く',desc:'接点が離れ、通り道が切れる。電気を作る部品ではない。'}]
});

Object.assign(models,{
 vacuum:[{name:'停止',desc:'ファンが止まり、このモデルでは吸引による流れがない。'},{name:'吸引',desc:'ファンが回って圧力差をつくり、空気とごみが吸込口から入る。'},{name:'集じん・排気',desc:'空気はろ過部を通って排出され、ごみの多くは集じん部に残る。'}],
 'hair-dryer':[{name:'停止',desc:'送風・加熱を停止した状態。'},{name:'冷風',desc:'ファンを回して空気を送る。ヒーターによる加熱は行わない概念状態。'},{name:'温風',desc:'ファンの送風とヒーターの発熱が働き、通過する空気へ熱が移る。'}],
 speaker:[{name:'静止',desc:'信号がない状態。コイルと振動板は基準位置。'},{name:'前へ',desc:'磁界と電流の作用でコイルに力が働き、振動板が一方向へ動く概念状態。'},{name:'後ろへ',desc:'電流の向きが変わると力の向きが変わる。振動板の往復が空気の振動を生む。'}],
 'washing-machine':[{name:'洗い',desc:'ドラムの回転により衣類を持ち上げ、落とす。洗剤液と衣類を動かす。'},{name:'すすぎ',desc:'水で衣類に残った洗剤などを洗い流す。'},{name:'脱水',desc:'高速回転し、衣類の水分がドラムの穴を通って外槽へ移り、排水される。'}],
 'rice-cooker':[{name:'加熱',desc:'底ヒーターから内釜に熱が移る。'},{name:'炊飯',desc:'米と水に熱が伝わり、米が吸水しながら加熱される。'},{name:'炊き上がり',desc:'米が水を吸ってふくらんだ状態を示す。加熱制御の詳細は省略。'}],
 'electric-toothbrush':[{name:'停止',desc:'駆動部が止まり、ブラシは基準位置にある。'},{name:'前へ',desc:'リニア駆動部が動き、ブラシヘッドに動きを伝える。'},{name:'後ろへ',desc:'反対向きに動く。往復する運動を誇張して表示する。'}]
});

Object.assign(models,{
 'pencil-sharpener':[{name:'回す前',desc:'刃と小歯車が鉛筆のそばにある。内歯車は固定。'},{name:'刃が移動する',desc:'ハンドルを回すと刃の軸が鉛筆の周りをめぐり、小歯車が回る。'},{name:'周囲を削る',desc:'自転する刃が鉛筆の周囲をめぐる。刃の配置と角度は概念表示。'}],
 'trigger-sprayer':[{name:'吸入',desc:'ピストンが戻ってポンプ室が広がる。吸入弁が開き、吐出弁が閉じる。'},{name:'吐出',desc:'ピストンが液体を押し、吸入弁が閉じて吐出弁が開く。'},{name:'再充填',desc:'レバーを離すとばねでピストンが戻り、再び液体を取り込む。'}],
 microscope:[{name:'標本から光が進む',desc:'透過照明の光が標本を通り、対物レンズへ進む。'},{name:'中間像をつくる',desc:'対物レンズが拡大された倒立実像を作る。'},{name:'接眼レンズで見る',desc:'中間像からの光が接眼レンズを通る。目には拡大された虚像として見える。'}],
 telescope:[{name:'遠方から光が入る',desc:'遠方の一点からの光を平行光として近似する。'},{name:'対物レンズで集める',desc:'焦点面の一点に光を集め、実像を作る。'},{name:'接眼レンズから出る',desc:'無限遠調整では焦点面を通った光が再び平行になる。角度が大きくなる。'}],
 'belt-conveyor':[{name:'停止',desc:'ベルトと荷物が停止している。'},{name:'ベルトが動く',desc:'駆動プーリが回り、ベルト上面が右へ、下面が左へ移動する。'},{name:'荷物を運ぶ',desc:'荷物がベルト上面と一緒に進む。滑りを無視した模式表示。'}]
});
// A paraxial thin lens changes slope by -(height above optical axis)/f (screen y increases down).
function thinLensSlope(y,slope,axis,f){if(![y,slope,axis,f].every(Number.isFinite)||f<=0)throw RangeError('invalid lens');return slope-(y-axis)/f;}
function opticsRays(id){const axis=170;if(id==='microscope'){const objectX=105,objectY=140,objectiveX=205,f=60,imageX=355,eyeX=425,eyeF=90;return [145,180,202].map(y=>{const incoming=(y-objectY)/(objectiveX-objectX),after=thinLensSlope(y,incoming,axis,f),iy=y+after*(imageX-objectiveX),ey=y+after*(eyeX-objectiveX),out=thinLensSlope(ey,after,axis,eyeF);return [[objectX,objectY],[objectiveX,y],[imageX,iy],[eyeX,ey],[550,ey+out*(550-eyeX)]]})}if(id==='telescope'){const objectiveX=140,f=210,imageX=350,eyeX=420,eyeF=70,incoming=.055;return [119,153,187].map(y=>{const after=thinLensSlope(y,incoming,axis,f),iy=y+after*(imageX-objectiveX),ey=y+after*(eyeX-objectiveX),out=thinLensSlope(ey,after,axis,eyeF);return [[45,y+incoming*(45-objectiveX)],[objectiveX,y],[imageX,iy],[eyeX,ey],[555,ey+out*(555-eyeX)]]})}throw RangeError('unknown optics');}

function spurTurns(inputTurns){if(!Number.isFinite(inputTurns)||inputTurns<0)throw RangeError('invalid turns');return -inputTurns*12/24;}
function hydraulicIdeal(inputForce,inputTravel,ratio=4){if(![inputForce,inputTravel,ratio].every(Number.isFinite)||inputForce<0||inputTravel<0||ratio<=0)throw RangeError('invalid hydraulic inputs');return {outputForce:inputForce*ratio,outputTravel:inputTravel/ratio};}

// A two-link symmetric umbrella section. All lengths remain constant across states.
function umbrellaGeometry(stage){if(!Number.isInteger(stage)||stage<0||stage>2)throw RangeError('invalid umbrella stage');const d=[218,150,82][stage],a=110,b=120,L=190,c=(d*d+a*a-b*b)/(2*d*a),t=Math.sqrt(1-c*c);return {anchor:[310,55],runner:[310,55+d],joint:[310+a*t,55+a*c],tip:[310+L*t,55+L*c],ribLength:L,stretcherLength:b};}

function draw(canvas,id,stage,high=false){const a=models[id];if(!a||!Number.isInteger(stage)||stage<0||stage>=a.length)throw Error('unknown stage');const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height;const ink=high?'#000':'#123e51',blue=high?'#222':'#246a9b',orange=high?'#000':'#a74c16',metal=high?'#ddd':'#cbd5d8',paper='#fffefa';
const line=(p,col=ink,width=4)=>{x.beginPath();x.strokeStyle=col;x.lineWidth=width;x.lineJoin='round';x.lineCap='round';p.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.stroke()};
const rect=(a,b,c,d,fill=metal,stroke=ink)=>{x.fillStyle=fill;x.fillRect(a,b,c,d);x.strokeStyle=stroke;x.lineWidth=3;x.strokeRect(a,b,c,d)};
const circ=(a,b,r,fill=metal,stroke=ink)=>{x.beginPath();x.arc(a,b,r,0,2*Math.PI);x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=3;x.stroke()};
const label=(t,a,b,size=19,col=ink)=>{x.fillStyle=col;x.textAlign='center';x.font=`bold ${size}px sans-serif`;x.fillText(t,a,b)};
const arrow=(a,b,c,d)=>{line([[a,b],[c,d]],orange,4);let k=Math.atan2(d-b,c-a);line([[c-12*Math.cos(k-.55),d-12*Math.sin(k-.55)],[c,d],[c-12*Math.cos(k+.55),d-12*Math.sin(k+.55)]],orange,4)};
x.clearRect(0,0,w,h);x.fillStyle=paper;x.fillRect(0,0,w,h);
if(id==='ballpoint'){
 rect(243,40,134,118,metal);rect(265,40,90,119,blue,blue);line([[243,158],[270,224],[279,245]],ink,9);line([[377,158],[350,224],[341,245]],ink,9);line([[310,155],[310,199]],blue,13);circ(310,237,37,'#b9c8ce');const t=stage*Math.PI*.78;line([[310,237],[310+25*Math.sin(t),237-25*Math.cos(t)]],blue,7);rect(104,275,412,22,'#fff');if(stage>0){arrow(389,192,462,192);line([[218,271],[310,271]],blue,5);if(stage===2)line([[116,271],[310,271]],blue,5);}
 label('インク',310,28);label('チップ',147,170);line([[195,175],[252,185]],ink,2);label('ボール',435,249);line([[396,245],[349,238]],ink,2);label('紙',310,322);if(stage>0)label('ペンの移動',430,175,16,orange);
}else if(id==='mechanical-pencil'){
 const y=stage===1?20:0, open=stage===1;rect(270,28+y,80,45,'#dce8e8');label('ノックボタン',310,20,17);line([[310,73+y],[310,142+y]],ink,7);rect(260,110,100,28,metal);label('チャックリング',462,132,17);line([[380,127],[360,127]],ink,2);const gap=open?18:7;line([[280,140+y],[310-gap,180+y],[310-gap,205+y]],ink,12);line([[340,140+y],[310+gap,180+y],[310+gap,205+y]],ink,12);label('芯チャック',150,186+y);line([[205,182+y],[275,182+y]],ink,2);line([[310,93],[310,stage===0?287:309]],'#303030',8);rect(278,231,23,19,'#768e91');rect(319,231,23,19,'#768e91');label('芯戻り止め',452,244,17);line([[375,242],[342,242]],ink,2);rect(295,256,30,28,'#e4e8e7');label(open?'開いている':'芯を保持',125,232,17,orange);if(stage===1)arrow(389,44,389,88);if(stage===2)arrow(389,88,389,44);label('芯',356,309,17);
}else if(id==='stapler'){
 const sy=[78,125,160][stage];rect(180,sy-28,260,25,metal);label('ドライバ',310,sy-35,18);rect(145,222,330,68,metal);line([[244,223],[259,230],[300,230]],ink,3);line([[376,223],[361,230],[320,230]],ink,3);line([[258,sy],[362,sy]],ink,7);if(stage===2){line([[258,sy],[258,216],[278,219],[304,216]],ink,7);line([[362,sy],[362,216],[342,219],[316,216]],ink,7);}else{line([[258,sy],[258,sy+90]],ink,7);line([[362,sy],[362,sy+90]],ink,7);}for(let j=0;j<4;j++)rect(140,167+j*12,340,12,'#fff'); // overlay paper; staple upper and lower portions re-emphasized below
 line([[258,sy],[362,sy]],ink,7);if(stage===0){line([[258,sy],[258,162]],ink,7);line([[362,sy],[362,162]],ink,7);}if(stage===1){line([[258,sy],[258,sy+103]],ink,7);line([[362,sy],[362,sy+103]],ink,7);}if(stage===2){line([[258,sy],[258,216],[278,219],[304,216]],ink,7);line([[362,sy],[362,216],[342,219],[316,216]],ink,7);}label('クリンチャ（曲げ台）',310,318,17);label('紙',513,198,17);label('針',110,128,17);if(stage>0)arrow(487,48,487,123);
}else if(id==='zipper'){
 const slider=[247,168,65][stage];const cx=310;const point=(side,y)=>cx+side*(y<slider?Math.min(80,18+(slider-y)*.38):18);for(const side of [-1,1]){const pts=[];for(let y=28;y<=304;y+=4)pts.push([point(side,y)+side*32,y]);line(pts,high?'#777':'#557a91',52);for(let y=32;y<=298;y+=14){let yy=y+(side===1?6:0);if(yy>304)continue;const a=point(side,yy);line([[a+side*12,yy],[yy>=slider?cx-side*8:a-side*8,yy]],ink,8);}}
 rect(cx-49,slider-23,98,46,metal);line([[cx-28,slider-19],[cx,slider+5],[cx,slider+22]],ink,5);line([[cx+28,slider-19],[cx,slider+5]],ink,5);label('スライダー',476,slider+7,17);line([[408,slider],[363,slider]],ink,2);label('歯',124,54);label('テープ',120,300,17);if(stage>0)arrow(540,slider+50,540,slider-35);label(stage===0?'開く方向 ↓':'閉じる方向 ↑',480,323,16,orange);

}else if(id==='umbrella'){
 const v=umbrellaGeometry(stage),[ax,ay]=v.anchor,[rx,ry]=v.runner,[jx,jy]=v.joint,[tx,ty]=v.tip;
 line([[ax,32],[ax,310]],ink,8);line([[ax,ay],[tx,ty]],blue,8);line([[ax,ay],[620-tx,ty]],blue,8);
 line([[rx,ry],[jx,jy]],orange,6);line([[rx,ry],[620-jx,jy]],orange,6);circ(ax,ay,9);circ(jx,jy,7);circ(620-jx,jy,7);rect(rx-13,ry-10,26,20,metal);
 label('親骨',480,40);line([[455,47],[(ax+tx)/2,(ay+ty)/2]],ink,2);label('受骨',510,185);line([[480,180],[(rx+jx)/2,(ry+jy)/2]],ink,2);label('下ろくろ',125,ry+5,17);line([[185,ry],[rx-16,ry]],ink,2);label('中棒',392,312,17);line([[360,303],[ax,298]],ink,2);if(stage>0)arrow(273,ry+35,273,ry-18);
}else if(id==='scissors'){
 const a=[.47,.24,.045][stage],cx=310,cy=157;for(const sign of [-1,1]){const dx=Math.cos(a),dy=sign*Math.sin(a);line([[cx-128*dx,cy-128*dy],[cx,cy],[cx+172*dx,cy+172*dy]],blue,15);circ(cx-155*dx,cy-155*dy,27,'#fffefa',blue);line([[cx+12*dx,cy+12*dy],[cx+172*dx,cy+172*dy]],ink,5);}circ(cx,cy,13,metal);label('持ち手（力点）',130,35);label('支点',310,125);label('刃（作用点）',493,35);line([[310,128],[310,141]],ink,2);if(stage===1){arrow(155,66,155,110);arrow(155,253,155,205);}if(stage===2){circ(354,157,8,orange);circ(470,157,8,metal);label('根元',354,213,17);label('刃先',470,213,17);label('同じモーメントなら根元の方が大きな力',310,304,18);}
}else if(id==='music-box'){
 rect(62,110,84,90,metal);circ(104,155,25,'#fffefa');label('ゼンマイ',104,96);line([[146,155],[220,155]],ink,7);circ(266,155,50,metal);const pAngle=[-.85,.18,.85][stage];const px=266+63*Math.cos(pAngle),py=155+63*Math.sin(pAngle);line([[266+44*Math.cos(pAngle),155+44*Math.sin(pAngle)],[px,py]],orange,10);label('シリンダー断面',265,80,17);label('ピン',355,68,17);line([[349,75],[px,py]],ink,2);rect(495,125,35,100,metal);const tipY=stage===1?170:145;line([[500,145],[420,145],[325,tipY]],blue,8);label('櫛歯（1本）',430,119,17);if(stage===2){for(let i=0;i<3;i++)line([[327,132+i*12],[348,124+i*12]],orange,2);label('振動 → 音',421,245,18,orange);}rect(80,257,95,40,metal);label('調整機構',127,282,14);line([[127,257],[127,208]],ink,2);label('※配置は機能を示す概念図',350,320,16);
}else if(id==='fan'){
 rect(136,125,110,78,metal);label('モーター',191,113);line([[246,164],[324,164]],ink,9);circ(324,164,12);const a=[0,.42,1.04][stage];for(const d of [-1,1]){const k=Math.cos(a)*d;line([[324,164],[324+44*k,164+83*d]],blue,16);}rect(280,61,99,206,'rgba(180,190,192,.12)');for(let i=0;i<7;i++)line([[285+i*14,65],[285+i*14,263]],ink,1);label('ガード',335,50);label('羽根',422,102);line([[398,108],[351,122]],ink,2);if(stage>0){for(let i=0;i<(stage===2?3:1);i++){let yy=105+i*60;arrow(49,yy,121,yy);arrow(397,yy,550,yy);}label('空気の流れ →',475,310,17,orange);}else label('停止中',310,310,18);
}else if(id==='camera'){
 const object=[65,90],lensX=245,focus=[415,236];line([[42,165],[545,165]],metal,2);circ(...object,8,orange);label('被写体の一点',95,63,16);x.beginPath();x.ellipse(lensX,165,22,102,0,0,Math.PI*2);x.fillStyle='#b4dce3';x.fill();x.strokeStyle=ink;x.lineWidth=3;x.stroke();label('レンズ',lensX,48);rect(415,65,14,201,metal);label('センサー',422,47,17);rect(490,125,91,76,metal);label('画像処理',535,155,15);label('部',535,178,15);for(const h of [90,165,232]){line([object,[lensX,h]],orange,3);if(stage>0)line([[lensX,h],focus],orange,3);}if(stage>0)circ(...focus,5,orange);if(stage===2){arrow(429,164,488,164);label('電気信号',459,115,14,orange);label('画像データ',535,241,16);}label('※光の経路は単レンズの模式図',310,320,16);
}else if(id==='refrigerator'){
 const nodes=[[64,62,192,65,'圧縮機'],[364,62,192,65,'凝縮器'],[364,224,192,65,'減圧部'],[64,224,192,65,'蒸発器']];for(let i=0;i<nodes.length;i++){const [a,b,c,d,t]=nodes[i];rect(a,b,c,d,i===stage?(high?'#bdbdbd':'#f5d3a1'):metal);label(t,a+c/2,b+39,20);if(i===stage)label('いまの工程',a+c/2,b+d+20,14,orange);}arrow(256,94,364,94);arrow(460,129,460,218);arrow(364,255,256,255);arrow(160,223,160,130);label('冷媒の循環',310,170,19);arrow(460,60,460,20);label('庫外へ熱',535,24,16);arrow(160,326,160,292);label('庫内側の熱',92,326,15);if(stage===0)label('電気の仕事',160,48,15,orange);
}else if(id==='spur-gears'){
 const turn=[0,.25,.5][stage],out=spurTurns(turn);const gear=(cx,cy,n,r,t)=>{const points=[];for(let i=0;i<n;i++)for(const [f,rad] of [[0,r-7],[.18,r+7],[.48,r+7],[.66,r-7]]){const a=(i+f)*2*Math.PI/n+t*2*Math.PI;points.push([cx+rad*Math.cos(a),cy+rad*Math.sin(a)]);}points.push(points[0]);line(points,ink,3);circ(cx,cy,13,metal);line([[cx,cy],[cx+r*.68*Math.cos(t*2*Math.PI),cy+r*.68*Math.sin(t*2*Math.PI)]],blue,5);};
 gear(190,167,12,54,turn);gear(352,167,24,108,out+.5/24);label('入力 12歯',190,88,18);label('出力 24歯',390,38,18);label('入力 '+turn+' 回転 ↻',160,303,17);label('出力 '+Math.abs(out)+' 回転 ↺',420,303,17);label('歯形・寸法は模式表現',310,328,14);if(stage>0){arrow(147,95,222,95);arrow(396,279,315,279);}
}else if(id==='pulley-system'){
 const moving=stage>0,dy=stage===2?-40:0;line([[75,38],[545,38]],ink,7);const fx=moving?277:390;circ(fx,100,39,metal);circ(fx,100,5,ink);line([[fx,38],[fx,61]],ink,4);label('定滑車',fx+85,70,16);
 if(!moving){line([[351,100],[351,235]],blue,4);x.beginPath();x.arc(390,100,39,Math.PI,2*Math.PI);x.strokeStyle=blue;x.lineWidth=4;x.stroke();line([[429,100],[429,264]],blue,4);rect(320,235,62,40,metal);arrow(459,180,459,258);label('1本で支える',216,220,17);label('引く',468,282,16);}
 else{const cy=221+dy;line([[160,38],[160,cy]],blue,4);circ(199,cy,39,metal);x.beginPath();x.arc(199,cy,39,0,Math.PI);x.strokeStyle=blue;x.lineWidth=4;x.stroke();line([[238,cy],[238,100]],blue,4);x.beginPath();x.arc(277,100,39,Math.PI,2*Math.PI);x.strokeStyle=blue;x.lineWidth=4;x.stroke();line([[316,100],[316,184+(stage===2?80:0)]],blue,4);line([[199,cy],[199,cy+47]],ink,4);rect(166,cy+47,66,35,metal);label('動滑車',102,cy+5,17);label('2本で支える',195,88,17);arrow(346,171,346,stage===2?263:216);if(stage===2){arrow(115,270,115,229);label('荷物 10 cm ↑',200,323,16);label('ロープ 20 cm ↓',453,323,16);}}
}else if(id==='motor'){
 rect(90,91,88,150,metal);rect(442,91,88,150,metal);label('磁石 N',134,75,20);label('磁石 S',486,75,20);
 for(const y of [124,166,208]){line([[180,y],[440,y]],high?'#777':'#9bbcc2',2);if(y===124)arrow(203,y,240,y);}
 circ(310,165,84,'#fff');const a=[0,.65,-.65][stage],u=Math.cos(a),v=Math.sin(a);const pt=(dx,dy)=>[310+dx*u-dy*v,165+dx*v+dy*u];line([pt(-65,-36),pt(65,-36),pt(65,36),pt(-65,36),pt(-65,-36)],blue,12);circ(310,165,16,metal);line([[310,165],[310,265]],ink,9);label('コイル',310,52,19);label('回転軸',310,286,19);if(stage===1){arrow(250,260,370,260);label('回転方向の例 →',310,320,17);}else if(stage===2){arrow(370,260,250,260);label('← 逆方向の例',310,320,17);}else label('停止中',310,320,17);
}else if(id==='generator'){
 const rpm=[0,60,120][stage];rect(224,74,220,190,'#e4eeee');rect(249,106,48,116,metal);rect(372,106,48,116,metal);label('N',273,171,22);label('S',396,171,22);circ(334,164,35,'#fff');const a=[0,.65,1.3][stage];line([[334-25*Math.cos(a),164-25*Math.sin(a)],[334+25*Math.cos(a),164+25*Math.sin(a)]],blue,12);line([[334,164],[334,245]],ink,6);line([[224,164],[143,164],[143,112],[92,112]],ink,8);circ(90,112,12,metal);label('ハンドル',123,82,18);label('磁石とコイル',334,54,19);line([[444,144],[480,144],[480,120],[524,120]],blue,4);line([[444,184],[480,184],[480,206],[524,206]],ink,4);circ(532,120,8);circ(532,206,8);label('端子',535,90,18);label(rpm+' 回/分',155,302,20);label('無負荷電圧の目安 '+generatorVoltage(rpm)+' V',390,302,20);label('仮定：60回/分で1 V',310,327,14);
}else if(id==='electromagnet'){
 const turns=[40,40,120][stage],loops=stage===2?12:4;rect(135,131,350,68,metal);label('鉄心',310,114,20);for(let i=0;i<loops;i++){const px=195+i*230/Math.max(1,loops-1);x.beginPath();x.ellipse(px,165,16,60,0,0,Math.PI*2);x.strokeStyle=blue;x.lineWidth=5;x.stroke();}label('コイル',310,82,20);label(stage?'S':'端',125,171,20);label(stage?'N':'端',495,171,20);if(stage){arrow(163,240,455,240);label('磁界の向き（模式）',310,267,16);}label(stage?turns+' 回 × 0.5 A ＝ '+coilEstimate(turns)+'（相対値）':'電流なし：目安 0',310,310,19);label('巻き数は縮約表示',310,330,14);
}else if(id==='switch'){
 rect(85,90,450,190,'#e4eeee');label('絶縁部',310,76,19);line([[105,200],[200,200]],ink,9);line([[420,200],[515,200]],ink,9);circ(200,200,14,metal);circ(420,200,14,metal);line([[200,200],[stage===1?420:355,stage===1?200:117]],blue,13);rect(275,120,70,31,metal);line([[310,151],[310,stage===1?200:149]],ink,6);label('操作部',310,105,18);label('接点',420,239,18);if(stage===1)arrow(145,250,485,250);label(stage===1?'閉：経路がつながる':'開：経路が切れる',310,316,20);
}else if(id==='vacuum'){
 // Functional flow, not a scaled sectional drawing. Particle symbols stop at collection.
 rect(75,115,480,140,'#f0f4f4');rect(96,150,74,70,'#fff');rect(192,133,138,104,'#e3e8e8');rect(342,136,19,98,metal);circ(417,185,42,'#fff');rect(467,151,65,68,metal);line([[459,185],[467,185]],ink,6);
 const theta=stage*.8;for(let i=0;i<5;i++){const a=theta+i*2*Math.PI/5;line([[417,185],[417+31*Math.cos(a),185+31*Math.sin(a)]],blue,10)}circ(417,185,9,ink);
 label('吸込口',132,102,18);label('集じん部',261,102,18);label('フィルター',351,270,15);label('ファン',417,102,18);label('モーター',498,270,16);
 if(stage){for(const [a,b] of [[21,95],[171,191],[330,341],[362,375],[532,600]])arrow(a,185,b,185);for(const [a,b] of [[215,158],[245,199],[282,172],[307,211]])circ(a,b,5,orange,orange);if(stage===1){circ(46,161,5,orange,orange);circ(65,209,4,orange,orange);}}else{circ(45,161,5,orange,orange);circ(64,209,4,orange,orange);}
 label(['停止中：空気の流れなし','吸引：空気とごみが入る','ろ過：空気は排出、ごみは残る'][stage],310,315,19);
}else if(id==='hair-dryer'){
 rect(69,108,486,135,'#f0f4f4');rect(90,138,80,75,metal);circ(228,175,47,'#fff');for(let i=0;i<5;i++){let a=i*Math.PI*2/5+stage*.8;line([[228,175],[228+34*Math.cos(a),175+34*Math.sin(a)]],blue,9)}circ(228,175,9,ink);line([[170,175],[181,175]],ink,6);
 rect(305,130,166,91,'#fff');const zig=[];for(let i=0;i<13;i++)zig.push([315+i*12,i%2?204:148]);line(zig,stage===2?orange:ink,5);label('モーター',130,92,17);label('ファン',228,92,18);label('ヒーター',388,92,18);label('吸込',43,136,15);label('吹出',580,136,15);
 if(stage){for(const y of [125,230]){arrow(18,y,67,y);arrow(272,y,300,y);arrow(473,y,596,y)}if(stage===2)for(const y of [155,192])arrow(480,y,596,y);}
 label(['停止：送風なし・加熱なし','冷風：送風あり・加熱なし','温風：送風あり・加熱あり'][stage],310,305,20);label('風速・温度・電気回路は省略',310,329,14);
}else if(id==='speaker'){
 const d=[0,18,-18][stage];rect(100,90,100,176,metal);rect(198,111,100,45,metal);rect(198,203,100,45,metal);label('永久磁石',147,79,18);line([[200,180],[305,180]],ink,7);rect(250+d,157,46,46,'#e1e8e8');for(let i=0;i<4;i++)line([[254+d+i*10,157],[254+d+i*10,203]],blue,4);line([[296+d,180],[340+d,180]],ink,6);line([[340+d,180],[490,90]],blue,7);line([[340+d,180],[490,270]],blue,7);line([[490,90],[490,270]],ink,4);label('ボイスコイル',268,140,16);label('振動板',441,78,18);
 if(stage){arrow(stage===1?330:405,288,stage===1?405:330,288);for(let i=0;i<3;i++){x.beginPath();x.arc(510,180,18+i*18,-.8,.8);x.strokeStyle=orange;x.lineWidth=3;x.stroke();}}label(['信号なし：静止','電流の一方向：前へ','電流が逆向き：後ろへ'][stage],310,317,19);label('変位は誇張した模式表示',310,337,13);
}else if(id==='washing-machine'){
 rect(100,38,395,244,'#e4eeee');circ(302,157,101,'#fff');circ(302,157,83,'#f1f6f7');for(let i=0;i<20;i++){const a=i*Math.PI/10;circ(302+75*Math.cos(a),157+75*Math.sin(a),3,ink,ink)};rect(112,123,76,65,metal);line([[188,156],[201,156]],ink,7);label('モーター',150,113,15);label('ドラム',302,28,18);
 rect(350,43,105,25,metal);label('給水',402,62,15);rect(350,243,105,27,metal);label('排水',402,262,15);
 if(stage<2){rect(252,195,100,22,high?'#ccc':'#a8d8e4',blue);arrow(402,75,372,106);const a=stage===0?-.65:.55;for(const [dx,dy] of [[-37,8],[18,40],[-5,-25]]){const cx=302+dx*Math.cos(a)-dy*Math.sin(a),cy=157+dx*Math.sin(a)+dy*Math.cos(a);rect(cx-14,cy-9,28,18,orange,orange)}arrow(280,87,327,99);}else{for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const cx=302+55*Math.cos(a),cy=157+55*Math.sin(a);rect(cx-12,cy-9,24,18,orange,orange);arrow(302+70*Math.cos(a),157+70*Math.sin(a),302+96*Math.cos(a),157+96*Math.sin(a))}arrow(402,215,402,241)}
 label(['洗い：衣類を持ち上げ落とす','すすぎ：水で洗剤を洗い流す','脱水：水が穴を通って外槽へ'][stage],310,317,18);
}else if(id==='rice-cooker'){
 rect(167,72,286,218,'#e4eeee');rect(176,73,268,25,metal);rect(202,99,216,143,'#fff');rect(213,151,194,79,high?'#ddd':'#d8e7e8',blue);for(let i=0;i<11;i++)for(let j=0;j<3;j++)circ(225+i*16,182+j*17,3,ink,ink);rect(200,244,220,22,stage<2?orange:metal);label('ふた',310,58,18);label('内釜',148,150,19);line([[167,155],[202,155]],ink,2);label('底ヒーター',310,286,17);
 if(stage===0){arrow(240,240,240,164);arrow(380,240,380,164)}if(stage===1){arrow(240,240,240,164);arrow(380,240,380,164);for(const a of [270,310,350]){line([[a,149],[a-6,130],[a+3,112]],orange,3)}}if(stage===2){rect(213,151,194,79,high?'#ddd':'#f3e3c7',ink);for(let i=0;i<10;i++)for(let j=0;j<3;j++)circ(229+i*17,164+j*24,4,'#fff',ink);}
 label(['加熱：内釜に熱を伝える','炊飯：米が水を吸いながら加熱','炊き上がり：米がふくらむ'][stage],310,325,19);
}else if(id==='electric-toothbrush'){
 const d=[0,17,-17][stage];rect(75,130,355,112,'#e4eeee');rect(96,150,108,70,metal);label('電源部',149,190,17);rect(222,150,134,70,'#fff');rect(239+d,165,76,40,blue);line([[315+d,185],[452+d,185]],ink,8);rect(451+d,172,85,26,metal);for(let i=0;i<6;i++)line([[462+d+i*11,171],[462+d+i*11,132]],blue,5);label('リニア駆動部',289,117,17);label('ブラシヘッド',493,110,17);if(stage)arrow(stage===1?385:444,258,stage===1?444:385,258);
 label(['停止：ブラシは動かない','駆動部が前に動く','駆動部が後ろに動く'][stage],310,309,19);label('往復の変位は誇張。歯磨き効果は評価しない',310,333,13);
}else if(id==='pencil-sharpener'){
 // Plan view of fixed ring and orbiting cutter; functional representation, not gear dimensions.
 const ang=[-.9,.05,1.05][stage], cx=310,cy=150,R=97,px=cx+63*Math.cos(ang),py=cy+63*Math.sin(ang);circ(cx,cy,R,'#fff');circ(cx,cy,R-15,'#fff');for(let i=0;i<24;i++){const a=i*Math.PI/12;line([[cx+(R-14)*Math.cos(a),cy+(R-14)*Math.sin(a)],[cx+R*Math.cos(a),cy+R*Math.sin(a)]],ink,3)}circ(cx,cy,19,'#e9b76a');label('鉛筆',310,155,13);circ(px,py,19,metal);for(let i=0;i<8;i++){let a=i*Math.PI/4-ang*3;line([[px,py],[px+15*Math.cos(a),py+15*Math.sin(a)]],ink,3)}label('内歯車',310,34,18);label('刃・小歯車',px>310?474:146,py-26,16);line([[px,py-20],[px>310?425:195,py-24]],ink,2);rect(40,109,115,62,metal);label('ハンドル',97,146,16);arrow(157,140,205,140);rect(188,262,244,39,metal);label('削りかす受け',310,287,17);if(stage){arrow(310,70,372,96);arrow(290,251,270,261)}label('自転＋公転（軌道の模式図）',310,327,16);
}else if(id==='trigger-sprayer'){
 const push=stage===1, px=push?259:207;rect(144,125,226,95,'#fff');rect(px,130,365-px,85,blue,blue);rect(px-10,126,10,92,metal);line([[84,172],[px-10,172]],ink,7);rect(35,147,48,52,metal);label('ピストン',px-22,111,17);line([[340,220],[340,265],[288,265]],blue,9);rect(236,267,106,37,'#c2dee6');label('容器の水',289,291,15);line([[365,151],[442,151],[442,100],[520,100]],blue,8);rect(513,82,28,36,metal);label('ノズル',527,70,17);circ(340,236,13,push?orange:'#fff');circ(413,151,13,push?'#fff':orange);label('吸入弁 '+(push?'閉':'開'),421,240,16);label('吐出弁 '+(push?'開':'閉'),421,183,16);if(push){arrow(89,172,141,172);arrow(378,133,421,133);arrow(454,100,503,100);for(let i=0;i<5;i++)circ(558+i*8,100+(i-2)*7,3,blue,blue)}else{arrow(318,269,337,250);arrow(335,222,335,194);arrow(141,172,91,172)}label(push?'吐出：室内からノズルへ':'吸入：容器からポンプ室へ',310,329,17);
}else if(id==='microscope'||id==='telescope'){
 const micro=id==='microscope', objX=micro?205:140, imgX=micro?355:350, eyeX=micro?425:420;rect(objX-14,76,eyeX-objX+28,180,'#f0f4f4');line([[35,170],[580,170]],metal,2);const lens=(xx)=>{x.beginPath();x.ellipse(xx,170,12,96,0,0,Math.PI*2);x.fillStyle='#b4dce3';x.fill();x.strokeStyle=ink;x.lineWidth=3;x.stroke()};lens(objX);lens(eyeX);label('対物レンズ',objX,52,17);label('接眼レンズ',eyeX,52,17);if(micro){rect(40,152,26,36,metal);label('照明',51,136,15);arrow(70,170,94,170);line([[105,170],[105,140]],ink,6);label('標本・載物台',105,201,14)}else{label('遠方の光',60,70,16);label('鏡筒',290,93,14)}const rays=opticsRays(id);for(const ray of rays)line(ray.slice(0,stage===0?2:stage===1?3:5),orange,3);if(stage>0){const yy=rays[0][2][1];circ(imgX,yy,5,ink);line([[imgX,170],[imgX,yy]],ink,4);label('中間像',imgX,278,16)}if(stage===2){label('目へ',570,72,17);}label(micro?'薄レンズで拡大実像と接眼の働きを示す':'ケプラー式：焦点面を共有する凸レンズ',310,320,16);
}else if(id==='belt-conveyor'){
 const shift=[0,55,130][stage];circ(140,190,47,metal);circ(490,190,47,metal);line([[140,143],[490,143]],ink,10);line([[140,237],[490,237]],ink,10);for(const cx of [140,490]){const a=shift/47;line([[cx,190],[cx+34*Math.cos(a),190+34*Math.sin(a)]],blue,6);line([[cx,190],[cx-34*Math.cos(a),190-34*Math.sin(a)]],blue,6)}rect(178+shift,96,77,41,'#d5ad75');label('荷物',216+shift,87,16);rect(483,255,94,40,metal);label('モーター',530,281,15);line([[490,237],[490,254]],ink,6);label('折返しプーリ',118,119,16);label('駆動プーリ',503,119,16);label('ベルト',310,223,16);if(stage){arrow(276,129,351,129);arrow(350,252,275,252)}label(stage?'上面は右、下面は左へ':'停止中：ベルトも荷物も静止',310,325,17);
}else if(id==='hydraulic'){
 const d=[0,20,40][stage],rise=hydraulicIdeal(1,d).outputTravel;const left=126,right=356,top=70,bottom=280;rect(left,top,54,bottom-top,'#fff');rect(right,top,108,bottom-top,'#fff');rect(left+3,135+d,48,142-d,blue,blue);rect(right+3,135-rise,102,142+rise,blue,blue);rect(left+3,124+d,48,11,metal);rect(right+3,124-rise,102,11,metal);rect(180,249,176,28,blue,blue);line([[153,85],[153,124+d]],ink,8);line([[410,85-rise],[410,124-rise]],ink,8);label('入力ピストン',153,54,17);label('出力ピストン',410,54,17);label('面積 1',153,310,16);label('面積 4',410,310,16);label('円形ピストンの断面イメージ',310,334,13);label('液体',269,242,16);if(stage>0){arrow(100,88,100,150);arrow(485,155,485,81);label('入力 F',67,74,15);label('出力 4F',522,65,15);label('同じ圧力変化',267,215,17);}

}}
const api={models,draw,umbrellaGeometry,spurTurns,hydraulicIdeal,generatorVoltage,coilEstimate,thinLensSlope,opticsRays};if(typeof module==='object')module.exports=api;else g.MECHANISMS=api;
})(globalThis);
