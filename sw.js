const CACHE="skychef-2.4.0";
const FILES=["./","app.js","config.js","dotgothic16-latin-400-normal.woff2","firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","img.js","index.html","manifest.webmanifest","pixelify-sans-latin-400-normal.woff2","pixelify-sans-latin-700-normal.woff2","press-start-2p-latin-400-normal.woff2","styles.css"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("skychef-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
// Abre rápido aunque el internet esté lento: usa lo guardado si la red tarda más de 2.5 s y deja lista la versión nueva.
const NET_WAIT=2500;
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin) return;   // Firebase y avisos van directo
  if(e.request.headers.get("range")) return;                          // música: el navegador la pide por partes
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{ if(r&&r.ok&&r.status===200){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))} return r; });
  e.respondWith((async()=>{
    const saved=await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==="navigate"?await caches.match("index.html"):undefined);
    if(!saved) return net.catch(()=>caches.match("index.html"));
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok?r:saved,()=>saved),new Promise(res=>setTimeout(()=>res(saved),NET_WAIT))]);
  })());
});
self.addEventListener("push",e=>{ let d={}; try{ d=e.data?e.data.json():{}; }catch(_){ d={body:e.data?e.data.text():""}; }
  e.waitUntil(self.registration.showNotification(d.title||"Sky's Chef",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||undefined,data:{url:d.url||"./"}})); });
self.addEventListener("notificationclick",e=>{ e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{ for(const c of l){ if("focus" in c) return c.focus(); } return clients.openWindow((e.notification.data&&e.notification.data.url)||"./"); })); });
