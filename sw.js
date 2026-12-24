const C = "dossier-v18e";
const FILES = ["./", "index.html", "croquis.json", "manifest.json", "icon-192.png", "icon-512.png", "supabase.js", "guia.js", "app.js", "data.js", "data-cal.js", "zmaps.js", "viento.js", "mapa.js", "lib/leaflet.js", "lib/leaflet.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("dossier-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || c.match("index.html")))));
});
