(function(g){'use strict';
// Idealized coordinate models; not a depiction of the interior of a specific product.
const modes=['rotate','view'];
const labels=['上','右','下','左'];
const columns=['左','まん中','右'];
const coords=[[0,-52],[52,0],[0,52],[-52,0]];
const patterns=[[[0,0],[0,1],[2,1]],[[1,0],[1,1],[1,2]],[[0,0],[1,0],[2,0]],[[0,1],[1,2],[2,2]],[[0,2],[2,0],[2,2]],[[0,0],[1,1],[1,2]],[[0,0],[2,0],[1,1]],[[0,2],[0,1],[1,1]]];
const mod=(n,m)=>((n%m)+m)%m;
function seedCheck(seed){if(!Number.isInteger(seed)||seed<0||seed>2147483647)throw RangeError('seed');}
function shuffle(arr,seed){let n=Math.imul(seed+1,2654435761)>>>0;for(let i=arr.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function state(mode,seed){seedCheck(seed);if(!modes.includes(mode))throw RangeError('mode');if(mode==='rotate'){
 const start=seed%4, direction=Math.floor(seed/4)%2===0?1:-1, turns=1+Math.floor(seed/8)%2;
 return {mode,seed,activityId:'s58-motion-rotate',schemaVersion:1,primary_id:'K07',secondary_ids:['G09','S05','S06'],start,direction,turns,correct:mod(start+direction*turns,4),choices:shuffle([0,1,2,3],seed)};
 }
 const points=patterns[seed%patterns.length].map(p=>[...p]), side=Math.floor(seed/patterns.length)%2===0?'front':'right';
 // The observer in front looks along +y, the observer on the right along -x. Both view planes use a left-to-right axis.
 const mask=points.reduce((m,[x,y])=>m|(1<<(side==='front'?x:y)),0);
 const choices=[mask,...shuffle([1,2,3,4,5,6,7].filter(v=>v!==mask),seed+37).slice(0,3)];
 return {mode,seed,activityId:'s58-motion-view',schemaVersion:1,primary_id:'K07',secondary_ids:['G11','S07','S08'],points,side,correct:mask,choices:shuffle(choices,seed)};
}
function check(q,answer){const fresh=state(q.mode,q.seed);if(!fresh.choices.includes(answer))throw RangeError('answer');return fresh.correct===answer;}
function at(q,step){q=state(q.mode,q.seed);if(q.mode!=='rotate'||!Number.isInteger(step)||step<0||step>q.turns)throw RangeError('step');return mod(q.start+step*q.direction,4);}
function direction(q){return q.direction===1?'時計回り':'反時計回り';}
function name(q,v){return q.mode==='rotate'?labels[v]:columns.filter((_,i)=>v&(1<<i)).join('・');}
const svg=(w,h,label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const ink='#183842',fill='#e6f0ef',mark='#a63d12';
function wheel(pos,arrow=0){if(!Number.isInteger(pos)||pos<0||pos>3||![-1,0,1].includes(arrow))throw RangeError('wheel');const [x,y]=coords[pos];const arc=arrow?`<path d="${arrow===1?'M 129 15 A 79 79 0 0 1 182 94':'M 77 15 A 79 79 0 0 0 24 94'}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="${arrow===1?'M 176 82 L 182 95 L 190 82':'M 17 82 L 24 95 L 31 82'}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`:'';
 return svg(206,190,`ハンドルのしるし：${labels[pos]}${arrow?'、'+(arrow===1?'時計回り':'反時計回り'):''}`,`<circle cx="103" cy="95" r="66" fill="${fill}" stroke="${ink}" stroke-width="4"/><path d="M103 43V147 M51 95H155" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><circle cx="103" cy="95" r="12" fill="white" stroke="${ink}" stroke-width="3"/><rect x="${103+x-8}" y="${95+y-8}" width="16" height="16" rx="2" fill="${mark}" stroke="${ink}" stroke-width="2"/>${arc}`);
}
function tray(q){q=state(q.mode,q.seed);if(q.mode!=='view')throw RangeError('view');const lines=Array.from({length:4},(_,i)=>`<path d="M${32+48*i} 18V162 M32 ${18+48*i}H176" stroke="${ink}" stroke-width="1.5"/>`).join('');const parts=q.points.map(([x,y])=>`<rect x="${39+48*x}" y="${25+48*(2-y)}" width="34" height="34" rx="3" fill="${fill}" stroke="${ink}" stroke-width="3"/><path d="M${46+48*x} ${32+48*(2-y)}h20v20" fill="none" stroke="${ink}" stroke-width="1.4"/>`).join('');const ar=q.side==='front'?`<path d="M104 199V169m-8 10 8-10 8 10" fill="none" stroke="${mark}" stroke-width="4"/><text x="104" y="217" text-anchor="middle" fill="${ink}" font-size="14">前から</text>`:`<path d="M219 90H183m10-8-10 8 10 8" fill="none" stroke="${mark}" stroke-width="4"/><text x="210" y="110" text-anchor="middle" fill="${ink}" font-size="12">右から</text>`;
 return svg(242,228,`上から見た台。前の列を手前とする。${q.points.map(([x,y])=>`${['左','中央','右'][x]}・${['手前','中央','奥'][y]}`).join('、')}に部品。${q.side==='front'?'前':'右'}から見る。`,`<rect x="32" y="18" width="144" height="144" fill="#fff" stroke="${ink}" stroke-width="2"/>${lines}${parts}<text x="104" y="12" text-anchor="middle" fill="${ink}" font-size="11">奥</text>${ar}`);
}
function profile(mask){if(!Number.isInteger(mask)||mask<1||mask>7)throw RangeError('mask');return svg(216,94,`横から見える部品：${columns.filter((_,i)=>mask&(1<<i)).join('・')}`,`<path d="M12 76H204" stroke="${ink}" stroke-width="3"/>${[0,1,2].map(i=>`<rect x="${20+60*i}" y="30" width="56" height="46" rx="2" fill="${mask&(1<<i)?fill:'white'}" stroke="${ink}" stroke-width="${mask&(1<<i)?3:1}" ${mask&(1<<i)?'':'stroke-dasharray="3 5"'}/>${mask&(1<<i)?`<path d="M${27+60*i} 37h42" stroke="${ink}" stroke-width="2"/>`:''}`).join('')}`);}
function question(q){return q.mode==='rotate'?`しるしのついたハンドルを${direction(q)}に${q.turns===1?'4分の1回転':'半回転'}すると、しるしはどこにくる？`:`同じ高さの3つの部品を、矢印の方向（${q.side==='front'?'前':'右'}）から水平に見ると、どの位置に部品が見える？`}
function hint(q){return q.mode==='rotate'?'しるしを見ながら、矢印の方向に上・右・下・左の順（または逆順）にたどろう。':'矢印と平行な線上に部品が並ぶと、手前の部品が奥の部品をかくすよ。見る人からの左・まん中・右を考えよう。';}
function explain(q){return q.mode==='rotate'?`しるしは${Array.from({length:q.turns+1},(_,i)=>labels[at(q,i)]).join(' → ')}と移る。中心は動かないよ。`:`同じ高さの部品は、視線と同じ列に並ぶと重なって見える。${name(q,q.correct)}の位置に部品が見えるよ。上から見た数と、横から見える数は違うことがある。`;}
const api={modes,state,check,at,direction,name,wheel,tray,profile,question,hint,explain};if(typeof module==='object')module.exports=api;else g.MOTIONLAB=api;
})(globalThis);
