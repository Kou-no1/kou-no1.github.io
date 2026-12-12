// RC54: evidence documents, collection and physical evidence selection; all facts come from the original story case.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CASE_ART={"bread-price":"products/bread","empty-shelf":"interior-market","afford":"glossary/budget","tax":"interior-mayor","profit":"interior-store","savings":"interior-bank"};
const EVIDENCE_ICONS={"bread-price":{"cost":"🧾","shelf":"🏷️","weather":"📌","hours":"🕒"},"empty-shelf":{"sign":"🕒","factory":"🏭","truck":"🚚","bag":"📦"},"afford":{"wallet":"👛","shelf":"🏷️","bag":"🧺","time":"🕒"},"tax":{"park":"🌳","revenue":"📒","expense":"📋","book":"📚"},"profit":{"sales":"📒","decor":"🖼️","costs":"🧾","open":"🕒"},"savings":{"room":"🏦","terms":"📄","interest":"📒","clock":"🕒"}};
export function storyBoardState(c,d){
 const items=c.evidence.map(([id,name,lines],i)=>({id,name,lines:[...lines],index:i+1,icon:EVIDENCE_ICONS[c.id]?.[id]??"📄"}));
 const selected=d.selected.map(id=>items.find(e=>e.id===id));
 return {items,unopened:items.filter(e=>!d.seen.includes(e.id)),collected:items.filter(e=>d.seen.includes(e.id)),desk:items.filter(e=>d.seen.includes(e.id)&&!d.selected.includes(e.id)),selected};
}
export function docFacts(e){
 return `<span class="detective-doc-head"><span class="detective-doc-icon" aria-hidden="true">${esc(e.icon)}</span><span><small>資料 ${e.index}</small><strong>${esc(e.name)}</strong></span></span><span class="detective-facts">${e.lines.map(t=>{const i=t.indexOf('：');return i>=0?`<span class="detective-fact"><span>${esc(t.slice(0,i))}：</span><b>${esc(t.slice(i+1).trim())}</b></span>`:`<span class="detective-fact"><span>${esc(t)}</span></span>`;}).join('')}</span>`;
}
export function detectiveDoc(e){
 return `<article class="detective-document story-document" data-story-doc="${esc(e.id)}" tabindex="-1" aria-label="${esc(e.name)}">${docFacts(e)}</article>`;
}
export function storyCollectBoard(c,d){
 const v=storyBoardState(c,d);
 const unopened=v.unopened.map(e=>`<button type="button" class="story-unopened detective-folder" data-action="story-visit" data-id="${esc(e.id)}" data-story-source="unopened" draggable="true" aria-label="${esc(e.name)}を調べる"><span class="detective-folder-icon" aria-hidden="true">${esc(e.icon)}</span><strong>${esc(e.name)}</strong><small>資料 ${e.index}</small><b>開く →</b></button>`).join('');
 return `<section class="panel detective-board detective-investigate"><div class="detective-case"><img src="assets/${CASE_ART[c.id]}.webp" width="96" height="96" alt="" data-path-art><div><h2>手がかりを集めよう</h2><p>${esc(c.intro)}</p></div></div><div class="detective-progress" aria-label="資料の収集 ${v.collected.length} / ${v.items.length}"><strong>集めた資料 ${v.collected.length} / ${v.items.length}</strong><span class="detective-progress-slots" aria-hidden="true">${v.items.map((_,i)=>`<i class="${i<v.collected.length?'filled':''}">${i<v.collected.length?'✓':i+1}</i>`).join('')}</span></div><div class="story-evidence detective-collection"><section class="detective-locations"><h3>まだ調べていない場所</h3><div class="detective-folder-grid">${unopened||'<p class="detective-empty">✓ すべて調べたよ</p>'}</div></section><section class="detective-notebook" data-story-drop="notebook"><h3>調査ノート</h3><div class="detective-doc-grid">${v.collected.map(detectiveDoc).join('')||'<p class="detective-empty">資料を開くと、ここに集まるよ</p>'}</div></section></div><div class="actions"><button type="button" class="primary" data-action="story-advance" ${v.unopened.length?'disabled':''}>根拠を考える →</button></div></section>`;
}
export function evidenceChoice(e,selected,full){
 return `<button type="button" class="story-select detective-select ${selected?'detective-pinned':''}" data-action="story-select" data-id="${esc(e.id)}" data-story-source="${selected?'board':'desk'}" aria-pressed="${selected}" draggable="${selected||!full}" ${!selected&&full?'disabled':''} aria-label="${esc(e.name)}を${selected?'机に戻す':'根拠に選ぶ'}">${docFacts(e)}<span class="detective-select-label">${selected?'− 机に戻す':full?'2枚選んでいます':'＋ ボードへ'}</span></button>`;
}
export function storyReasonBoard(c,d){
 const v=storyBoardState(c,d),full=v.selected.length===2;
 return `<section class="panel detective-board detective-reason"><h2>${esc(c.question)}</h2><div class="story-choices detective-hypotheses" role="group" aria-label="理由の候補">${c.choices.map((s,i)=>`<button type="button" data-action="story-hypothesis" data-id="${i}" aria-pressed="${d.hypothesis===i}"><span class="detective-choice-number" aria-hidden="true">${i+1}</span><span>${esc(s)}</span>${d.hypothesis===i?'<small>✓ 選択中</small>':''}</button>`).join('')}</div><div class="detective-reason-layout"><section class="detective-pinboard" data-story-drop="board"><div class="detective-board-title"><h3>選んだ根拠</h3><strong>${v.selected.length} / 2</strong></div><div class="detective-pin-slots">${[0,1].map(i=>v.selected[i]?evidenceChoice(v.selected[i],true,full):`<span class="detective-pin-empty"><span aria-hidden="true">📌</span>資料 ${i+1} を置こう</span>`).join('')}</div><p class="detective-brief">選んだ説明を支える資料を2枚。</p></section><section class="detective-desk" data-story-drop="desk"><h3>調べた資料</h3><div class="story-evidence detective-desk-grid">${v.desk.map(e=>evidenceChoice(e,false,full)).join('')||'<p class="detective-empty">机の資料なし</p>'}</div></section></div><div class="actions"><button type="button" class="primary" data-action="story-advance" ${!full||d.hypothesis===null?'disabled':''}>根拠を確かめる →</button></div><p id="story-feedback" class="banner" role="status">選んだ理由を、2枚の資料で説明できるかな？</p></section>`;
}
export function storyProof(c,d,showExplain=true){
 const v=storyBoardState(c,d);
 return `<section class="detective-proof"><h3>根拠にした2枚の資料</h3><div class="story-evidence detective-proof-grid">${v.selected.map(detectiveDoc).join('')}</div>${showExplain?`<p class="detective-proof-explain">${esc(c.explain)}</p>`:''}</section>`;
}
export function storyDropTarget(source,drop){
 if(!source||!drop||source.disabled)return false;
 const targets={unopened:'notebook',desk:'board',board:'desk'};
 return Object.hasOwn(targets,source.dataset.storySource)&&targets[source.dataset.storySource]===drop.dataset.storyDrop;
}
export function attachStoryDrag(root){
 const sources=Array.from(root.querySelectorAll('[data-story-source]')),drops=Array.from(root.querySelectorAll('[data-story-drop]'));
 if(!sources.length||!drops.length)return false;let active=null;const mime='application/x-keizai-evidence';
 for(const s of sources){
  s.addEventListener('dragstart',e=>{if(s.disabled||!e.dataTransfer){e.preventDefault();return;}active=s;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(mime,s.dataset.id);});
  s.addEventListener('dragend',()=>{active=null;for(const d of drops)d.classList.remove('object-drop-active');});
 }
 for(const d of drops){
  d.addEventListener('dragover',e=>{if(!storyDropTarget(active,d)||!Array.from(e.dataTransfer?.types??[]).includes(mime))return;e.preventDefault();e.dataTransfer.dropEffect='move';d.classList.add('object-drop-active');});
  d.addEventListener('dragleave',e=>{if(!e.relatedTarget||!d.contains(e.relatedTarget))d.classList.remove('object-drop-active');});
  d.addEventListener('drop',e=>{d.classList.remove('object-drop-active');if(!storyDropTarget(active,d)||e.dataTransfer?.getData(mime)!==active.dataset.id)return;e.preventDefault();const s=active;active=null;s.click();});
 }
 return true;
}
