import {pen as p} from './knock-model.mjs';
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".25" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
export const defs='<defs>'+grad('aqua','#028798','#6ae4da','#00606f')+grad('metal','#779bac','#f2fcff','#688396')+grad('ink','#12374e','#276185','#0d243c')+grad('orange','#f46124','#ffac57','#c03d14')+grad('blue','#1268aa','#79deff','#1767bd')+'</defs>';
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function coil(x,length){
  return `<path d="M${x} 0 ${rep(8,()=>`q${length/32} -62 ${length/16} 0 t${length/16} 0 `)}" stroke="#ffbd45" fill="none" stroke-width="9"/>`;
}
const caseSvg=`<path d="M-458 -62H408L518 -15V15L408 62H-458Z" fill="url(#metal)"/>
 <rect x="-466" y="-63" width="570" height="126" rx="19" fill="url(#aqua)"/>
 <rect x="104" y="-64" width="308" height="128" rx="9" fill="url(#ink)"/>
 ${rep(13,i=>`<rect x="${128+i*21}" y="-65" width="8" height="130" rx="4" fill="#89dbe5" opacity=".33"/>`)}
 <path d="M-398 -48V-85H-155l-13 11h-215v26" stroke="#ffcc6a" stroke-width="9" stroke-linejoin="round" fill="none"/>
 ${[-449,95,407].map(x=>`<rect x="${x}" y="-64" width="12" height="128" rx="3" fill="#ffce73"/>`).join('')}
 <path d="M-418 -38H74" stroke="white" opacity=".48" stroke-width="5" stroke-linecap="round"/>`;
const btn=`<rect x="0" y="-42" width="92" height="84" rx="16" fill="url(#orange)"/><path d="M22 -38v76M35 -38v76M48 -38v76" stroke="#ffd176" stroke-width="5"/><rect x="87" y="-25" width="151" height="50" fill="url(#metal)"/><rect x="190" y="-34" width="48" height="68" fill="url(#aqua)"/>`;
const refill=`<rect y="-20" width="408" height="40" rx="4" fill="url(#blue)"/><rect x="400" y="-36" width="12" height="72" fill="#58dec7"/><rect x="412" y="-13" width="286" height="26" fill="url(#blue)"/><path d="M698 -13L750 -5V5L698 13Z" fill="url(#metal)"/>`;
const rotor=a=>`<rect width="100" height="70" y="-35" fill="url(#orange)"/>${rep(6,i=>{
 const angle=a+i*Math.PI/3;
 return Math.cos(angle)>0?`<rect x="7" y="${-7+Math.sin(angle)*37}" width="80" height="14" fill="${i?'#ffbc43':'#fff8d4'}"/>`:'';
})}`;
export function diagram(m){
 const part=(id,x,y,body)=>`<g data-piece="${id}" transform="translate(${100*x} ${-100*y})" class="${id===m.selected?'lit':''}">${body}</g>`;
 return `<svg viewBox="-655 ${m.separated?-275:-192} 1310 ${m.separated?550:384}" aria-hidden="true">
 ${!m.cover&&!m.separated?'<path d="M-468 -62H418L518 -15V15L418 62H-468Z" fill="#153650" stroke="#7cd6e4" stroke-width="5"/><path d="M418 -60v43m0 34v43" stroke="#adc7d7" stroke-width="12"/>':''}
 ${part('button',m.buttonX,0,btn)}${part('rotor',m.rotorX,0,rotor(m.turn))}${part('refill',m.refillX,0,refill)}
 ${part('spring',m.springStart,m.springY,coil(0,m.length*100))}
 ${m.cover||m.separated?part('shell',0,m.shellY,caseSvg):''}</svg>`;
}
export function tipView(m){
 const end=100*(m.tip-p.nose);
 return `<svg aria-hidden="true" viewBox="-95 -55 175 110"><path d="M-90 -53L0 -15V15L-90 53" fill="url(#metal)"/><path d="M-95 -14H0V14H-95" fill="#102941"/><path d="M-95 -12H${end-50}L${end} -5V5L${end-50} 12H-95" fill="#7dd2ff"/><circle cx="${end-5}" r="5" fill="#fff"/><path d="M0 -53v106" stroke="#ffd372" stroke-width="2" stroke-dasharray="6 5"/></svg>`;
}
export function icon(id){
 const [v,body]={button:['-14 -72 155 144',btn],rotor:['-33 -68 160 136',rotor(0)],refill:['316 -80 160 160',refill],spring:['-14 -70 180 140',coil(0,150)]}[id];
 return `<svg aria-hidden="true" viewBox="${v}">${body}</svg>`;
}
// Unrolled, simplified cam stops. This shows two alternating seats, not the tooth profile.
export function track(m){
  const index=m.turn/p.turn, lower=Math.floor(index);
  const row=lower%2?1-(index-lower):index-lower;
  const x=52+200*m.advance,y=32+60*row;
  const stop=52+200*p.travel;
  return `<svg role="img" aria-label="回転子の印と、深いみぞ、浅いみぞ" viewBox="0 0 350 124">
    <path fill="#15364c" d="M0 0H250V124H0Z"/>
    <path fill="#ddecea" d="M0 0H250V12H40V52H${52+200*p.stroke-14}V72H${stop-12}V112H250V124H0Z"/>
    <path d="M52 32H216V92H${stop}" stroke="#7ccabd" fill="none" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="M${x} ${y}H250" stroke="#ef8d34" stroke-width="9"/>
    <circle cx="${x}" cy="${y}" r="12" fill="#ffca58" stroke="#fff" stroke-width="2"/>
    <g font-size="16" font-weight="700" fill="#112d45"><text x="264" y="38">ひっこむ</text><text x="264" y="98">出る</text></g>
  </svg>`;
}
