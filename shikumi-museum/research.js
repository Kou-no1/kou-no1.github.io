(function(g){'use strict';
const D=typeof module==='object'?require('./data.js'):g.MUSEUM,G=typeof module==='object'?require('./gallery.js'):g.GALLERY;
const missions=[
{id:'gear-turn',title:'歯車は何回転する？',objectId:'bicycle',stages:[1,2],question:'前の歯車を回す量が変わると、後ろの歯車はどう変わる？',focus:'前40歯・後ろ20歯を固定し、回す量だけを変える。',hint:'前と後ろの回転数の比を比べよう。',next:'前後の歯数を変えた場合も、展示の回転モデルで調べよう。'},
{id:'pump-valve',title:'空気の出口はいつ開く？',objectId:'hand-pump',stages:[1,2],question:'ポンプを押す途中と、空気を送り出すときで、弁はどう変わる？',focus:'同じ単動式ポンプの圧縮段階と排出段階を比べる。',hint:'圧縮中と排出中の出口の弁に注目しよう。',next:'霧吹きの弁と比較してみよう。'},
{id:'air-heat',title:'冷風と温風の違いは？',objectId:'hair-dryer',stages:[1,2],question:'冷風と温風では、どの部品の働きが違う？',focus:'同じドライヤーの送風状態で、加熱の有無を比べる。風量が等しいとは仮定しない。',hint:'ファンとヒーターの働きをそれぞれ考えよう。',next:'扇風機と温風の比較ラボでも確かめよう。'},
{id:'generate-voltage',title:'速く回すと電圧は？',objectId:'generator',stages:[1,2],question:'発電機を回す速さを変えると、モデルの無負荷電圧はどう変わる？',focus:'同じ仮想発電機で、60回/分と120回/分を比較する。無負荷の比例モデル。',hint:'回転数と電圧の変化の割合を比べよう。',next:'モーターと発電機のエネルギー変換の向きを比べよう。'},
{id:'lens-image',title:'顕微鏡の像はどこでできる？',objectId:'microscope',stages:[1,2],question:'対物レンズでできた像を、接眼レンズはどう見せる？',focus:'同じ有限鏡筒長の学習用モデルで、中間像と接眼観察を比べる。',hint:'実像ができる場所と、目に見える像の違いに注目しよう。',next:'倍率ラボで対物・接眼レンズの公称倍率を組み合わせよう。'},
{id:'sound-motion',title:'スピーカーの振動はどう生まれる？',objectId:'speaker',stages:[1,2],question:'信号の向きが変わると振動板はどう動く？',focus:'同じダイナミックスピーカーの概念モデルで、電流の向きが異なる状態を比べる。',hint:'コイルと振動板の動きの向きを比べよう。',next:'オルゴールとスピーカーの振動を比べよう。'}
];
const find=id=>missions.find(m=>m.id===id),object=id=>D.objects.find(o=>o.objectId===id);
const fields=['prediction','observationA','observationB','conclusion','next'];
const limit=500;
function fresh(id){if(!find(id))throw Error('未対応の研究テーマ');return {schemaVersion:1,kind:'s58-research-note',missionId:id,prediction:'',observationA:'',observationB:'',conclusion:'',next:'',evidence:[false,false]};}
function decode(raw){const r=typeof raw==='string'?JSON.parse(raw):raw;if(!r||typeof r!=='object'||Array.isArray(r)||r.schemaVersion!==1||r.kind!=='s58-research-note'||!find(r.missionId)||!Array.isArray(r.evidence)||r.evidence.length!==2||r.evidence.some(x=>typeof x!=='boolean')||fields.some(k=>typeof r[k]!=='string'||r[k].length>limit))throw Error('対応する研究ノートではありません');const s=fresh(r.missionId);for(const k of fields)s[k]=r[k];s.evidence=[...r.evidence];if((s.evidence[0]||s.evidence[1])&&!s.prediction.trim())throw Error('予想が記録されていません');return s;}
function evidence(id,side){const m=find(id);if(!m||![0,1].includes(side))throw Error('観察条件が範囲外です');const o=object(m.objectId),i=m.stages[side],s=G.stages(o)[i];return {objectId:o.objectId,stage:i,name:s.name,description:s.desc};}
function progress(s){return {predicted:!!s.prediction.trim(),observed:s.evidence.every(Boolean)&&!!s.observationA.trim()&&!!s.observationB.trim(),concluded:!!s.conclusion.trim(),next:!!s.next.trim(),complete:!!s.prediction.trim()&&s.evidence.every(Boolean)&&!!s.observationA.trim()&&!!s.observationB.trim()&&!!s.conclusion.trim()};}
const api={missions,find,fields,limit,fresh,decode,evidence,progress};if(typeof module==='object')module.exports=api;else g.RESEARCH=api;
})(globalThis);
