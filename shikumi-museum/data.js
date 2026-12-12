(function(g){
'use strict';
const date='2026-12-09';
const src=(title,url)=>({title,url,checkedAt:date,rights:'事実参照のみ。原図・原文を転載しない。'});
const part=(partId,name,reading,material,role,detail)=>({partId,name,reading,material,function:role,detail});
const item=(o)=>({...o,schemaVersion:1,version:1,reviewStatus:'source-checked-draft',diagramType:'conceptual',assetStatus:'draft-exterior-only',assemblyOrder:null,source:o.sources,connection:o.parts.slice(1).map((p,i)=>({from:o.parts[i].partId,to:p.partId,kind:'related-in-exhibit-not-physical-joint'})),motionState:o.model||'static-functional-flow',energyOrSignalPath:o.path});
const objects=[
item({objectId:'ballpoint',name:'ボールペン',reading:'ぼーるぺん',shelf:'school',type:'筆記具',material:'金属・樹脂など',intro:'小さなボールが、インクを紙に運ぶ。',question:'どうしてペンを動かすと文字が書けるの？',choices:['小さなボールが回る','紙がインクを作る','ばねがインクを作る'],answer:0,explanation:'ペン先のボールにインクが付き、回ると紙に移る。',detail:'ノック式の一例では、カムによる係止とばねで筆記体を出し入れする。筆記のしくみと出没機構は別。',safety:'先端を人に向けない。分解せず、外から観察しよう。',parts:[part('reservoir','インク収容部','いんくしゅうようぶ','樹脂など','インクをためる','チップにインクを供給する。'),part('tip','チップ','ちっぷ','金属など','ボールを支える','受座がボールを支え、インクが届く。'),part('ball','ボール','ぼーる','硬い金属など','インクを紙に移す','紙との接触で回転し、付着したインクを転写する。')],path:'インク収容部 → チップ → 回転するボール → 紙',sources:[src('日本筆記具工業会：ボールペンのしくみ','https://www.jwima.org/knowledge/types/ballpoint-pen/structure/'),src('J-GLOBAL：ノック式筆記具（構造の一例）','https://jglobal.jst.go.jp/detail?JGLOBAL_ID=200903055781477685')],quiz:{q:'インクを紙に移す部品は？',a:['ボール','ペンの軸','クリップ'],correct:0,reason:'ボールが回転してインクを紙に移す。'}}),
item({objectId:'mechanical-pencil',name:'シャープペンシル',reading:'しゃーぷぺんしる',shelf:'school',type:'筆記具',material:'金属・樹脂など',intro:'芯をつかんで、少しずつ送り出す。',question:'芯が落ちないのはどうして？',choices:['芯をつかむ部品がある','芯が紙にくっつく','空気が芯を作る'],answer:0,explanation:'チャックが芯をつかみ、ノックで送り出す。',detail:'一般的なノック式の一例。チャックリングでチャックの開閉を制御し、芯戻り止めが芯の落下を防ぐ。',safety:'小さな部品や芯を口に入れない。実物を分解しない。',parts:[part('knock','ノックボタン','のっくぼたん','樹脂・金属など','指の力を伝える','押すと内部の機構が動く。'),part('chuck','芯チャック','しんちゃっく','金属など','芯をつかむ','芯を送り出し、書くときに保持する。'),part('ring','チャックリング','ちゃっくりんぐ','金属など','チャックの開閉を制御する','芯をつかむ・離す動きを助ける。'),part('retainer','芯戻り止め','しんもどりどめ','弾性材料など','芯の落下を防ぐ','チャックが開く間、芯を保つ。')],path:'ノック → チャック機構 → 芯の送り出し・保持',sources:[src('日本筆記具工業会：シャープペンシルのしくみ','https://www.jwima.org/knowledge/types/mechanical-pencil/structure/'),src('PILOT：一般的なシャープペンシルの仕組み','https://www.pilot.co.jp/support/sharppen/1120630707626.html')],quiz:{q:'書いているとき、芯を固定する部品は？',a:['消しゴム','芯チャック','クリップ'],correct:1,reason:'芯チャックが芯をつかんで固定する。'}}),
item({objectId:'stapler',name:'ホチキス',reading:'ほちきす',shelf:'school',type:'文房具',material:'金属・樹脂など',intro:'押す力で針を通し、裏で曲げる。',question:'紙の裏側で針が曲がるのはなぜ？',choices:['紙の裏に曲げ台がある','紙が針を溶かす','針は最初から丸い'],answer:0,explanation:'クリンチャの溝に針の先が当たり、曲がって紙をとめる。',detail:'一般的な卓上型の一例。ばねが針を送り、ドライバが針を押し下げる。クリンチャが針を曲げる。',safety:'針の出口に指を入れない。実物の分解や針を使った実験はしない。',parts:[part('handle','ハンドル','はんどる','樹脂・金属など','手の力を受ける','ハンドルの動きがドライバに伝わる。'),part('driver','ドライバ','どらいば','金属','針を押し下げる','先頭の針を紙へ押す。'),part('staple','針','はり','金属','紙をとめる','紙を通った先端が曲がる。'),part('clincher','クリンチャ','くりんちゃ','金属','針を曲げる','溝の形に沿って針が曲がる。')],path:'手の力 → ハンドル → ドライバ → 針 → 曲げ台',sources:[src('マックス：ホッチキスの仕組み','https://www.max-ltd.co.jp/about/company/irc_page/202504170905034245.html')],quiz:{q:'針を曲げる部品は？',a:['ハンドル','クリンチャ','マガジン'],correct:1,reason:'曲げ台の溝で針の先が曲がる。'}}),
item({objectId:'zipper',name:'ファスナー',reading:'ふぁすなー',shelf:'home',type:'開閉具',material:'布・金属・樹脂など',intro:'左右の歯が、かみ合ったり離れたりする。',question:'引き手を動かすと歯がそろうのはなぜ？',choices:['内部の通路が歯を導く','歯が磁石だから','布が溶けるから'],answer:0,explanation:'スライダーの分岐した通路が、左右の歯を合わせたり離したりする。',detail:'エレメント、スライダー、テープが主要部品。金属歯・コイル等で形や材質は異なる。',safety:'指や皮膚をはさまない。無理に引っ張らない。',parts:[part('slider','スライダー','すらいだー','金属・樹脂など','左右の歯を導く','内部のY字状の通路が開閉を助ける。'),part('elements','エレメント','えれめんと','金属・樹脂など','かみ合って閉じる','左右の歯が互いを支える。'),part('tape','テープ','てーぷ','繊維など','歯を取り付ける','服や袋の開口部に沿って歯を保持する。')],path:'手の力 → スライダー → 左右の歯のかみ合わせ',sources:[src('YKK：ファスナーの仕組み','https://www.ykk.com/ykk/tech/01.html')],quiz:{q:'左右の歯を合わせたり離したりする部品は？',a:['テープ','スライダー','糸'],correct:1,reason:'スライダー内部の通路が歯を導く。'}}),
item({objectId:'bicycle',name:'自転車の伝動',reading:'じてんしゃのでんどう',shelf:'town',type:'動力伝達',material:'金属など',intro:'ペダルの回転をチェーンで後ろへ伝える。',question:'前の歯車が後ろの2倍の歯数なら、前が1回転すると後ろは？',choices:['2回転','1回転','半回転'],answer:0,explanation:'前の歯数を後ろの歯数で割ると、後ろの回転数が分かる。',detail:'チェーンが滑らない理想モデル。後輪と後ろギアが駆動方向で一体のときの回転関係。実走速度・抵抗・効率・惰性走行は扱わない。',safety:'実物の動くチェーンや歯車に手を近づけない。',model:'gear',parts:[part('front','前の歯車','まえのはぐるま','金属など','ペダルの回転を受ける','前歯車が1回転すると、その歯数分チェーンを送る。'),part('chain','チェーン','ちぇーん','金属など','回転を伝える','歯車と噛み合って移動する。'),part('rear','後ろの歯車','うしろのはぐるま','金属など','チェーンから回転を受ける','後ろの歯数によって回転数が変わる。')],path:'ペダル → 前の歯車 → チェーン → 後ろの歯車',sources:[src('CYCLE i：自転車のギア比','https://cycle-i.jp/column/bicycle-gear-ratio/'),src('E-計算！：歯数と回転の計算','https://e-keisan.com/sports/gear.html')],quiz:{q:'前40歯・後20歯。前を1回転すると後ろは？',a:['半回転','1回転','2回転'],correct:2,reason:'40 ÷ 20 = 2。チェーンが滑らない理想モデルでは後ろは2回転。'}}),
item({objectId:'hand-pump',name:'手動ポンプ',reading:'しゅどうぽんぷ',shelf:'home',type:'空気の移動',material:'金属・樹脂・ゴムなど',intro:'空気を取り込み、押し縮めて送り出す。',question:'空気を一方向へ送るために必要なものは？',choices:['逆流を防ぐ弁','穴のない棒','紙'],answer:0,explanation:'弁が空気の逆流を防ぐ。押すときは圧力が高まってから出口が開く。',detail:'単動式の概念モデル。吸入口からの取り込み、閉じた空気の圧縮、送り先の圧力を超えた後の排出を分ける。漏れ・温度変化・実測圧力は扱わない。',safety:'実物を分解したり、出口を塞いだり、過圧にしたりしない。',model:'pump',parts:[part('piston','ピストン','ぴすとん','金属・樹脂・弾性材料など','空気の部屋の大きさを変える','引くと部屋が広がり、押すと狭くなる。'),part('inlet','吸入口の弁','すいこみぐちのべん','弾性材料など','空気を取り込む','吸う向きに開き、押すと閉じる。'),part('cylinder','シリンダー','しりんだー','金属など','空気をためる部屋','ピストンが内部を移動する。'),part('outlet','出口の逆止弁','でぐちのぎゃくしべん','金属・弾性材料など','空気を送り逆流を防ぐ','部屋の圧力が送り先を上回ると開く。')],path:'外の空気 → 吸入口 → シリンダー → 出口の弁 → 送り先',sources:[src('University of Virginia：圧力と手動ポンプ','https://galileo.phys.virginia.edu/classes/581/Hydrostatics.html'),src('自転車探検！：空気入れ','https://jitetan.com/kukiire.html')],quiz:{q:'ポンプを押しても、すぐ出口の弁が開かないのは？',a:['空気がなくなるため','送り先より圧力が高くなる必要があるため','ハンドルが重いため'],correct:1,reason:'内部の圧力が送り先を上回ってから空気が流れる。'}})
];

const added=[
{objectId:'umbrella',name:'傘',reading:'かさ',shelf:'home',type:'リンク機構',material:'繊維・金属・樹脂など',intro:'短い骨が長い骨を押し広げる。',question:'傘の布が広がるのはなぜ？',choices:['受骨が親骨を押し広げる','布が自分で膨らむ','中棒が横に伸びる'],answer:0,explanation:'下ろくろが中棒に沿って動くと、受骨が親骨を支えて広げる。',detail:'手開きの長傘の概念例。親骨と受骨は関節で結ばれ、上ろくろは固定、下ろくろは移動する。折りたたみ傘や自動開閉機構は扱わない。',safety:'骨やろくろで指をはさまない。人の近くで開かない。分解・修理はしない。',parts:[part('runner','下ろくろ','したろくろ','樹脂・金属など','中棒に沿って動く','受骨の内側の端をまとめ、開閉を助ける。'),part('stretcher','受骨','うけぼね','金属・繊維強化樹脂など','親骨を支える','下ろくろと親骨をつなぐ。'),part('rib','親骨','おやぼね','金属・繊維強化樹脂など','生地を支える','上ろくろを起点に開閉する。'),part('shaft','中棒','なかぼう','金属など','中心の軸になる','上ろくろと持ち手を支え、下ろくろを導く。')],path:'手の力 → 下ろくろ → 受骨 → 親骨・生地',sources:[src('東京都洋傘協同組合：傘の部品解説','https://tokyo-umbrella.or.jp/umbrella/parts.php'),src('日本洋傘振興協議会：教えて傘のギモン 骨編','https://www.jupa.gr.jp/column/uq-bone/')],quiz:{q:'親骨を下から支える骨は？',a:['中棒','受骨','持ち手'],correct:1,reason:'受骨が下ろくろと親骨をつなぎ、親骨を支える。'}},
{objectId:'scissors',name:'ハサミ',reading:'はさみ',shelf:'school',type:'てこ',material:'金属・樹脂など',intro:'支点のまわりで2枚の刃が動く。',question:'同じ力で切るなら、刃先と刃の根元ではどちらが力を伝えやすい？',choices:['支点に近い根元','支点から遠い刃先','いつでも同じ'],answer:0,explanation:'支点に近い作用点ほど、同じ力点のモーメントから大きな力を得やすい。',detail:'一般的な洋ばさみは第一種てこを組み合わせた道具。支点から力の作用線までの垂直距離でモーメントを考える。刃の角度・摩擦・材料の切れやすさはこの模式図では計算しない。',safety:'刃に触れず、人に向けない。硬いものを切る実験や分解はしない。',parts:[part('grip','持ち手','もちて','樹脂・金属など','手の力を受ける','力点となる部分。'),part('pivot','支点のねじ','してんのねじ','金属','2枚の刃の回転を支える','2枚の刃はこの軸のまわりを動く。'),part('blade','刃','は','金属','物に力を加えて切る','切る位置が作用点となる。')],path:'手の力 → 持ち手（力点） → 支点まわりの回転 → 刃（作用点）',sources:[src('日本科学未来館：理にかなったものは美しい','https://blog.miraikan.jst.go.jp/articles/20260312post-603.html'),src('名古屋市科学館：てこ','https://www.ncsm.city.nagoya.jp/cgi-bin/visit/exhibition_guide/exhibit.cgi?id=S309&key=%E3%81%95&keyword=%E4%BD%9C%E7%94%A8%E7%82%B9')],quiz:{q:'一般的な洋ばさみの支点はどこ？',a:['持ち手の端','刃の先端','2枚の刃の回転軸'],correct:2,reason:'中央のねじ付近の軸が支点。'}},
{objectId:'music-box',name:'オルゴール',reading:'おるごーる',shelf:'home',type:'振動と音',material:'金属・木材など',intro:'筒のピンが金属の櫛歯を弾いて音を出す。',question:'ゼンマイ式のオルゴールで音を生むのは？',choices:['櫛歯の振動','箱の色','筒の重さだけ'],answer:0,explanation:'回る筒の突起が櫛歯を弾き、櫛歯が振動する。',detail:'シリンダー型のゼンマイ式を一般化した例。ピンの配置が弾く歯と時刻を決める。ガバナーは回転速度の調整を担う。振動の周波数・実際の楽曲は再現しない。',safety:'動く機構に指を入れない。ゼンマイの取り外しや分解はしない。',parts:[part('spring','ゼンマイ','ぜんまい','金属','回転に必要なエネルギーを蓄える','ほどけると機構を動かす。'),part('drum','シリンダー','しりんだー','金属','ピンで櫛歯を弾く','回転してピンの並び順に音を生じさせる。'),part('comb','櫛歯（振動板）','くしば','金属','振動して音を出す','歯ごとに音の高さが異なる。'),part('governor','調整機構','ちょうせいきこう','金属・樹脂など','回転速度を調整する','ゼンマイの力で急に回りすぎないようにする。')],path:'ゼンマイ → シリンダーの回転 → ピン → 櫛歯の振動 → 音',sources:[src('ニデックインスツルメンツ：オルゴールムーブメント','https://www.nidec-instruments.com/og/jp/movement.shtml'),src('民音音楽博物館：自動演奏楽器','https://museum.min-on.or.jp/exhibition/instruments/')],quiz:{q:'ピンが弾くと振動して音を出す部品は？',a:['櫛歯','外箱のふた','取っ手'],correct:0,reason:'金属の櫛歯が弾かれて振動し、音を出す。'}},
{objectId:'fan',name:'扇風機',reading:'せんぷうき',shelf:'home',type:'エネルギー変換',material:'金属・樹脂など',intro:'モーターの回転で羽根が空気を送る。',question:'羽根のある扇風機は何を動かして風を起こす？',choices:['モーターで羽根を回す','電気が直接風になる','ガードが回る'],answer:0,explanation:'モーターが羽根を回し、羽根が空気に力を加えて流れをつくる。',detail:'一般的な羽根付き送風機の概念図。羽根の角度・回転速度・形状などで風量が変わる。実測風速、電気回路や首振り機構は扱わない。',safety:'ガードを外さない。隙間に指や物を入れない。電源につながる機器は分解しない。',parts:[part('motor','モーター','もーたー','金属・磁性材料など','電気のエネルギーを回転に変える','軸を通じて羽根を回す。'),part('blades','羽根','はね','樹脂など','空気に力を加える','回転して空気を送り出す。'),part('guard','ガード','がーど','金属・樹脂など','回転部分への接触を減らす','羽根を囲う保護部品。隙間に指を入れない。')],path:'電気のエネルギー → モーター → 羽根の回転 → 空気の流れ',sources:[src('日本大百科全書：扇風機（コトバンク）','https://kotobank.jp/word/%E6%89%87%E9%A2%A8%E6%A9%9F-88902'),src('ウェザーニュース：羽根のない扇風機の送風の仕組み（メーカー取材、モーター・羽根の原理）','https://weathernews.jp/s/topics/201808/120235/')],quiz:{q:'羽根を回す役割を持つ部品は？',a:['ガード','モーター','台座'],correct:1,reason:'モーターの回転が羽根に伝わる。'}},
{objectId:'camera',name:'カメラの光学系',reading:'かめらのこうがくけい',shelf:'town',type:'光と信号',material:'光学ガラス・金属・半導体など',intro:'光を集めて像をつくり、信号として記録する。',question:'デジタルカメラで光を電気信号に変えるのは？',choices:['イメージセンサー','持ち手','ストラップ'],answer:0,explanation:'レンズがつくる像をイメージセンサーが受け、光を電気信号に変える。',detail:'レンズ付きデジタルカメラの一般化モデル。1枚の凸レンズの近軸光線で1点からの光の集まり方を模式表示。実機は複数レンズや絞り、画像処理などを用いる。',safety:'太陽・レーザーをレンズ越しに直接見ない。集光実験や機器の分解はしない。',parts:[part('lens','レンズ','れんず','光学ガラス・樹脂など','光を集めて像をつくる','被写体から来た光を屈折させる。'),part('sensor','イメージセンサー','いめーじせんさー','半導体など','光を電気信号に変える','レンズによってできた像を受け取る。'),part('processor','画像処理部','がぞうしょりぶ','半導体など','信号を画像データにする','センサーから届く情報を処理する。')],path:'被写体からの光 → レンズ → イメージセンサー → 画像処理 → 画像データ',sources:[src('キヤノン サイエンスラボ：カメラのしくみ','https://global.canon/ja/technology/kids/mystery/m_03_03.html'),src('キヤノン：ミラーレスカメラ','https://global.canon/ja/technology/canon-tech/tech/mcamera/')],quiz:{q:'レンズが果たす主な働きは？',a:['光を集めて像をつくる','電池を充電する','音を記録する'],correct:0,reason:'レンズは被写体からの光を曲げて像をつくる。'}},
{objectId:'refrigerator',name:'冷蔵庫の冷媒循環',reading:'れいぞうこのれいばいじゅんかん',shelf:'home',type:'熱の移動',material:'金属・樹脂・断熱材など',intro:'冷媒を循環させて熱を庫内から外へ運ぶ。',question:'冷蔵庫は庫内から取り出した熱をどこへ運ぶ？',choices:['冷蔵庫の外へ','どこにも行かず消える','冷媒の中に永久に蓄える'],answer:0,explanation:'電気を使って冷媒を循環させ、庫内から受け取った熱を外へ放出する。',detail:'一般的な蒸気圧縮式の概念モデル。圧縮、凝縮、減圧、蒸発の4工程。減圧後は液体と気体が混ざる場合がある。温度・圧力・冷媒量・実際の配管配置は再現しない。',safety:'通電部や冷媒配管に触れない。分解、穴あけ、冷媒の取り扱いはしない。異常時は大人・専門業者へ。',parts:[part('compressor','圧縮機','あっしゅくき','金属など','気体の冷媒を圧縮する','冷媒の圧力と温度を高める。'),part('condenser','凝縮器','ぎょうしゅくき','金属など','庫外へ熱を放出する','冷媒が液体へ変わる過程で熱を外へ出す。'),part('restriction','減圧部','げんあつぶ','金属など','冷媒の圧力を下げる','毛細管などを用いる方式がある。'),part('evaporator','蒸発器','じょうはつき','金属など','庫内側から熱を受け取る','冷媒が蒸発して周囲の熱を吸収する。')],path:'圧縮機 → 凝縮器 → 減圧部 → 蒸発器 → 圧縮機（循環）',sources:[src('東芝ライフスタイル：冷蔵庫が冷えるしくみ','https://faq-toshiba-lifestyle.dga.jp/answer.html?category=117&id=96&page=1')],quiz:{q:'庫内側から熱を受け取るのは？',a:['圧縮機','蒸発器','持ち手'],correct:1,reason:'蒸発器で冷媒が蒸発する際、庫内側から熱を受け取る。'}}
];
for(const o of added)objects.push({...item(o),assetStatus:'draft-exterior-only',assetNote:o.objectId==='music-box'?'外観は手回し式の例。学習モデルはゼンマイ式。':o.objectId==='camera'?'外観は一眼レフ風の例。内部は単レンズの概念モデル。':''});


// Factory exhibits: generalized mechanisms, not instructions for real machinery.
const factory=[
{objectId:'spur-gears',name:'かみ合う歯車',reading:'かみあうはぐるま',shelf:'factory',type:'動力伝達',material:'金属・樹脂など',intro:'歯がかみ合うと回転の向きや速さが変わる。',question:'外歯車を2枚直接かみ合わせると、回転の向きは？',choices:['反対になる','同じになる','必ず止まる'],answer:0,explanation:'接する歯の動きにより、外歯車2枚の回転方向は逆になる。',detail:'同じ歯の大きさの外歯車を直接かみ合わせる理想モデル。入力12歯、出力24歯なら出力回転数は入力の半分で向きは逆。歯形、遊び、摩擦、実機の強度は再現しない。',safety:'動く歯車に手や服を近づけない。実物の分解・修理はしない。',parts:[part('driver-gear','入力歯車','にゅうりょくはぐるま','金属・樹脂など','回転を受ける','動力源からの回転を歯に伝える。'),part('driven-gear','出力歯車','しゅつりょくはぐるま','金属・樹脂など','逆向きに回転する','直接かみ合う外歯車から回転を受け取る。'),part('shaft','軸','じく','金属など','回転を次へ伝える','歯車と一体で回り、次の機構へ動きを伝える。')],path:'入力軸 → 入力歯車 → 出力歯車 → 出力軸',sources:[src('University of Massachusetts Amherst: Gears for Motors','https://make.cs.umass.edu/uc/gears.html')],quiz:{q:'12歯の入力歯車を1回転。24歯の出力歯車は？',a:['逆向きに半回転','同じ向きに2回転','同じ向きに1回転'],correct:0,reason:'12 ÷ 24 = 0.5。直接かみ合う外歯車は反対向きに回る。'}},
{objectId:'pulley-system',name:'滑車で持ち上げる',reading:'かっしゃでもちあげる',shelf:'factory',type:'力の伝達',material:'金属・樹脂・繊維など',intro:'ロープと滑車で、力の向きや大きさを変える。',question:'動滑車を2本のロープ部分で支える理想モデルでは、荷物を持ち上げる力は？',choices:['荷物の重さの半分','荷物の重さの2倍','必ずゼロ'],answer:0,explanation:'2本のロープ部分が荷物を支えるので、理想的には必要な力は半分になる。',detail:'摩擦・滑車とロープの質量を無視する理想モデル。定滑車は力の向きを変える。動滑車を2本で支える場合、荷物を10 cm上げるにはロープを20 cm引く。実機の安全荷重を示さない。',safety:'実物の分解や重量物を吊るす実験はしない。吊られた物の下に入らない。',parts:[part('fixed','定滑車','ていかっしゃ','金属・樹脂など','力の向きを変える','固定された軸を中心に回り、ロープを導く。'),part('moving','動滑車','どうかっしゃ','金属・樹脂など','荷物とともに動く','荷物を支えるロープ部分を2本にする構成の例。'),part('rope','ロープ','ろーぷ','繊維など','張力を伝える','理想モデルでは各部分に同じ大きさの張力が働く。')],path:'引く力 → ロープ → 滑車 → 荷物',sources:[src('OpenStax Physics: Simple Machines','https://openstax.org/books/physics/pages/9-3-simple-machines')],quiz:{q:'2本で支える動滑車で荷物を10 cm上げるには、理想的にはロープを何cm引く？',a:['5 cm','10 cm','20 cm'],correct:2,reason:'力を半分にする代わり、ロープを2倍の距離だけ引く。'}},
{objectId:'hydraulic',name:'油圧のしくみ',reading:'ゆあつのしくみ',shelf:'factory',type:'力の伝達',material:'金属・液体・シール材など',intro:'液体を通じて圧力を伝え、力を変える。',question:'同じ圧力が2倍の面積のピストンに働くと、力は？',choices:['2倍','半分','変わらない'],answer:0,explanation:'力は圧力×面積なので、同じ圧力なら面積が2倍で力も2倍。',detail:'高さによる圧力差、摩擦、漏れ、液体の圧縮を無視した理想モデル。入力面積1、出力面積4なら、出力の力は4倍、移動距離は1/4。実際の油圧装置の圧力や寸法、安全性は示さない。',safety:'実物の分解や加圧実験はしない。油圧配管や装置には触れず、異常時は大人・専門家へ。',parts:[part('input-piston','入力ピストン','にゅうりょくぴすとん','金属など','力を液体に伝える','押す力を面積で割った圧力を生じさせる。'),part('fluid','液体','えきたい','作動液など','圧力を伝える','閉じた液体に加えた圧力変化が伝わる。'),part('output-piston','出力ピストン','しゅつりょくぴすとん','金属など','圧力を力に変える','同じ圧力でも面積が大きいと力が大きい。')],path:'入力ピストン → 液体の圧力 → 出力ピストン',sources:[src('OpenStax College Physics: Pascal’s Principle','https://openstax.org/books/college-physics/pages/11-5-pascals-principle')],quiz:{q:'出力の面積が入力の4倍。理想的な出力の移動距離は？',a:['4倍','1/4','同じ'],correct:1,reason:'液体の体積が変わらないとすると、面積×移動距離が等しくなる。'}}
];
for(const o of factory)objects.push({...item(o),assetStatus:'not-produced',assetNote:'外観イラスト準備中。数値に基づく学習用模式図で観察。'});

// Reused and adapted from Kou-no1/denki-no-hoshi electricity-book.js (v0.6.1).
const denkiBook={...src('でんきのほし：電気のしくみ図鑑（共通教材・v0.6.1）','https://github.com/Kou-no1/denki-no-hoshi/blob/main/electricity-book.js'),checkedAt:'2026-12-10'};
const denkiExp={...src('でんきのほし：仮想実験のモデル','https://github.com/Kou-no1/denki-no-hoshi/blob/main/experiments.js'),checkedAt:'2026-12-10',rights:'同一制作プロジェクト内の数式・数値モデルを再利用。図版・説明文は転載しない。'};
const electric=[
{objectId:'motor',name:'モーター',reading:'もーたー',shelf:'factory',type:'電気から運動',material:'銅・磁性材料・金属など',intro:'電気エネルギーを回転運動に変える。',question:'単純な直流モーターで磁界を同じにして電流を逆にすると？',choices:['回転方向が逆になる','必ず止まる','磁石がなくなる'],answer:0,explanation:'磁界と電流の作用による力の向きが変わる。',detail:'永久磁石を使う単純な直流モーターの機能モデル。整流子やブラシなどの詳細・実際の速度やトルクは省略。全てのモーターが同じ仕組みではない。',safety:'回転部分に指や髪を近づけない。実物の通電・分解はしない。',parts:[part('magnet','磁石','じしゃく','磁性材料','磁界をつくる','コイルの周囲に磁界をつくる。'),part('coil','コイル','こいる','絶縁された銅線など','電流で磁界から力を受ける','磁界内の導線に電流が流れると力を受ける。'),part('shaft','回転軸','かいてんじく','金属など','回転を外へ伝える','羽根や歯車などに回転を伝える。')],path:'電気エネルギー → 磁界と電流の作用 → 回転軸 → 運動',sources:[denkiBook],quiz:{q:'回転を外の部品へ伝えるのは？',a:['回転軸','外装の色','空気'],correct:0,reason:'回転軸を通じて回る動きを外へ伝える。'},denkiTopic:'motor',denkiLessons:['4-3','4-4']},
{objectId:'generator',name:'手回し発電機',reading:'てまわしはつでんき',shelf:'school',type:'運動から電気',material:'磁性材料・銅・樹脂など',intro:'回す運動から電気エネルギーを取り出す。',question:'同じ発電機で磁束が変化する速さを上げると、無負荷電圧の目安は？',choices:['大きくなる','必ずゼロになる','変化しない'],answer:0,explanation:'磁束の変化が速いほど誘導起電力が大きくなる理想モデル。',detail:'でんきのほしと同じ、60回/分で1Vと仮定した無負荷電圧の比例モデル。実機の電圧・負荷・整流・効率を再現しない。',safety:'実機の定格を超えて回さない。外部電源につながない。分解しない。',parts:[part('handle','ハンドル','はんどる','金属・樹脂など','回転運動を入力する','手の力を回転として伝える。'),part('magnet-coil','磁石とコイル','じしゃくとこいる','磁性材料・銅線など','磁束を変化させ電圧を生む','磁石とコイルの相対的な動きが誘導起電力を生む。'),part('terminals','端子','たんし','金属','電圧を外へ取り出す','外部回路との接点。')],path:'手の運動 → 磁束の変化 → 誘導起電力 → 端子',sources:[denkiBook,denkiExp],quiz:{q:'手回し発電機のエネルギー変換は？',a:['光→音','電気→運動','運動→電気'],correct:2,reason:'手で回す運動から電気エネルギーを取り出す。'},denkiTopic:'generator',denkiLessons:['6-1','m-8']},
{objectId:'electromagnet',name:'電磁石',reading:'でんじしゃく',shelf:'school',type:'電気と磁力',material:'銅・鉄・絶縁材など',intro:'電流を流したコイルで磁界をつくる。',question:'同じコイルで電流の向きを逆にすると？',choices:['N極とS極が入れ替わる','両方ともN極になる','必ず磁力が消える'],answer:0,explanation:'コイルの巻き方が同じなら電流の向きと磁界の向きが対応する。',detail:'同じ電流0.5Aのとき巻き数×電流を磁力の相対的な目安とする、でんきのほしの簡略モデル。鉄心・距離・磁気飽和などは省略。電流を切っても残留磁化がある場合がある。',safety:'実物の長時間通電・過電流・家庭用電源の使用はしない。',parts:[part('coil','コイル','こいる','絶縁された銅線','電流で磁界をつくる','導線を巻いた部分。'),part('core','鉄心','てっしん','鉄など','磁界を強める','磁化されてコイルの磁界を強める。'),part('poles','磁極','じきょく','鉄心の端など','磁界の向きを示す','巻き方と電流の向きに応じてN極・S極になる。')],path:'電流 → コイルの磁界 → 鉄心の磁化 → 磁力',sources:[denkiBook,denkiExp],quiz:{q:'同じ形・電流でコイルの巻き数を増やすと？',a:['一般に磁界が強くなる','磁界は必ず消える','必ず反対向きになる'],correct:0,reason:'条件を一定にした場合、巻き数×電流が磁界の目安になる。'},denkiTopic:'electromagnet',denkiLessons:['5-1','5-2','5-3']},
{objectId:'switch',name:'スイッチ',reading:'すいっち',shelf:'school',type:'電気の通り道',material:'金属・樹脂など',intro:'電気の通り道をつないだり切ったりする。',question:'ほかに通り道がない回路でスイッチを開くと？',choices:['電流がほぼ流れなくなる','必ず電流が2倍になる','電池になる'],answer:0,explanation:'回路が切れるため、定常的な電流が流れる経路がなくなる。',detail:'機械的な接点を持つ単極スイッチの一般化した概念モデル。電子式スイッチや接点の過渡現象は扱わない。閉じた接点だけでなく回路全体がつながる必要がある。',safety:'コンセント・家庭用配線・壊れた器具を実際に操作したり分解したりしない。',parts:[part('contact','接点','せってん','金属','電気の経路をつなぐ','二つの接点が触れると電流の通り道ができる。'),part('lever','操作部','そうさぶ','樹脂・金属など','接点を動かす','人の操作を接点の開閉に伝える。'),part('insulator','絶縁部','ぜつえんぶ','樹脂など','触れる部分を保護する','電気を通しにくい材料で必要な部分を隔てる。')],path:'手の操作 → 接点の開閉 → 回路の通り道の変化',sources:[denkiBook],quiz:{q:'スイッチの接点を閉じると？',a:['接点がつながる','電池が増える','電線が消える'],correct:0,reason:'接点が触れて電流の経路ができる。'},denkiTopic:'switch',denkiLessons:['3-3']}
];
for(const o of electric)objects.push({...item(o),assetStatus:'not-produced',assetNote:'でんきのほしの共通教材を再編集。個別外観・断面原画は準備中。'});

const mext='https://www.mext.go.jp/a_menu/shotou/new-cs/1384661.htm?nt=1';
const units=[{id:'intro',gradeBands:['pre','1','2','3','5','adult'],unitTitle:'身近な道具の観察',childTitle:'いつも使う道具のひみつ',learningGoal:'外からは見えない部品の働きを考える',contentIds:['ballpoint','mechanical-pencil','zipper','stapler','umbrella','scissors'],alignmentStatus:'recommended'}, {id:'air',gradeBands:['4'],unitTitle:'空気と水の性質（関連・発展）',childTitle:'空気を押すとどうなる？',learningGoal:'閉じた空気を圧縮できることとポンプの働きを結びつける',contentIds:['hand-pump'],alignmentStatus:'recommended',curriculumRef:'小4理科 A(1) 空気と水の性質',sourceUrl:mext,checkedAt:date}, {id:'lever',gradeBands:['6'],unitTitle:'てこの規則性（関連・発展）',childTitle:'押す力はどう伝わる？',learningGoal:'道具の力の伝わり方を観察する（てこの定量実験ではない）',contentIds:['stapler','scissors'],alignmentStatus:'recommended',curriculumRef:'小6理科 A(3) てこの規則性',sourceUrl:'https://www.mext.go.jp/a_menu/shotou/zyouhou/mext_00006.html',checkedAt:date}, {id:'drive',gradeBands:['j1','j2','j3','high','adult'],unitTitle:'動力・エネルギーの伝達（関連・発展）',childTitle:'回転や空気の力を伝える',learningGoal:'歯数と回転数の関係、空気の移動を説明する',contentIds:['bicycle','hand-pump'],alignmentStatus:'recommended',curriculumRef:'中学校技術分野 C エネルギー変換の技術（学年固定ではない）',sourceUrl:mext,checkedAt:date}];
units.push({id:'light-sound',gradeBands:['3','j1','j2','j3','high','adult'],unitTitle:'光・音のしくみ（関連・発展）',childTitle:'光を集める・振動で音を出す',learningGoal:'光の経路と音を出す部品を観察する',contentIds:['camera','music-box'],alignmentStatus:'recommended'}, {id:'energy',gradeBands:['5','6','j1','j2','j3','high','adult'],unitTitle:'エネルギーと熱（発展）',childTitle:'電気で風を送り、熱を運ぶ',learningGoal:'身近な家電がエネルギーを変換して利用するしくみを説明する',contentIds:['fan','refrigerator'],alignmentStatus:'recommended'});
units.push({id:'factory-mechanisms',gradeBands:['6','j1','j2','j3','high','adult'],unitTitle:'機械の力と動き（関連・発展）',childTitle:'機械が力や回転を変えるしくみ',learningGoal:'歯車・滑車・油圧で力や動きの関係を説明する',contentIds:['spur-gears','pulley-system','hydraulic'],alignmentStatus:'recommended'});
for(const [id,gradeBands,childTitle,contentIds] of [['electric-path',['3','adult'],'電気の通り道を開閉する',['switch']],['electric-motion',['4','j2','adult'],'電気で回転をつくる',['motor']],['electric-magnet',['5','j2','adult'],'電気で磁力をつくる',['electromagnet']],['electric-generation',['6','j2','j3','high','adult'],'回して電気をつくる',['generator']]])units.push({id,gradeBands,unitTitle:'電気と機械（関連・発展）',childTitle,learningGoal:'部品の役割とエネルギー変換を観察する',contentIds,alignmentStatus:'recommended',sourceUrl:denkiBook.url});
// Appliance exhibits: independent educational text, verified references and common functional mechanisms.
const appliances=[
 {
  "objectId": "vacuum",
  "name": "掃除機",
  "reading": "そうじき",
  "shelf": "home",
  "type": "吸引と集じん",
  "material": "金属・樹脂・繊維など",
  "intro": "空気の流れでごみを運び、途中で分ける。",
  "question": "掃除機がごみを吸い込むきっかけは？",
  "choices": [
   "ファンが圧力差をつくる",
   "ごみが磁石になる",
   "フィルターが空気を作る"
  ],
  "answer": 0,
  "explanation": "ファンが空気を動かし、外との圧力差で空気とごみが入る。",
  "detail": "紙パック式の概念例。ファンの前に集じん部を置く例を扱う。空気はろ過されて排出される。風量・圧力・実機性能は計算しない。",
  "safety": "運転中に吸込口や内部に手や髪を近づけない。実物は分解しない。",
  "parts": [
   {
    "partId": "inlet",
    "name": "吸込口",
    "reading": "すいこみぐち",
    "material": "樹脂など",
    "function": "ごみを空気の流れに導く",
    "detail": "床のごみが空気と一緒に入る。"
   },
   {
    "partId": "filter",
    "name": "紙パック・フィルター",
    "reading": "かみぱっく・ふぃるたー",
    "material": "繊維など",
    "function": "ごみを空気から分ける",
    "detail": "空気は通り、粒子の多くはここに残る。"
   },
   {
    "partId": "fan",
    "name": "ファン",
    "reading": "ふぁん",
    "material": "樹脂・金属など",
    "function": "空気に力を加え流れをつくる",
    "detail": "モーターの回転で圧力差をつくる。"
   },
   {
    "partId": "motor",
    "name": "モーター",
    "reading": "もーたー",
    "material": "銅・磁性材料など",
    "function": "ファンを回す",
    "detail": "電気エネルギーを回転運動に変える。"
   }
  ],
  "path": "空気とごみ → 吸込口 → 集じん・ろ過 → ファン → 排気（ごみは集じん部に残る）",
  "sources": [
   {
    "title": "東芝ライフスタイル：クリーナーの構造と吸い込むしくみ",
    "url": "https://faq-toshiba-lifestyle.dga.jp/faq_detail.html?category=123&id=424&page=1",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "ごみを分けて残す部品は？",
   "a": [
    "ファン",
    "紙パック・フィルター",
    "コード"
   ],
   "correct": 1,
   "reason": "ろ過により粒子の多くが集じん部に残る。"
  },
  "relatedExhibits": [
   "motor",
   "fan"
  ]
 },
 {
  "objectId": "hair-dryer",
  "name": "ドライヤー",
  "reading": "どらいやー",
  "shelf": "home",
  "type": "送風と加熱",
  "material": "樹脂・金属・絶縁材など",
  "intro": "空気を送り、必要に応じて温める。",
  "question": "温風の熱を主につくる部品は？",
  "choices": [
   "ヒーター",
   "持ち手",
   "ファンだけ"
  ],
  "answer": 0,
  "explanation": "ヒーターから空気へ熱が移る。",
  "detail": "一般的な送風・抵抗加熱式の概念例。冷風はヒーターを切った送風状態、温風は加熱と送風を同時に行う状態として扱う。実際の配線・温度・制御・安全装置は省略。",
  "safety": "吸込口をふさがない。熱い吹出口、髪の巻き込み、水濡れ、傷んだコードに注意。実物は分解しない。",
  "parts": [
   {
    "partId": "motor",
    "name": "モーター",
    "reading": "もーたー",
    "material": "銅・磁性材料など",
    "function": "ファンを回す",
    "detail": "電気から回転運動をつくる。"
   },
   {
    "partId": "fan",
    "name": "ファン",
    "reading": "ふぁん",
    "material": "樹脂・金属など",
    "function": "空気を送り出す",
    "detail": "吸込口から出口へ空気を流す。"
   },
   {
    "partId": "heater",
    "name": "ヒーター",
    "reading": "ひーたー",
    "material": "抵抗発熱体など",
    "function": "空気を温める",
    "detail": "発熱部から通過する空気へ熱が移る。"
   }
  ],
  "path": "電気 → モーター → ファン → 空気の流れ ／ 電気 → ヒーター → 熱 → 温風",
  "sources": [
   {
    "title": "国民生活センター：ヘアドライヤーの構造・安全（資料2ページ）",
    "url": "https://www.kokusen.go.jp/pdf/n-20161208_1.pdf#page=2",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "冷風と温風を分ける要素は？",
   "a": [
    "持ち手の長さ",
    "ヒーターによる加熱",
    "外装の色"
   ],
   "correct": 1,
   "reason": "送風だけでも風は出る。加熱すると温風になる。"
  },
  "relatedExhibits": [
   "motor",
   "fan"
  ]
 },
 {
  "objectId": "speaker",
  "name": "スピーカー",
  "reading": "すぴーかー",
  "shelf": "home",
  "type": "電気と音",
  "material": "磁性材料・銅・紙・樹脂など",
  "intro": "電気信号を空気の振動に変える。",
  "question": "空気を振動させる主な部品は？",
  "choices": [
   "振動板",
   "外箱のねじ",
   "端子だけ"
  ],
  "answer": 0,
  "explanation": "ボイスコイルと一緒に振動板が動き、空気を振動させる。",
  "detail": "ダイナミック型コーンスピーカーの概念例。永久磁石の磁界とボイスコイルの電流の作用による力を扱う。動きは誇張し、音量や周波数、実際の磁束分布は再現しない。",
  "safety": "大音量を避ける。磁石や電気部品を取り外さず、実物は分解しない。",
  "parts": [
   {
    "partId": "magnet",
    "name": "永久磁石",
    "reading": "えいきゅうじしゃく",
    "material": "磁性材料",
    "function": "磁界をつくる",
    "detail": "磁気回路内のコイルに力が働くための磁界をつくる。"
   },
   {
    "partId": "coil",
    "name": "ボイスコイル",
    "reading": "ぼいすこいる",
    "material": "銅など",
    "function": "電気信号に応じて力を受ける",
    "detail": "電流の向きや大きさに応じた力を受けて動く。"
   },
   {
    "partId": "cone",
    "name": "振動板",
    "reading": "しんどうばん",
    "material": "紙・樹脂など",
    "function": "空気を振動させる",
    "detail": "コイルに結び付いた板が前後に動き、音波を生む。"
   }
  ],
  "path": "音の電気信号 → ボイスコイル（磁界との作用） → 振動板 → 空気の振動",
  "sources": [
   {
    "title": "北海道科学大学：スピーカーの構造と仕組み",
    "url": "https://www.hus.ac.jp/hokukadai-jiten/detail/63c3d54dfe99aa4969ca9a7d3622750b32f47790-21034/",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "電気信号が変化すると振動板が動くのはなぜ？",
   "a": [
    "磁界内のコイルが力を受ける",
    "紙が電池になる",
    "空気が消える"
   ],
   "correct": 0,
   "reason": "磁界と電流の作用でコイルが動き、振動板も動く。"
  },
  "relatedExhibits": [
   "motor",
   "electromagnet",
   "music-box"
  ]
 },
 {
  "objectId": "washing-machine",
  "name": "ドラム式洗濯機",
  "reading": "どらむしきせんたくき",
  "shelf": "home",
  "type": "回転と水の移動",
  "material": "金属・樹脂・ゴムなど",
  "intro": "衣類と水を動かし、汚れや水分を取り除く。",
  "question": "ドラム式のたたき洗いはどんな動き？",
  "choices": [
   "衣類を持ち上げて落とす",
   "衣類を凍らせる",
   "水を全部蒸発させる"
  ],
  "answer": 0,
  "explanation": "回転するドラムが衣類を持ち上げ、落下させる。",
  "detail": "ドラム式の洗い・すすぎ・脱水を概念化。脱水は高速回転で水が穴を通って外槽へ移る。回転速度や実測値、乾燥方式は扱わない。",
  "safety": "中に入らない。運転中は開けない。実物は分解しない。",
  "parts": [
   {
    "partId": "motor",
    "name": "モーター",
    "reading": "もーたー",
    "material": "銅・磁性材料など",
    "function": "ドラムを回す",
    "detail": "電気エネルギーを回転運動へ変える。"
   },
   {
    "partId": "drum",
    "name": "穴のあるドラム",
    "reading": "あなのあるどらむ",
    "material": "ステンレスなど",
    "function": "衣類を動かし水を通す",
    "detail": "洗いで衣類を動かし、脱水では穴から水が外へ移る。"
   },
   {
    "partId": "supply",
    "name": "給水部",
    "reading": "きゅうすいぶ",
    "material": "樹脂・金属など",
    "function": "必要な水を取り入れる",
    "detail": "洗い・すすぎに水を供給する。"
   },
   {
    "partId": "drain",
    "name": "排水部",
    "reading": "はいすいぶ",
    "material": "樹脂・ゴムなど",
    "function": "使った水を外へ送る",
    "detail": "外槽に集まった水を排出する。"
   }
  ],
  "path": "電気 → モーター → ドラムの回転 ／ 給水 → 衣類と水 → 外槽 → 排水",
  "sources": [
   {
    "title": "パナソニック：ドラム式と縦型の洗浄方式",
    "url": "https://panasonic.jp/wash/select/washing.html",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   },
   {
    "title": "ハイセンス：洗い・すすぎ・脱水の工程",
    "url": "https://service.hisense.co.jp/faq/13270",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "高速回転で衣類から水が移る工程は？",
   "a": [
    "洗い",
    "すすぎ",
    "脱水"
   ],
   "correct": 2,
   "reason": "脱水では衣類に含まれる水が穴を通って外槽へ移る。"
  },
  "relatedExhibits": [
   "motor"
  ]
 },
 {
  "objectId": "rice-cooker",
  "name": "炊飯器",
  "reading": "すいはんき",
  "shelf": "home",
  "type": "加熱と調理",
  "material": "金属・樹脂・絶縁材など",
  "intro": "米と水に熱を伝えてご飯を炊く。",
  "question": "底ヒーター式で内釜を温めるのは？",
  "choices": [
   "底のヒーター",
   "ふたの取っ手",
   "電源ボタンの色"
  ],
  "answer": 0,
  "explanation": "底のヒーターから内釜へ熱を伝える。",
  "detail": "非圧力・直接加熱のマイコン式炊飯器の概念例。加熱、吸水を伴う炊飯、炊き上がりの区別を示す。IH・圧力式、実機温度、加熱制御や調理手順は扱わない。",
  "safety": "蒸気や熱い内釜に触れない。通電機器を分解しない。",
  "parts": [
   {
    "partId": "heater",
    "name": "底ヒーター",
    "reading": "そこひーたー",
    "material": "抵抗発熱体など",
    "function": "内釜に熱を伝える",
    "detail": "電気エネルギーを熱に変える。"
   },
   {
    "partId": "pot",
    "name": "内釜",
    "reading": "うちがま",
    "material": "金属など",
    "function": "米と水を収め熱を伝える",
    "detail": "底から米と水へ熱が移る。"
   },
   {
    "partId": "lid",
    "name": "ふた",
    "reading": "ふた",
    "material": "樹脂・金属など",
    "function": "上部を覆う",
    "detail": "熱や蒸気の逃げ方に関わる。非圧力式でも蒸気の出口はふさがない。"
   }
  ],
  "path": "電気 → 底ヒーター → 内釜 → 米と水（吸水・加熱）",
  "sources": [
   {
    "title": "日本電機工業会：炊飯器の仕組み（直接炊き）",
    "url": "https://www.jema-net.or.jp/living/suihanki/about.html",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "この展示の炊飯器で熱を米と水へ伝える容器は？",
   "a": [
    "内釜",
    "外側のボタン",
    "取っ手"
   ],
   "correct": 0,
   "reason": "底ヒーターの熱は内釜を通って米と水へ移る。"
  },
  "relatedExhibits": [
   "hair-dryer",
   "refrigerator"
  ]
 },
 {
  "objectId": "electric-toothbrush",
  "name": "電動歯ブラシ",
  "reading": "でんどうはぶらし",
  "shelf": "home",
  "type": "電気と往復運動",
  "material": "樹脂・金属・磁性材料など",
  "intro": "電気でブラシの小さな往復運動をつくる。",
  "question": "リニアモーター式の例でブラシを動かすのは？",
  "choices": [
   "駆動部",
   "毛の色",
   "外装の模様"
  ],
  "answer": 0,
  "explanation": "駆動部の往復運動がブラシヘッドに伝わる。",
  "detail": "リニア駆動を使う振動式の一般化した概念図。回転式など別の種類もある。実機の振動数・振幅・歯磨き効果は示さない。",
  "safety": "充電部や本体を分解しない。使用時は製品の説明書に従う。",
  "parts": [
   {
    "partId": "power",
    "name": "電源部",
    "reading": "でんげんぶ",
    "material": "電池・電子部品など",
    "function": "駆動部に電気を供給する",
    "detail": "動作に必要な電気エネルギーを供給する。"
   },
   {
    "partId": "drive",
    "name": "リニア駆動部",
    "reading": "りにあくどうぶ",
    "material": "銅・磁性材料など",
    "function": "往復運動をつくる",
    "detail": "電気の作用で軸方向などの往復運動を生じる。"
   },
   {
    "partId": "head",
    "name": "ブラシヘッド",
    "reading": "ぶらしへっど",
    "material": "樹脂・繊維など",
    "function": "駆動部の動きを伝える",
    "detail": "ブラシの毛が機械的に動く。"
   }
  ],
  "path": "電気 → リニア駆動部 → ブラシヘッドの往復運動",
  "sources": [
   {
    "title": "パナソニック：電動歯ブラシの駆動方式の開発例",
    "url": "https://panasonic.jp/teeth/developer/toothbrush/performance.html",
    "checkedAt": "2026-12-10",
    "rights": "事実参照のみ。原文・原図は転載しない。"
   }
  ],
  "quiz": {
   "q": "すべての電動歯ブラシが同じ駆動方式？",
   "a": [
    "すべて同じ",
    "回転式や振動式などがある",
    "電気は使わない"
   ],
   "correct": 1,
   "reason": "製品によってブラシを動かす方式は異なる。"
  },
  "relatedExhibits": [
   "motor",
   "electromagnet"
  ]
 }
];
const applianceExteriorNotes={"vacuum": "生成外観はサイクロン式の一例。内部モデルは集じん方式を一般化したもの。", "hair-dryer": "生成外観の一例。内部構造・安全機能の実機仕様は製品によって異なる。", "speaker": "生成外観は2ウェイ型の一例。学習モデルはダイナミック型ユニット1個。", "washing-machine": "生成外観はドラム式の一例。実機の構造や制御は機種により異なる。", "rice-cooker": "生成外観の一例。加熱方式・内部構造は外観から特定できない。", "electric-toothbrush": "生成外観の一例。リニア駆動であることを外観から特定できない。"};
for(const o of appliances)objects.push({...item(o),assetStatus:"draft-exterior-only",assetNote:applianceExteriorNotes[o.objectId]});
units.push({id:"appliance-air",gradeBands:["4","6","j1","j2","j3","high","adult"],unitTitle:"家電の空気と熱（関連・発展）",childTitle:"空気を送る・吸う・温める",learningGoal:"空気と熱の経路を部品の役割から説明する",contentIds:["vacuum","hair-dryer","fan"],alignmentStatus:"recommended"},{id:"appliance-motion",gradeBands:["4","5","6","j1","j2","j3","high","adult"],unitTitle:"電気と運動・音（関連・発展）",childTitle:"電気で動かす・音を出す",learningGoal:"電気エネルギーが運動や振動に変わる例を比べる",contentIds:["speaker","washing-machine","electric-toothbrush"],alignmentStatus:"recommended"},{id:"appliance-heat",gradeBands:["5","6","j1","j2","j3","high","adult"],unitTitle:"熱の利用（関連・発展）",childTitle:"熱をつくる・運ぶ",learningGoal:"家電による熱の利用を比べる",contentIds:["rice-cooker","hair-dryer","refrigerator"],alignmentStatus:"recommended"});

const extension=[
{objectId:'pencil-sharpener',name:'手回し鉛筆削り',reading:'てまわしえんぴつけずり',shelf:'school',type:'回転と切削',material:'金属・樹脂など',intro:'回る刃が鉛筆の周りをめぐり、先をとがらせる。',question:'鉛筆の周りを均等に削るには？',choices:['刃が鉛筆の周りを回る','鉛筆を温める','削りかすを押す'],answer:0,explanation:'回転するらせん刃が鉛筆の周りを移動しながら削る。',detail:'手回し式の遊星歯車機構の一例。内歯車に沿って小歯車と刃が自転しながら鉛筆の周りを公転する。刃の寸法・切削量は再現しない。',safety:'刃に指を近づけない。分解や刃の交換を学習のために行わない。',parts:[part('handle','ハンドル','はんどる','金属・樹脂','手の回転を伝える','刃を動かす機構に回転を入力する。'),part('ring-gear','内歯車','うちはぐるま','金属・樹脂など','小歯車の公転と自転を結びつける','固定された内側の歯と小歯車がかみ合う。'),part('cutter','らせん刃','らせんば','金属','鉛筆の表面を削る','回転しながら鉛筆の周りをめぐる。'),part('tray','削りかす受け','けずりかすうけ','樹脂など','削りかすを集める','落ちてきた削りかすをためる。')],path:'手の回転 → ハンドル → 歯車機構 → 刃の自転・公転 → 切削',sources:[{...src('久保田文具：手回し鉛筆削りの構造','https://www.kubobun.com/mame/sharpener.htm'),checkedAt:'2026-12-10'}],quiz:{q:'鉛筆の周囲を回りながら表面を削る部品は？',a:['削りかす受け','らせん刃','外箱'],correct:1,reason:'回るらせん刃が鉛筆の周囲をめぐって削る。'},relatedExhibits:['spur-gears','mechanical-pencil']},
{objectId:'trigger-sprayer',name:'霧吹き',reading:'きりふき',shelf:'home',type:'液体の移動',material:'樹脂・金属・弾性材料など',intro:'レバーとピストンで液体を送り、ノズルから霧にする。',question:'レバーを離すと液体が吸い上げられるのは？',choices:['ポンプ室が広がる','ノズルが液体を作る','容器が熱くなる'],answer:0,explanation:'ばねでピストンが戻ると室内の圧力が下がり、液体が吸入口から入る。',detail:'吸入弁と吐出弁を持つトリガー式の一般化モデル。押すと液体を送り、離すと再充填する。霧の粒径、流量、薬品の性質は計算しない。',safety:'薬品や洗剤を用いた実験・分解をしない。人や動物に向けない。',parts:[part('piston','ピストン','ぴすとん','樹脂など','ポンプ室の容積を変える','レバーの動きとばねで往復する。'),part('inlet','吸入弁','きゅうにゅうべん','弾性材料など','容器から液体を入れる','吸入時に開き、吐出時には閉じる。'),part('outlet','吐出弁','としゅつべん','弾性材料など','出口方向に流す','吐出時に開き、吸入時には閉じる。'),part('nozzle','ノズル','のずる','樹脂など','液体を霧状に出す','出口の形が噴出のパターンに関わる。')],path:'容器 → 吸入弁 → ポンプ室 → 吐出弁 → ノズル',sources:[{...src('T-lord Packaging：トリガースプレーの機能構成','https://www.t-lordbeauty.com/news/industry-news/how-does-a-trigger-sprayer-work.html'),checkedAt:'2026-12-10'},{...src('Aman Pack：トリガースプレーの動作','https://www.aman-pack.com/en/guides/trigger-sprayer-parts-and-how-it-works/'),checkedAt:'2026-12-10'}],quiz:{q:'液体を送り出すとき、吸入弁は？',a:['開いて容器に戻す','溶ける','閉じて逆流を防ぐ'],correct:2,reason:'吸入弁は閉じ、出口方向へ液体が流れる。'},relatedExhibits:['hand-pump','hydraulic']},
{objectId:'microscope',name:'光学顕微鏡',reading:'こうがくけんびきょう',shelf:'school',type:'光と像',material:'光学ガラス・金属・樹脂など',intro:'対物レンズで像を作り、接眼レンズでさらに拡大して見る。',question:'標本の拡大された中間像を作るのは？',choices:['対物レンズ','台座','接眼レンズだけ'],answer:0,explanation:'対物レンズが拡大した倒立実像を作り、接眼レンズで観察する。',detail:'透過照明・有限筒長型の単純な光学モデル。総合倍率は対物倍率×接眼倍率。実際の対物レンズは複数枚で収差を補正する。解像力と倍率は別。',safety:'太陽やレーザーを観察しない。レンズや照明部を分解しない。',parts:[part('illumination','照明部','しょうめいぶ','光源・レンズなど','標本に光を送る','透過照明では標本を下から照らす。'),part('stage','載物台','さいぶつだい','金属など','標本を保持する','標本の位置を支える。'),part('objective','対物レンズ','たいぶつれんず','光学ガラスなど','標本の拡大実像を作る','標本側のレンズで中間像を結ぶ。'),part('eyepiece','接眼レンズ','せつがんれんず','光学ガラスなど','中間像を拡大して見る','中間像からの光を目へ導く。')],path:'照明 → 標本 → 対物レンズ → 中間像 → 接眼レンズ → 目',sources:[{...src('日本顕微鏡工業会：顕微鏡による拡大像','https://microscope.jp/knowledge/01-2.html'),checkedAt:'2026-12-10'},{...src('日本顕微鏡工業会：顕微鏡の光学系','https://microscope.jp/knowledge/02.html'),checkedAt:'2026-12-10'}],quiz:{q:'対物10倍・接眼10倍の総合倍率は？',a:['20倍','100倍','1倍'],correct:1,reason:'10×10＝100倍。解像力が同じだけ増えるとは限らない。'},relatedExhibits:['camera','telescope']},
{objectId:'telescope',name:'屈折望遠鏡',reading:'くっせつぼうえんきょう',shelf:'town',type:'光と像',material:'光学ガラス・金属・樹脂など',intro:'遠くから届く光を集め、接眼レンズで大きな視角で見る。',question:'ケプラー式望遠鏡で光を最初に集めるのは？',choices:['対物レンズ','三脚','接眼レンズだけ'],answer:0,explanation:'対物レンズで遠方からの光を集め、焦点面に像を作る。',detail:'凸レンズ2組のケプラー式を薄レンズ近似したモデル。遠方の像を倒立させ、通常の無限遠調整で出射光は平行になる。角倍率の絶対値は対物焦点距離÷接眼焦点距離。',safety:'太陽を絶対にのぞかない。太陽観察を目的とした操作や光学部の分解を行わない。',parts:[part('objective','対物レンズ','たいぶつれんず','光学ガラスなど','遠くからの光を集める','焦点面付近に実像を作る。'),part('tube','鏡筒','きょうとう','金属・樹脂など','光学部品の位置を保つ','レンズを保持し、余分な光を遮る。'),part('eyepiece','接眼レンズ','せつがんれんず','光学ガラスなど','像を大きな視角で見る','無限遠調整では光を再び平行にする。')],path:'遠方の光 → 対物レンズ → 中間像 → 接眼レンズ → 目',sources:[{...src('日本天文学会 天文学辞典：ケプラー式望遠鏡','https://astro-dic.jp/keplerian-telescope/'),checkedAt:'2026-12-10'},{...src('しょさんべつ天文台：望遠鏡の種類と構造','https://www.vill.shosanbetsu.lg.jp/kankoumiryoku/tenmondai/tentaibouenkyo/bouenkyou.html'),checkedAt:'2026-12-10'}],quiz:{q:'ケプラー式の対物・接眼レンズは？',a:['凸と凸','凹と凹','鏡だけ'],correct:0,reason:'どちらも凸レンズ系。正立化機構がなければ倒立像になる。'},relatedExhibits:['camera','microscope']},
{objectId:'belt-conveyor',name:'ベルトコンベヤー',reading:'べるとこんべやー',shelf:'factory',type:'動力伝達・搬送',material:'ゴム・樹脂・金属など',intro:'輪になったベルトが循環して荷物を運ぶ。',question:'ベルトがずっと動き続けられるのは？',choices:['輪になって戻る','毎回新しいベルトを作る','荷物が磁石になる'],answer:0,explanation:'ベルトは駆動プーリと折返しプーリを巡って循環する。',detail:'水平ベルト搬送の一般化モデル。滑らない理想状態でベルト上面の移動と荷物の移動を対応させる。摩擦・張力・荷重・実機速度や制御は扱わない。',safety:'動く設備に近づかず、巻き込まれる箇所に触れない。実物の分解・調整はしない。',parts:[part('motor','モーター','もーたー','金属・磁性材料など','回転運動を供給する','減速機などを介して駆動プーリを回す。'),part('drive','駆動プーリ','くどうぷーり','金属など','ベルトに動力を伝える','摩擦によりベルトを動かす。'),part('belt','ベルト','べると','ゴム・樹脂など','荷物を運ぶ','輪になって連続的に循環する。'),part('tail','折返しプーリ','おりかえしぷーり','金属など','ベルトを折り返す','ベルトの戻る経路を作る。')],path:'電気 → モーター → 駆動プーリ → ベルト → 荷物の移動',sources:[{...src('株式会社ベルコン：ベルトコンベアの構造・仕組み','https://belcon.co.jp/conveyors/belt-conveyor/'),checkedAt:'2026-12-10'}],quiz:{q:'ベルトを駆動する部品は？',a:['荷物','駆動プーリ','外箱'],correct:1,reason:'モーターの動力を受けた駆動プーリがベルトを動かす。'},relatedExhibits:['motor','bicycle','spur-gears']}
];
for(const o of extension)objects.push({...item(o),assetStatus:'not-produced',assetNote:'外観原画準備中。機能を表す学習用模式図。'});
units.push({id:'cutting-motion',gradeBands:['3','4','5','6','j1','j2','j3','high','adult'],unitTitle:'道具と回転（関連・発展）',childTitle:'回して削る・運ぶ',learningGoal:'回転と動力伝達を道具の働きから説明する',contentIds:['pencil-sharpener','belt-conveyor','spur-gears'],alignmentStatus:'recommended'},{id:'liquid-pump',gradeBands:['3','4','5','6','j1','j2','j3','high','adult'],unitTitle:'液体を送る（関連・発展）',childTitle:'液体を吸って送る',learningGoal:'弁とピストンの働きを比べる',contentIds:['trigger-sprayer','hand-pump','hydraulic'],alignmentStatus:'recommended'},{id:'optics-instruments',gradeBands:['3','4','5','6','j1','j2','j3','high','adult'],unitTitle:'光を利用する道具（関連・発展）',childTitle:'小さなもの・遠いものを見る',learningGoal:'レンズと像の関係を説明する',contentIds:['microscope','telescope','camera'],alignmentStatus:'recommended'});

// v0.9.1: approved only for draft exterior illustration; no scientific cutaway approval.
const exteriorV091={"spur-gears": "生成した歯車実験器具の外観例。歯数・寸法・かみ合わせは模式図の設定と異なります。", "pulley-system": "生成した滑車実験器具の外観例。ロープの配置や力の関係は学習モデルで確認します。", "hydraulic": "透明な液圧実験器具の外観例。青色は説明用の表現であり、実際の作動油の色・装置仕様ではありません。", "motor": "小型DCモーターの生成外観例。内部の構造は模式図で学びます。", "generator": "透明ケース付き手回し発電機の生成外観例。見えている内部は未審査の参考イメージで、正確な断面図ではありません。", "electromagnet": "鉄心と巻線を備える電磁石の生成外観例。鉄心の形・巻き数・端子は学習モデルと異なる場合があります。"};
for(const o of objects){if(Object.hasOwn(exteriorV091,o.objectId)){o.assetStatus="draft-exterior-only";o.assetNote=exteriorV091[o.objectId];}}
// v0.9.2: complete general exterior preview set; internal images remain gated.
const exteriorV092={"switch": "ロッカースイッチの生成外観例。透けて見える接点は未審査の参考表現であり、配線図ではありません。家庭用電源には接続しないでください。", "pencil-sharpener": "手回し式の生成外観例。刃・歯車の配置は学習用模式図で確認します。", "trigger-sprayer": "透明ボトルのトリガー式霧吹きの生成外観例。吸い上げ管は参考表現で、ポンプの正確な断面ではありません。", "microscope": "単眼式光学顕微鏡の生成外観例。対物・接眼レンズの光路は学習用の薄レンズモデルで確認します。", "telescope": "三脚付き屈折望遠鏡の生成外観例。実際の天頂ミラーや補助望遠鏡は光路モデルでは省略しています。太陽を直接見ないでください。", "belt-conveyor": "小型ベルトコンベヤーの生成外観例。実機の駆動機構・寸法・速度や安全仕様を示す図ではありません。"};
for(const o of objects){if(Object.hasOwn(exteriorV092,o.objectId)){o.assetStatus="draft-exterior-only";o.assetNote=exteriorV092[o.objectId];}}
const grades=[['pre','就学前'],['1','小1'],['2','小2'],['3','小3'],['4','小4'],['5','小5'],['6','小6'],['j1','中1'],['j2','中2'],['j3','中3'],['high','高校'],['adult','大人']];
const shelves=[['school','学校の道具'],['home','家の道具'],['town','町の道具'],['factory','工場の道具']];
const data={objects,units,grades,shelves}; if(typeof module==='object')module.exports=data;else g.MUSEUM=data;
})(globalThis);
