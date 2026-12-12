(function(g){'use strict';
// Equal-size idealized wheels, viewed from the same side. No slip, external gears and an open (not crossed) belt.
const cases=[
 {id:'gear-pair',name:'2つの歯車',reading:'ふたつのはぐるま',objectId:'spur-gears',kind:'gear',count:2,level:1,hint:'となりの歯車は、かみ合うところで反対向きに回るよ。',reason:'外歯車が1回かみ合うので、出力は入力と逆向きになる。'},
 {id:'gear-idler',name:'3つの歯車',reading:'みっつのはぐるま',objectId:'spur-gears',kind:'gear',count:3,level:2,hint:'となりへ伝わるたびに、回る向きが反対になるよ。',reason:'外歯車が2回かみ合うので、最後の歯車は最初と同じ向きになる。'},
 {id:'open-belt',name:'ベルトでつながる車輪',reading:'べるとでつながるしゃりん',objectId:'belt-conveyor',kind:'belt',count:2,level:3,hint:'交差していないベルトの上側は、2つの車輪の上側を同じ方向に運ぶよ。',reason:'交差していないベルトは、両方の車輪の上側を同じ方向へ動かす。車輪は同じ向きに回る。'}
];
const directions=['時計回り','反時計回り'];
const byId=id=>{const c=cases.find(x=>x.id===id);if(!c)throw RangeError('case');return c;};
function state(id,seed){const c=byId(id);if(!Number.isInteger(seed)||seed<0||seed>2147483647)throw RangeError('seed');const input=seed%2===0?1:-1,signs=Array.from({length:c.count},(_,i)=>input*(c.kind==='gear'&&i%2?-1:1));return {activityId:'s58-transfer-'+id,schemaVersion:1,primary_id:'K07',secondary_ids:['G09'],caseId:id,seed,input,signs,correct:signs.at(-1),choices:Math.floor(seed/2)%2===0?[1,-1]:[-1,1]};}
function check(q,answer){if(![1,-1].includes(answer))throw RangeError('answer');return state(q.caseId,q.seed).correct===answer;}
function direction(sign){if(![1,-1].includes(sign))throw RangeError('direction');return directions[sign===1?0:1];}
function angles(q,step){q=state(q.caseId,q.seed);if(!Number.isInteger(step)||step<0||step>4)throw RangeError('step');return q.signs.map(s=>s*step*90);}
const ink='#183842',accent='#9b421e',fill='#e5efec';
function arrow(cx,cy,s){return `<path d="${s===1?`M${cx+4} ${cy-39} A39 39 0 0 1 ${cx+39} ${cy+4} l-7 -9 m7 9 l7 -9`:`M${cx-4} ${cy-39} A39 39 0 0 0 ${cx-39} ${cy+4} l-7 -9 m7 9 l7 -9`}" stroke="${accent}" stroke-width="3" stroke-linejoin="round" fill="none"/>`;}
function wheel(cx,angle,gear,i){const cy=90;const teeth=Array.from({length:48},(_,n)=>{const a=n*Math.PI/24, r=[0,1].includes(n%4)?49:43;return `${(cx+r*Math.cos(a)).toFixed(2)},${(cy+r*Math.sin(a)).toFixed(2)}`;}).join(' ');return `<g transform="rotate(${angle} ${cx} ${cy})">${gear?`<polygon points="${teeth}" transform="rotate(${i%2?15:0} ${cx} ${cy})" fill="${fill}" stroke="${ink}" stroke-width="2"/>`:`<circle cx="${cx}" cy="${cy}" r="43" fill="${fill}" stroke="${ink}" stroke-width="3"/>`}<path d="M${cx} 58V122 M${cx-32} 90H${cx+32}" stroke="${ink}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="90" r="8" fill="white" stroke="${ink}" stroke-width="2"/><rect x="${cx-5}" y="${cy-34}" width="10" height="10" rx="1" stroke="${ink}" fill="${accent}"/></g><text x="${cx}" y="151" text-anchor="middle" font-size="13" font-weight="bold" fill="${ink}">${i===0?'入力':i===1?'B':'C'}</text>`;}
function diagram(q,step=0,reveal=false){q=state(q.caseId,q.seed);const c=byId(q.caseId),a=angles(q,step),xs= c.kind==='gear'?Array.from({length:c.count},(_,i)=>65+i*92):[65,235],w=xs.at(-1)+65;
 const belt=c.kind==='belt'?`<path d="M65 45 H235 A45 45 0 0 1 235 135 H65 A45 45 0 0 1 65 45Z" fill="none" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>`:'';
 const body=xs.map((x,i)=>wheel(x,a[i],c.kind==='gear',i)+(i===0||reveal?arrow(x,90,q.signs[i]):'')).join('');
 const last=xs.at(-1);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 179" role="img" aria-label="${c.name}。入力は${direction(q.input)}。${reveal?'最後は'+direction(q.correct):'最後の回転方向を予想する。'}"><rect x="1" y="1" width="${w-2}" height="177" rx="12" fill="#fff" stroke="#a5b4b6"/>${belt}${body}<text x="${last}" y="169" text-anchor="middle" font-size="13" fill="${ink}">${reveal?'出力':'どちらに回る？'}</text></svg>`;}
function question(q){return `左の車輪を${direction(q.input)}に回すと、最後の車輪はどちらに回る？`;}
function directionArt(sign){return `<svg viewBox="0 0 106 100" role="img" aria-label="${direction(sign)}"><circle cx="53" cy="50" r="30" fill="${fill}" stroke="${ink}" stroke-width="2"/>${arrow(53,50,sign)}</svg>`;}
const api={cases,byId,state,check,direction,angles,diagram,question,directionArt};if(typeof module==='object')module.exports=api;else g.TRANSFERLAB=api;
})(globalThis);
