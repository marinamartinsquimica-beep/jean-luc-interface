// MARINA MARTINS COSTA — 2026 | cache exclusivamente da interface.
const VERSION='jean-luc-ui-0.7.0';
const ROOT=new URL('./',self.location.href);
const FILES=['./','index.html','manifest.webmanifest','app.js','projects.js','pwa.js','conexao.js','extensoes.json','assets/jean-luc.png','assets/icon-192.png','assets/icon-512.png'];
const ALLOWED=new Set(FILES.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jean-luc-ui-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!ALLOWED.has(e.request.url))return;
 e.respondWith(caches.open(VERSION).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
