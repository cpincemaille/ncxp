const V='carnet-nc-v3';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','leaflet.js','leaflet.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='tiles').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!=='GET')return;
  if(u.includes('tile.openstreetmap.org')){ // bonus : tuiles déjà vues gardées, l'app n'en dépend pas
    e.respondWith(caches.open('tiles').then(async c=>{const h=await c.match(e.request);if(h)return h;try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(_){return new Response('',{status:504})}}));return}
  // application : cache d'abord, donc aucune attente de réseau
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(h=>h||fetch(e.request).then(r=>{if(r.ok&&new URL(u).origin===location.origin){const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl))}return r}).catch(()=>caches.match('index.html'))))});
