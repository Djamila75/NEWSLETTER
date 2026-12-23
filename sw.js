/* réseau d'abord (toujours la dernière version), copie locale si hors connexion */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:"no-cache"}).then(rep=>{if(rep.ok){const c=rep.clone();caches.open("conciergerie").then(k=>k.put(r,c))}return rep}).catch(()=>caches.match(r,{ignoreSearch:true})))});
