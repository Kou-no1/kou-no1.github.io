(function(g){'use strict';
// Cross-topic transfer challenges. Reuse the existing optical/acoustic models; no changes to save schema.
const O=typeof module==='object'?require('./optics-lab.js'):g.OPTICS;
const I=typeof module==='object'?require('./instrument-lab.js'):g.INSTRUMENT;
const S=typeof module==='object'?require('./sound-lab.js'):g.SOUNDLAB;
const missions=[
{id:'path',title:'光の通り道を設計しよう',art:'telescope',goal:'鏡と透明な材料で、光の向きを変える原理を説明する。',tasks:[
{mode:'reflection',a:45,b:null,scenario:'見通せない場所の光を鏡で折り曲げたい。法線から45°で光を入れる。',question:'法線から測った反射角は？',options:[['a','30°'],['b','45°'],['c','90°']],answer:()=>['a','b','c'][[30,45,90].indexOf(O.reflection(45).reflected)],why:'入射角と反射角は等しい。45°で入る光は法線から45°で反射し、光の進行方向を90°変える。'},
{mode:'refraction',a:45,b:'glass-air',scenario:'次はガラスの内部を通る光を曲げたい。ガラスから空気へ45°で光を入れる。',question:'境目で何が起こる？',options:[['a','そのまま直進する'],['b','空気側にすべて出る'],['c','全反射する']],answer:()=>O.refraction(45,'glass-air').tir?'c':'b',why:'臨界角は約41.8°。45°はそれより大きいため全反射する。光ファイバーなどにも応用される。'}]},
{id:'image',title:'カメラと虫めがねを使い分けよう',art:'camera',goal:'同じ凸レンズでも実像・虚像の使い道が違うことを説明する。',tasks:[
{mode:'lens',a:18,b:null,scenario:'焦点距離6cmの凸レンズ。18cm離れた物体を撮影するモデルを考える。',question:'レンズの反対側のどこに受光面を置く？',options:[['a','6cm'],['b','9cm'],['c','18cm']],answer:()=>['a','b','c'][[6,9,18].indexOf(O.lens(18).v)],why:'像の位置は9cm、倒立の実像で物体の0.5倍。カメラでは受光面の位置に像を結ぶ。'},
{mode:'lens',a:3,b:null,scenario:'同じレンズを物体から3cmに近づけて、虫めがねのように観察する。',question:'レンズ越しにどんな像が見える？',options:[['a','正立で2倍の虚像'],['b','倒立で2倍の実像'],['c','正立で0.5倍の実像']],answer:()=>!O.lens(3).real&&O.lens(3).size===2?'a':'b',why:'物体が焦点の内側にあるので正立虚像が見える。2倍の像だが、スクリーンには映せない。'}]},
{id:'field',title:'広く見つけてから拡大しよう',art:'microscope',goal:'倍率だけでなく視野の広さを考え、目的に合うレンズを選ぶ。',tasks:[
{mode:'microscope',a:4,b:'10',scenario:'顕微鏡で標本の位置を探す。接眼は10倍（視野数18mm）で固定。',question:'最初に一番広い範囲を見られる対物レンズは？',options:[['a','4倍'],['b','10倍'],['c','40倍']],answer:()=>['a','b','c'][[4,10,40].map(n=>I.microscope(n,'10').field).indexOf(Math.max(...[4,10,40].map(n=>I.microscope(n,'10').field)))],why:'視野直径は4倍で4.5mm、10倍で1.8mm、40倍で0.45mm。まず低倍率で位置を探すと見つけやすい。'},
{mode:'telescope',a:600,b:'30',scenario:'望遠鏡でも広く空を探す。対物の焦点距離600mm、見かけ視野50°は一定とする。',question:'最初に一番広い実視野を得る接眼レンズは？',options:[['a','10mm'],['b','20mm'],['c','30mm']],answer:()=>['a','b','c'][['10','20','30'].map(n=>I.telescope(600,n).field).indexOf(Math.max(...['10','20','30'].map(n=>I.telescope(600,n).field)))],why:'10mmは60倍で約0.83°、20mmは30倍で約1.67°、30mmは20倍で約2.5°。このモデルでは低倍率ほど広い。'}]},
{id:'sound',title:'音の高さと届く速さを区別しよう',art:'speaker',goal:'振動の速さと音が伝わる速さを区別する。',tasks:[
{mode:'sound',a:800,b:2,scenario:'スピーカーの基準音は400Hz、比較音は800Hz。振幅は同じ。',question:'比較音の高さはどうなる？',options:[['a','低くなる'],['b','同じ'],['c','高くなる']],answer:()=>({lower:'a',same:'b',higher:'c'}[S.state(800,2).pitch]),why:'800Hzは400Hzの2倍の振動数。振幅は同じでも、音は高くなる。'},
{mode:'soundtravel',a:150,b:'water',scenario:'同じ150mの距離を空気と水で音が進む。代表音速は空気340m/s、水1500m/s。',question:'音が先に届く媒質は？',options:[['a','空気'],['b','水'],['c','同時']],answer:()=>O.soundtravel(150,'water').time<O.soundtravel(150,'air').time?'b':'a',why:'空気は約0.441秒、水は0.100秒。水のほうが先に届く。この比較は振動数ではなく媒質の音速の違いによる。'}]}
];
function get(id){const m=missions.find(x=>x.id===id);if(!m)throw RangeError('unknown mission');return m;}
function task(id,step){const t=get(id).tasks[step];if(!t)throw RangeError('unknown step');return t;}
function diagram(id,step,reveal=false){const t=task(id,step);if(t.mode==='sound')return S.diagram(t.a,t.b,0,reveal);if(I.modes.includes(t.mode))return I.diagram(t.mode,t.a,t.b,reveal).replace('選んだ条件',reveal?'最大視野の条件':'最大視野は？');return O.diagram(t.mode,t.a,t.b,reveal);}
function check(id,step,pred){const t=task(id,step);if(!t.options.some(x=>x[0]===pred))throw RangeError('unknown choice');return t.answer()===pred;}
function review(id,step){const mode=task(id,step).mode;return mode==='sound'?'sound-open':'optics-open:'+mode;}
function worksheet(id,guide=false){const m=get(id);return `<article class="fluid-sheet mission-sheet"><p>まなびたね｜しくみ解剖ミュージアム　光と音の旅　${guide?'指導・解答用':'児童・生徒用'}</p><h1>${m.title}</h1><p>${guide?m.goal:'名前：____________________　日付：____________'}</p>${m.tasks.map((t,i)=>`<section class="mission-print-task"><h2>${i+1}　${t.question}</h2><div class="mission-print-grid"><div>${diagram(id,i,guide)}</div><div><p>${t.scenario}</p>${guide?`<p><b>答え：${t.options.find(x=>x[0]===t.answer())[1]}</b></p><p>${t.why}</p>`:`<p>${t.options.map(x=>'□ '+x[1]).join('<br>')}</p><p>理由・観察した結果：</p><div class="fluid-write"></div><div class="fluid-write"></div>`}</div></div></section>`).join('')}<h2>3　2つの実験をつなげて説明しよう</h2><p>${guide?'図・数値を根拠に説明できるか確認する。正答だけで学習効果を判定しない。':m.goal}</p>${guide?'<p>アプリで条件を変えて再検証し、別の条件でも説明できるか確かめる。</p>':'<div class="fluid-write"></div><div class="fluid-write"></div>'}<footer>図は学習用模式図。光学性能や実際の音圧は再現しない。太陽・強い光源を直接見ない。アプリ「光と音の旅」から復習。</footer></article>`;}
const api={missions,get,task,diagram,check,review,worksheet};if(typeof module==='object')module.exports=api;else g.LIGHTMISSIONS=api;
})(globalThis);
