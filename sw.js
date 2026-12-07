/* Decision Ledger service worker: caches everything on first visit, then serves from the phone.
   Change VERSION whenever you upload a new build. */
const VERSION = 'v5';
const CACHE='decision-ledger-'+VERSION;
const CORE=["./", "./index.html", "./fonts.css", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./dm-sans-latin-ext-400-normal.woff2", "./dm-sans-latin-400-normal.woff2", "./dm-sans-latin-ext-500-normal.woff2", "./dm-sans-latin-500-normal.woff2", "./dm-sans-latin-ext-600-normal.woff2", "./dm-sans-latin-600-normal.woff2", "./dm-sans-latin-ext-700-normal.woff2", "./dm-sans-latin-700-normal.woff2", "./bricolage-grotesque-latin-ext-600-normal.woff2", "./bricolage-grotesque-latin-600-normal.woff2", "./bricolage-grotesque-latin-ext-700-normal.woff2", "./bricolage-grotesque-latin-700-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('decision-ledger-')===0&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    let hit=await c.match(r,{ignoreSearch:true});
    if(!hit&&r.mode==='navigate')hit=await c.match('./index.html');
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res;}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit;}
    return (await net)||new Response('Offline',{status:503});
  }));
});
