// RC37: navigation and presentational progress only.
const DISTRICTS=Object.freeze([{"id":"family","label":"おうち","desc":"お金の使い方","action":"town-home","icon":"🏡","art":"interior-family","x":16,"y":36,"key":null,"role":"家族"},{"id":"market","label":"買い物通り","desc":"買い物・おつり","action":"market-menu","icon":"🧺","art":"interior-market","x":50,"y":36,"key":"shopping","role":"お客さん"},{"id":"store","label":"お店経営","desc":"仕入れ・利益","action":"shop-menu","icon":"🏪","art":"interior-store","x":84,"y":36,"key":"store","role":"店長"},{"id":"bank","label":"銀行","desc":"貯金・利息・返済","action":"bank-menu","icon":"🏦","art":"interior-bank","x":15,"y":75,"key":"bank","role":"銀行のお客さん"},{"id":"mayor","label":"市役所","desc":"税・公共サービス","action":"mayor-menu","icon":"🏛️","art":"interior-mayor","x":50,"y":75,"key":"mayor","role":"市長"},{"id":"logistics","label":"農場・工場","desc":"物流・物価","action":"logistics-menu","icon":"🚚","art":"interior-logistics","x":84,"y":75,"key":"logistics","role":"物流担当"}].map(Object.freeze));
const RECOMMENDATIONS=Object.freeze({"p1":"market","p2":"market","p3":"store","p4":"store","p5":"logistics","p6":"mayor","j1":"family","j2":"bank","j3":"mayor","high":"bank"});
export function districtRecords(state){
 const recommended=Object.prototype.hasOwnProperty.call(RECOMMENDATIONS,state?.grade)?RECOMMENDATIONS[state.grade]:null;
 return DISTRICTS.map((d,i)=>{
  const data=d.key===null?state:state?.[d.key];
  const draft=!!data?.draft,done=Array.isArray(data?.history)?data.history.length:0;
  return {...d,number:i+1,draft,done,recommended:d.id===recommended};
 });
}
export function townMapView(state,layout='map'){
 const records=districtRecords(state),visited=records.filter(d=>d.done>0).length,active=records.filter(d=>d.draft).length,recommended=records.find(d=>d.recommended);
 const mode=layout==='list'?'list':'map';
 return `<section class="town-section section town-explore" aria-labelledby="town-heading" data-town-layout="${mode}">
 <div class="town-heading"><div><h2 id="town-heading" tabindex="-1">街へ出かけよう！</h2></div><span class="town-visited">体験済み ${visited} / ${records.length} 施設</span></div>
 <div class="town-explore-toolbar"><div class="town-layout-buttons" role="group" aria-label="街の表示方法"><button type="button" data-town-mode="map" aria-pressed="${mode==='map'}">街マップ</button><button type="button" data-town-mode="list" aria-pressed="${mode==='list'}">施設一覧</button></div><span class="town-explore-summary">${active?`途中の体験 ${active} 施設`:'どこから始めても大丈夫'}</span></div>
 <div class="town-map"><img class="town-art" src="assets/city-map.webp" width="1536" height="1024" alt="住宅街、商店街、お店、銀行、市役所、農場と工場がある架空の街" decoding="async"><div class="town-pins" role="group" aria-label="街の6つの学習エリア">
 ${records.map(d=>{const badges=[d.recommended?'おすすめ':'',d.draft?'途中あり':'',d.done?'体験済み':''].filter(Boolean);return `<button type="button" class="town-pin ${d.recommended?'town-suggested':''}" style="--pin-x:${d.x}%;--pin-y:${d.y}%" data-action="${d.action}" data-district="${d.id}"><span class="town-pin-photo"><img src="assets/${d.art}.webp" alt="" width="240" height="240" loading="lazy" decoding="async" data-path-art></span><span class="town-pin-content"><span class="town-pin-title"><span class="town-pin-number" aria-hidden="true">${String(d.number).padStart(2,'0')}</span> ${d.label}</span><small>${d.desc}</small>${badges.length?`<span class="town-pin-badges">${badges.map(t=>`<span>${t}</span>`).join('')}</span>`:''}<span class="town-pin-status">施設に入る <span aria-hidden="true">→</span></span></span></button>`}).join('')}
 </div></div><div class="town-foot"><span>学年は目安。自由に探検できるよ。</span>${recommended?`<span>おすすめ：${recommended.label}</span>`:''}<span>架空の街・学習用イラスト</span></div></section>`;
}
export function attachTownExplorer(root,preference){
 const section=root.querySelector('.town-explore');
 if(!section)return;
 const mapButton=section.querySelector('[data-town-mode="map"]'),listButton=section.querySelector('[data-town-mode="list"]'),art=section.querySelector('.town-art');
 let mapAvailable=true;
 function setMode(mode){
  const selected=mode==='map'&&mapAvailable?'map':'list';
  section.dataset.townLayout=selected;
  preference.layout=selected;
  mapButton.setAttribute('aria-pressed',String(selected==='map'));
  listButton.setAttribute('aria-pressed',String(selected==='list'));
 }
 function mapFailed(){
  mapAvailable=false;art.hidden=true;mapButton.disabled=true;mapButton.textContent='地図を表示できません';setMode('list');
 }
 mapButton.addEventListener('click',()=>setMode('map'));
 listButton.addEventListener('click',()=>setMode('list'));
 art.addEventListener('error',mapFailed,{once:true});
 if(art.complete&&!art.naturalWidth)mapFailed();else setMode(preference.layout);
}
