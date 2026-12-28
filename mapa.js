// Mapa de la empresa con viento y zona probable de humo y pavesas (orientativo)
window.MAPA = (() => {
const Z = {c: 50, t: 100, f: 200}, SELP = {}; let GEN = 0;
// Distancias GRE 2024 (guías naranjas y Tablas 1 y 3). c = aislamiento inmediato, f = aislar si hay incendio con depósito/carro, r = prioridad (0 = más peligroso)
const GRE = {
  "1005": {c: 100, f: 1600, r: 0, nota: "Tóxico por inhalación. Fuga grande: aislar 150 m (cisterna) o 30 m (varias botellas) y proteger a favor del viento hasta 0,9 km de día y 2 km de noche (Tabla 3)."},
  "1397": {c: 25, f: 800, r: 0, nota: "Con agua desprende fosfina. Derrame grande en agua: aislar 400 m y proteger 1,6 km de día y 4,7 km de noche (Tabla 1). No usar agua."},
  "1001": {c: 100, f: 200, r: 1, nota: "Botellas: 200 m provisional. Si es un depósito fijo de GLP afectado por el fuego: aislar 1.600 m (GRE)."}, "1011": {c: 100, f: 200, r: 1, nota: "Botellas: 200 m provisional. Si es un depósito fijo de GLP afectado por el fuego: aislar 1.600 m (GRE)."}, "1075": {c: 100, f: 200, r: 1, nota: "Botellas: 200 m provisional. Si es un depósito fijo de GLP afectado por el fuego: aislar 1.600 m (GRE)."}, "1978": {c: 100, f: 200, r: 1, nota: "Botellas: 200 m provisional. Si es un depósito fijo de GLP afectado por el fuego: aislar 1.600 m (GRE)."},
  "1072": {c: 100, f: 200, r: 2, nota: "Botellas: 200 m provisional. Depósito de oxígeno afectado por el fuego: aislar 800 m (GRE)."}, "2067": {c: 25, f: 800, r: 2, nota: "Nitrato amónico en tanque o carro con fuego: aislar 1.600 m."}, "2468": {c: 25, f: 800, r: 2},
  "1090": {c: 50, f: 800, r: 3}, "1170": {c: 50, f: 800, r: 3}, "1193": {c: 50, f: 800, r: 3}, "1133": {c: 50, f: 800, r: 3}, "1145": {c: 50, f: 800, r: 3},
  "1202": {c: 50, f: 800, r: 3}, "1203": {c: 50, f: 800, r: 3}, "1263": {c: 50, f: 800, r: 3}, "3166": {c: 50, f: 800, r: 3}, "1173": {c: 50, f: 800, r: 3},
  "1210": {c: 50, f: 800, r: 3}, "1230": {c: 50, f: 800, r: 3}, "1289": {c: 50, f: 800, r: 3},
  "2078": {c: 50, f: 800, r: 4}, "2588": {c: 25, f: 800, r: 4}, "2902": {c: 50, f: 800, r: 4},
  "1350": {c: 25, f: 800, r: 5}, "1830": {c: 50, f: 800, r: 6}, "1791": {c: 50, f: 800, r: 6}, "1824": {c: 50, f: 800, r: 6},
  "3090": {c: 25, f: 800, r: 7}, "3480": {c: 25, f: 500, r: 7}, "3159": {c: 100, f: 800, r: 8}, "1006": {c: 100, f: 200, r: 8}, "1013": {c: 100, f: 800, r: 8}
};
function lista(d){
  if (typeof ONU === "undefined") return [];
  const ps = [];
  (d.mat || []).forEach(([n]) => { const k = Object.keys(ONU).find(x => String(n).replace(/<[^>]+>/g, "").startsWith(x)); if (!k) return;
    ONU[k].forEach(([un, nom, gu]) => { const z = GRE[un]; if (z && !ps.some(p => p.un === un)) ps.push({...z, un, nom, gu, t: Math.min(z.c * 2, Math.round((z.c + z.f) / 2))}); }); });
  return ps.sort((x, y) => x.r - y.r || y.c - x.c || y.f - x.f);
}
function peor(d){
  const ps = lista(d); if (!ps.length) return null;
  const p = {...ps[0]}, pf = ps.reduce((x, y) => y.f > x.f ? y : x, ps[0]);
  p.c = Math.max(...ps.map(x => x.c)); p.f = pf.f; p.t = Math.min(p.c * 2, Math.round((p.c + p.f) / 2)); if (pf.un !== p.un) p.fpor = pf;
  return p;
}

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

async function view(app, hdr, d, esc, modo){
  const gen = ++GEN;
  const ZON = modo === "zonas", LS = ZON ? lista(d) : [], SEL = ZON ? (SELP[d.id] || "") : "";
  const PZ = ZON ? (SEL && LS.find(p => p.un === SEL)) || peor(d) : null;
  if (ZON) { if (PZ) { Z.c = PZ.c; Z.t = PZ.t; Z.f = PZ.f; } else { Z.c = 50; Z.t = 100; Z.f = 200; } }
  app.innerHTML = hdr + `<div class="mseg"><button type="button" data-m=""${ZON ? "" : ' class="on"'}>Humo</button><button type="button" data-m="zonas"${ZON ? ' class="on"' : ""}>Zonas de seguridad</button></div><div class="mapw"><div id="lmap"></div>
    <div class="mpan" id="mpan"><p class="muted">Cargando viento…</p></div>
    ${ZON ? `<div class="mzon"><div class="mprod">${PZ ? (LS.length > 1 ? `<select id="mpsel" aria-label="Producto para las zonas"><option value="">Todos (lo más restrictivo) · ${peor(d).c}/${peor(d).t}/${peor(d).f} m</option>${LS.map(p => `<option value="${p.un}"${p.un === SEL ? " selected" : ""}>${esc(p.nom)} (ONU ${p.un}) · ${p.c}/${p.t}/${p.f} m</option>`).join("")}</select>` : `<b>${esc(PZ.nom)}</b> · ONU ${PZ.un} · guía ${PZ.gu}`)
      + (!SEL && PZ.fpor ? `<small>Caliente por ${esc(PZ.nom)} · fría por ${esc(PZ.fpor.nom)}</small>` : SEL ? `<small>Guía ${PZ.gu}</small>` : "")
      + (PZ.nota ? `<small>${esc(PZ.nota)}</small>` : "") : "Sin producto con número ONU: distancias por defecto, ajústalas"}</div><div id="mzr"></div></div>` : `<div class="mley"><span><i style="background:#c62828"></i>Pavesas y naves expuestas</span><span><i style="background:#f5a400"></i>Humo probable</span><span><i class="dsh"></i>Viento próximas horas</span></div>`}
    <div class="mbtn"><button type="button" class="btn sm" id="mfix">Corregir ubicación</button><a class="btn sm" id="mgg" target="_blank" rel="noopener">Google Maps</a></div></div>
    ${ZON ? `<p class="muted mnota">Caliente: aislamiento inicial de la GRE 2024. Templada: el doble (sin pasar de la mitad del camino a la fría). Fría: aislar si el fuego afecta a depósitos o carros (GRE); botellas de gas, 200 m provisional. Distancias de transporte, no de una nave: manda el criterio del mando. La zona caliente se alarga en el sentido del viento.</p>` : `<p class="muted mnota">Orientativo, no es un modelo de dispersión. La zona se dibuja con el viento del modelo a 10 m; el humo real lo marcan el relieve, las naves y la columna. Manda lo que ves.</p>`}`;
  const ms = document.getElementById("mpsel"); if (ms) ms.onchange = () => { SELP[d.id] = ms.value; view(app, hdr, d, esc, modo); };
  app.querySelectorAll(".mseg button").forEach(b => b.onclick = () => location.replace(`#/e/${d.id}/mapa${b.dataset.m ? "/" + b.dataset.m : ""}`));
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
    let r; let sv = false; try { r = await VIENTO.viento(d, forzar); } catch (e) { pan.innerHTML = `<p class="muted"><b>Sin datos del viento.</b> Mira el humo.</p>`; if (!ZON) return; sv = true; r = {g: await VIENTO.coords(d), w: {current: {wind_speed_10m: 0, wind_gusts_10m: 0, wind_direction_10m: 0}}}; }
    const {w, g, viejo} = r, c = w.current, v = Math.round(c.wind_speed_10m), ra = Math.round(c.wind_gusts_10m || 0), dir = c.wind_direction_10m, to = dir + 180;
    const fuerza = Math.max(v, ra * .7), col = fuerza >= 40 ? "#c62828" : fuerza >= 20 ? "#a85f00" : "#1a5c8a";
    const ang = v < 10 ? 35 : v < 25 ? 25 : 15, m1 = 150, m2 = Math.min(1500, Math.max(400, 300 + 20 * v));
    capa.clearLayers();
    if (ZON) {
      const anillo = (r0, r1, col, op) => { const ext = [], inn = []; for (let a = 0; a <= 360; a += 6) { ext.push(dest(g.lat, g.lon, a, r1)); if (r0) inn.push(dest(g.lat, g.lon, a, r0)); }
        L.polygon(r0 ? [ext, inn] : ext, {color: col, weight: 2, fillColor: col, fillOpacity: op}).addTo(capa); };
      anillo(Z.t, Z.f, "#2e7d32", .16); anillo(Z.c, Z.t, "#f5c518", .30);
      if (!sv) L.polygon([...cono(g, to, 30, 0, Z.c * 2)], {color: "#c62828", weight: 2, fillColor: "#c62828", fillOpacity: .40}).addTo(capa);
      anillo(0, Z.c, "#c62828", .40);
      const pma = dest(g.lat, g.lon, dir, Z.f + 25);
      if (!sv) L.marker(pma, {icon: L.divIcon({className: "mhl g", html: "PMA · acceso", iconSize: [84, 18]})}).addTo(capa);
      if (!sv) L.polyline([pma, [g.lat, g.lon]], {color: "#2e7d32", weight: 2, dashArray: "4 6"}).addTo(capa);
      [[Z.c, "#c62828"], [Z.t, "#a88400"], [Z.f, "#2e7d32"]].forEach(([r, c]) => L.marker(dest(g.lat, g.lon, to - 90, r), {icon: L.divIcon({className: "mhl", html: `<span style="color:${c}">●</span> ${r} m`, iconSize: [58, 18]})}).addTo(capa));
      mk = L.circleMarker([g.lat, g.lon], {radius: 8, color: "#fff", weight: 3, fillColor: "#0b1f3a", fillOpacity: 1}).addTo(capa);
      if (!ajustado) { const rv = Math.min(Z.f + 60, Math.max(Z.t * 2.5, 250)); map.fitBounds(L.latLngBounds([dest(g.lat, g.lon, 0, rv), dest(g.lat, g.lon, 180, rv), dest(g.lat, g.lon, 90, rv), dest(g.lat, g.lon, 270, rv)]), {paddingTopLeft: [10, 110], paddingBottomRight: [10, 170]}); ajustado = true; }
      const zp = document.getElementById("mzr");
      if (zp) { zp.innerHTML = [["c", "Caliente", "#c62828"], ["t", "Templada", "#a88400"], ["f", "Fría", "#2e7d32"]].map(([k, l, c]) => `<div><b style="color:${c}">${l}</b><button type="button" data-z="${k}" data-s="-1">−</button><span>${Z[k]} m</span><button type="button" data-z="${k}" data-s="1">+</button></div>`).join("");
        zp.querySelectorAll("button").forEach(b => b.onclick = () => { const k = b.dataset.z, st = Z[k] < 100 ? 10 : Z[k] < 400 ? 25 : 100; Z[k] = Math.max(10, Z[k] + st * b.dataset.s);
          if (Z.t <= Z.c) Z.t = Z.c + 10; if (Z.f <= Z.t) Z.f = Z.t + 10; pinta(); }); }
    } else {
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
    }
    if (sv) { pan.onclick = () => pinta(true); return; }
    pan.innerHTML = `<div class="mpt">${VIENTO.brujula(dir, col, true)}<div><b style="color:${col}">${v} km/h</b><span>Rachas ${ra}</span><span>Del ${VIENTO.r8(dir)} → al <b>${VIENTO.r8(to)}</b></span></div></div>
      <small>${viejo ? "Sin conexión · dato de las " : ""}${new Date(w._at).toLocaleTimeString("es-ES", {hour: "2-digit", minute: "2-digit"})} · ${VIENTO.DONDE[g.src] || ""}${g.src === "polígono" ? " <b>(aprox.)</b>" : ""}</small>`;
    pan.onclick = () => pinta(true);
  };
  await pinta();
  const t = setInterval(() => document.getElementById("lmap") && gen === GEN ? pinta(true) : clearInterval(t), 5 * 60e3);
  const bf = document.getElementById("mfix");
  bf.onclick = () => { corrigiendo = !corrigiendo; bf.textContent = corrigiendo ? "Toca la nave en el mapa" : "Corregir ubicación"; bf.classList.toggle("on", corrigiendo); };
  map.on("click", e => { if (!corrigiendo) return; VIENTO.fija(d, e.latlng.lat, e.latlng.lng); corrigiendo = false; bf.textContent = "Corregir ubicación"; bf.classList.remove("on"); pinta(true); });
}
return { view, zonas: peor };
})();
