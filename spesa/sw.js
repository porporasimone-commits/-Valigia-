/* App Valigia: funziona senza rete e mostra le notifiche */
/* App Spesa: funziona senza rete e mostra le notifiche */
const C='spesa-1',H='/spesa/';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(H)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(H,k))}return r}).catch(()=>caches.match(H)))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titolo||'Spesa',{body:d.testo||'',tag:d.id||undefined}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{const w=l.find(x=>x.url.includes(H));return w?w.focus():self.clients.openWindow(H)}))});
