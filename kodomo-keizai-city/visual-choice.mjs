// RC39: one large picture-first action per choice.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function visualCard({action,id,title,art,detail='',recommended=false,done=false,cta='はじめる',tag='',href='',draft=false}) {
 const attrs=href?`href="${esc(href)}"`:`type="button" data-action="${esc(action)}"${id?` data-id="${esc(id)}"`:''}`;
 const tagName=href?'a':'button';
 return `<${tagName} ${attrs} class="visual-choice ${recommended?'visual-recommended':''}"><span class="visual-choice-art"><img src="assets/${esc(art)}.webp" alt="" width="320" height="200" loading="lazy" decoding="async" data-path-art>${recommended?'<span class="visual-flag">おすすめ</span>':''}</span><span class="visual-choice-copy"><strong>${esc(title)}</strong>${detail?`<small>${esc(detail)}</small>`:''}${tag?`<span class="visual-meta">${esc(tag)}</span>`:''}${done?'<span class="visual-meta">✓ 体験済み</span>':''}${draft?'<span class="visual-meta">途中あり</span>':''}<span class="visual-cta">${esc(cta)} <span aria-hidden="true">→</span></span></span></${tagName}>`;
}
export function visualMenu({title,action,items,resume,hasDraft=false,note='',back='town-return'}){
 return `<section class="visual-menu" aria-label="${esc(title)}"><div class="mission-header"><div><h1>${esc(title)}</h1><p>やってみたい体験をえらぼう。</p></div><button type="button" data-action="${esc(back)}">街へ戻る</button></div>${hasDraft?`<div class="visual-resume"><button type="button" class="primary" data-action="${esc(resume)}">▶ つづきから</button></div>`:''}<div class="visual-choice-grid">${items.map(x=>visualCard({...x,action})).join('')}</div>${note?`<details class="visual-help"><summary>ルール・もっと知る</summary><div>${note}</div></details>`:''}</section>`;
}
