// MARINA MARTINS COSTA — 2026 | cache exclusivamente da interface.
const VERSION='jean-luc-ui-0.12.24';
const ROOT=new URL('./',self.location.href);
const FILES=['./','preview-host.html','preview-host.html?v=0.12.21-rev21h','index.html','manifest.webmanifest','app.js','projects.js','projects.js?v=0.11','pwa.js','pwa.js?v=0.12.23','regras-permanentes.js','regras-permanentes.js?v=0.12.22','conexao.js','conexao.js?v=0.12.24','organizar-pedido.js','organizar-pedido.js?v=0.12.24','extensoes.json','extensoes.json?v=0.12.22','local-core.js','local-core.js?v=0.12.22','local-ui.js','local-ui.js?v=0.12.24','local-publish.js','local-publish.js?v=0.12.22','assets/jean-luc.png','assets/icon-192.png','assets/icon-512.png'];
const ALLOWED=new Set(FILES.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,ROOT),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jean-luc-ui-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!ALLOWED.has(e.request.url))return;
 const url=new URL(e.request.url);
 if(url.pathname===new URL('extensoes.json',ROOT).pathname){
  e.respondWith(caches.open(VERSION).then(async c=>{try{const response=await fetch(e.request,{cache:'no-store'});if(response.ok){await c.put(e.request,response.clone());return response;}}catch{}return (await c.match(e.request))||Response.error();}));return;
 }
 e.respondWith(caches.open(VERSION).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
