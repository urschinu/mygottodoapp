const nameTag='daymark-v1';
const shell=['./','./index.html','./app.js','./style.css','./lake.svg','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(nameTag).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith('daymark-') && k!==nameTag) await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin) return;
 const path=shell.find(p=>new URL(p,self.registration.scope).pathname===url.pathname);
 if(!path) return;
 e.respondWith((async()=>{
  try{
   const res=await fetch(e.request);
   if(res.ok&&!res.redirected&&!url.search) await (await caches.open(nameTag)).put(path,res.clone()).catch(()=>{});
   return res;
  }catch{return (await caches.match(path)) || Response.error()}
 })());
});
