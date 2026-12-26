const CACHE = 'dni-bobble-v12-1-0';
const ASSETS = [];
for (const mode of ['idle', 'walk']) for (let i = 0; i < 6; i++) ASSETS.push(`./boss_frames/${mode}_${i}.png?v=12.1`);
for (let i = 0; i < 4; i++) ASSETS.push(`./boss_frames/attack_${i}.png?v=12.1`);
for (let i = 0; i < 3; i++) ASSETS.push(`./boss_frames/damage_${i}.png?v=12.1`);
for (let i = 0; i < 16; i++) ASSETS.push(`./agent_frames/frame_${i}.png?v=12.1`);
for (const mode of ['idle', 'walk', 'jump', 'throw']) for (let i = 0; i < 4; i++) ASSETS.push(`./specialist_frames/${mode}_${i}.png?v=12.1`);
for (let type = 0; type < 4; type++) for (let i = 0; i < 4; i++) ASSETS.push(`./enemy_frames/type${type}_${i}.png?v=12.1`);
for (const name of ['printer_maldita','director_archivos','guardian_expedientes','ministro_caos']) ASSETS.push(`./boss_worlds/${name}.png?v=12.1`);
const FILES = ['./', './index.html', './style.css?v=12.1', './game.js?v=12.1', './manifest.webmanifest', './icon.svg', './jefe_registro.png', ...ASSETS];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async url => {
      try { const response = await fetch(url, { cache: 'reload' }); if (response.ok) await cache.put(url, response); } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('dni-bobble-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
