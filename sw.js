const CACHE='azeem-os-v13-native-professional';
const ASSETS=['./','index.html','assets/styles.css','assets/app.js','assets/icon.svg','assets/avatar.jpg','assets/avatar-full.png','assets/avatar-head.png','assets/avatar-torso.png','assets/avatar-skirt.png','assets/avatar-dupatta.png','assets/avatar-parrot.png','assets/azeem.png','manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.url.includes('/api/'))return; // API always network
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;
  }).catch(()=>caches.match('index.html'))));
});
