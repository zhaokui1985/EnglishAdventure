self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cache)
 await store.addAll(assets.map(path=>'./'+path))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 if(url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const store=await caches.open(cache)
  return await store.match(url.href===self.registration.scope?'./index.html':event.request,{ignoreSearch:true})||fetch(event.request)
 })())
})
