import {PRODUCT,purchaseInfo} from './learning-pack-model.mjs';
import {SHOP_PACK,shopPurchaseInfo} from './shop-pack-model.mjs';
import {CLASS_PACK,classPurchaseInfo} from './class-pack-model.mjs';
const entries=[[PRODUCT,purchaseInfo(),'learning-pack','city-map','家庭・幅広い経済学習','小1〜6・発展',3],[SHOP_PACK,shopPurchaseInfo(),'shop-pack','interior-store','仕入れ・利益・在庫','小3〜6・発展',2],[CLASS_PACK,classPurchaseInfo(),'class-pack','interior-logistics','7班の授業・探究','小5〜6・発展',2]];
const root=document.querySelector('#catalog-packs');
for(const [p,offer,path,art,goal,grade,sample] of entries){
 const a=document.createElement('article');a.dataset.catalogPack=p.id;
 const img=document.createElement('img');img.src='assets/'+art+'.webp';img.alt='';a.append(img);
 const add=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;a.append(e);return e;};
 add('h2',p.name??p.title);add('p',goal+' / '+grade);add('p',p.worksheets+'ワーク・'+p.pages+'ページ');
 add('p',offer?'販売中 '+offer.price.toLocaleString('ja-JP')+'円':p.status==='paused'?'販売案内停止中':'販売準備中');
 for(const [href,label] of [[path+'.html','教材の詳細'],[path+'-sample.html','無料見本 '+sample+'ページ']]){const link=add('a',label);link.href=href;link.className='pack-primary';}
 root.append(a);
}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
