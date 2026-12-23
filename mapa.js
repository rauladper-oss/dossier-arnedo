// Mapa de la empresa con viento y zona probable de humo y pavesas (orientativo)
window.MAPA = (() => {
let LP = null, map = null, capa = null, mk = null, corrigiendo = false;
const carga = () => LP || (LP = new Promise((ok, ko) => {
  const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "lib/leaflet.css"; document.head.appendChild(c);
  const s = document.createElement("script"); s.src = "lib/leaflet.js"; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
}));
const R = 6371000, P = Math.PI / 180;
function dest(lat, lon, rumbo, m){
  const d = m / R, b = rumbo * P, f1 = lat * P, l1 = lon * P;
  const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
  return [f2 / P, l2 / P];
}
const cono = (g, to, ang, m0, m1) => { const pts = []; for (let a = -ang; a <= ang; a += 5) pts.push(dest(g.lat, g.lon, to + a, m1));
  if (m0) for (let a = ang; a >= -ang; a -= 5) pts.push(dest(g.lat, g.lon, to + a, m0)); else pts.push([g.lat, g.lon]); return pts; };

async function view(app, hdr, d, esc){
  app.innerHTML = hdr + `<div class="mapw"><div id="lmap"></div>
    <div class="mpan" id="mpan"><p class="muted">Cargando viento…</p></div>
    <div class="mley"><span><i style="background:#c62828"></i>Pavesas y naves expuestas</span><span><i style="background:#f5a400"></i>Humo probable</span><span><i class="dsh"></i>Viento próximas horas</span></div>
    <div class="mbtn"><button type="button" class="btn sm" id="mfix">Corregir ubicación</button><a class="btn sm" id="mgg" target="_blank" rel="noopener">Google Maps</a></div></div>
    <p class="muted mnota">Orientativo, no es un modelo de dispersión. La zona se dibuja con el viento del modelo a 10 m; el humo real lo marcan el relieve, las naves y la columna. Manda lo que ves.</p>`;
  const loc = (d.routes || []).find(r => r.loc); if (loc) document.getElementById("mgg").href = loc.loc; else document.getElementById("mgg").remove();
  try { await carga(); } catch (e) { document.getElementById("lmap").innerHTML = `<p class="muted pad">No se pudo cargar el mapa. Comprueba la conexión.</p>`; return; }
  if (!document.getElementById("lmap")) return;
  const g0 = await VIENTO.coords(d);
  map = L.map("lmap", {zoomControl: false, attributionControl: true}).setView([g0.lat, g0.lon], 16);
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: "© OpenStreetMap"});
  const foto = L.tileLayer("https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/{z}/{x}/{-y}.jpeg", {maxZoom: 20, maxNativeZoom: 19, attribution: "PNOA © IGN"});
  const cat = L.tileLayer.wms("https://ovc.catastro.meh.es/Cartografia/WMS/ServidorWMS.aspx", {layers: "Catastro", format: "image/png", transparent: true, version: "1.1.1", attribution: "© Catastro", minZoom: 15, opacity: .7});
  let fallos = 0; foto.on("tileerror", () => { if (++fallos === 4 && map.hasLayer(foto)) { map.removeLayer(foto); osm.addTo(map); } });
  foto.addTo(map); cat.addTo(map);
  L.control.layers({"Foto aérea": foto, "Mapa": osm}, {"Parcelas (Catastro)": cat}, {position: "topright"}).addTo(map);
  L.control.zoom({position: "topright"}).addTo(map);
  capa = L.layerGroup().addTo(map); let ajustado = false;
  const pinta = async (forzar) => {
    const pan = document.getElementById("mpan"); if (!pan) return;
    let r; try { r = await VIENTO.viento(d, forzar); } catch (e) { pan.innerHTML = `<p class="muted">Sin conexión: sin datos de viento.</p>`; return; }
    const {w, g, viejo} = r, c = w.current, v = Math.round(c.wind_speed_10m), ra = Math.round(c.wind_gusts_10m || 0), dir = c.wind_direction_10m, to = dir + 180;
    const fuerza = Math.max(v, ra * .7), col = fuerza >= 40 ? "#c62828" : fuerza >= 20 ? "#a85f00" : "#1a5c8a";
    const ang = v < 10 ? 35 : v < 25 ? 25 : 15, m1 = 150, m2 = Math.min(1500, Math.max(400, 300 + 20 * v));
    capa.clearLayers();
    const pc = cono(g, to, ang, m1, m2);
    if (!ajustado) { map.fitBounds(L.latLngBounds(pc).extend([g.lat, g.lon]), {paddingTopLeft: [20, 120], paddingBottomRight: [20, 120], maxZoom: 17}); ajustado = true; }
    L.polygon(pc, {color: "#f5a400", weight: 1, fillColor: "#f5a400", fillOpacity: .28}).addTo(capa);
    L.polygon(cono(g, to, ang, 0, m1), {color: "#c62828", weight: 1, fillColor: "#c62828", fillOpacity: .38}).addTo(capa);
    const h = w.hourly, i0 = h ? h.time.findIndex(t => new Date(t) > new Date(c.time)) : -1;
    if (i0 >= 0) [0, 1, 2].map(k => i0 + k).filter(i => i < h.time.length).forEach(i => {
      const p = dest(g.lat, g.lon, h.wind_direction_10m[i] + 180, m2);
      L.polyline([[g.lat, g.lon], p], {color: "#0b1f3a", weight: 2, dashArray: "6 6"}).addTo(capa);
      L.marker(p, {icon: L.divIcon({className: "mhl", html: new Date(h.time[i]).toLocaleTimeString("es-ES", {hour: "2-digit", minute: "2-digit"}), iconSize: [44, 18]})}).addTo(capa);
    });
    mk = L.circleMarker([g.lat, g.lon], {radius: 9, color: "#fff", weight: 3, fillColor: "#0b1f3a", fillOpacity: 1}).addTo(capa).bindTooltip(esc(d.name), {permanent: false});
    L.marker(dest(g.lat, g.lon, to + ang + 6, m2), {icon: L.divIcon({className: "mhl b", html: `${Math.round(m2 / 10) * 10} m`, iconSize: [54, 18]})}).addTo(capa);
    pan.innerHTML = `<div class="mpt">${VIENTO.brujula(dir, col, true)}<div><b style="color:${col}">${v} km/h</b><span>Rachas ${ra}</span><span>Del ${VIENTO.r8(dir)} → al <b>${VIENTO.r8(to)}</b></span></div></div>
      <small>${viejo ? "Sin conexión · dato de las " : ""}${new Date(w._at).toLocaleTimeString("es-ES", {hour: "2-digit", minute: "2-digit"})} · ${VIENTO.DONDE[g.src] || ""}${g.src === "polígono" ? " <b>(aprox.)</b>" : ""}</small>`;
    pan.onclick = () => pinta(true);
  };
  await pinta();
  const t = setInterval(() => document.getElementById("lmap") ? pinta(true) : clearInterval(t), 5 * 60e3);
  const bf = document.getElementById("mfix");
  bf.onclick = () => { corrigiendo = !corrigiendo; bf.textContent = corrigiendo ? "Toca la nave en el mapa" : "Corregir ubicación"; bf.classList.toggle("on", corrigiendo); };
  map.on("click", e => { if (!corrigiendo) return; VIENTO.fija(d, e.latlng.lat, e.latlng.lng); corrigiendo = false; bf.textContent = "Corregir ubicación"; bf.classList.remove("on"); pinta(true); });
}
return { view };
})();
