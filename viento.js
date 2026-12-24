// Viento en directo por empresa · Open-Meteo (sin clave) · coordenadas del Catastro o del polígono
window.VIENTO = (() => {
// Centro aproximado de cada zona (respaldo si el Catastro no responde)
const ZC = {A:[42.2295,-2.1135],B:[42.2235,-2.0920],C:[42.2160,-2.0985],D:[42.2650,-2.0350],E:[42.2320,-2.0860],F:[42.2265,-2.1010],
  CA:[42.3150,-1.9450],CB:[42.3090,-1.9400],CC:[42.3220,-1.9600],CD:[42.3000,-1.9300],CE:[42.3050,-1.9650],CF:[42.3020,-1.9900]};
const RUMBO = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"];
const NOM = {N:"norte",NE:"nordeste",E:"este",SE:"sudeste",S:"sur",SO:"suroeste",O:"oeste",NO:"noroeste"};
const r16 = g => RUMBO[Math.round(((g % 360) + 360) % 360 / 22.5) % 16];
const r8 = g => ["N","NE","E","SE","S","SO","O","NO"][Math.round(((g % 360) + 360) % 360 / 45) % 8];
const hm = t => new Date(t).toLocaleTimeString("es-ES", {hour: "2-digit", minute: "2-digit"});
let CQ = null, timer = null;
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const tout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("tiempo")), ms))]);

async function coords(d){
  const c = ls("geo:" + d.id); if (c) return c;
  try {
    if (!CQ) CQ = await (await fetch("croquis.json")).json();
    const pc = CQ[d.id] && CQ[d.id].pc;
    if (pc) {
      const j = await tout(fetch(`https://ovc.catastro.meh.es/OVCServWeb/OVCWcfCallejero/COVCCoordenadas.svc/json/Consulta_CPMRC?SRS=EPSG:4326&RefCat=${pc}`).then(r => r.json()), 6000);
      const s = JSON.stringify(j), x = s.match(/"xcen"\s*:\s*"?(-?[\d.]+)/), y = s.match(/"ycen"\s*:\s*"?(-?[\d.]+)/);
      if (x && y) { const g = {lat: +y[1], lon: +x[1], src: "parcela"}; ls("geo:" + d.id, g); return g; }
    }
  } catch (e) {}
  try {
    const q = String(d.addr || "").replace(/<[^>]+>/g, "").replace(/\s*·\s*/g, ", ") + ", La Rioja";
    const j = await tout(fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&q=${encodeURIComponent(q)}`).then(r => r.json()), 6000);
    if (j && j[0]) { const z = ZC[d.zone] || ZC.F, g = {lat: +j[0].lat, lon: +j[0].lon, src: "dirección"};
      if (Math.abs(g.lat - z[0]) < .05 && Math.abs(g.lon - z[1]) < .05) { ls("geo:" + d.id, g); return g; } }
  } catch (e) {}
  const z = ZC[d.zone] || ZC.F; return {lat: z[0], lon: z[1], src: "polígono"};
}
const fija = (d, lat, lon) => ls("geo:" + d.id, {lat, lon, src: "marcada"});
async function viento(d, forzar){
  const g = await coords(d), k = "wind:" + d.id, viejo = ls(k);
  if (viejo && !forzar && Date.now() - viejo._at < 5 * 60e3) return {w: viejo, g};
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${g.lat.toFixed(4)}&longitude=${g.lon.toFixed(4)}&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=wind_speed_10m,wind_direction_10m&forecast_hours=4&wind_speed_unit=kmh&timezone=Europe%2FMadrid`;
    const w = await tout(fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), 8000);
    w._at = Date.now(); ls(k, w); return {w, g};
  } catch (e) { if (viejo) return {w: viejo, g, viejo: true}; throw e; }
}
const DONDE = {parcela: "en la parcela", "dirección": "en la dirección", marcada: "en el punto marcado", "polígono": "en el centro del polígono"};

function brujula(dir, col, fijo){
  const to = dir + 180, P = Math.PI / 180, pt = (a, r) => `${(r * Math.sin(a * P)).toFixed(1)},${(-r * Math.cos(a * P)).toFixed(1)}`;
  let t = "";
  for (let a = 0; a < 360; a += 5) { const L = a % 45 === 0 ? 8 : a % 15 === 0 ? 5 : 3;
    t += `<line x1="${(56 * Math.sin(a * P)).toFixed(1)}" y1="${(-56 * Math.cos(a * P)).toFixed(1)}" x2="${((56 - L) * Math.sin(a * P)).toFixed(1)}" y2="${(-(56 - L) * Math.cos(a * P)).toFixed(1)}" stroke="#0b1f3a" stroke-width="${a % 45 === 0 ? 2 : 1}"/>`; }
  const rosa = [0, 90, 180, 270].map(a => `<polygon points="0,0 ${pt(a - 8, 14)} ${pt(a, 34)}" fill="#0b1f3a" opacity=".18"/><polygon points="0,0 ${pt(a + 8, 14)} ${pt(a, 34)}" fill="#0b1f3a" opacity=".32"/>`).join("")
    + [45, 135, 225, 315].map(a => `<polygon points="0,0 ${pt(a - 10, 9)} ${pt(a, 24)} ${pt(a + 10, 9)}" fill="#0b1f3a" opacity=".14"/>`).join("");
  const let_ = [["N",0,15,"#c62828"],["E",90,13,"#0b1f3a"],["S",180,13,"#0b1f3a"],["O",270,13,"#0b1f3a"],["NE",45,9,"#55657a"],["SE",135,9,"#55657a"],["SO",225,9,"#55657a"],["NO",315,9,"#55657a"]]
    .map(([l, a, f, c]) => `<text x="${(40 * Math.sin(a * P)).toFixed(1)}" y="${(-40 * Math.cos(a * P) + f * .36).toFixed(1)}" text-anchor="middle" font-size="${f}" font-weight="800" fill="${c}">${l}</text>`).join("");
  return `<svg width="120" height="120" viewBox="-62 -62 124 124" role="img" aria-label="Brújula: el viento va hacia ${Math.round(to % 360)}°">
  <circle r="60" fill="#0b1f3a"/><g class="wrot" style="transform:rotate(${!fijo && GIRO.on && GIRO.h != null ? -GIRO.h : 0}deg)"><circle r="57" fill="#f7f4ea"/>${t}<circle r="47" fill="none" stroke="#0b1f3a" stroke-width=".6"/>${rosa}${let_}
  <g transform="rotate(${to})"><path d="M0 -46 L9 -20 L3 -22 L3 30 L0 34 L-3 30 L-3 -22 L-9 -20 Z" fill="${col}" stroke="#fff" stroke-width="1.2"/></g></g>
  <circle r="5" fill="#0b1f3a"/><circle r="2" fill="#f5c518"/>${!fijo && GIRO.on ? `<path d="M-7 -62 L7 -62 L0 -51 Z" fill="#f5c518" stroke="#0b1f3a" stroke-width="1"/>` : ""}</svg>`;
}

function pinta(box, w, g, viejo){
  ULT = [w, g, viejo];
  const c = w.current, v = Math.round(c.wind_speed_10m), r = Math.round(c.wind_gusts_10m || 0), dir = c.wind_direction_10m;
  const nivel = Math.max(v, r * 0.7) >= 40 ? "alto" : Math.max(v, r * 0.7) >= 20 ? "medio" : "bajo";
  const col = nivel === "alto" ? "#c62828" : nivel === "medio" ? "#a85f00" : "#1a5c8a";
  const de = r8(dir), a = r8(dir + 180); GIRO.to = dir + 180;
  const h = w.hourly, i0 = h ? h.time.findIndex(t => new Date(t) > new Date(c.time)) : -1;
  const prox = i0 >= 0 ? [0, 1, 2].map(k => i0 + k).filter(i => i < h.time.length) : [];
  const giro = prox.some(i => Math.abs(((h.wind_direction_10m[i] - dir + 540) % 360) - 180) >= 45);
  box.innerHTML = `<div class="wtop">${brujula(dir, col)}<div><b class="wv" style="color:${col}">${v} km/h</b>
    <span>Rachas ${r} km/h</span><span>Viene del <b>${NOM[de]}</b> (${r16(dir)})</span><span>Empuja humo y fuego hacia el <b>${NOM[a]}</b></span></div></div>
    <p class="wapx">Llega y estaciona <b>con el viento a la espalda</b>: por el lado <b>${NOM[de]}</b> de la nave.</p>
    <p class="wrel" id="wrel"></p>
    ${SOPORTA ? `<button type="button" class="btn sm wgb" data-wg>${GIRO.on ? "Dejar fija (norte arriba)" : "Girar con el móvil"}</button>` : ""}
    ${nivel !== "bajo" ? `<div class="wal" style="background:${col}">${nivel === "alto" ? "Viento fuerte: propagación rápida a las naves a sotavento. Protege primero esas." : "Viento moderado: vigila la nave hacia donde va el humo."}</div>` : ""}
    ${giro ? `<div class="wal" style="background:#5a4a8a">Cambio de dirección en las próximas horas</div>` : ""}
    ${prox.length ? `<div class="wpx">${prox.map(i => `<span>${hm(h.time[i])}<b>${Math.round(h.wind_speed_10m[i])}</b><i style="display:inline-block;transform:rotate(${h.wind_direction_10m[i] + 180}deg)">↑</i> del ${r8(h.wind_direction_10m[i])}</span>`).join("")}</div>` : ""}
    <p class="muted wft">${viejo ? "<b>Sin conexión.</b> Dato guardado de las " : "Actualizado a las "}${hm(w._at)} · modelo Open-Meteo, a 10 m, ${DONDE[g.src] || ""}. Orientativo: manda lo que ves en el humo. <a href="#" data-wr>Actualizar</a></p>`;
  const bg = box.querySelector("[data-wg]"); if (bg) bg.onclick = () => GIRO.on ? para() : activa();
  aplica();
  const b = box.querySelector("[data-wr]"); if (b) b.onclick = e => { e.preventDefault(); carga(box.dataset.id, true); };
}

// ---- Giro con el móvil (brújula del teléfono) ----
const GIRO = {on: false, h: null, to: null};
const lado = d => { const x = ((d % 360) + 360) % 360; return x < 30 || x > 330 ? "de frente, hacia donde miras" : x < 150 ? "hacia tu derecha" : x <= 210 ? "hacia tu espalda" : "hacia tu izquierda"; };
function aplica(){
  const g = document.querySelector("#wind .wrot"), t = document.getElementById("wrel");
  if (g && GIRO.h != null) g.style.transform = `rotate(${-GIRO.h}deg)`;
  if (t) t.innerHTML = GIRO.on ? (GIRO.h == null ? "Buscando el norte… mueve el móvil en forma de 8" : `El humo va <b>${lado(GIRO.to - GIRO.h)}</b>`) : "";
}
function onOri(e){
  let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === "deviceorientationabsolute") && e.alpha != null ? 360 - e.alpha : null;
  if (h == null) return;
  const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  h = (h + so + 360) % 360;
  if (GIRO.h != null) { const d = ((h - GIRO.h + 540) % 360) - 180; h = GIRO.h + d * 0.35; } // suavizado sin saltos 359→0
  GIRO.h = h; aplica();
}
async function activa(){
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      if (await Promise.race([DeviceOrientationEvent.requestPermission(), new Promise(r => setTimeout(() => r("granted"), 4000))]) === "denied") { alert("Sin permiso de sensores no puede girar. Actívalo en Ajustes > Safari > Movimiento y orientación."); return; }
    }
    window.addEventListener("deviceorientationabsolute", onOri, true);
    window.addEventListener("deviceorientation", onOri, true);
    GIRO.on = true; ls("giro", true);
  } catch (e) { GIRO.on = false; }
  repinta();
}
function para(){ window.removeEventListener("deviceorientationabsolute", onOri, true); window.removeEventListener("deviceorientation", onOri, true); GIRO.on = false; GIRO.h = null; ls("giro", false); repinta(); }
let ULT = null; const repinta = () => { const box = document.getElementById("wind"); if (box && ULT) pinta(box, ...ULT); };
const SOPORTA = typeof window !== "undefined" && "DeviceOrientationEvent" in window && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
// En Android no hace falta permiso: si ya estaba activado, se reactiva solo
if (SOPORTA && ls("giro") && !(typeof DeviceOrientationEvent.requestPermission === "function")) { window.addEventListener("deviceorientationabsolute", onOri, true); window.addEventListener("deviceorientation", onOri, true); GIRO.on = true; }

let D0 = null;
async function carga(id, forzar){
  const box = document.getElementById("wind"); if (!box || box.dataset.id !== id || !D0) return;
  try { const {w, g, viejo} = await viento(D0, forzar); if (document.getElementById("wind") === box) pinta(box, w, g, viejo); }
  catch (e) { box.innerHTML = `<p class="muted">Sin conexión: no se puede ver el viento ahora. Mira el humo y una bandera o un árbol. <a href="#" data-wr>Reintentar</a></p>`; box.querySelector("[data-wr]").onclick = ev => { ev.preventDefault(); carga(id, true); }; }
}

return { viento, coords, fija, brujula, r8, NOM, DONDE, html(d){
  D0 = d; setTimeout(() => carga(d.id), 0);
  clearInterval(timer); timer = setInterval(() => { if (document.getElementById("wind")) carga(d.id, true); else clearInterval(timer); }, 5 * 60e3);
  return `<div class="card wind"><b class="wt">Viento ahora</b><div id="wind" data-id="${d.id}"><p class="muted">Cargando viento…</p></div></div>`;
}};
})();
