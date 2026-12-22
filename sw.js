const V='budget-2',F=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('budget-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* Сначала сеть, чтобы обновления приходили сразу. Если за 3 секунды ответа нет, открываем сохранённую версию */
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const saved=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):undefined));
 const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r});
 e.waitUntil(net.catch(()=>{}));
 const slow=new Promise(r=>setTimeout(r,3000)).then(saved).then(r=>r||net);
 e.respondWith(Promise.race([net.catch(()=>saved().then(r=>r||Response.error())),slow]));
});
