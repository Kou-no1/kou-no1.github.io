import {CLASS_PACK,CLASS_TOPICS,CLASS_ROLES,classPurchaseInfo} from './class-pack-model.mjs';
const add=(parent,key,title,desc,art)=>{const article=document.createElement('article');article.dataset[key]=title;
 if(art){const img=document.createElement('img');img.src='assets/'+art+'.webp';img.alt='';img.className='shop-pack-art';article.append(img);}
 const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=desc;article.append(h,p);parent.append(article);return article;};
for(const r of CLASS_ROLES)add(document.querySelector('#class-pack-roles'),'classPackRole',r.name,'開始時の現金 '+r.start+'C',r.art);
for(const [id,title,desc] of CLASS_TOPICS){const a=add(document.querySelector('#class-pack-topics'),'classPackTopic',title,desc);a.dataset.classPackTopic=id;}
const sale=document.querySelector('#class-pack-sale'),offer=classPurchaseInfo();
if(offer){const a=document.createElement('a');a.href=offer.url;a.target='_blank';a.rel='noopener noreferrer';a.className='pack-primary';a.dataset.classPackPurchase='';a.textContent='noteで購入する（'+offer.price.toLocaleString('ja-JP')+'円）';sale.replaceChildren(a);}
else if(CLASS_PACK.status==='paused')sale.querySelector('[data-class-pack-preparing]').textContent='第3弾の販売案内は一時停止中です。';
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
