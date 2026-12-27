(function(g){'use strict';
// Immutable paper edition 1.0 numbering. Never derive codes from future exhibit ordering.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const V1=`ballpoint:reservoir:tip:ball
mechanical-pencil:knock:chuck:ring:retainer
stapler:handle:driver:staple:clincher
zipper:slider:elements:tape
bicycle:front:chain:rear
hand-pump:piston:inlet:cylinder:outlet
umbrella:runner:stretcher:rib:shaft
scissors:grip:pivot:blade
music-box:spring:drum:comb:governor
fan:motor:blades:guard
camera:lens:sensor:processor
refrigerator:compressor:condenser:restriction:evaporator
spur-gears:driver-gear:driven-gear:shaft
pulley-system:fixed:moving:rope
hydraulic:input-piston:fluid:output-piston
motor:magnet:coil:shaft
generator:handle:magnet-coil:terminals
electromagnet:coil:core:poles
switch:contact:lever:insulator
vacuum:inlet:filter:fan:motor
hair-dryer:motor:fan:heater
speaker:magnet:coil:cone
washing-machine:motor:drum:supply:drain
rice-cooker:heater:pot:lid
electric-toothbrush:power:drive:head
pencil-sharpener:handle:ring-gear:cutter:tray
trigger-sprayer:piston:inlet:outlet:nozzle
microscope:illumination:stage:objective:eyepiece
telescope:objective:tube:eyepiece
belt-conveyor:motor:drive:belt:tail`.split('\n').map(x=>x.split(':'));
const labels={school:'学校の道具',home:'家の道具',town:'町の道具',factory:'工場のしくみ'};
const pad=n=>String(n).padStart(2,'0'),copy=x=>JSON.parse(JSON.stringify(x));
const cards=V1.flatMap(([id,...parts],i)=>{
 const o=D.objects.find(x=>x.objectId===id);if(!o)throw Error('Missing paper edition object '+id);
 return parts.map((pid,j)=>{const p=o.parts.find(x=>x.partId===pid);if(!p)throw Error('Missing paper edition part '+id+':'+pid);
 return {code:pad(i+1)+'-'+pad(j+1),objectId:id,partId:pid,objectName:o.name,objectReading:o.reading,partName:p.name,partReading:p.reading,role:p.function,detail:p.detail,shelf:o.shelf,shelfName:labels[o.shelf],image:'assets/exterior/'+id+'.webp',gallery:'./#/gallery/'+id,partView:'./#/part-view/'+id+'~'+pid,quiz:'./#/part-quiz/'+id,guide:'guide.html?object='+id};
 });
});
const byCode=new Map(cards.map(c=>[c.code,c]));
function norm(s){return typeof s==='string'?s.normalize('NFKC').trim().replace(/[‐‑‒–—−ー]/g,'-').toLowerCase():'';}
function code(s){const x=norm(s).match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);return x?pad(Number(x[1]))+'-'+pad(Number(x[2])):null;}
function get(s){const c=byCode.get(code(s));return c?copy(c):null;}
function search(query='',shelf='all'){if(shelf!=='all'&&!Object.hasOwn(labels,shelf))return [];const q=norm(query).slice(0,80),exact=code(q);return cards.filter(c=>(shelf==='all'||c.shelf===shelf)&&(!q||(exact?c.code===exact:[c.code,c.objectName,c.objectReading,c.partName,c.partReading].some(x=>norm(x).includes(q))))).map(copy);}
function deck(codes,count,seed){if(!Array.isArray(codes)||![5,10].includes(count)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)return [];
 const pool=[...new Set(codes.filter(x=>typeof x==='string'&&byCode.has(x)))];let s=seed>>>0;
 for(let i=pool.length-1;i>0;i--){s=(Math.imul(1664525,s)+1013904223)>>>0;const j=s%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,count);
}
// Curated functional comparisons, not interchangeable parts.
const pairs=[
 {id:'motors',title:'モーターが回すもの',codes:['10-01','20-04'],question:'扇風機と掃除機のモーターは、どんな働きが共通する？',answer:'どちらも電気を回転運動に変える。扇風機は羽根、掃除機はファンを回し、空気の流れをつくる。空気の通り道と目的は異なる。'},
 {id:'valves',title:'逆流を防ぐ弁',codes:['06-04','27-03'],question:'手動ポンプと霧吹きの出口の弁は、何のためにある？',answer:'どちらも送り出す方向の流れを助け、逆向きの流れを防ぐ。ここでは手動ポンプは空気、霧吹きは液体を送る例。弁の実際の形や方式は製品で異なる。'},
 {id:'lenses',title:'光を集める対物レンズ',codes:['28-03','29-01'],question:'顕微鏡と望遠鏡の対物レンズは、何を見やすくする？',answer:'どちらも光を集めて像をつくる。顕微鏡は近くの小さな標本を、望遠鏡は遠方の対象を観察する。倍率や焦点距離の条件は異なる。太陽は絶対にのぞかない。'},
 {id:'gears',title:'回転を受け取る歯車',codes:['05-03','13-02'],question:'自転車の後ろの歯車と、直接かみ合う出力歯車は、どう回転を受け取る？',answer:'どちらも回転を受け取るが、自転車の通常のチェーン伝動ではチェーンを介し、直接かみ合う外歯車では隣の歯車から逆向きの回転を受ける。歯数比によって回転数が変わる。'},
 {id:'heat',title:'熱をつくり伝える',codes:['21-03','24-01'],question:'ドライヤーと底ヒーター式炊飯器では、熱は何に伝わる？',answer:'どちらも電気を熱に変える部分がある。ドライヤーは通る空気を温め、底ヒーター式炊飯器は内釜を通じて米と水へ熱を伝える。通電・分解実験はしない。'},
 {id:'magnet',title:'磁界と運動',codes:['16-01','22-01'],question:'モーターとダイナミック型スピーカーで磁石が共通しているのはなぜ？',answer:'磁石が磁界をつくり、電流が流れるコイルに力が働く。モーターでは回転を取り出し、スピーカーでは振動板を動かす。どちらも代表的な方式の模型である。'}
];
for(const p of pairs){if(new Set(p.codes).size!==2||p.codes.some(c=>!byCode.has(c))||byCode.get(p.codes[0]).objectId===byCode.get(p.codes[1]).objectId)throw Error('Invalid comparison '+p.id);}
const pair=id=>{const p=pairs.find(x=>x.id===id);return p?{...copy(p),cards:p.codes.map(get)}:null;};
const api={list:()=>cards.map(copy),get,search,deck,labels:{...labels},pairs:()=>pairs.map(p=>pair(p.id)),pair};if(typeof module==='object')module.exports=api;else g.S58CARDS=api;
})(globalThis);
