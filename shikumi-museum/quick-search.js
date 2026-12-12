(function(g){'use strict';
// Local-only search index. Stable routes refer to existing displays; no new learning records.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const C=typeof module==='object'?require('./courses.js'):g.COURSES;
const R=typeof module==='object'?require('./regulator-lab.js'):g.REGLAB;
const P=typeof module==='object'?require('./discovery-paths.js'):g.DISCOVERYPATHS;
const RE=typeof module==='object'?require('./research.js'):g.RESEARCH;
const aliases={ballpoint:'ボールペン ペン インク ぺん', 'mechanical-pencil':'シャーペン シャープペン 芯 しん',stapler:'ホッチキス ステープラー 針 はり',zipper:'チャック ジッパー ファスナー 服 ふく',bicycle:'じてんしゃ 自転車 ギア チェーン', 'hand-pump':'空気入れ くうきいれ ポンプ',umbrella:'かさ 傘',scissors:'はさみ ハサミ', 'music-box':'おるごーる 音楽',fan:'せんぷうき サーキュレーター',camera:'カメラ かめら 写真 ピント レンズ',refrigerator:'れいぞうこ 冷蔵庫 冷却 れいきゃく', 'spur-gears':'はぐるま 歯車 ギア','pulley-system':'かっしゃ 滑車 クレーン ロープ',hydraulic:'ゆあつ 油圧 ジャッキ',motor:'モーター 電動機 でんどうき',generator:'はつでん 発電 ジェネレーター',electromagnet:'でんじしゃく 磁石 じしゃく コイル',switch:'すいっち 開閉 接点',vacuum:'そうじき クリーナー 集じん','hair-dryer':'ドライヤー 冷風 温風',speaker:'スピーカー すぴーかー 音 音響','washing-machine':'せんたくき 洗濯機 ドラム 脱水','rice-cooker':'すいはんき ごはん 炊飯','electric-toothbrush':'はぶらし 歯ブラシ', 'pencil-sharpener':'えんぴつけずり 鉛筆削り 鉛筆けずり', 'trigger-sprayer':'スプレー 霧吹き きりふき',microscope:'けんびきょう 顕微鏡 レンズ 倍率',telescope:'ぼうえんきょう 望遠鏡 レンズ 倍率', 'belt-conveyor':'コンベア コンベヤ 搬送 ベルトコンベア'};
const labAliases={
'journey-open':'でんき 電気 発電 送電 変圧 整流 直流 交流', 'energy-open':'エネルギー 電気 でんき ひかり おと 発電 モーター マイク LED', 'motion-lab':'かいてん 回転 かたち 向き 視点', 'transfer-lab':'はぐるま 歯車 かいてん 回転 ベルト', 'ratio-lab':'はぐるま 歯車 ギア 比 回転数 トルク', 'invention-lab':'はつめい 発明 歯車 はぐるま ギア', 'force-lab':'てこ かっしゃ 滑車 ちから 力 支点 作用点 力点', 'compound-lab':'てこ かっしゃ 滑車 はぐるま 複合機構 発明', 'optics-open:reflection':'はんしゃ 反射 かがみ 鏡 ひかり 光', 'optics-open:refraction':'くっせつ 屈折 ぜんはんしゃ 全反射 ひかり 光', 'optics-open:lens':'レンズ ばいりつ 倍率 しょうてん 焦点 実像 虚像 ひかり 光', 'optics-open:soundtravel':'おと 音 おんそく 音速 くうき 水 伝わる 速さ', 'sound-open':'おと 音 しんどう 振動数 振幅 周波数 高さ 大きさ', 'gallery:camera':'カメラ ピント レンズ しょうてん 焦点 光線', 'gallery:microscope':'けんびきょう 顕微鏡 レンズ ばいりつ 倍率', 'optics-open:microscope':'けんびきょう 顕微鏡 レンズ ばいりつ 倍率 視野', 'optics-open:telescope':'ぼうえんきょう 望遠鏡 レンズ ばいりつ 倍率 視野', 'light-mission-open':'ひかり 光 おと 音 まとめ 復習 ミッション', 'fluid-open:air':'くうき 空気 あっしゅく 圧縮 たいせき 体積 ボイル 注射器', 'fluid-open:hydro':'ゆあつ 油圧 あつりょく 圧力 パスカル ピストン', 'water-open:pressure':'すいあつ 水圧 すいしん 水深 みず 水', 'water-open:buoy':'ふりょく 浮力 浮く うく しずむ 沈む みつど 密度', 'water-open:pump':'ポンプ ぎゃくしべん 逆止弁 ピストン みず 水', 'water-open:spray':'きりふき 霧吹き スプレー ぎゃくしべん 逆止弁', 'gallery:hand-pump':'ポンプ くうきいれ 空気入れ ぎゃくしべん 逆止弁', 'gallery:hydraulic':'ゆあつ 油圧 ピストン', 'workbook:trigger-sprayer':'きりふき 霧吹き プリント ワークシート', 'section-lab':'だんめん 断面 きりくち 切り口', 'part-lab':'ぶひん 部品 はたらき 働き', 'assembly-hub':'くみたて 組立 部品 役割', 'compare:write':'ペン ボールペン シャーペン 筆記具 比較', 'daily-mission-open':'くらし 暮らし 道具 文房具 家電 まとめ ミッション'};
const stageAliases={induction:'でんじゆうどう 電磁誘導 じしゃく 磁石 コイル でんき',ac:'こうりゅう 交流 はつでんき 発電機 波形 でんき',transformer:'へんあつき 変圧器 巻数 でんあつ 電圧 でんき',transmission:'そうでん 送電 電線 損失 ジュール熱 でんき',rectifier:'せいりゅう 整流 へいかつ 平滑 ちょくりゅう 直流 ダイオード コンデンサ でんき',regulator:'でんあつ 電圧 安定化 レギュレータ でんき',device:'でんき 電気 機器 エネルギー変換'};
const structureIds=['ballpoint','zipper','pencil-sharpener','refrigerator','rice-cooker','washing-machine'];
function normalize(text){return String(text??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,' ').trim();}
// Picture-first topics use the existing, reviewed-for-display exterior illustrations.
const topics=[
 {query:'歯車',label:'はぐるま',art:'spur-gears'},
 {query:'電気',label:'でんき',art:'motor'},
 {query:'空気',label:'くうき',art:'hand-pump'},
 {query:'水',label:'みず',art:'trigger-sprayer'},
 {query:'レンズ',label:'レンズ',art:'microscope'},
 {query:'音',label:'おと',art:'speaker'},
 {query:'てこ',label:'てこ',art:'scissors'},
 {query:'部品',label:'ぶひん',art:'ballpoint'}
];
const index=[];
for(const a of P.list())index.push({id:'activity-'+a.id,kind:'lab',title:a.title,art:a.art,action:'path-open:'+a.id,context:'はじめての探検',terms:[a.subtitle,a.entry,a.goal,'入門 幼児 低学年 よそう 予想 観察 りゆう 理由',a.paper.title]});
for(const c of C.courses){
 index.push({id:'course-'+c.id,kind:'course',title:c.title,art:c.art,action:'theme-open:'+c.id,context:'テーマ別コース',terms:[c.goal,c.question,...c.ids.map(id=>aliases[id]||''),...c.labs.map(l=>labAliases[l[0]]||'')]});
 for(const id of c.ids){const o=D.objects.find(x=>x.objectId===id);index.push({id:'exhibit-'+id,kind:'exhibit',title:o.name,reading:o.reading,art:id,action:'open:'+id,context:c.title,aliases:aliases[id],terms:[aliases[id],o.type,o.intro,o.material,...o.parts.flatMap(p=>[p.name,p.reading,p.function])]});}
 for(const [action,title,art] of c.labs)index.push({id:'lab-'+action,kind:'lab',title,art,action,context:c.title,terms:[labAliases[action],aliases[art]]});
}
for(const s of R.stages)index.push({id:'stage-'+s.id,kind:'lab',title:s.title,art:s.art,action:'journey-stage:'+s.id,context:'電気の旅・7ステージ',terms:[s.description,stageAliases[s.id]]});
for(const id of structureIds){const o=D.objects.find(x=>x.objectId===id);index.push({id:'structure-'+id,kind:'lab',title:o.name+'の精密観察',art:id,action:'quick-structure:'+id,context:'部品・内部構造',terms:[o.reading,aliases[id],'せいみつかんさつ 精密観察 断面 だんめん 分解 部品 ぶひん 中身 なかみ',...o.parts.flatMap(p=>[p.name,p.reading])]});}
// Part results open the existing observation lens, not an invented disassembly step.
for(const o of D.objects)for(const p of o.parts)index.push({
 id:'part-'+o.objectId+'-'+p.partId,kind:'part',title:p.name,reading:p.reading,art:o.objectId,
 partId:p.partId,action:'quick-part:'+o.objectId+':'+p.partId,context:o.name+'の部品',
 terms:[o.name,o.reading,aliases[o.objectId],p.function,p.detail]
});
// Reuse existing routes: free research and printable notes are part of the finder.
// Append research entries while preserving existing result IDs.
for(const mission of RE.missions){
 const o=D.objects.find(x=>x.objectId===mission.objectId),action='research:'+mission.id;
 index.push({id:'lab-'+action,kind:'lab',title:'自由研究：'+mission.title,art:o.objectId,action,context:'自由研究・予想と観察',
  terms:['自由研究 じゆうけんきゅう 研究 けんきゅう 実験 予想 観察 比較 考察 まとめ',o.name,o.reading,aliases[o.objectId],mission.question,mission.focus,mission.hint]});
}
for(const o of D.objects){
 const action='workbook:'+o.objectId,existing=index.find(r=>r.action===action);
 const entry={id:existing?.id||'lab-'+action,kind:'lab',title:o.name+'の観察ノート',art:o.objectId,action,context:'印刷・観察ノート',
  terms:['観察ノート かんさつのーと 観察シート ワークシート プリント ぷりんと 印刷 いんさつ 紙 A4 学習者用 解答 活用ガイド',o.name,o.reading,aliases[o.objectId],o.intro,...(existing?[existing.title,...existing.terms]:[])]};
 if(existing)Object.assign(existing,entry);else index.push(entry);
}
function search(query,kind='all'){
 const q=normalize(query),words=q.split(' ').filter(Boolean);if(!words.length)return [];
 return index.filter(r=>kind==='all'||r.kind===kind).map((r,i)=>{
  const title=normalize(r.title),reading=normalize(r.reading),terms=normalize(r.terms.join(' ')),context=normalize(r.context);const hay=[title,reading,terms,context].join(' ');
  if(!words.every(w=>hay.includes(w)))return null;
  // The all-results view only includes parts matching a part name; the explicit
  // part filter also permits searches by function or the parent exhibit.
  if(r.kind==='part'&&kind==='all'&&!words.some(w=>title.includes(w)||reading.includes(w)))return null;
  const score=(title===q||reading===q?1000:title.startsWith(q)||reading.startsWith(q)?300:title.includes(q)||reading.includes(q)?180:0)+words.reduce((s,w)=>s+(title.includes(w)||reading.includes(w)?30:terms.includes(w)?10:1),0)+(normalize(r.aliases).split(' ').includes(q)?240:0)+(r.kind==='exhibit'?3:r.kind==='lab'?2:0);
  return {r,i,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.r);
}
const api={index,topics,search,normalize};if(typeof module==='object')module.exports=api;else g.QUICKSEARCH=api;
})(globalThis);
