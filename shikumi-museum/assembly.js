(function(g){'use strict';
// These are functional roles, not a real product's assembly/disassembly sequence.
const plans={
 ballpoint:{goal:'インクを紙に届けるしくみ',slots:[['インクをためておく','reservoir','インクが入っている部品を探そう。'],['先端の小さな球を支える','tip','ボールの周囲を支える金属部品だよ。'],['回って紙にインクを移す','ball','紙に直接触れて回転する部品だよ。']]},
 'mechanical-pencil':{goal:'芯を少しずつ出し、書けるようにするしくみ',slots:[['指で押して動きを始める','knock','指が直接触れる部品だよ。'],['芯をつかんで送る','chuck','芯をつかむ機構を探そう。'],['つかむ・離す動きを助ける','ring','チャックの開閉を制御する部品だよ。'],['チャックが開く間も芯を保つ','retainer','芯が落ちるのを防ぐ部品だよ。']]},
 stapler:{goal:'手の力で紙をとじるしくみ',slots:[['手の力を受け取る','handle','手で押す外側の部品だよ。'],['針を紙へ押す','driver','上から針を押し下げる部品だよ。'],['紙を通って紙をとめる','staple','紙に残る金属部品だよ。'],['下で針の先を曲げる','clincher','紙の下にある溝の付いた台だよ。']]},
 zipper:{goal:'服や袋を開け閉めするしくみ',slots:[['布に沿って歯を保持する','tape','歯を付けている帯状の部品だよ。'],['左右でかみ合う','elements','小さな歯が並んだ部品だよ。'],['歯を合わせたり離したりする','slider','引き手を動かすと一緒に移動する部品だよ。']]},
 bicycle:{goal:'ペダルの回転を後ろへ伝えるしくみ',slots:[['ペダルの回転を受ける','front','ペダルと一緒に回る歯車だよ。'],['歯車どうしをつないで回転を伝える','chain','輪になった部品だよ。'],['チェーンから回転を受ける','rear','後輪側にある歯車だよ。']]},
 'hand-pump':{goal:'空気を取り込んで送り出すしくみ',slots:[['外の空気を取り込む','inlet','空気を吸い込む向きに開く弁だよ。'],['空気が入る部屋になる','cylinder','ピストンが動く筒だよ。'],['部屋の大きさを変える','piston','ハンドルを押したり引いたりすると動くよ。'],['空気を送り、逆流を防ぐ','outlet','送り先に向かって開く逆止弁だよ。']]}
};
const crop={ballpoint:{reservoir:[225,20,170,165],tip:[225,145,170,110],ball:[260,195,103,100]},'mechanical-pencil':{knock:[245,0,130,102],chuck:[245,137,130,83],ring:[245,95,130,57],retainer:[260,218,100,51]},stapler:{handle:null,driver:[160,36,300,55],staple:[235,65,150,104],clincher:[135,216,350,85]},zipper:{slider:[250,210,120,75],elements:[193,50,234,174],tape:[150,70,100,160]},bicycle:{front:[45,53,200,200],chain:[225,53,220,185],rear:[440,98,100,100]},'hand-pump':{piston:[198,175,205,56],inlet:[90,328,115,44],cylinder:[195,200,210,180],outlet:[395,328,120,44]}};
// New exhibits derive role prompts and hints from the same checked data records.
const data=typeof module==='object'?require('./data.js'):g.MUSEUM;
for(const o of data.objects)if(!plans[o.objectId])plans[o.objectId]={goal:o.intro,slots:o.parts.map(p=>[p.function,p.partId,p.detail])};
Object.assign(crop,{
 umbrella:{runner:[275,235,95,90],stretcher:[300,140,125,150],rib:[296,42,125,215],shaft:[275,22,76,295]},
 scissors:{grip:[75,60,145,210],pivot:[288,131,50,55],blade:[315,65,190,190]},
 'music-box':{spring:[55,97,100,115],drum:[208,101,123,110],comb:[320,125,220,60],governor:[73,247,113,65]},
 fan:{motor:[127,111,130,107],blades:[296,74,90,192],guard:[273,46,119,233]},
 camera:{lens:[214,54,64,225],sensor:[398,54,44,225],processor:[482,117,110,100]},
 'spur-gears':{'driver-gear':[120,100,145,135],'driven-gear':[246,55,220,222],shaft:[336,146,36,41]},
 'pulley-system':{fixed:[235,50,85,103],moving:[157,173,85,92],rope:[149,35,100,182]},
 hydraulic:{'input-piston':[120,70,65,110],fluid:[174,236,182,48],'output-piston':[350,70,120,95]},
 motor:{magnet:[75,74,115,175],coil:[226,80,168,170],shaft:[285,152,53,130]},
 generator:{handle:[66,85,167,100],'magnet-coil':[220,74,225,190],terminals:[475,88,80,135]},
 electromagnet:{coil:[172,89,265,150],core:[135,132,350,68],poles:[100,130,415,70]},
 switch:{contact:[180,184,255,40],lever:[270,112,90,70],insulator:[80,85,460,195]},
 vacuum:{inlet:[81,105,99,135],filter:[185,120,181,153],fan:[367,125,95,118],motor:[463,140,75,138]},
 'hair-dryer':{motor:[85,80,93,145],fan:[178,80,101,152],heater:[301,80,175,150]},
 speaker:{magnet:[89,65,119,210],coil:[225,125,115,101],cone:[320,63,183,219]},
 'washing-machine':{motor:[100,98,95,100],drum:[198,50,207,214],supply:[344,38,115,81],drain:[346,209,114,68]},
 'rice-cooker':{heater:[190,232,240,60],pot:[195,95,230,147],lid:[164,46,292,64]},
 'electric-toothbrush':{power:[90,138,120,89],drive:[217,104,146,124],head:[425,98,133,115]},
 'pencil-sharpener':{handle:[27,95,145,92],'ring-gear':[204,45,212,210],cutter:[325,58,110,125],tray:[180,255,260,55]},
 'trigger-sprayer':{piston:[184,100,100,126],inlet:[319,218,121,54],outlet:[387,129,80,72],nozzle:[495,60,65,64]},
 microscope:{illumination:[31,123,70,80],stage:[84,125,83,90],objective:[174,45,66,225],eyepiece:[395,45,70,225]},
 telescope:{objective:[111,42,65,226],tube:[125,75,309,185],eyepiece:[390,42,65,226]},
 'belt-conveyor':{motor:[473,249,112,52],drive:[434,132,114,115],belt:[132,132,366,116],tail:[77,132,117,115]},
 refrigerator:{compressor:[60,58,200,77],condenser:[359,58,202,77],restriction:[359,218,202,77],evaporator:[60,218,200,77]}
});
function check(id,placed,partId){const plan=plans[id];if(!plan||!Array.isArray(placed)||placed.length>plan.slots.length||placed.some((p,i)=>p!==plan.slots[i][1]))throw Error('invalid placement state');if(placed.length===plan.slots.length)return {status:'complete',placed:[...placed]};const slot=plan.slots[placed.length];if(placed.includes(partId)||!plan.slots.some(s=>s[1]===partId))return {status:'invalid',placed:[...placed]};if(slot[1]!==partId)return {status:'retry',placed:[...placed],hint:slot[2]};const next=[...placed,partId];return {status:next.length===plan.slots.length?'complete':'correct',placed:next};}
// Reuse the canonical role plan; the board is a functional matching game, not an assembly manual.
function board(id,placed){
 const o=data.objects.find(x=>x.objectId===id),plan=plans[id];
 if(!o||!plan||!Array.isArray(placed)||placed.length>plan.slots.length||placed.some((p,i)=>p!==plan.slots[i][1]))return null;
 const n=placed.length,parts=o.parts.slice().sort((a,b)=>a.partId.localeCompare(b.partId));
 return {id,goal:plan.goal,count:n,total:plan.slots.length,complete:n===plan.slots.length,
  current:n<plan.slots.length?{prompt:plan.slots[n][0],hint:plan.slots[n][2]}:null,
  slots:plan.slots.map((s,i)=>({number:i+1,prompt:s[0],state:i<n?'filled':i===n?'current':'waiting',part:i<n?o.parts.find(p=>p.partId===placed[i]):null})),
  remaining:parts.filter(p=>!placed.includes(p.partId)).map(p=>({...p,hasRegion:Array.isArray(crop[id]?.[p.partId])}))};
}
const api={plans,crop,check,board};if(typeof module==='object')module.exports=api;else g.ASSEMBLY=api;
})(globalThis);
