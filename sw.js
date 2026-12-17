const SHELL="shell-v1",SPR="sprites-v1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==SPR).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.hostname==="raw.githubusercontent.com"){ // imagens: cache primeiro
    e.respondWith(caches.open(SPR).then(async c=>{const m=await c.match(e.request.url);if(m)return m;
      const r=await fetch(e.request);if(r.ok&&r.type!=="opaque")c.put(e.request.url,r.clone());return r}));return}
  if(u.origin===location.origin){ // app: rede primeiro, cache se offline
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(SHELL).then(c=>c.put(e.request,cl))}return r})
      .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))))}});
