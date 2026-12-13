const PREFIX='manabitane-s09-keizai:'+self.registration.scope+':';
const EXTRA_ART_REVISION="-art-e10a54050915";
const EXTRA_ART_ASSETS=["./assets/glossary/demand.webp","./assets/glossary/exchange.webp","./assets/glossary/export.webp","./assets/glossary/import.webp","./assets/glossary/logistics.webp","./assets/glossary/prices.webp","./assets/glossary/production.webp","./assets/glossary/supply-overview.webp","./assets/glossary/supply.webp","./assets/glossary/trade-balance.webp","./assets/glossary/weak-yen.webp","./assets/glossary/world-overview.webp"];
const RELEASE='1.0.0-rc.90';
const CACHE=PREFIX+'v'+RELEASE+EXTRA_ART_REVISION;
const ASSETS=['./','./index.html','./review.html','./review-model.mjs','./review-ui.mjs','./review-visual.mjs','./review.css','./research.html','./research.mjs','./research-ui.mjs','./research-visual-state.mjs','./research.css','./mission.html','./mission-model.mjs','./mission-ui.mjs','./mission-visual-state.mjs','./mission.css','./economy-map.html','./economy-map.mjs','./economy-map-ui.mjs','./economy-map-visual-state.mjs','./economy-map.css','./glossary.html','./glossary-visual.mjs','./glossary-extra-art.mjs','./glossary-art-ready.mjs','./glossary-compare.mjs',...EXTRA_ART_ASSETS,'./glossary-supply.mjs','./glossary-world.mjs','./assets/glossary/tax.webp','./assets/glossary/public.webp','./assets/glossary/revenue.webp','./assets/glossary/allocation.webp','./assets/glossary/carry.webp','./assets/glossary/city-overview.webp','./assets/glossary/deposit.webp','./assets/glossary/interest.webp','./assets/glossary/simple.webp','./assets/glossary/compound.webp','./assets/glossary/repayment.webp','./assets/glossary/bank-overview.webp','./assets/glossary/budget.webp','./assets/glossary/income.webp','./assets/glossary/spending.webp','./assets/glossary/change.webp','./assets/glossary/saving.webp','./assets/glossary/money-overview.webp','./assets/glossary/purchase.webp','./assets/glossary/sales.webp','./assets/glossary/cost.webp','./assets/glossary/profit.webp','./assets/glossary/stock.webp','./assets/glossary/shop-overview.webp','./glossary.mjs','./glossary-ui.mjs','./glossary.css','./tutorial-catalog.json','./tutorial-media.mjs','./guide.html','./guide-model.mjs','./guide-ui.mjs','./guide.css','./teacher.html','./teacher.mjs','./teacher-model.mjs','./teacher.css','./style.css','./app.mjs','./experience-visual.mjs','./city-journey.html','./city-journey.mjs','./city-journey-ui.mjs','./city-journey.css','./city-lab.html','./city-lab.mjs','./city-lab-ui.mjs','./city-lab.css','./city-free.html','./city-free.mjs','./city-free-save.mjs','./passport.html','./passport-model.mjs','./passport-stamp.mjs','./passport-ui.mjs','./passport.css','./city-free-ui.mjs','./city-free.css','./learning-stories.html','./learning-stories.mjs','./learning-stories-ui.mjs','./learning-stories.css','./home-banner.mjs','./town-explore.mjs','./facility-scene.mjs','./storage-guard.mjs','./home-hub.mjs','./reading.mjs','./local-reading.mjs','./learning-pack.html','./learning-pack-model.mjs','./learning-pack-sale-config.mjs','./shop-pack.html','./shop-pack-model.mjs','./shop-pack-ui.mjs','./shop-pack-sample.html','./shop-pack-sample.mjs','./pack-catalog.html','./pack-catalog.mjs','./pack-catalog.css','./class-pack.html','./class-pack-model.mjs','./class-pack-ui.mjs','./class-pack-sample.html','./class-pack-sample.mjs','./learning-pack-ui.mjs','./learning-pack.css','./learning-pack-sample.html','./learning-pack-sample.mjs','./assets/pack-w01-qr.svg','./core.mjs','./curriculum.mjs','./curriculum-ui.mjs','./assets/trade-port.webp','./assets/trade-airport.webp','./assets/trade-factory.webp','./cycle.mjs','./cycle-ui.mjs','./trade.mjs','./trade-ui.mjs','./story.mjs','./story-ui.mjs','./story-evidence-board.mjs','./shopping.mjs','./market-ui.mjs','./market-visual.mjs','./market-register-coins.mjs','./market-basket-board.mjs','./direct-objects.mjs','./civic-cargo-objects.mjs','./family-direct-objects.mjs','./cycle-direct-objects.mjs','./trade-direct-objects.mjs','./touch-objects.mjs','./result-visual.mjs','./visual-choice.mjs','./visual-facility-menu.mjs','./worksheet-w01.mjs','./worksheet-route.mjs','./shop.mjs','./shop-ui.mjs','./bank.mjs','./bank-ui.mjs','./bank-year-visual.mjs','./mayor.mjs','./mayor-ui.mjs','./logistics.mjs','./logistics-ui.mjs','./manifest.webmanifest','./assets/city-map.webp','./assets/video/home-banner-poster.webp','./assets/interior-family.webp','./assets/interior-market.webp','./assets/interior-store.webp','./assets/interior-bank.webp','./assets/interior-mayor.webp','./assets/interior-logistics.webp','./assets/products/apple.webp','./assets/products/banana.webp','./assets/products/basket.webp','./assets/products/book.webp','./assets/products/bread.webp','./assets/products/cookie.webp','./assets/products/eraser.webp','./assets/products/garden.webp','./assets/products/notebook.webp','./assets/products/pencil.webp','./assets/products/rice.webp','./assets/products/snacks.webp','./assets/products/sticker.webp','./assets/products/tea.webp','./assets/products/ticket.webp','./assets/products/water.webp','./docs/samples/keizai-free-sample.pdf','./icon-192.png','./icon-512.png'];
// Keep a release's precached resources together until all older tabs close.
// Install via explicitly versioned network requests. Store only canonical keys.
// Each batch settles before rollback; an incomplete or wrong-version install must fail.
async function installRelease(){
 const scope=self.registration.scope,existed=(await caches.keys()).includes(CACHE);
 const cache=await caches.open(CACHE);
 try{
  for(let offset=0;offset<ASSETS.length;offset+=8){
   const results=await Promise.allSettled(ASSETS.slice(offset,offset+8).map(async path=>{
    const canonical=new URL(path,scope),network=new URL(canonical.href);
    network.searchParams.set('s09-release',RELEASE+EXTRA_ART_REVISION);
    const response=await fetch(new Request(network.href,{cache:'no-store',redirect:'error'}));
    if(!response.ok||response.status!==200)throw Error('Precache HTTP failure: '+path);
    if(path==='./core.mjs'){
     const body=await response.clone().text();
     if(!body.includes("export const VERSION = '"+RELEASE+"'"))throw Error('Core version mismatch during install');
    }
    await cache.put(canonical.href,response);
   }));
   const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason;
  }
  // Check actual stored keys and readability after writes, not just the cache name.
  const keys=new Set((await cache.keys()).map(r=>r.url));
  for(const path of ASSETS){
   const key=new URL(path,scope).href;
   if(!keys.has(key)||!(await cache.match(key))?.ok)throw Error('Incomplete precache: '+path);
  }
  const core=await cache.match(new URL('./core.mjs',scope).href);
  if(!(await core.text()).includes("export const VERSION = '"+RELEASE+"'"))throw Error('Cached core version mismatch');
 }catch(error){
  if(!existed)await caches.delete(CACHE);
  throw error;
 }
}
self.addEventListener('install',e=>{e.waitUntil(installRelease());});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;const u=new URL(e.request.url);const scope=new URL(self.registration.scope);const relative='./'+u.pathname.slice(scope.pathname.length);const home=e.request.mode==='navigate'&&(relative==='./'||relative==='./index.html');if(!ASSETS.includes(relative)&&!home)return;e.respondWith((async()=>{const key=new URL(home?'./index.html':relative,scope).href;const cached=await caches.match(key,{cacheName:CACHE});if(cached)return cached;return new Response('この版の必要なファイルが見つかりません。通信を確認してアプリを開き直してください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});})());});

// Read-only identity of the controller; no forced activation or learner-data access.
self.addEventListener('message',e=>{if(e.data==='S09_CACHE_ID'&&e.ports?.[0])e.ports[0].postMessage({cache:CACHE,scope:self.registration.scope});});
