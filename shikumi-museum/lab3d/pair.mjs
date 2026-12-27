import {frame,advance,limit} from './pair-model.mjs';
const $ = id=>document.getElementById(id);
const access=S58ACCESS.mount({host:$('access'),status:$('speech')});
const choices=[...document.querySelectorAll('#prompt button')];
let step=0, guess='', timer;
function shell(id,color,dx,inside) {
  return `<defs>
  <linearGradient id="${id}" x2="0" y2="1">
    <stop stop-color="#fff"/><stop offset=".22" stop-color="${color}"/>
    <stop offset=".8" stop-color="${color}"/><stop offset="1" stop-color="#376884"/>
  </linearGradient></defs>
  <path d="M480 1V119" stroke="#ffdb79" stroke-width="4" stroke-dasharray="7 6"/>
  <path d="M480 110H598" stroke="#9fb8c8" stroke-width="2"/>
  <path d="M${[0,1,2,3,4].map(i=>480+i*26+' 104v12').join('M')}" stroke="#9fb8c8" stroke-width="3"/>
  <rect x="${6+dx}" y="38" width="93" height="44" rx="11" fill="#ffab58"/>
  <path d="M92 22H384L456 47H478V73H456L384 98H92Z" fill="#233f59" stroke="url(#${id})" stroke-width="5"/>
  ${inside}
  <path d="M92 22H384L456 47H478V51H450L382 36H92ZM92 98H384L456 73H478V69H450L382 84H92Z" fill="url(#${id})"/>
  <rect x="83" y="19" width="17" height="82" rx="6" fill="url(#${id})"/>`;
}
function draw(f){
  const d=f.shift;
  const coils=Array.from({length:19},(_,i)=>`${290+d+(400-290-d)*i/18},${i%2?40:80}`).join(' ');
  $('upper').innerHTML=shell('blue','#6bbaf8',d,`
    <g transform="translate(${d} 0)">
      <rect x="${90-d}" y="50" width="${80+d}" height="20" fill="#ffaf65"/>
      <path d="M180 47H290V53H${f.ballX-d-26}L${f.ballX-d} 60L${f.ballX-d-26} 67H290V73H180Z" fill="#e8f6ff"/>
      <rect x="190" y="55" width="94" height="10" fill="#3492f1"/>
      <rect x="280" y="39" width="10" height="42" rx="3" fill="#81b9dd"/>
      <g transform="rotate(${f.rotor} 164 60)">
        <circle cx="164" cy="60" r="28" fill="#fe9943" stroke="#ffdf97" stroke-width="4"/>
        <path d="M164 37V60" stroke="#582700" stroke-width="8"/>
        <circle cx="164" cy="60" r="7" fill="#582700"/>
      </g>
    </g>
    <polyline points="${coils}" fill="none" stroke="#99f1d8" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="${f.ballX}" cy="60" r="5" fill="#ffca5d"/>`);
  const gap=f.open?10:0;
  $('lower').innerHTML=shell('mint','#52ceb6',f.jawX,`
    <rect x="96" y="45" width="${144+f.jawX}" height="30" rx="4" fill="#88b4c0"/>
    <path d="M${145} 60H${f.leadX}" stroke="#fbf6e9" stroke-width="10"/>
    <g transform="translate(${f.jawX} 0)" fill="#ffd062">
      <path d="M220 45L287 ${40-gap}H310V${55-gap}H287L220 54Z"/>
      <path d="M220 75L287 ${80+gap}H310V${65+gap}H287L220 66Z"/>
    </g>
    <path d="M370 39H392V55H370ZM370 81H392V65H370Z" fill="#56e9b3"/>
    <path d="M${f.leadX-7} 60h7" stroke="#ffd062" stroke-width="10"/>`);
}
function render(){
  const f=frame(step), end=step===limit*4;
  draw(f);
  $('count').textContent=f.phase?(f.done+1)+' 回目':f.done+' / 4 回';
  $('ball').textContent=f.ballX>480?'出ている':'中にある';
  $('lead').textContent=f.fed?f.fed+' 目もり':'中にある';
  $('both').textContent=end?'もう一度':f.phase?'はなす':'いっしょにおす';
  $('step').disabled=end;
  $('prompt').hidden=step!==4;
  for(const b of choices)b.setAttribute('aria-pressed',String(guess===b.textContent));
  $('hint').textContent=f.phase?['','金色のつめが、しんをつかんで前へ送るよ。','つめが開いた！ 緑の部品がしんを支えているよ。','つめがもどっても、しんは前に残るよ。'][f.phase]:
    ['２本いっしょにおしてみよう。','両方出たね。もう１回おすとどうなるかな？','ボールペンはひっこんだ！ シャープペンシルはさらに１目もり進んだよ。','ボールペンはまた出たね。下のしんは何目もり進んだ？','出たり入ったりするしんと、少しずつ進むしん。どの部品がちがうかな？'][f.done];
  $('result').textContent=step===8&&guess?'きみの予想「'+guess+'」　点線の右に残ったのはどっち？':'';
}
function move(next){
  clearTimeout(timer);
  access.stop();
  if(!next)guess='';
  step=next;
  render();
}
$('both').onclick=()=>{
  const target=advance(step,false);
  if(!target || step%4 || matchMedia('(prefers-reduced-motion: reduce)').matches)return move(target);
  function tick(){
    move(step+1);
    if(step<target){
      $('both').textContent='すぐはなす';
      timer=setTimeout(tick,420);
    }
  }
  tick();
};
$('step').onclick=()=>move(advance(step,true));
$('reset').onclick=()=>move(0);
for(const b of choices)b.onclick=()=>{guess=b.textContent;render();};
$('listen').onclick=()=>access.speak(['count','upper','lower','report','prompt'].map(id=>{
  const el=$(id);
  return el.hidden?'':(el.tagName==='svg'?el.previousElementSibling:el).innerText;
}).join('。'));
render();
