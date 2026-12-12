// Party Time service worker: app shell precached at install; pose model + wasm cached right after so the camera games work offline.
const VER='50ae33fd52',SHELL_C='pt-shell-'+VER,MP_C='pt-mp-0.10.14';
const SHELL=["./", "index.html", "manifest.webmanifest", "css/app.css", "fonts/Barlow-500.woff2", "fonts/Barlow-600.woff2", "fonts/Barlow-700.woff2", "fonts/BarlowCondensed-600.woff2", "fonts/BarlowCondensed-700.woff2", "fonts/BarlowCondensed-800.woff2", "js/core/moves.js", "js/core/parse.js", "js/core/synth.js", "js/core/players.js", "js/core/voice.js", "js/core/sfx.js", "js/core/art.js", "js/core/pose.js", "js/core/stage.js", "js/core/lobby.js", "js/app.js", "js/games/simon/engine.js", "js/games/simon/ui.js", "js/games/chop/engine.js", "js/games/chop/art.js", "js/games/chop/ui.js", "js/games/rocket/engine.js", "js/games/rocket/art.js", "js/games/rocket/ui.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const MP=['mp/vision_bundle.mjs','mp/pose_landmarker_lite.task','mp/wasm/vision_wasm_internal.js','mp/wasm/vision_wasm_internal.wasm','mp/wasm/vision_wasm_nosimd_internal.js','mp/wasm/vision_wasm_nosimd_internal.wasm'];
async function warmMP(){const c=await caches.open(MP_C);for(const u of MP){if(!(await c.match(u))){try{const r=await fetch(u,{cache:'no-cache'});if(r.ok)await c.put(u,r)}catch(e){}}}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL_C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('pt-shell-')&&k!==SHELL_C)await caches.delete(k);await self.clients.claim();warmMP()})())});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  if(e.request.mode==='navigate'){const c=await caches.open(SHELL_C);try{const r=await fetch(e.request);if(r.ok)c.put('index.html',r.clone());return r}catch(err){return (await c.match('index.html'))||(await c.match('./'))}}
  const hit=await caches.match(e.request,{ignoreSearch:true});if(hit)return hit;
  const r=await fetch(e.request);
  if(r.ok&&u.pathname.includes('/mp/')){const c=await caches.open(MP_C);c.put(e.request,r.clone())}
  return r})())});
