const CACHE='msilab-v0.14.0';
const FILES=["./","./index.html","./styles.css","./app.js","./consistency.js","./storage-merge.js","./report.js","./differential.js","./guided.js","./patients.js","./study-assistant.js","./updates.js","./editions.js","./export-csv.js","./protocol.js","./lumbar-source.js","./guide.js","./modules.js","./hip.js","./shoulder.js","./regional-engine.js","./regional-guides.js","./media.js","./record-extras.js","./biomechanics.js","./media-ui.js","./photos.js","./extra-videos.js","./videos.json","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('msilab-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data?.type==='MSI_VERSION'&&e.ports?.[0])e.ports[0].postMessage({version:'0.14.0'})});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(new URL(e.request.url).pathname===new URL('./version.json',self.registration.scope).pathname)return;
 // The public video catalogue can be updated independently of the app.
 if(new URL(e.request.url).pathname===new URL('./videos.json',self.registration.scope).pathname){
  e.respondWith((async()=>{
   try{const response=await fetch(e.request,{cache:'no-store'});if(!response.ok)throw Error('Catalog unavailable');const cache=await caches.open(CACHE);await cache.put('./videos.json',response.clone());return response}
   catch{const cache=await caches.open(CACHE),hit=await cache.match('./videos.json');if(!hit)return Response.error();const headers=new Headers(hit.headers);headers.set('X-MSI-Catalog-Cache','offline');return new Response(await hit.arrayBuffer(),{status:200,headers})}
  })());return;
 }
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())));
});
