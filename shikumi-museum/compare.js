(function(g){'use strict';
// Comparison questions are original and concern functional models, not actual disassembly.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const G=typeof module==='object'?require('./gallery.js'):g.GALLERY;
const pairs=[
{id:'write',title:'文字を書く道具',left:'ballpoint',right:'mechanical-pencil',goal:'紙に跡を残すしくみを比べよう。',common:'どちらも手の動きで紙に文字や線を残す。',difference:'ボールペンはボールが回転してインクを移す。シャープペンシルは送り出した芯で紙に跡を残す。',question:'紙にインクを運ぶために回転する部品があるのは？',choices:['ボールペン','シャープペンシル','どちらも同じしくみ'],correct:0,reason:'ボールペンの先端のボールが回ってインクを紙に移す。'},
{id:'hand-force',title:'手の力を伝える道具',left:'scissors',right:'stapler',goal:'手の力がどこに届くかを比べよう。',common:'どちらも手の力を別の部分に伝えて仕事をする。',difference:'洋ばさみは支点のまわりで刃を動かして切る。ホチキスはドライバで針を押し下げ、曲げ台で針を曲げる。',question:'紙を通った金属の針を曲げる部品を持つのは？',choices:['ハサミ','ホチキス','どちらも同じしくみ'],correct:1,reason:'ホチキスではクリンチャが針の先を曲げる。'},
{id:'air',title:'空気を動かす道具',left:'hand-pump',right:'fan',goal:'空気を送るために働く部品を比べよう。',common:'どちらも空気を移動させる。',difference:'手動ポンプはピストンで空気を圧縮し、弁で流れを制御する。扇風機はモーターで羽根を回し、空気の流れをつくる。',question:'空気の逆流を防ぐ弁が重要なのは？',choices:['手動ポンプ','扇風機','どちらも同じしくみ'],correct:0,reason:'手動ポンプでは弁で流れの向きを制御する。'},
{id:'rotation',title:'回転を利用する道具',left:'bicycle',right:'music-box',goal:'回転が何に使われるかを比べよう。',common:'どちらも部品の回転を別の働きにつなげる。',difference:'自転車はチェーンで歯車の回転を伝える。シリンダー型オルゴールは回転する筒のピンで櫛歯を弾き、音を出す。',question:'回転する部品が金属の歯を弾いて音を出すのは？',choices:['自転車の伝動','オルゴール','どちらも同じしくみ'],correct:1,reason:'オルゴールのシリンダーのピンが櫛歯を弾く。'},
{id:'energy',title:'電気を使う家電',left:'fan',right:'refrigerator',goal:'電気を使って何を移動させるかを比べよう。',common:'どちらも電気のエネルギーを利用する。',difference:'扇風機は羽根で空気を送る。一般的な冷蔵庫は冷媒の循環で庫内の熱を庫外に運ぶ。',question:'冷媒の循環によって庫内から熱を運ぶのは？',choices:['扇風機','冷蔵庫','どちらも同じしくみ'],correct:1,reason:'冷蔵庫は蒸発器で熱を受け取り、凝縮器で庫外へ放出する。'}];
pairs.push({id:'factory-rotation',title:'歯車の回転方向',left:'bicycle',right:'spur-gears',goal:'チェーンでつなぐ場合と、外歯車を直接かみ合わせる場合を比べよう。',common:'どちらも歯数の比で回転数の関係が決まる。',difference:'交差しないチェーンでは前後の歯車は同じ向きに回り、直接かみ合う外歯車2枚は逆向きに回る。',question:'直接かみ合う外歯車2枚の回転方向は？',choices:['同じ','反対','どちらも止まる'],correct:1,reason:'外歯車同士は歯の接触により互いに逆向きに回る。'});
pairs.push({id:'electric-conversion',title:'モーターと発電機',left:'motor',right:'generator',goal:'エネルギーがどちら向きに変わるかを比べよう。',common:'磁界と導線の作用を利用する。',difference:'モーターは電気から運動へ、発電機は運動から電気へ変える。',question:'手で回して電圧を生じさせるのは？',choices:['モーターの通常の使い方','手回し発電機','どちらも電気を消費するだけ'],correct:1,reason:'発電機は回転による磁束変化を利用する。'});
pairs.push(
 {id:'air-heat',title:'風と温風',left:'fan',right:'hair-dryer',goal:'風を送る働きと熱を加える働きを分けよう。',common:'どちらもモーターとファンで空気を動かす。',difference:'ドライヤーは温風のときヒーターが空気を加熱する。',question:'送風以外にヒーターの発熱を使うのは？',choices:['扇風機','ドライヤーの温風','どちらも同じ'],correct:1,reason:'温風は空気の流れと発熱を組み合わせる。'},
 {id:'air-separation',title:'送風と集じん',left:'fan',right:'vacuum',goal:'空気の流れと、ごみを分ける場所を比べよう。',common:'どちらもファンが空気に力を加える。',difference:'掃除機は圧力差で空気とごみを吸い込み、集じん・ろ過して空気を排出する。',question:'空気の中のごみを分けるための集じん部を持つのは？',choices:['扇風機','紙パック式掃除機','どちらも同じ'],correct:1,reason:'掃除機の集じん部は空気とごみを分ける。'},
 {id:'sound-energy',title:'音をつくる2つのしくみ',left:'music-box',right:'speaker',goal:'振動がどのように生まれるかを比べよう。',common:'どちらも部品の振動によって空気を振動させる。',difference:'オルゴールはピンが櫛歯を弾く。ダイナミックスピーカーは電気信号と磁界の作用で振動板を動かす。',question:'電気信号を振動へ変えるボイスコイルがあるのは？',choices:['オルゴール','スピーカー','どちらも同じ'],correct:1,reason:'ボイスコイルは電流と磁界の作用で力を受ける。'});

pairs.push(
{id:'pump-liquid',title:'空気と液体を送るポンプ',left:'hand-pump',right:'trigger-sprayer',goal:'容積と弁の働きを比べよう。',common:'ピストンの往復と弁で流れを一方向にする。',difference:'手動空気入れは空気を送り、霧吹きは液体をノズルから霧として出す。',question:'液体を霧状にするノズルを持つのは？',choices:['手動ポンプ','霧吹き','どちらも同じ'],correct:1,reason:'霧吹きは液体をノズルから出す。'},
{id:'optical-instruments',title:'小さいものと遠いもの',left:'microscope',right:'telescope',goal:'対物・接眼レンズの働きを比べよう。',common:'対物レンズで像を作り、接眼レンズで観察する。',difference:'顕微鏡は近くの小さな標本、望遠鏡は遠くの対象を観察する。',question:'遠くの星などから届く光を集めるのは？',choices:['光学顕微鏡','屈折望遠鏡','どちらも同じ用途'],correct:1,reason:'望遠鏡は遠方からの光を集める。'},
{id:'convey-power',title:'回転を伝える輪',left:'bicycle',right:'belt-conveyor',goal:'輪状の部品が何を伝えるか比べよう。',common:'輪状の部品が循環し、回転を利用する。',difference:'自転車はチェーンで後輪側に動力を伝え、コンベヤーはベルト上で荷物を運ぶ。',question:'荷物をベルトの上に載せて運ぶのは？',choices:['自転車の伝動','ベルトコンベヤー','どちらも同じ用途'],correct:1,reason:'コンベヤーは移動するベルトに荷物を載せる。'});
const find=id=>pairs.find(p=>p.id===id);
const object=id=>D.objects.find(o=>o.objectId===id);
function stage(id,side,index){const p=find(id);if(!p||!['left','right'].includes(side))throw RangeError('比較対象がありません');const o=object(p[side]);return {object:o,...G.state(o,index)};}
function check(id,index){const p=find(id);if(!p||!Number.isInteger(index)||index<0||index>=p.choices.length)return null;return {correct:index===p.correct,reason:p.reason};}
const api={pairs,find,object,stage,check};if(typeof module==='object')module.exports=api;else g.COMPARE=api;
})(globalThis);
