(function(g){'use strict';
// Ideal optical instrument models; all sample artwork is a coded geometric test target.
const O=typeof module==='object'?require('./optics-lab.js'):g.OPTICS;
const modes=['microscope','telescope'],objectives=[4,10,40],eyes=['10','15'],objectF=[400,600,900],eyeF=['10','20','30'];
const fn={'10':18,'15':12};const fmt=n=>Number(n.toFixed(3)).toString();
function valid(v,a){if(!a.includes(v))throw RangeError('invalid optical condition');}
function microscope(a,b){valid(a,objectives);valid(b,eyes);return {objective:a,eyepiece:Number(b),fieldNumber:fn[b],magnification:a*Number(b),field:fn[b]/a};}
function telescope(a,b){valid(a,objectF);valid(b,eyeF);const e=Number(b),m=a/e;return {objective:a,eyepiece:e,magnification:m,field:50/m,length:a+e,apparentField:50};}
const reference={microscope:[10,'10'],telescope:[600,'20']};
const meta={microscope:{id:'LS05',title:'顕微鏡の倍率と視野ラボ',intro:'視野は一度に見える範囲。視野数（FN）の異なる2種類の接眼レンズと3種類の対物レンズで、同じ観察プレートを見比べよう。',question:'基準（対物10倍・接眼10倍）より、見える範囲の直径はどうなる？',a:'対物レンズの倍率',b:'接眼レンズの倍率・視野数',values:objectives,choices:eyes,initial:4,initialB:'10',art:'microscope',note:'総合倍率＝対物×接眼。視野数は10倍を18 mm、15倍を12 mmと仮定した組み合わせ例。試料面の視野直径＝視野数÷対物倍率。図は同じ観察プレートの模式図であり、実際の細胞画像や解像力の再現ではない。'},telescope:{id:'LS06',title:'望遠鏡の角倍率と視野ラボ',intro:'対物レンズと接眼レンズの焦点距離を変えて、遠くの観察対象がどの範囲まで見えるか比べよう。',question:'基準（対物600 mm・接眼20 mm）より、見える空の角度の幅はどうなる？',a:'対物レンズの焦点距離',b:'接眼レンズの焦点距離',values:objectF,choices:eyeF,initial:600,initialB:'10',art:'telescope',note:'ケプラー式屈折望遠鏡の近軸モデル（無限遠に合焦）。角倍率の大きさ＝対物焦点距離÷接眼焦点距離。見かけ視野50°を固定し、実視野を50°÷倍率で近似。像は倒立（上下左右が逆）。図は同じ向きの像どうしを比較する仮想観察ターゲットであり、天体写真ではない。光学性能・解像力・実製品の適合を示さない。'}};
const opts=[['wide','基準より広い'],['same','基準と同じ'],['narrow','基準よりせまい']];
const options={microscope:opts,telescope:opts};
function state(mode,a,b){valid(mode,modes);return mode==='microscope'?microscope(a,b):telescope(a,b);}
function answer(mode,a,b){const v=state(mode,a,b).field,ref=state(mode,...reference[mode]).field;return Math.abs(v-ref)<1e-10?'same':v>ref?'wide':'narrow';}
const check=(mode,a,b,p)=>answer(mode,a,b)===p;
function label(mode,key,v){return mode==='microscope'?(key==='a'?v+'倍':v+'倍（FN '+fn[v]+'）'):v+' mm';}
const text=(x,y,t,size=11,bold=false,fill='#20343d')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold?700:400}" text-anchor="middle" fill="${fill}">${t}</text>`;
const line=(x1,y1,x2,y2,c='#365964',dash='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="1.5" fill="none" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
// Geometry uses a unique prefix for each condition/panel. Circle size is normalized to compare sampled range, not apparent angle.
function viewport(mode,q,x,y,id){const radius=67,scale=2*radius/q.field,base=mode==='microscope'?.2:.25,pitch=base*scale,clip=id+'c',pat=id+'p';let inner='';
 if(mode==='microscope'){
  inner=`<defs><pattern id="${pat}" x="${x}" y="${y}" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse"><rect width="${pitch}" height="${pitch}" fill="#f4eddb"/><path d="M0 0H${pitch}V${pitch}" fill="none" stroke="#8b7760" stroke-width="0.65"/><circle cx="${pitch/2}" cy="${pitch/2}" r="${pitch*.18}" fill="#7da3a2" stroke="#365964" stroke-width="0.65"/></pattern></defs><circle cx="${x}" cy="${y}" r="${radius}" fill="url(#${pat})"/>`;
  // Unique mark at the center; fixed 0.08 mm radius, so apparent size scales with FOV.
  inner+=`<circle cx="${x}" cy="${y}" r="${.08*scale}" fill="#be7536" stroke="#5f452e" stroke-width="1"/>`;
 }else{
  // Fictional fixed angular target: circle diameter 0.5 degrees and three neighboring points.
  inner=`<circle cx="${x}" cy="${y}" r="${radius}" fill="#e5ecef"/><circle cx="${x}" cy="${y}" r="${.25*scale}" fill="#c5b08c" stroke="#624e38" stroke-width="1.4"/><circle cx="${x-.07*scale}" cy="${y+.08*scale}" r="${.045*scale}" fill="#8b795d"/>`;
  for(const [dx,dy] of [[-.45,.3],[.45,-.4],[-.8,-.25],[.6,.32],[.16,-.72]])inner+=`<circle cx="${x+dx*scale}" cy="${y+dy*scale}" r="2.1" fill="#365964"/>`;
 }
 return `<defs><clipPath id="${clip}"><circle cx="${x}" cy="${y}" r="${radius}"/></clipPath></defs><g clip-path="url(#${clip})">${inner}</g><circle cx="${x}" cy="${y}" r="${radius}" stroke="#365964" stroke-width="2" fill="none"/>`;
}
function diagram(mode,a,b,reveal=false){const q=state(mode,a,b),r=state(mode,...reference[mode]),prefix='i'+mode+a+'x'+b+(reveal?'r':'h'),unit=mode==='microscope'?' mm':'°';let s=text(180,17,mode==='microscope'?'同じ目盛りプレート（1区画 0.2 mm）':'同じ仮想ターゲット（直径 0.5°）',11,true)+text(89,39,'基準',12,true)+text(271,39,'選んだ条件',12,true);
 s+=viewport(mode,r,89,113,prefix+'base')+text(89,192,fmt(r.magnification)+'倍 / '+fmt(r.field)+unit,11,true);
 if(reveal)s+=viewport(mode,q,271,113,prefix+'sel')+text(271,192,fmt(q.magnification)+'倍 / '+fmt(q.field)+unit,11,true);else s+=`<circle cx="271" cy="113" r="67" fill="#edf2f1" stroke="#365964" stroke-width="2" stroke-dasharray="5 4"/>${text(271,122,'？',31,true)}${text(271,192,'予想してから観察',11)}`;
 s+=line(12,202,348,202,'#b6c8cc')+text(180,219,mode==='microscope'?'円内に見える試料の範囲を比較':'円内に見える空の角度の幅を比較',11)+text(180,233,'学習用模式図・円の表示サイズは一定',10);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240" role="img" aria-label="${meta[mode].title} ${reveal?'結果：'+fmt(q.magnification)+'倍・視野'+fmt(q.field)+unit:'予想用'}"><rect x="1" y="1" width="358" height="238" rx="8" fill="#f8faf9" stroke="#c6d5d8"/>${s}</svg>`;
}
function result(mode,a,b){const q=state(mode,a,b);return mode==='microscope'?[['総合倍率',fmt(q.magnification)+'倍'],['試料面の視野直径',fmt(q.field)+' mm'],['視野数（FN）',q.fieldNumber+' mm'],['基準の視野直径',fmt(state(mode,...reference[mode]).field)+' mm']]:[['角倍率の大きさ',fmt(q.magnification)+'倍'],['実視野の近似',fmt(q.field)+'°'],['レンズ間隔（理想）',q.length+' mm'],['基準の実視野（近似）',fmt(state(mode,...reference[mode]).field)+'°']];}
function explanation(mode,a,b){const q=state(mode,a,b);return mode==='microscope'?`${a}×${b}＝${q.magnification}倍。視野数${q.fieldNumber} mm÷対物倍率${a}＝${fmt(q.field)} mm。対物倍率が同じでも、視野数が違うと範囲が変わります。高倍率で必ず細部まで見えるわけではありません。`:`${a}÷${b}＝${fmt(q.magnification)}倍。見かけ視野50°÷${fmt(q.magnification)} ≒ ${fmt(q.field)}°。このモデルでは倍率が大きいほど実視野はせまくなります。レンズ2枚の間隔は焦点距離の和です。`;}
function worksheet(mode,guide=false){valid(mode,modes);const m=meta[mode],cases=mode==='microscope'?[[4,'10'],[10,'15']]:[[600,'10'],[600,'30']],rows=mode==='microscope'?[[4,'10'],[10,'10'],[10,'15'],[40,'10']]:[[400,'20'],[600,'20'],[600,'10'],[900,'30']];return `<article class="fluid-sheet instrument-sheet"><p>まなびたね｜しくみ解剖ミュージアム ${m.id}　${guide?'指導・解答用':'児童・生徒用'}</p><h1>${m.title}</h1><p>${guide?'観察のポイント':'名前：__________________　日付：____________'}</p><h2>1　同じ対象を見比べる</h2><div class="fluid-paper-pair">${cases.map(([a,b])=>`<div><p>${label(mode,'a',a)} / ${label(mode,'b',b)}</p>${guide?diagram(mode,a,b,true):diagram(mode,a,b,false).replace('>？</text>','></text>').replace('予想してから観察','ここに描こう')}</div>`).join('')}</div><p>${m.question} ${guide?'左が基準、右が選んだ条件です。':'右の円に見えると思う範囲を描き、実験後に確かめよう。'}</p>${guide?`<p>${cases.map(([a,b])=>opts.find(x=>x[0]===answer(mode,a,b))[1]).join(' ／ ')}</p>`:'<div class="fluid-write"></div>'}<h2>2　倍率と見える範囲の関係</h2><table><thead><tr><th>対物</th><th>接眼</th><th>倍率</th><th>視野直径${mode==='telescope'?'（近似）':''}</th></tr></thead><tbody>${rows.map(([a,b])=>{const q=state(mode,a,b);return `<tr><td>${label(mode,'a',a)}</td><td>${label(mode,'b',b)}</td><td>${guide?fmt(q.magnification)+'倍':''}</td><td>${guide?fmt(q.field)+(mode==='microscope'?' mm':'°'):''}</td></tr>`}).join('')}</tbody></table><h2>3　どんなレンズを選ぶ？</h2><p>${mode==='microscope'?'広い範囲から観察したいとき、どんな組み合わせを選ぶ？ 視野数の違いも考えよう。':'広い範囲から目的の対象を探したいとき、どんな組み合わせを選ぶ？'}</p>${guide?`<p>${mode==='microscope'?'表の中では対物4倍・接眼10倍（視野数18 mm）が最も広い。観察は低倍率から始める。':'表の中では対物400 mm・接眼20 mm（20倍）が最も広い。まず低倍率で対象を探す。'} ${explanation(mode,...cases[0])}</p>`:'<div class="fluid-write"></div><div class="fluid-write"></div>'}<footer>${m.note} 太陽・強い光源を直接見ない。実物の分解はしない。</footer></article>`;}
const extra={modes,meta,options,reference,microscope,telescope,state,label,answer,check,diagram,result,explanation,worksheet};const combined={...O,modes:[...O.modes,...modes],meta:{...O.meta,...meta},options:{...O.options,...options}};for(const f of ['label','answer','check','diagram','result','explanation','worksheet'])combined[f]=(m,...args)=>(modes.includes(m)?extra:O)[f](m,...args);
if(typeof module==='object')module.exports={...extra,combined};else{g.INSTRUMENT=extra;g.OPTICS_PLUS=combined;}
})(globalThis);
