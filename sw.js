const CACHE='mood-sic-v20';
const ASSETS=[
  './','./index.html','./mobile.css','./redesign.css','./redesign.js',
  './screens.css','./screens.js','./auth.css','./auth-config.js','./auth.js',
  './cloud-audio.js','./penguin.js','./recommendations.js','./manifest.json',
  './catalog.js','./artist-search.js','./catalog.json','./plans.js','./account-menu.js',
  './statistics.js','./themes.js','./sleep-timer.js','./penguin-interactions.js',
  './playlists.js','./lyrics-search.js','./queue.js',
  './android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.webp',
  './android/app/src/main/ic_launcher-playstore.png'
];
self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  );
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  event.respondWith(
    caches.match(event.request).then(cached=>{
      if(cached)return cached;
      return fetch(event.request).then(response=>{
        if(response&&response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put(event.request,copy));
        }
        return response;
      }).catch(()=>caches.match('./index.html'));
    })
  );
});
