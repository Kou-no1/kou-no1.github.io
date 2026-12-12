(function(g){'use strict';
// Original idealized functional models. This is not a disassembly or repair guide.
const cases=[
 {id:'zipper',partId:'slider',input:'つまみを動かす',part:'スライダー',output:'左右の歯を閉じる',yes:'歯がかみ合う',no:'スライダーで歯を閉じられない',wrong:['歯は同じように閉じる','布を引くだけで歯が順に閉じる'],hint:'左右の歯を近づける部品はどれ？',why:'スライダーが左右の歯を導くので、順にかみ合う。',example:'服や袋のファスナーを普通に開閉し、歯がつながる場所を見よう。'},
 {id:'umbrella',partId:'rib',input:'傘を開く',part:'親骨（全部）',output:'布を広げて支える',yes:'骨が布を支える',no:'布を広げた形で支えられない',wrong:['中棒だけで同じ形を保てる','布がもっと広がる'],hint:'開いた布の形を保つのは、何が支えているから？',why:'親骨は広がった布を支える。この模型では親骨を全部なくした状態を想像する。',example:'大人と開いた傘を外から見て、布を支える骨を指さそう。'},
 {id:'bicycle',partId:'chain',input:'ペダルを回す',part:'チェーン',output:'後ろの歯車に回転を伝える',yes:'後ろの歯車へ回転が伝わる',no:'後ろの歯車へ回転が伝わらない',wrong:['後ろの歯車は同じように回る','後ろの歯車は2倍速く回る'],hint:'前と後ろの歯車をつないでいる部品に注目しよう。',why:'チェーンは前後の歯車を結び、ペダルからの回転を伝える。この模型では他の動力も慣性もない。',example:'止めた自転車を大人と外から見て、前後の歯車をつなぐ部分を探そう。',transfer:'belt-conveyor'},
 {id:'fan',partId:'blades',input:'モーターの軸が回る',part:'羽根（全部）',output:'空気を送り出す',yes:'羽根が空気を送る',no:'羽根による送風ができない',wrong:['軸だけで同じように送風する','羽根がないほど風が強くなる'],hint:'軸の回転を空気に伝える部分はどれ？',why:'羽根が回転して空気に力を加える。軸だけでは設計どおりの送風はできない。',example:'ガードを外さず、停止した扇風機を離れて観察しよう。',transfer:'speaker'},
 {id:'switch',partId:'contact',input:'スイッチを入れる',part:'片方の接点',output:'電流の通り道をつなぐ',yes:'閉じた回路に電流が流れる',no:'回路がつながらず電流が流れない',wrong:['回路には同じように電流が流れる','電流が必ず2倍になる'],hint:'電気の通り道は途中が途切れていてもつながるかな？',why:'接点がそろって触れることで、この単純な回路が閉じる。他の通り道はない模型。',example:'家庭の配線には触らず、ライトのスイッチを普通に使うと何が変わるか話そう。'},
 {id:'hand-pump',partId:'piston',input:'ハンドルを押す',part:'ピストン',output:'空気の部屋を狭くする',yes:'ピストンが空気の部屋を狭くする',no:'ピストンで空気を圧縮できない',wrong:['同じように空気を圧縮できる','空気の部屋がもっと狭くなる'],hint:'ハンドルの動きで、空気の部屋を狭くする部品はどれ？',why:'密閉されたシリンダー内でピストンが動くことで空気の体積が変わる。ピストンなしではその働きがない。',example:'空気入れの外側を観察し、どこを押すのか話そう。'},
 {id:'belt-conveyor',partId:'belt',input:'駆動ローラーを回す',part:'ベルト',output:'荷物を運ぶ',yes:'ベルトが動いて荷物を運ぶ',no:'ベルトで荷物を運べない',wrong:['同じように荷物を運ぶ','荷物を運ぶ速さが2倍になる'],hint:'ローラーの回転を受けて荷物を動かすのはどれ？',why:'ベルトがローラーの動きを受けて循環し、荷物を運ぶ。ベルト以外の搬送手段はない模型。',example:'動いている機械には近づかず、動画や安全な模型で物が運ばれる様子を見よう。',from:'bicycle'},
 {id:'speaker',partId:'cone',input:'コイルが前後に動く',part:'振動板',output:'空気を振動させる',yes:'振動板が空気を振動させる',no:'振動板による音の発生ができない',wrong:['振動板がなくても同じ音になる','振動板がないほど音が大きくなる'],hint:'コイルの動きを広い面で空気に伝えるのはどれ？',why:'振動板はコイルとともに動いて空気を振動させる。板をなくすとこの仕組みで設計どおりの音は出せない。ほかの部品の音までゼロとは限らない。',example:'スピーカーを開けず、普段の音量で音が出る場所を外から探そう。',from:'fan'}
,
 ...[
  {
    "id": "ballpoint",
    "partId": "ball",
    "input": "ペン先を紙の上で動かす",
    "part": "ボール",
    "output": "インクを紙に移す",
    "yes": "ボールが回ってインクを紙に移す",
    "no": "ボールの回転でインクを移せない",
    "wrong": [
      "同じしくみで線を書ける",
      "ボールがないと線が必ず細くなる"
    ],
    "hint": "紙に触れて回る部品はどれ？",
    "why": "ボールが回り、表面に付いたインクを紙へ運ぶ。ボールがないとこの転写機構が働かない。インクの漏れなどはこの模型では扱わない。",
    "example": "普段使うボールペンで線を書き、先端を外から観察しよう。"
  },
  {
    "id": "mechanical-pencil",
    "partId": "chuck",
    "input": "ノックボタンを押す",
    "part": "芯チャック",
    "output": "芯をつかんで送る",
    "yes": "芯チャックが芯をつかみ少しずつ送る",
    "no": "チャックで芯をつかんで送れない",
    "wrong": [
      "芯を同じしくみで送れる",
      "芯が自動的に太くなる"
    ],
    "hint": "芯をつかんでいるのはどれ？",
    "why": "チャックの開閉と移動が芯の送り出しに関わる。チャックなしではこの機構で芯を送れない。",
    "example": "シャープペンシルを普通にノックして、芯の出方を観察しよう。"
  },
  {
    "id": "stapler",
    "partId": "staple",
    "input": "ハンドルを押す",
    "part": "針",
    "output": "紙をとめる",
    "yes": "針が紙を通り先端が曲がって紙をとめる",
    "no": "針によって紙をとめられない",
    "wrong": [
      "押すだけで同じように紙がとまる",
      "針がないと紙が2枚増える"
    ],
    "hint": "紙を通って残る部品は何かな？",
    "why": "一般的な針を使うホチキスでは、針が紙を貫き先端が曲がって紙をとめる。針なしでとじる別方式はこの模型に含めない。",
    "example": "大人が普通にとじた紙を外から見て、表と裏の針を比べよう。"
  },
  {
    "id": "music-box",
    "partId": "comb",
    "input": "ピンのある筒が回る",
    "part": "櫛歯（全部）",
    "output": "櫛歯の振動で音を出す",
    "yes": "ピンが櫛歯を弾いて音を出す",
    "no": "櫛歯の振動による旋律が出ない",
    "wrong": [
      "同じ旋律が鳴る",
      "櫛歯がないほど音程が高くなる"
    ],
    "hint": "ピンが弾いて振動するのはどれ？",
    "why": "櫛歯の振動が音を生む。櫛歯がないとこのしくみで旋律を出せないが、機構の動作音までなくなるとは限らない。",
    "example": "普通に鳴らしたオルゴールを聴き、音が鳴る順番を楽しもう。"
  },
  {
    "id": "camera",
    "partId": "lens",
    "input": "被写体から光が入る",
    "part": "レンズ（単レンズ模型）",
    "output": "受光面に像を結ぶ",
    "yes": "レンズが光を屈折させ受光面に像を結ぶ",
    "no": "レンズによって受光面に像を結べない",
    "wrong": [
      "同じ位置に同じ像が結ぶ",
      "レンズがないと必ず2倍の像になる"
    ],
    "hint": "光を曲げて集める部品は何かな？",
    "why": "単レンズの模型では、レンズが光の進み方を変えて像を結ぶ。別の撮像方式や光を遮る部品は扱わない。",
    "example": "カメラの外からレンズを観察しよう。太陽を直接見たり撮像機器を分解したりしない。"
  },
  {
    "id": "vacuum",
    "partId": "filter",
    "input": "ごみを含む空気が集じん部を通る",
    "part": "紙パック・フィルター",
    "output": "空気からごみを分ける",
    "yes": "空気が通り粒子の多くが集じん部に残る",
    "no": "この部品でごみを分けられない",
    "wrong": [
      "同じ部品がないのに同じようにろ過できる",
      "ごみがすべて消える"
    ],
    "hint": "空気は通して、ごみを残す部品はどれ？",
    "why": "紙パック・フィルターが粒子を捕らえる。この機能だけを比較し、実機の風量や他の集じん方式は扱わない。",
    "example": "掃除機の中を開けず、外から吸込口と排気口を探そう。"
  },
  {
    "id": "hair-dryer",
    "partId": "heater",
    "input": "ファンが空気を送る",
    "part": "ヒーター",
    "output": "通る空気を温める",
    "yes": "ヒーターから空気へ熱が移る",
    "no": "ヒーターによる空気の加熱ができない",
    "wrong": [
      "同じヒーター加熱が続く",
      "ヒーターがないと必ず空気が2倍熱くなる"
    ],
    "hint": "風を温める部品は何かな？",
    "why": "温風モードでは発熱部から空気に熱が移る。ヒーターがない模型ではこの加熱がない。安全制御やモーターの発熱は比較しない。",
    "example": "大人と正常なドライヤーの外側を観察し、温風と冷風の表示を見つけよう。"
  },
  {
    "id": "rice-cooker",
    "partId": "heater",
    "input": "底ヒーター式の模型で加熱を始める",
    "part": "底ヒーター",
    "output": "内釜へ熱を伝える",
    "yes": "底ヒーターから内釜へ熱が伝わる",
    "no": "底ヒーターによる加熱ができない",
    "wrong": [
      "同じ底ヒーター加熱が続く",
      "ヒーターがないほど早く炊ける"
    ],
    "hint": "内釜を下から温める部品は何かな？",
    "why": "底ヒーター式の模型では底の発熱部から内釜に熱を伝える。別の加熱方式や温度制御は扱わない。",
    "example": "使っていない炊飯器を外から見て、内釜に熱を伝えるしくみを考えよう。"
  }
]
];
// Preserve every original 8-case seed; new cases use the previously invalid upper range.
const LEGACY_COUNT=8, NEW_BASE=2147483648, CYCLE_LIMIT=10000;
function seedFor(index,cycle=0){
 if(!Number.isInteger(index)||index<0||index>=cases.length||!Number.isInteger(cycle)||cycle<0||cycle>=CYCLE_LIMIT)throw RangeError('case seed');
 return index<LEGACY_COUNT?cycle*LEGACY_COUNT+index:NEW_BASE+cycle*(cases.length-LEGACY_COUNT)+index-LEGACY_COUNT;
}
function indexFor(id,partId){return cases.findIndex(c=>c.id===id&&(partId===undefined||c.partId===partId));}
function state(seed){if(!Number.isInteger(seed)||seed<0||seed>=NEW_BASE+CYCLE_LIMIT*(cases.length-LEGACY_COUNT))throw RangeError('seed');const legacy=seed<NEW_BASE,offset=legacy?seed:seed-NEW_BASE,span=legacy?LEGACY_COUNT:cases.length-LEGACY_COUNT,index=(legacy?0:LEGACY_COUNT)+offset%span,cycle=Math.floor(offset/span);const c=cases[index];let n=Math.imul(seed+1,2654435761)>>>0;const next=()=>n=(Math.imul(n,1664525)+1013904223)>>>0;const choices=[{id:'missing',label:c.no},{id:'other-a',label:c.wrong[0]},{id:'other-b',label:c.wrong[1]}];for(let i=2;i>0;i--){const j=next()%(i+1);[choices[i],choices[j]]=[choices[j],choices[i]];}return {activityId:'s58-part-cause-'+c.id,schemaVersion:1,primary_id:'K02',secondary_ids:['G05','L04'],seed,index,cycle,objectId:c.id,partId:c.partId,choices,correct:'missing'};}
function find(q){const c=cases.find(c=>c.id===q.objectId&&c.partId===q.partId);if(!c)throw RangeError('case');return c;}
function evaluate(q,answer){find(q);if(!q.choices.some(x=>x.id===answer))throw RangeError('answer');return answer===q.correct;}
function outcome(q,present){if(typeof present!=='boolean')throw RangeError('condition');const c=find(q);return {present,input:c.input,part:c.part,output:present?c.yes:c.no,link:present};}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Every diagram uses the same part-presence state as the outcome; no generated art is used for answers.
function diagram(q,present,reveal=true){const c=find(q),p=outcome(q,present),line='#233f4a',ink='#29666e',pale='#e1eded';const st=`stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"`;const shape=`stroke="${line}" stroke-width="3" fill="${pale}"`;const dashed=`stroke="${line}" stroke-width="2" fill="none" stroke-dasharray="6 5"`;let a='';const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" ${shape}/>`;const rect=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" ${shape}/>`;const arrow=(x,y,z,w)=>`<path d="M${x} ${y}L${z} ${w}m-8 -5l8 5 -8 5" stroke="${ink}" stroke-width="3" fill="none"/>`;const missing=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" ${dashed}/><path d="M${x+6} ${y+6}L${x+w-6} ${y+h-6}M${x+w-6} ${y+6}L${x+6} ${y+h-6}" ${dashed}/>`;
 switch(c.id){
 case 'bicycle':case 'belt-conveyor':a=circle(66,65,31)+circle(234,65,23)+(present?`<path d="M66 34L234 42A23 23 0 0 1 234 88L66 96A31 31 0 0 1 66 34Z" stroke="${ink}" stroke-width="8" fill="none"/>`:missing(111,35,78,62))+`<path d="M66 46V84M47 65H85M234 51V79M220 65H248" ${st}/>`;if(c.id==='belt-conveyor'){a+=rect(124,13,42,25);if(!present&&reveal)a+=`<path d="M118 39H172" ${st}/>`;}break;
 case 'zipper':a=present?`<path d="M65 15V37L135 82V119M235 15V37L165 82V119" stroke="${line}" stroke-width="10" fill="none"/>${Array.from({length:7},(_,i)=>{const y=21+i*15;const x=y<=37?73:y>=82?140:73+(y-37)*67/45;const r=300-x;return `<path d="M${x} ${y}h${y>=82?15:20}M${r} ${y+4}h-${y>=82?15:20}" ${st}/>`}).join('')}<path d="M111 35H189L168 89H132Z" ${shape}/>`:`<path d="M65 15V119M235 15V119" stroke="${line}" stroke-width="10"/>${Array.from({length:7},(_,i)=>{const y=21+i*15;return `<path d="M73 ${y}h24M227 ${y}h-24" ${st}/>`}).join('')}`+missing(117,35,66,54);break;
 case 'umbrella':a=`<path d="M150 21V113Q150 130 168 125" ${st}/><path d="${!present&&reveal?'M123 85Q132 27 150 21Q168 27 177 85':'M33 75Q150 -3 267 75'}" stroke="${ink}" stroke-width="5" fill="none"/>`+(present?`<path d="M150 21L33 75M150 21L267 75M150 21L90 60M150 21L210 60" ${st}/>`:missing(97,30,106,47));break;
 case 'fan':a=circle(150,65,52)+circle(150,65,10)+(present?Array.from({length:3},(_,i)=>`<path transform="rotate(${i*120} 150 65)" d="M150 55Q174 12 192 38Q190 64 160 66Z" fill="${pale}" stroke="${line}" stroke-width="3"/>`).join(''):missing(120,35,60,60));if(reveal&&present)a+=arrow(213,65,280,65);break;
 case 'switch':a=`<path d="M35 65H103M197 65H265" ${st}/>`+circle(103,65,6)+(present?circle(197,65,6)+`<path d="M103 65H197" stroke="${ink}" stroke-width="5"/>`:missing(169,45,38,40));break;
 case 'hand-pump':a=rect(75,30,150,82)+`<path d="M150 2V61" ${st}/>`+(present?rect(84,56,132,15):missing(95,43,110,34));if(reveal&&present)a+=arrow(250,96,280,96);break;
 case 'ballpoint':a=rect(132,10,36,62)+`<path d="M132 72L143 100H157L168 72Z" ${shape}/><path d="M35 114H265" ${st}/>`+(present?circle(150,102,9):missing(139,91,22,22));if(present&&reveal)a+=`<path d="M159 114H230" stroke="${ink}" stroke-width="5"/>`;break;
 case 'mechanical-pencil':a=rect(132,9,36,20)+`<path d="M150 29V121" stroke="${line}" stroke-width="6"/>`+(present?`<path d="M126 63L144 85V96M174 63L156 85V96" stroke="${ink}" stroke-width="8" fill="none"/>`:missing(124,59,52,42));if(present&&reveal)a+=`<path d="M196 54V104m-6 -10l6 10 6 -10" stroke="${ink}" stroke-width="3" fill="none"/>`;break;
 case 'stapler':a=rect(96,20,108,20)+`<path d="M150 40V63M45 90H255M45 96H255" ${st}/>`+rect(100,104,100,17)+(present?`<path d="${reveal?'M137 104V70H163V104L155 108M137 104L145 108':'M137 61V49H163V61'}" stroke="${ink}" stroke-width="5" fill="none"/>`:missing(132,48,36,36));break;
 case 'music-box':a=circle(93,62,36)+`<path d="M93 26V16M129 62H139M93 98V108" stroke="${line}" stroke-width="4"/>`+(present?rect(225,27,14,76)+Array.from({length:4},(_,i)=>`<path d="M${145+i*9} ${35+i*18}H225" stroke="${ink}" stroke-width="5"/>`).join(''):missing(145,27,94,76));if(present&&reveal)a+=`<path d="M248 44Q270 65 248 86M260 37Q289 65 260 93" stroke="${ink}" stroke-width="3" fill="none"/>`;break;
 case 'camera':a=`<path d="M42 65L110 35M42 65H110M42 65L110 95" ${st}/>`+rect(250,20,13,90)+(present?`<ellipse cx="150" cy="65" rx="13" ry="53" ${shape}/><path d="M110 35L150 17L250 65M110 65H250M110 95L150 113L250 65" stroke="${ink}" stroke-width="2.5" fill="none"/>`:missing(135,12,30,106)+(reveal?`<path d="M110 35L182 2M110 65H250M110 95L182 128" stroke="${ink}" stroke-width="2.5" fill="none"/>`:''));break;
 case 'vacuum':a=`<path d="M25 65H105M195 65H275" stroke="${ink}" stroke-width="3" fill="none"/>`+(present?rect(132,20,18,90):missing(132,20,18,90))+[45,64,83,101,117].map((x,i)=>circle(x,49+(i%2)*32,4)).join('');if(reveal)a+=(present?[121,124,126].map((x,i)=>circle(x,60+i*7,3)).join(''):[169,189,211,235].map((x,i)=>circle(x,49+(i%2)*32,4)).join(''));break;
 case 'hair-dryer':a=circle(55,65,20)+`<path d="M55 48V82M38 65H72" ${st}/><path d="M85 46H270M85 84H270" ${st}/>`+(present?`<path d="M125 65l10 -15 10 30 10 -30 10 30 10 -30 10 15" stroke="${line}" stroke-width="3" fill="none"/>`:missing(120,43,70,44));if(reveal)a+=`<path d="M210 55H277m-8 -5l8 5 -8 5M210 75H277m-8 -5l8 5 -8 5" stroke="${ink}" stroke-width="3" fill="none"/>`+(present?`<path d="M221 32q-8 -9 0 -18m15 18q-8 -9 0 -18m15 18q-8 -9 0 -18" stroke="#a74c16" stroke-width="3" fill="none"/>`:'');break;
 case 'rice-cooker':a=`<path d="M80 20L95 89Q150 105 205 89L220 20Z" ${shape}/><path d="M93 58H207" stroke="${ink}" stroke-width="3"/>`+(present?rect(100,105,100,15):missing(100,105,100,15));if(present&&reveal)a+=`<path d="M126 103V78m-5 7l5 -7 5 7M150 103V78m-5 7l5 -7 5 7M174 103V78m-5 7l5 -7 5 7" stroke="#a74c16" stroke-width="3" fill="none"/>`;break;
 case 'speaker':a=`<path d="M96 24L211 48V82L96 106" ${st}/><path d="M96 24V106" ${dashed}/>`+rect(206,42,47,46)+rect(194,53,17,24)+(present?`<path d="M96 24L194 53V77L96 106Z" fill="${pale}" stroke="${line}" stroke-width="3"/>`:missing(93,39,80,52));if(reveal&&present)a+=`<path d="M72 43Q53 65 72 87M52 30Q22 65 52 100" stroke="${ink}" stroke-width="3" fill="none"/>`;break;
 }
 const label=(present?'部品あり':'部品なし（仮想）')+'：'+c.part+(reveal?'。'+p.output:'');return `<svg viewBox="0 0 300 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}">${a}</svg>`;
}
const api={cases,state,seedFor,indexFor,find,evaluate,outcome,diagram};if(typeof module==='object')module.exports=api;else g.PARTLAB=api;
})(globalThis);
