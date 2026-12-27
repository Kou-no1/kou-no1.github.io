// Trial-only scoped worker. Never delete or modify the parent museum PWA cache.
const CACHE='manabitane-lab3d-s58-dev-v20',base=self.registration.scope;
const core=['./nib.html','./nib.css','./nib.mjs','./nib-geometry.mjs','./nib-model.mjs','./engine.mjs','./pair.html','./pair-model.mjs','./pair.mjs','./knock.html','./knock.mjs','./knock-model.mjs','./knock-diagram.mjs','./knock.css','./','./index.html','./lab.css','./lesson.js','./ui.js','./offline.js','./observation.js','./compare.js','./cross.js','./course.js','./course-ui.js','./print-course.html','./print-course.css','./print-course.js','./phase2.js','./phase2-2d.js','./phase3.js','./phase3-2d.js','../data.js','../core.js','../mechanisms.js','../ratio-lab.js','../expansion-data.js','../card-access.js'];
const optional=['./runtime3d/RoomEnvironment.js','./knock-geometry.mjs','./mechanisms.mjs','./phase2-geometry.mjs','./phase3-geometry.mjs','./runtime3d/three.module.min.js','./runtime3d/three.core.min.js','./runtime3d/LICENSE.txt','./runtime3d/manifest.json'];
const url=p=>new URL(p,base).href;
const requests=paths=>paths.map(p=>new Request(url(p),{cache:'reload'}));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(requests(core));
 // Empty optional caches are not prepared. Inspect the exact local runtime URL.
 try{
  for(const name of await caches.keys()){
   if(name===CACHE||!/^manabitane-lab3d-s58-dev-v\d+$/.test(name))continue;
   const old=await caches.open(name);
   // v14–v19 used vendor/; Pages excluded that path in the initial trial.
   if(await old.match(url('./vendor/three.module.min.js'))||await old.match(url('./runtime3d/three.module.min.js'))){
    await c.addAll(requests(optional));break;
   }
  }
 }catch{/* Optional 3D migration must not prevent a usable 2D update. */}
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data?.type!=='prepare-3d'||!e.ports[0])return;e.waitUntil((async()=>{try{const c=await caches.open(CACHE);await c.addAll(optional.map(p=>new Request(url(p),{cache:'reload'})));e.ports[0].postMessage({ok:true});}catch{e.ports[0].postMessage({ok:false});}})());});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const href=e.request.url;if(![...core,...optional].map(url).includes(href))return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));});
