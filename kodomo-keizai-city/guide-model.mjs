// S09 RC26: authored home/classroom activities; no learner data or network access.
const step=(minutes,label,activity)=>({minutes,label,activity});
const link=(label,page,param,value)=>({label,page,param,value});
const worksheet=(id)=>link('対応する体験を開く','index.html','worksheet','S09-W'+id);
const word=(id)=>link('図鑑で確かめる','glossary.html','term',id);
const demo=(id)=>link('授業デモを開く','teacher.html','topic',id);
const mission=(id)=>link('作戦を比べる','mission.html','case',id);
const map=(id)=>link('経済のつながりを調べる','economy-map.html','case',id);
const plans=[
 {id:'home-first',audience:'family',band:'小1・2を目安',title:'20コインで はじめてのおつかい',minutes:10,art:'glossary/budget.webp',goal:'必要な品と、残すお金を考える。',prep:'紙・鉛筆・必要なら20個の紙コイン。実際のおこづかいは使わない。',
 steps:[step(2,'予想','水4Cとパン6Cを選ぶ。20Cからいくら残る？'),step(5,'体験','W01の買い物を開き、必要な品をかごに入れて残額を見る。追加の品も比べる。'),step(3,'説明','何を選んだ？ 次のために何C残せた？ 数や式で話す。')],prompt:'ほしいものと必要なものは、いつも同じかな？',evidence:'必要な品・支払額・残額の三つを説明できるか。',links:[worksheet('01'),word('budget'),link('無料見本PDF','docs/samples/keizai-free-sample.pdf',null,null)]},
 {id:'home-shop',audience:'family',band:'小3・4を目安',title:'お店の売上と利益をくらべる',minutes:15,art:'glossary/profit.webp',goal:'売上と利益を区別する。',prep:'端末とメモ用紙。',
 steps:[step(3,'予想','同じノートでも売値を変えると売れる数はどうなる？'),step(8,'体験','店長の総合ミッションで二つの仕入れ・売値の案を比較する。'),step(4,'説明','売上、原価、費用、残る在庫を根拠に自分の案を説明する。')],prompt:'売上が多い案は、いつも利益も多いかな？',evidence:'利益だけでなく購入希望と在庫にも言及できるか。',links:[mission('store'),word('profit'),worksheet('03')]},
 {id:'home-rice',audience:'family',band:'小5・6を目安',title:'お米が届くまでを調べる',minutes:15,art:'glossary/logistics.webp',goal:'配送量と品不足のつながりを説明する。',prep:'端末・紙。身近な商品の産地表示を見てもよい。',
 steps:[step(3,'予想','道路が混雑すると、店に届く数はどう変わる？'),step(8,'体験','しくみマップの配送を選び、通常と混雑を数字で比較する。'),step(4,'説明','工場に残った数と購入希望の不足を別々に説明する。')],prompt:'価格が同じでも品不足になることがあるのはなぜ？',evidence:'変えた条件と変えない条件を分けて説明できるか。',links:[map('delivery'),word('supply'),worksheet('06')]},
 {id:'home-world',audience:'family',band:'中学・高校を目安',title:'為替の変化を二つの立場から見る',minutes:15,art:'glossary/weak-yen.webp',goal:'円安・円高の影響を輸入と輸出に分けて考える。',prep:'端末・筆記用具。実際の資産や相場は使わない。',
 steps:[step(3,'予想','同じ外国通貨の代金なら円の必要額はどうなる？'),step(8,'体験','為替のしくみマップで基準と比較レートを選ぶ。'),step(4,'説明','輸入の支払額と輸出の受取額の差を説明する。')],prompt:'受取代金が増えることと利益が増えることは同じ？',evidence:'数量などを固定した架空条件の結果だと理解しているか。',links:[map('exchange'),word('weak-yen'),worksheet('09')]},
 {id:'class-buying',audience:'teacher',band:'小3社会への関連',title:'お店の仕事と買い物',minutes:45,art:'glossary/spending.webp',goal:'消費者の選択を価格と必要な品の両面から考える。',prep:'提示画面、児童端末または紙、筆記用具。ペア活動も可。',
 steps:[step(5,'導入','買い物で何を考えてお店を選ぶか話す。'),step(10,'予想','授業デモのパンの価格比較で残額を予想。'),step(15,'比較','デモの結果を見せ、W01または買い物通りで別の買い方を試す。'),step(10,'対話','価格以外に品ぞろえ・必要量・地域の店の工夫を話し合う。'),step(5,'まとめ','数字を一つ使って選んだ理由を書く。')],prompt:'安いということだけでお店を選ぶ？',evidence:'消費者の希望とお店の工夫を関連付けて説明できるか。',links:[demo('market'),worksheet('01'),word('budget')]},
 {id:'class-logistics',audience:'teacher',band:'小5社会への関連',title:'食料生産・運輸と暮らし',minutes:45,art:'glossary/supply-overview.webp',goal:'収穫と配送の制約を区別し、商品が届く仕組みを捉える。',prep:'大型モニター、端末、紙。教科書や実際の産地資料を別途用意。',
 steps:[step(5,'導入','産地から店まで、誰が何をするか考える。'),step(10,'予想','収穫減と配送混雑の影響を別々に予想する。'),step(15,'比較','物流デモで条件を比較し、届く数・価格・不足を記録する。'),step(10,'対話','生産者、運送、店、消費者の立場で工夫を考える。'),step(5,'まとめ','モデルの条件と結果を分けて説明する。')],prompt:'価格が変わらないのに品不足になるときは？',evidence:'数量の流れを根拠にし、実際の米価予測と混同しないか。',links:[demo('logistics'),map('delivery'),worksheet('06')]},
 {id:'class-civic',audience:'teacher',band:'小6社会への関連',title:'政治と公共サービスの予算',minutes:45,art:'glossary/allocation.webp',goal:'限られた予算の配分を複数の立場で考える。',prep:'端末または提示画面、紙。自治体の実際の予算手続は教科書で補う。',
 steps:[step(5,'導入','学校・道路・図書館などの仕事を考える。'),step(10,'予想','税率・基礎費・追加予算を確認し、優先したい分野を選ぶ。'),step(15,'比較','予算デモで配分案の差を見てから、総合ミッションで二案を比較。'),step(10,'対話','違う立場の住民の要望と翌年への備えを話し合う。'),step(5,'まとめ','自分の選択と理由を説明する。')],prompt:'自分と異なる要望を持つ住民の立場なら？',evidence:'予算額を根拠に理由を述べ、特定の政策を唯一の正解にしないか。',links:[demo('mayor'),mission('city'),worksheet('05')]},
 {id:'class-interest',audience:'teacher',band:'中学・高校の関連・発展',title:'単利と複利の違い',minutes:45,art:'glossary/compound.webp',goal:'利息の計算基準と期間の違いを捉える。',prep:'提示画面、紙、必要に応じて電卓。実際の金融商品は扱わない。',
 steps:[step(5,'導入','元金と利息を区別する。'),step(10,'予想','元金100C、年率5%の架空条件で5年後を考える。'),step(15,'比較','授業デモで期間を変え、図鑑の年次表で計算を確かめる。'),step(10,'対話','単利と複利で計算の基準がどう変わるか説明する。'),step(5,'まとめ','実際の契約には別の条件があることも確認する。')],prompt:'2年目の利息は、何を基準にする？',evidence:'年ごとの残高と利息を区別し、架空の数値を実際の利率と混同しないか。',links:[demo('interest'),word('compound'),worksheet('04')]},
 {id:'class-trade',audience:'teacher',band:'中学・高校の関連・発展',title:'為替と国際経済',minutes:45,art:'glossary/world-overview.webp',goal:'為替変化の影響を輸入と輸出の両面から比較する。',prep:'提示画面、端末、紙。実際の統計は教員が別途選ぶ。',
 steps:[step(5,'導入','外国との取引で通貨を換算する理由を確認。'),step(10,'予想','1F＝120円から150円へ変化した場合を考える。'),step(15,'比較','為替デモとしくみマップで二つの事業者の受取・支払を比べる。'),step(10,'対話','数量を固定したモデルと、現実で変わりうる条件を区別。'),step(5,'まとめ','為替だけで利益や国の豊かさを判断できない理由を書く。')],prompt:'受取代金が増えた輸出業者の利益は必ず増える？',evidence:'円高・円安を基準通貨との関係で説明し、受取と利益を区別できるか。',links:[demo('trade'),map('exchange'),worksheet('09')]}
];
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
export const GUIDE_PLANS=freeze(plans);
export const GUIDE_AUDIENCES=freeze([{id:'family',label:'家庭で使う'},{id:'teacher',label:'授業で使う'}]);
export function getGuidePlan(id){return GUIDE_PLANS.find(p=>p.id===id);}
export function guideSelection(search=''){
 const q=new URLSearchParams(search),a=q.getAll('audience'),p=q.getAll('plan'),selected=p.length===1?getGuidePlan(p[0]):null;
 const audience=a.length===1&&GUIDE_AUDIENCES.some(x=>x.id===a[0])?a[0]:selected?.audience??'family';
 return {audience,id:selected?.audience===audience?selected.id:null,invalid:a.length>1||p.length>1||(a.length===1&&!GUIDE_AUDIENCES.some(x=>x.id===a[0]))||(p.length===1&&(!selected||selected.audience!==audience))};
}
export function guideHref(l){return l.page+(l.param?'?'+encodeURIComponent(l.param)+'='+encodeURIComponent(l.value):'');}
