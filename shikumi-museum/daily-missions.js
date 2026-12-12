(function(g){'use strict';
// Functional connections and stable part IDs, not disassembly instructions or actual geometry.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const lookup=id=>D.objects.find(o=>o.objectId===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function make(objectId,partId,scenario,question,input,output,choices,why){const o=lookup(objectId),part=o?.parts.find(p=>p.partId===partId);if(!part||!choices.includes(partId)||new Set(choices).size!==3||choices.some(id=>!o.parts.some(p=>p.partId===id)))throw Error('invalid part links');return {objectId,partId,scenario,question,input,output,options:choices.map((id,i)=>[['a','b','c'][i],o.parts.find(p=>p.partId===id).name]),answer:()=>['a','b','c'][choices.indexOf(partId)],why,source:o.sources};}
const missions=[
{id:'write',title:'書く道具のひみつ',art:'ballpoint',goal:'紙にインクを移すしくみと、芯を固定するしくみを比べる。',tasks:[
make('ballpoint','ball','ペンを紙の上で動かすと、インクが紙に移って線になる。','回転してインクを紙に移す部品は？','ペンを動かす','紙に線が残る',['tip','ball','reservoir'],'先端のボールが紙との接触で回り、表面のインクを紙に運ぶ。チップはボールを支え、インク収容部はインクをためる。'),
make('mechanical-pencil','chuck','シャープペンシルで書くとき、芯が押し戻されないようにする。','筆記中に芯をつかむ部品は？','紙に芯を当てる','芯を固定する',['chuck','ring','knock'],'芯チャックが芯をつかむ。チャックリングは開閉を制御する。ノックボタンは指の力を伝える。')]},
{id:'join',title:'つなぐ・閉じる工夫',art:'zipper',goal:'部品の形が材料の動く方向を導くことを説明する。',tasks:[
make('stapler','clincher','ホチキスの針は紙を通ったあとに曲がって、紙をとじる。','針の先を曲げる部品は？','針が紙を通る','針先が曲がる',['driver','handle','clincher'],'クリンチャ（曲げ台）の溝が針先を曲げる。ドライバは針を押し下げる部品で、同じ役割ではない。'),
make('zipper','slider','服のファスナーを閉じると、左右の歯が順にかみ合う。','左右の歯を近づける通路を持つ部品は？','つまみを動かす','歯がかみ合う',['elements','slider','tape'],'スライダーの内部の通路が歯を導き、順にかみ合わせる。エレメントは歯そのもので、テープは歯を支える。')]},
{id:'support',title:'支える・回す工夫',art:'umbrella',goal:'形を支える部品と回転の中心を支える部品を見つける。',tasks:[
make('umbrella','rib','傘を開くと、生地が広い形に保たれる。','広がった生地を直接支える部品は？','傘を開く','生地の形を保つ',['rib','shaft','runner'],'親骨が広がった生地を支える。中棒は中心の軸、下ろくろは中棒に沿って動く部品。'),
make('scissors','pivot','ハサミの2枚の刃は、同じ中心を軸に開いたり閉じたりする。','2枚の刃の回転を支える部品は？','持ち手を動かす','刃が回転する',['grip','blade','pivot'],'支点のねじが2枚の刃をつなぎ、互いに回転できるよう支える。刃と持ち手には別の働きがある。')]},
{id:'motion',title:'回転から役立つ動きへ',art:'pencil-sharpener',goal:'入力された動きがどの部品を通って目的の働きになるか考える。',tasks:[
make('pencil-sharpener','cutter','手回し鉛筆削りのハンドルを回すと、鉛筆の表面が削られる。','鉛筆の表面を削る部品は？','ハンドルを回す','鉛筆が削れる',['tray','cutter','ring-gear'],'らせん刃が鉛筆を削る。内歯車は動きの伝達に関わり、削りかす受けは削った後のかすを集める。'),
make('electric-toothbrush','drive','往復振動式の電動歯ブラシは、電気を利用してブラシを振動させる。','往復運動をつくる部品は？','電気が供給される','往復運動になる',['drive','power','head'],'この展示モデルではリニア駆動部が往復運動をつくり、ブラシヘッドに伝える。回転式など別の製品もある。')]},
{id:'heat',title:'熱を移す家電の工夫',art:'refrigerator',goal:'熱を運び出す機械と、熱を加える機械を区別する。',tasks:[
make('refrigerator','evaporator','冷蔵庫は冷媒を循環させ、庫内の熱を外へ運ぶ。','庫内側から熱を受け取る部品は？','冷媒が循環する','庫内から熱を受け取る',['condenser','compressor','evaporator'],'蒸発器で冷媒が庫内側の熱を受け取る。凝縮器では庫外側へ熱を放出する。実機の冷媒や電気部品には触れない。'),
make('rice-cooker','heater','底ヒーター式の炊飯器は、内釜の米と水を温める。','内釜に熱を加える部品は？','電気を使う','内釜に熱が伝わる',['lid','heater','pot'],'この展示の底ヒーターが内釜を加熱し、内釜から米と水に熱が伝わる。IH式などでは加熱のしくみが異なる。')]},
{id:'flow',title:'空気や水を動かす工夫',art:'hair-dryer',goal:'空気を送る部品と水を外へ出す部品を区別する。',tasks:[
make('hair-dryer','fan','ドライヤーの内部では、モーターが回転して空気を送る。','モーターの回転を利用して空気を送り出す部品は？','モーターが回る','空気が流れる',['fan','heater','motor'],'ファンが回転して空気を送り出す。ヒーターは空気を温める部品であり、役割が異なる。'),
make('washing-machine','drain','ドラム式洗濯機は、洗い終わった後に使った水を外へ送る。','使った水を外へ送る部分は？','排水の行程','水が外へ出る',['supply','drum','drain'],'排水部が使った水を外へ送る。給水部は水を入れる働き、ドラムは衣類を動かし水を通す働きがある。')]}
];
function get(id){const m=missions.find(m=>m.id===id);if(!m)throw RangeError('unknown mission');return m;}
function task(id,i){const t=get(id).tasks[i];if(!t)throw RangeError('unknown step');return t;}
function check(id,i,pred){const t=task(id,i);if(!t.options.some(x=>x[0]===pred))throw RangeError('unknown choice');return t.answer()===pred;}
function review(id,i){return 'gallery:'+task(id,i).objectId;}
function diagram(id,i,reveal=false){const t=task(id,i),o=lookup(t.objectId),part=o.parts.find(p=>p.partId===t.partId),rows=[['入力・きっかけ',t.input],['働く部品',reveal?part.name:'どの部品？'],['結果',t.output]];return `<svg viewBox="0 0 300 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(rows.map(r=>r.join('：')).join(' → '))}"><rect x="1" y="1" width="298" height="204" rx="12" fill="#f8f9f6" stroke="#a9bbbe"/><text x="150" y="18" text-anchor="middle" fill="#365964" font-size="12" font-weight="bold">${esc(o.name)}</text>${rows.map((r,j)=>`<rect x="18" y="${27+j*61}" width="264" height="43" rx="7" fill="${j===1?'#fff1d9':'#e5eff0'}" stroke="#365964" stroke-width="1.4" ${j===1&&!reveal?'stroke-dasharray="5 3"':''}/><text x="29" y="${41+j*61}" font-size="10" fill="#365964">${r[0]}</text><text x="150" y="${58+j*61}" text-anchor="middle" font-size="15" font-weight="bold" fill="#20343d">${esc(r[1])}</text>${j<2?`<path d="M150 ${72+j*61}v13m-5 -5 5 5 5 -5" stroke="#365964" fill="none" stroke-width="2"/>`:''}`).join('')}</svg>`;}
function worksheet(id,guide=false){const m=get(id);return `<article class="fluid-sheet mission-sheet daily-sheet"><p>まなびたね｜しくみ解剖ミュージアム　暮らしの道具探検　${guide?'指導・解答用':'児童・生徒用'}</p><h1>${esc(m.title)}</h1><p>${guide?esc(m.goal):'名前：____________________　日付：____________'}</p>${m.tasks.map((t,i)=>`<section class="mission-print-task"><h2>${i+1}　${esc(t.question)}</h2><div class="mission-print-grid"><div><div class="daily-print-photo"><img src="assets/exterior/${t.objectId}.webp" alt="${esc(lookup(t.objectId).name)}の外観イメージ（生成イラスト）"><small>外観イメージ</small></div>${diagram(id,i,guide)}</div><div><p>${esc(t.scenario)}</p>${guide?`<p><b>答え：${esc(t.options.find(x=>x[0]===t.answer())[1])}</b></p><p>${esc(t.why)}</p>`:`<p>${t.options.map(x=>'□ '+esc(x[1])).join('<br>')}</p><p>理由・観察したこと：</p><div class="fluid-write"></div><div class="fluid-write"></div>`}</div></div></section>`).join('')}<h2>3　2つの道具を比べて説明しよう</h2><p>${esc(m.goal)}</p>${guide?'<p>入力・部品・結果を順に説明できるか確認する。実物は分解せず、外側から観察する。</p>':'<div class="fluid-write"></div><div class="fluid-write"></div>'}<footer>図は働きの関係を示す模式図で、実際の断面や配線ではありません。刃物・電気機器・冷媒に触れたり分解したりしない。アプリの「暮らしの道具探検」で復習。</footer></article>`;}
const api={missions,get,task,check,review,diagram,worksheet};if(typeof module==='object')module.exports=api;else g.DAILYMISSIONS=api;
})(globalThis);
