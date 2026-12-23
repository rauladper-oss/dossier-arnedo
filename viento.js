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
  const z = ZC[d.zone] || ZC.F; return {lat: z[0], lon: z[1], src: "polígono"};
}

function brujula(dir, col){
  const to = dir + 180;
  return `<svg width="96" height="96" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#fff" stroke="#0b1f3a" stroke-width="3"/>
  ${[["N",0],["E",90],["S",180],["O",270]].map(([t, a]) => `<text x="${38 * Math.sin(a * Math.PI / 180)}" y="${-38 * Math.cos(a * Math.PI / 180) + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#0b1f3a">${t}</text>`).join("")}
  <g transform="rotate(${to})"><path d="M0 -30 L11 -8 L4 -10 L4 26 L-4 26 L-4 -10 L-11 -8 Z" fill="${col}"/></g></svg>`;
}

function pinta(box, w, g, viejo){
  const c = w.current, v = Math.round(c.wind_speed_10m), r = Math.round(c.wind_gusts_10m || 0), dir = c.wind_direction_10m;
  const nivel = Math.max(v, r * 0.7) >= 40 ? "alto" : Math.max(v, r * 0.7) >= 20 ? "medio" : "bajo";
  const col = nivel === "alto" ? "#c62828" : nivel === "medio" ? "#a85f00" : "#1a5c8a";
  const de = r8(dir), a = r8(dir + 180);
  const h = w.hourly, i0 = h ? h.time.findIndex(t => new Date(t) > new Date(c.time)) : -1;
  const prox = i0 >= 0 ? [0, 1, 2].map(k => i0 + k).filter(i => i < h.time.length) : [];
  const giro = prox.some(i => Math.abs(((h.wind_direction_10m[i] - dir + 540) % 360) - 180) >= 45);
  box.innerHTML = `<div class="wtop">${brujula(dir, col)}<div><b class="wv" style="color:${col}">${v} km/h</b>
    <span>Rachas ${r} km/h</span><span>Viene del <b>${NOM[de]}</b> (${r16(dir)})</span><span>Empuja humo y fuego hacia el <b>${NOM[a]}</b></span></div></div>
    ${nivel !== "bajo" ? `<div class="wal" style="background:${col}">${nivel === "alto" ? "Viento fuerte: propagación rápida a las naves a sotavento. Protege primero esas." : "Viento moderado: vigila la nave hacia donde va el humo."}</div>` : ""}
    ${giro ? `<div class="wal" style="background:#5a4a8a">Cambio de dirección en las próximas horas</div>` : ""}
    ${prox.length ? `<div class="wpx">${prox.map(i => `<span>${hm(h.time[i])}<b>${Math.round(h.wind_speed_10m[i])}</b><i style="display:inline-block;transform:rotate(${h.wind_direction_10m[i] + 180}deg)">↑</i> del ${r8(h.wind_direction_10m[i])}</span>`).join("")}</div>` : ""}
    <p class="muted wft">${viejo ? "<b>Sin conexión.</b> Dato guardado de las " : "Actualizado a las "}${hm(w._at)} · modelo Open-Meteo, a 10 m, ${g.src === "parcela" ? "en la parcela" : "en el centro del polígono"}. Orientativo: manda lo que ves en el humo. <a href="#" data-wr>Actualizar</a></p>`;
  const b = box.querySelector("[data-wr]"); if (b) b.onclick = e => { e.preventDefault(); carga(box.dataset.id, true); };
}

let D0 = null;
async function carga(id, forzar){
  const box = document.getElementById("wind"); if (!box || box.dataset.id !== id || !D0) return;
  const d = D0, g = await coords(d), k = "wind:" + d.id, viejo = ls(k);
  if (viejo && !forzar && Date.now() - viejo._at < 5 * 60e3) return pinta(box, viejo, g);
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${g.lat.toFixed(4)}&longitude=${g.lon.toFixed(4)}&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=wind_speed_10m,wind_direction_10m&forecast_hours=4&wind_speed_unit=kmh&timezone=Europe%2FMadrid`;
    const w = await tout(fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), 8000);
    w._at = Date.now(); ls(k, w);
    if (document.getElementById("wind") === box) pinta(box, w, g);
  } catch (e) {
    if (viejo) pinta(box, viejo, g, true);
    else box.innerHTML = `<p class="muted">Sin conexión: no se puede ver el viento ahora. Mira el humo y una bandera o un árbol. <a href="#" data-wr>Reintentar</a></p>`, box.querySelector("[data-wr]").onclick = e => { e.preventDefault(); carga(id, true); };
  }
}

return { html(d){
  D0 = d; setTimeout(() => carga(d.id), 0);
  clearInterval(timer); timer = setInterval(() => { if (document.getElementById("wind")) carga(d.id, true); else clearInterval(timer); }, 5 * 60e3);
  return `<div class="card wind"><b class="wt">Viento ahora</b><div id="wind" data-id="${d.id}"><p class="muted">Cargando viento…</p></div></div>`;
}};
})();
