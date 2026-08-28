const CACHE='itusurv-command-v1.1.1';
const ASSETS=['./','./index.html','./assets/css/style.css','./assets/js/live-data.js','./assets/js/app.js','./manifest.webmanifest','./data/fallback.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin.includes('script.google.com')||u.origin.includes('googleusercontent.com')) return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)));
});
