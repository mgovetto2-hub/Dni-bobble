const CACHE='dni-bobble-v10-7';
const FRAMES=[];
for(const mode of ['idle','walk']) for(let i=0;i<6;i++) FRAMES.push(`./boss_frames/${mode}_${i}.png`);
for(const mode of ['attack']) for(let i=0;i<4;i++) FRAMES.push(`./boss_frames/${mode}_${i}.png`);
for(const mode of ['damage']) for(let i=0;i<3;i++) FRAMES.push(`./boss_frames/${mode}_${i}.png`);
const FILES=['./','./index.html','./style.css?v=10.7','./game.js?v=10.7','./manifest.webmanifest','./icon.svg','./jefe_registro.png',...FRAMES];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{await Promise.all(FILES.map(async url=>{try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response)}catch(_){}})})).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('dni-bobble-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;}).catch(()=>caches.match(event.request).then(response=>response||caches.match('./index.html'))));});
