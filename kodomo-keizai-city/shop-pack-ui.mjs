import {SHOP_PACK,SHOP_TOPICS,shopPurchaseInfo} from './shop-pack-model.mjs';
const topics=document.querySelector('#shop-pack-topics');
for(const [id,title,desc] of SHOP_TOPICS){
 const article=document.createElement('article');article.dataset.shopPackTopic=id;
 const label=document.createElement('small');label.textContent=id;
 const heading=document.createElement('h3');heading.textContent=title;
 const p=document.createElement('p');p.textContent=desc;
 article.append(label,heading,p);topics.append(article);
}
const sale=document.querySelector('#shop-pack-sale'),offer=shopPurchaseInfo();
if(offer){const a=document.createElement('a');a.href=offer.url;a.target='_blank';a.rel='noopener noreferrer';a.className='pack-primary';a.dataset.shopPackPurchase='';a.textContent='noteで購入する（'+offer.price.toLocaleString('ja-JP')+'円）';sale.replaceChildren(a);}
else if(SHOP_PACK.status==='paused')sale.querySelector('[data-shop-pack-preparing]').textContent='第2弾の販売案内は一時停止中です。';
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
