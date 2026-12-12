(function(g){'use strict';
// Guided part observation: the existing gallery state remains canonical. No persistence or image-derived answers.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const G=typeof module==='object'?require('./gallery.js'):g.GALLERY;
const routes={
 ballpoint:[
  {part:'tip',question:'小さなボールを支えているのは、どの部品？',evidence:'チップはボールを支え、インクがボールの表面に届くようにする。'},
  {part:'ball',question:'紙に触れて回り、インクを運ぶのは、どの部品？',evidence:'ボールの表面に付いたインクが、回転によって紙へ移る。'},
  {part:'reservoir',question:'書き続けるためのインクをためているのは、どの部品？',evidence:'インク収容部がインクをため、チップへ供給する。'}],
 zipper:[
  {part:'tape',question:'左右の歯を布に取り付けているのは、どの部品？',evidence:'テープは歯を保持し、服や袋の開口部に沿って取り付けられる。'},
  {part:'slider',question:'左右の歯を合わせる通り道があるのは、どの部品？',evidence:'スライダー内部の分かれた通り道が、左右の歯を導く。'},
  {part:'elements',question:'かみ合って開口部を閉じているのは、どの部品？',evidence:'左右のエレメントが互いにかみ合う。スライダーを逆に動かすと離れる。'}],
 motor:[
  {part:'magnet',question:'電流が流れていなくても、磁界をつくっているのは、どの部品？',evidence:'永久磁石が磁界をつくる。停止中でも磁界は存在する。'},
  {part:'coil',question:'磁界の中で電流が流れると力を受けるのは、どの部品？',evidence:'コイルに電流が流れると磁界との作用で力を受ける。この模型は整流の詳細を省略している。'},
  {part:'shaft',question:'逆向きになった回転を外の部品へ伝えるのは、どの部品？',evidence:'回転軸が回転を外へ伝える。磁界を固定した単純な直流モーターでは電流を逆にすると回転方向が変わる。'}],
 speaker:[
  {part:'magnet',question:'電気信号がなくても磁界をつくるのは、どの部品？',evidence:'永久磁石が磁界をつくる。信号がないとき、振動板とコイルは基準位置にある。'},
  {part:'coil',question:'電気信号によって磁界の中で力を受けるのは、どの部品？',evidence:'ボイスコイルに力が働き、つながった振動板が動く。'},
  {part:'cone',question:'前後に動いて空気を振動させ、音を生み出すのは、どの部品？',evidence:'振動板の往復が空気の振動を生む。図の変位は誇張しており、実際の音波の形や音量は示さない。'}],
 camera:[
  {part:'lens',question:'被写体からの光を曲げ、像をつくるのは、どの部品？',evidence:'レンズは光を屈折させる。ここでは単レンズの理想モデルを使う。'},
  {part:'sensor',question:'レンズが集めた光を受け、電気信号に変えるのは、どの部品？',evidence:'イメージセンサーが像を受け取る。レンズがつくる像の位置に受光面を合わせるとピントが合う。'},
  {part:'processor',question:'センサーから届いた信号を処理し、画像データを作るのは、どの部品？',evidence:'画像処理部は電気信号から画像データを作る。光が処理部まで直接進むわけではない。'}],
 'hand-pump':[
  {part:'inlet',question:'引くとき、外から空気を取り込むのは、どの部品？',evidence:'吸入口の弁が開き、出口の弁は閉じる。'},
  {part:'piston',question:'空気の部屋を狭くして、空気を押し縮めるのは、どの部品？',evidence:'ピストンが動くと部屋が狭くなる。この段階では両方の弁が閉じている。'},
  {part:'outlet',question:'送り先より圧力が高くなったとき、開くのは、どの部品？',evidence:'出口の逆止弁が開き、空気を送り出す。吸入口の弁は閉じたまま。'}]
};
function get(id,stage){const route=routes[id];if(!Array.isArray(route))return null;if(!Number.isInteger(stage)||stage<0||stage>=route.length)return null;const o=D.objects.find(x=>x.objectId===id),s=G.stages(o)[stage],r=route[stage],p=o.parts.find(x=>x.partId===r.part);if(!p||!s)throw Error('invalid observation route');return {objectId:id,stage,total:route.length,name:s.name,desc:s.desc,partId:r.part,partName:p.name,question:r.question,evidence:r.evidence,choices:o.parts.map(x=>x.partId)};}
function check(id,stage,partId){const q=get(id,stage);return Boolean(q&&q.choices.includes(partId)&&partId===q.partId);}
const api={get,check,ids:Object.freeze(Object.keys(routes))};if(typeof module==='object')module.exports=api;else g.FLOWOBS=api;
})(globalThis);
