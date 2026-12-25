const cacheName='daymark-web-1'
const assets=['./','routines.js','routines.css','index.html','extras.css','scenes.js','scenes.css','play.js','library.js','classics.js','catalog.js','accounts.js','app.js','app.css','dawn.svg','mark.svg','app.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||url.origin!==location.origin||!assets.some(file=>url.pathname===new URL(file,self.registration.scope).pathname))return
  e.respondWith(fetch(e.request).then(async res=>{
    if(res.ok)(await caches.open(cacheName)).put(e.request,res.clone())
    return res
  }).catch(()=>caches.match(e.request)))
})
