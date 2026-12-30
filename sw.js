const C = "dossier-v43";
const FILES = ["./", "index.html", "datos.json", "empresas.html", "envio.js", "piel.css", "mapas.js", "planos.js", "planos-centros.js", "onu.js", "mas.js", "centros.html", "croquis.json", "manifest.json", "icon-192.png", "icon-512.png", "supabase.js", "guia.js", "app.js", "data.js", "data-cal.js", "zmaps.js", "viento.js", "mapa.js", "lib/leaflet.js", "lib/leaflet.css"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES.filter(f => f !== "croquis.json")).then(() => Promise.allSettled(["croquis.json", ...[1,2,3,4,5,6,7,8].map(n => `croquis-${n}.json`)].map(f => c.add(f))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("dossier-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || c.match("index.html")))));
});
