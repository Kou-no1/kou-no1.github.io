import {start, pose, pen} from './knock-model.mjs';

// Five stills per cycle. Both exits share x=480. Units are diagram units.
export const limit = 4;
export const times = [0, .43, .5, .87, 1];
export function frame(step) {
  const done = Math.floor(step/4), phase = step%4;
  const clicks = done + Number(phase!==0);
  const p = pose({...start(), clicks, mode:'inside'}, times[phase] || 1);
  const fed = done + Number(phase!==0);
  return {
    done, phase, fed,
    ballX:480 + (p.tip-pen.nose)*86,
    rotor:p.turn*180/Math.PI,
    shift:p.advance*86,
    leadX:480 + fed*26,
    jawX:[0,26,32,0][phase],
    open:phase===2 || phase===3
  };
}
export function advance(step, single) {
  if(step>=limit*4) return 0;
  return single ? step+1 : step+4-step%4;
}
