// Bewaart Rallytijden op het toestel. Met internet krijg je de nieuwste versie;
// zonder internet, of na 3 seconden wachten, start de bewaarde versie.
const NAAM='rallytijden';
const bewaard=()=>caches.open(NAAM).then(c=>c.match('./'));
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(NAAM).then(c=>c.add(new Request('./',{cache:'reload'}))));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  const net=fetch(e.request,{cache:'no-cache'}).then(async a=>{
    if(a.ok&&!a.redirected)await (await caches.open(NAAM)).put('./',a.clone());
    return a;
  });
  const traag=new Promise(k=>setTimeout(k,3000)).then(bewaard).then(a=>a||net);
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,traag]).catch(async f=>{const a=await bewaard();if(a)return a;throw f}));
});
