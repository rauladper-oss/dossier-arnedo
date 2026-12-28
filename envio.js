// Envío de la revisión sin identificarse: la guarda como pendiente en la base de la zona y la manda por correo a Raúl
window.ENVIO = (() => {
const URLS = {alta: "https://ubtherhdfoxdccpcbghh.supabase.co/functions/v1/revision", baja: "https://rzlacqdswxjegrhswcyt.supabase.co/functions/v1/revision"};
const limite = (p, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return p(c.signal).finally(() => clearTimeout(t)); };
async function jpg(b, shrink){ for (const [m, q] of [[1280, .72], [1100, .6], [900, .5]]) { const r = await shrink(b, m, q); if (r.type === "image/jpeg" && r.size < 850000) return r; } throw new Error("Hay una foto que no se puede leer. Quítala y vuelve a pulsar"); }
return async ({zona, d, R, items, texto, idbGet, shrink, guarda, aviso}) => {
  if (!R.mt._eid) { R.mt._eid = crypto.randomUUID(); guarda(); }
  const f = new FormData(), st = {}, by = s => items.filter(([i]) => (R.st[i] || {}).s === s).length; let n = 0, tot = 0, falta = 0;
  Object.values(R.st).forEach(v => tot += (v.p || []).length);
  if (tot > 40) throw new Error("Hay " + tot + " fotos y el máximo son 40. Quita algunas y vuelve a pulsar");
  for (const k of Object.keys(R.st)) { const v = R.st[k]; st[k] = {s: v.s, d: v.d}; let i = 0;
    for (const p of v.p || []) { aviso("Preparando foto " + (++n) + " de " + tot + "…"); const b = await idbGet(p.id).catch(() => null); if (!b) { falta++; continue; } f.append(k + "-" + (++i), await jpg(b, shrink), k + "-" + i + ".jpg"); } }
  f.append("datos", JSON.stringify({id: R.mt._eid, zona, empresa: d.id, nombre: d.name, grupo: R.mt.dot, jefe: R.mt.jefe, fecha: R.mt.fecha, si: by("si"), no: by("no"), na: by("na"), total: items.length, st, texto}));
  aviso("Enviando… no cierres la app");
  let r, j; try { r = await limite(s => fetch(URLS[zona], {method: "POST", body: f, signal: s}), 120000); j = await r.json(); } catch (e) { throw new Error("No hay conexión o se ha cortado"); }
  if (!r.ok || !j.ok) throw new Error(j.error || "No se ha podido enviar");
  if (!j.correo) throw new Error("Ha llegado, pero el correo no ha salido");
  delete R.mt._eid; guarda(); return {falta};
};
})();
