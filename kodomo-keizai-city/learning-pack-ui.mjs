import {PRODUCT,PACK_TOPICS,purchaseInfo} from './learning-pack-model.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sale=document.querySelector('#pack-sale'),purchase=purchaseInfo();
if(purchase){const a=document.createElement('a');a.href=purchase.url;a.target='_blank';a.rel='noopener noreferrer';a.className='pack-primary';a.dataset.packPurchase='';a.textContent='noteで教材を購入する（'+purchase.price.toLocaleString('ja-JP')+'円）';sale.replaceChildren(a);document.querySelector('footer').textContent='まなびたね / こども経済シティ · アプリは無料・印刷教材はnoteで販売';}
else{sale.innerHTML='<p class="pack-preparing" data-pack-preparing>'+(PRODUCT.status==='paused'?'教材セットの販売案内は一時停止中です。':'教材セットは販売準備中です。購入ボタンはまだありません。')+'</p>';if(PRODUCT.status==='paused')document.querySelector('footer').textContent='まなびたね / こども経済シティ · 販売案内停止中・アプリは無料';}
document.querySelector('#pack-files').innerHTML=PRODUCT.files.map(f=>`<article><h3>${esc(f.name)}</h3><strong>${f.pages}ページ</strong></article>`).join('');
document.querySelector('#pack-topics').innerHTML=PACK_TOPICS.map(([id,title,band,art,href])=>`<article data-pack-topic="${esc(id)}"><img src="assets/${esc(art)}.webp" width="160" height="95" alt="" loading="lazy"><div><small>${esc(id)} · ${esc(band)}</small><h3>${esc(title)}</h3><a href="${esc(href)}">無料アプリで体験 →</a></div></article>`).join('');
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
