const VERSION = '19.0';
const CACHE = 'dni-bobble-v' + VERSION;
const ASSETS = [];
for(let i=1;i<=5;i++) ASSETS.push(`./worlds/world${i}.jpg`);
for (const mode of ['idle','walk']) for(let i=0;i<6;i++) ASSETS.push(`./boss_frames/${mode}_${i}.png`);
for(let i=0;i<4;i++) ASSETS.push(`./boss_frames/attack_${i}.png`);
for(let i=0;i<3;i++) ASSETS.push(`./boss_frames/damage_${i}.png`);
for(let i=0;i<16;i++) ASSETS.push(`./agent_frames/frame_${i}.png`);
for(const mode of ['idle','walk','jump','throw']) for(let i=0;i<4;i++) ASSETS.push(`./specialist_frames/${mode}_${i}.png`);
for(let t=0;t<4;t++) for(let i=0;i<4;i++) ASSETS.push(`./enemy_frames/type${t}_${i}.png`);
for(const name of ['dividido','perseguidor','escolta']) for(let i=0;i<4;i++) ASSETS.push(`./enemy_frames/${name}_${i}.png`);
ASSETS.push('./enemy_frames/special_enemies_atlas.png');
for(const mode of ['idle','walk','attack','damage','defeat']) for(let i=0;i<({idle:4,walk:6,attack:6,damage:3,defeat:6}[mode]);i++) ASSETS.push(`./boss_frames/boss1_${mode}_${i}.png`);
ASSETS.push('./boss_frames/boss1_design_reference.png');
for(const name of ['printer_maldita','director_archivos','guardian_expedientes','ministro_caos']) ASSETS.push(`./boss_worlds/${name}.png`);
const FILES=['./','./index.html','./style.css','./game.js','./manifest.webmanifest','./icon.svg','./jefe_registro.png','./version.json',...ASSETS];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(FILES.map(async url=>{try{const r=await fetch(url,{cache:'reload'});if(r.ok)await cache.put(url,r);}catch(_){}}));
})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys(); await Promise.all(keys.filter(k=>k.startsWith('dni-bobble-v')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith('/version.json')){event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>caches.match('./version.json')));return;}
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE), cached=await cache.match(event.request);
   if(cached)return cached;
   try{const response=await fetch(event.request);if(response.ok)cache.put(event.request,response.clone());return response;}
   catch(_){return cached||cache.match('./index.html');}
 })());
});
