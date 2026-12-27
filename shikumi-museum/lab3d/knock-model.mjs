// Axial coordinates in diagram units. Positive x points to the writing end.
// Latch seats and the follower are functional symbols, not machining profiles.
export const pen = Object.freeze({
  nose:5.18, tip:4.99, seat:4.18, collar:1.61, travel:.56, stroke:.82,
  button:-5.89, rotor:-3.51, refill:-2.51, turn:Math.PI/3
});
export const parts = {
  button:['ボタン','おすと、となりの部品を前におすよ。'],
  rotor:['回転子','回るたびに、深いみぞと浅いみぞが入れかわるよ。'],
  refill:['しん','インクの入った管だよ。先に小さな玉がついているよ。'],
  spring:['ばね','ちぢんだばねは、のびてしんをおしもどすよ。']
};
export const start = () => ({mode:'outside', clicks:0, held:false, test:'normal', guess:null, part:null});
export function change(s, action, value){
  if(action==='reset') return start();
  if(s.held) return action==='release'?{...s,held:false,test:s.test==='ready'?'observed':s.test}:s;
  if(action==='view' && ['inside','outside','apart'].includes(value) && s.test!=='ask')
    return {...s,mode:value,part:null};
  if(action==='part' && Object.hasOwn(parts,value) && s.test!=='ask')
    return {...s,mode:s.mode==='outside'?'inside':s.mode,part:value};
  if(action==='remove' && s.test==='normal') return {...start(),mode:'inside',test:'ask',clicks:1};
  if(action==='guess' && s.test==='ask' && ['back','stay'].includes(value))
    return {...s,test:'ready',guess:value};
  if(action==='attach' && s.test!=='normal') return {...start(),mode:'inside',clicks:1,part:'spring'};
  if(['press','hold'].includes(action) && s.mode!=='apart' && ['normal','ready'].includes(s.test))
    return {...s,mode:'inside',clicks:s.clicks+1,held:action==='hold',part:s.part==='rotor'&&s.test==='normal'?'rotor':null,test:s.test==='ready'&&action==='press'?'observed':s.test};
  return s;
}
const smooth = x=>{const v=Math.min(1,Math.max(0,x));return v*v*(3-2*v);};
// The state is the destination. Sample one complete downstroke and release.
export function pose(s,t=s.held ? .5 : 1){
  const hasSpring=s.test==='normal', separated=s.mode==='apart';
  // Compare the second press with the same starting position in both trials.
  const primed=!hasSpring&&s.clicks===1;
  const down=s.clicks?smooth(t/.44):0, up=smooth((t-.54)/.46);
  const from=(s.clicks+1)%2*pen.travel, to=s.clicks%2*pen.travel;
  const advance=primed?pen.travel:s.clicks?from+(pen.stroke-from)*down+(hasSpring?to-pen.stroke:0)*up:0;
  const turn=primed?pen.turn:s.clicks?(s.clicks-1+(hasSpring?smooth((t-.44)/.10):0))*pen.turn:0;
  const length=pen.seat-pen.collar;
  return {
    advance, turn, hasSpring, separated, selected:s.part, cover:s.mode==='outside',
    tip:pen.tip+advance, exposed:pen.tip+advance>pen.nose,
    springStart:pen.collar+(hasSpring&&!separated?advance:0),
    length:length-(hasSpring&&!separated?advance:0),
    springY:hasSpring&&!separated?0:-1.24, shellY:separated?1.45:0,
    buttonX:pen.button+advance, rotorX:pen.rotor+advance, refillX:pen.refill+advance
  };
}
export function outcome(s){
  if(s.held)return 'おしこんだよ';
  if(s.test==='ask')return 'ばねがないと、しんはもどる？';
  if(s.mode==='apart')return 'どの部品を見てみる？';
  if(s.test==='ready')return 'ばねなしで、おしてみよう';
  if(s.test==='observed')return 'しんがもどらない！';
  if(!s.clicks)return 'ボタンをおしてみよう';
  return pose(s).exposed?'しんが出た！':'ひっこんだ！';
}
export function finding(s){
  if(s.held)return s.test==='normal'?'ばねがちぢんだよ。はなすとどうなる？':'ばねがないね。はなすとどうなる？';
  if(s.part)return parts[s.part][1];
  if(s.test==='observed')return (s.guess==='stay'?'予想どおり！':'もう一度、ばねをつけてみよう。')+' ばねがないと、しんをおしもどす力がないよ。';
  if(s.clicks>=2)return 'ばねがしんをおしもどし、回転子が止まる場所を切りかえるよ。';
  return '';
}
