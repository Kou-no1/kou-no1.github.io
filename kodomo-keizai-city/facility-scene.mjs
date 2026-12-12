// RC38: read-only facility orientation; no learner state or model writes.
const FACILITIES={"family":{"name":"おうちのダイニング","role":"家族のくらしを考える人","goal":"必要なものを選び、お金の使い方を計画しよう。","look":"おさいふ・買い物袋・家計ノートを探してみよう。","alt":"買い物袋、財布と家計ノートがある明るいダイニング","steps":["街の条件を選ぶ","お店と家計のお金を考える","公共サービスとお金の流れを確かめる"],"reflection":"選んだ条件で、家計・お店・行政のお金がどう変わったか比べよう。"},"market":{"name":"買い物通りの売り場","role":"お客さん","goal":"予算の中で必要な品物を選び、おつりを確かめよう。","look":"商品棚・かご・レジを見つけよう。","alt":"野菜や果物、パンが並ぶ売り場と買い物かご、レジ","steps":["必要な品物を選ぶ","代金を支払い、おつりを考える","残るお金を振り返る"],"reflection":"必要なものを選べたかな。代金・おつり・残ったお金の関係を説明しよう。"},"store":{"name":"お店の仕事場","role":"お店の店長","goal":"仕入れと売値を決め、売上と利益の違いを確かめよう。","look":"商品棚とレジを探そう。イラストは文房具店の例だよ。","alt":"文房具店のノート、鉛筆、商品棚とレジ","steps":["仕入れと売値を決める","お店を開いて結果を見る","5日間の経営を振り返る"],"reflection":"売上・利益・在庫・手元の現金は、どのように違ったかな。"},"bank":{"name":"銀行の窓口","role":"お金の計画を立てる人","goal":"貯金・利息・返済を、それぞれのコースで試してみよう。","look":"窓口・貯金箱・記録ノートを見つけよう。","alt":"銀行の窓口と待合席、貯金箱とノート","steps":["体験するコースを選ぶ","金額や期間などの条件を決める","結果を比べて考える"],"reflection":"お金を使う・貯める・借りて返すとき、どんな条件を確かめたいかな。"},"mayor":{"name":"市役所の予算会議室","role":"街の予算を考える市長役","goal":"税と公共サービスの関係を考え、予算案を作ろう。","look":"学校・公園・医療施設の模型を探そう。","alt":"学校、公園、医療施設の街の模型と資料が並ぶ会議室","steps":["税の条件と予算を確かめる","使い道を選び、3年間試す","何を大切にしたか説明する"],"reflection":"予算の使い道を選んだ理由と、ほかの選択肢を比べてみよう。"},"logistics":{"name":"工場の製造・出荷ライン","role":"商品を届ける物流担当","goal":"品物の通り道を追い、運び方と値段の関係を調べよう。","look":"原料のお米・加工機械・袋・トラックを見つけよう。","alt":"米の原料、包装機、米袋の搬送ラインと出荷トラック","steps":["産地と運び方を選ぶ","数量と費用の変化を見る","値段や不足の理由を説明する"],"reflection":"どの条件が品物の数や価格に影響したかな。一つ変えるなら何を変える？"}};
const MENUS={"town-home":"family","market-menu":"market","shop-menu":"store","bank-menu":"bank","mayor-menu":"mayor","logistics-menu":"logistics"};
const AREAS={"market":"market","shop":"store","bank":"bank","mayor":"mayor","logistics":"logistics"};
export function facilityContext(view,state){
 if(typeof view!=='string')return null;
 const menu=Object.prototype.hasOwnProperty.call(MENUS,view)?MENUS[view]:null;
 if(menu)return {id:menu,mode:'menu',role:FACILITIES[menu].role,task:FACILITIES[menu].goal};
 if(view==='result')return {id:'family',mode:'result',role:FACILITIES.family.role,task:FACILITIES.family.reflection};
 if(view==='mission'){
  const steps=[
   ['family','街の条件を選ぶ','材料費や税などの条件を選んで、どんな変化が起きるか予想しよう。'],
   ['store','パン屋さんの準備','仕入れる数と売値を決めて、お店の予算を確かめよう。'],
   ['family','家計の買い物','必要な品を考えて、買う数と残すお金を確認しよう。'],
   ['mayor','公共サービスの選択','行政の予算を見ながら、街に必要なサービスを選ぼう。']
  ];
  const step=state?.draft?.step;
  if(!Number.isInteger(step)||!steps[step])return null;
  const [id,label,task]=steps[step];
  return {id,mode:'play',role:FACILITIES[id].role,label,task};
 }
 const area=view.split('-')[0];
 const id=Object.prototype.hasOwnProperty.call(AREAS,area)?AREAS[area]:null;
 if(!id)return null;
 if(view===area+'-result')return {id,mode:'result',role:FACILITIES[id].role,task:FACILITIES[id].reflection};
 if(view!==area)return null;
 let label,task;
 if(area==='market'){
  const phase=state?.shopping?.draft?.step;
  const m={cart:['品物を選ぶ','必要な品と予算を見ながら、買い物かごに入れよう。'],pay:['支払いをする','代金を確かめ、出すお金とおつりを考えよう。'],reflect:['買い物を振り返る','選んだ品物と残ったお金を確かめよう。']};
  if(Object.prototype.hasOwnProperty.call(m,phase))[label,task]=m[phase];
 }else if(area==='shop'){
  const phase=state?.store?.draft?.stage;
  const m={plan:['開店準備','仕入れる数と売値を調整して、売れそうな数を予想しよう。'],report:['今日の営業結果','売れた数と残った数、売上と利益を比べよう。'],reflect:['5日間の振り返り','手元の現金・在庫・利益の違いを見つけよう。']};
  if(Object.prototype.hasOwnProperty.call(m,phase))[label,task]=m[phase];
 }else if(area==='bank'){
  const d=state?.bank?.draft;
  if(d?.stage==='reflect'){label='結果の振り返り';task='選んだ条件と結果の関係を確かめよう。';}
  else if(d?.stage==='plan'){
   const m={account:['貯金の計画','使うお金と預ける・引き出すお金を決めよう。'],interest:['利息の比較','元金・年率・期間を変えて、単利と複利を比べよう。'],loan:['返済の計画','借りた金額・年率・期間を変えて、元金と利息を確かめよう。']};
   if(Object.prototype.hasOwnProperty.call(m,d.mode))[label,task]=m[d.mode];
  }
 }else if(area==='mayor'){
  const phase=state?.mayor?.draft?.stage;
  if(phase==='plan'){label='予算案を作る';task='基礎サービスを確保した上で、追加の使い道を考えよう。';}
  if(phase==='reflect'){label='予算の振り返り';task='3年間の記録を見て、大切にしたことを説明しよう。';}
 }else if(area==='logistics'){
  const phase=state?.logistics?.draft?.stage;
  if(phase==='plan'){label='配送計画';task='産地・運び方・注文数・上乗せ額を変えて結果を予想しよう。';}
  if(phase==='reflect'){label='物流の振り返り';task='実際の模型の結果を見て、数量と費用の変化を説明しよう。';}
 }
 return {id,mode:'play',role:FACILITIES[id].role,label:label??'体験中',task:task??FACILITIES[id].goal};
}
export function facilityMarkup(context){
 if(!context)return '';
 const {id,mode,role,task,label}=context,a=FACILITIES[id];
 const menu=mode==='menu',result=mode==='result';
 return `<aside class="interior-scene interior-${mode} facility-scene" aria-label="${a.name}の案内" data-interior="${id}">
 <div class="facility-art"><img src="assets/interior-${id}.webp" width="512" height="512" alt="${a.alt}" decoding="async" data-interior-image><span class="facility-art-caption">架空の施設・学習用イラスト</span></div>
 <div class="interior-copy"><div class="interior-kicker">${result?'振り返りの場所':'今いる場所'} · ${a.name}</div>
 <strong>${menu?role+'になってみよう':result?'どんなことが分かった？':label}</strong>
 <p class="interior-task">${task}</p>
 ${menu?`<p class="interior-look">${a.look}</p><div class="facility-route"><span class="facility-route-label">体験の流れ</span><ol>${a.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div><p class="facility-next">下の体験カードから選んで始めよう。途中の体験も再開できるよ。</p>`:''}
 ${!menu&&!result?`<small class="facility-role">きみの役割：${role}</small>`:''}
 ${menu||result?'<button type="button" class="facility-map-return" data-action="town-return">街マップへ戻る <span aria-hidden="true">→</span></button>':''}
 </div></aside>`;
}
export function attachFacilityScene(root,view,state,{defer=false}={}){
 const c=facilityContext(view,state);
 if(!c)return false;
 const anchor=root.querySelector('.mission-header')??(view==='town-home'?root.querySelector('section.panel > p'):null);
 if(!anchor)return false;
 if(defer){root.insertAdjacentHTML('beforeend',`<details class="facility-help-fold visual-help"><summary>施設のイラスト・体験のヒント</summary>${facilityMarkup(c)}</details>`);}else anchor.insertAdjacentHTML('afterend',facilityMarkup(c));
 const img=root.querySelector('[data-interior-image]');
 if(!img)return true;
 const fallback=()=>{img.closest('.facility-scene')?.classList.add('image-unavailable');};
 img.addEventListener('error',fallback,{once:true});
 if(img.complete&&!img.naturalWidth)fallback();
 return true;
}
