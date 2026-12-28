// Empresas Arnedo y Calahorra · versión sencilla (prueba)
(() => {
"use strict";
const SB_URL = "https://rzlacqdswxjegrhswcyt.supabase.co";
const SB_KEY = "sb_publishable_shyvtVJ2BRQWCrdNzJ_GeQ_zhb4Iu4Y";
const BUCKET = "privado";
const PC = "https://www.proteccioncivil.es/web/guest/detalle-ficha-intervencion?p_p_id=com_grupoica_publicador_PublicadorPortlet_INSTANCE_vZ7ZzuuM3PEN&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&_com_grupoica_publicador_PublicadorPortlet_INSTANCE_vZ7ZzuuM3PEN_javax.portlet.action=buscarResultados&_com_grupoica_publicador_PublicadorPortlet_INSTANCE_vZ7ZzuuM3PEN_numeroOnu=";
const app = document.getElementById("app"), tabsEl = document.getElementById("tabs"), tabnav = document.getElementById("tabnav");
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const rich = s => esc(s).replace(/&lt;(\/?)(b|i)&gt;/g, "<$1$2>");
const ul = a => `<ul>${(a || []).map(x => `<li>${rich(x)}</li>`).join("")}</ul>`;
const fday = s => { try { return new Date(s).toLocaleDateString("es-ES"); } catch (e) { return s; } };
const fdate = s => { try { return new Date(s).toLocaleString("es-ES", {day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}); } catch (e) { return s; } };
const errTxt = e => (e && (e.message || e.error_description)) || String(e);
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
function toast(t){ const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }
const IC = {
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  emp:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
  int:'<path d="M12 3c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-7z"/>',
  rev:'<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M8 13l3 3 5-6"/>',
  pla:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  go:'<path d="M3 11l18-8-8 18-2-8z"/>',
  tel:'<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  send:'<path d="M4 12l16-8-6 16-3-6z"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>'
};
const svg = (k, c = "currentColor", s = 24, w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

// ---------- datos ----------
const ZS = {A:["El Raposal","Avda. de Quel"],B:["El Renocal","Casco urbano"],C:["Planarresano","Entreviñas"],D:["La Maja","LR-134"],E:["El Campillo","Entrada de Arnedo"],F:["Otras","Fuera de polígono"],G:["Quel","Polígono y bodegas"],H:["Cervera del Río Alhama","Alpargatas"],I:["Alto Cidacos","Arnedillo · Enciso"],
  CA:["Tejerías Norte","Ctra. de Zaragoza"],CB:["Tejerías Sur","Torrecilla"],CC:["Neinver y Azucarera","Viacampo · norte"],CD:["El Recuenco","N-232"],CE:["Casco y carreteras","Otras"],CF:["Sorbán","Ctra. de Logroño"],CG:["Alfaro","Tambarría · La Llanada"],CH:["Rincón y Aldeanueva","de Soto y de Ebro"],CI:["Autol y Pradejón","Champiñón y conservas"],CJ:["Ausejo y El Villar","Tudelilla · Alcanadre"]};
if (typeof ZN_CAL !== "undefined") Object.assign(ZN, ZN_CAL);
const MUNI = {arnedo:{n:"Arnedo",z:["A","B","C","D","E","F","G","H","I"]},calahorra:{n:"Calahorra",z:["CA","CB","CC","CD","CE","CF","CG","CH","CI","CJ"]}};
const muniDe = d => d.muni || "arnedo";
let MU = (() => { try { const v = JSON.parse(localStorage.getItem("muni")); return MUNI[v] ? v : "arnedo"; } catch (e) { return "arnedo"; } })();
const genvDe = d => muniDe(d) === "calahorra" && typeof GENV_CAL !== "undefined" ? GENV_CAL : GENV;
const SEMS = ["ROJO","ÁMBAR","VERDE","SIN DATOS"];
const SEMC = {"ROJO":"#c62828","ÁMBAR":"#f2a516","VERDE":"#2e7d32","SIN DATOS":"#b0bcc5"};
const SEML = {"ROJO":"Riesgo alto","ÁMBAR":"Riesgo medio","VERDE":"Riesgo bajo","SIN DATOS":"Sin evaluar"};
const semCls = s => "c-" + (s === "SIN DATOS" ? "SIN" : s);
const byId = id => D.find(d => d.id === id);
const ALLIT = CK.flatMap(g => g[1]);
const NSTEP = CK.length + 1; // 0 = datos de la visita, 1..9 = bloques

// ---------- revisión local (mismo almacenamiento que la app actual) ----------
const LK = id => "rev:" + id;
const revLoad = id => { const o = ls.get(LK(id), {}); return { st: o.st || {}, mt: o.mt || {} }; };
const revSave = (id, r) => ls.set(LK(id), r);
const lastT = r => Math.max(0, r.mt._t || 0, ...Object.values(r.st).map(v => v.t || 0));
const nMarks = r => ALLIT.filter(([i]) => r.st[i] && r.st[i].s).length;
function pendientes(){
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i); if (!k || !k.startsWith("rev:")) continue;
    const id = k.slice(4), d = byId(id); if (!d) continue;
    const r = revLoad(id); if (!nMarks(r)) continue;
    if (lastT(r) > (ls.get("sent:" + id, 0) || 0)) out.push(d);
  }
  return out;
}
const IDB = (() => { let p; return () => p || (p = new Promise((res, rej) => { const r = indexedDB.open("dossier-fotos", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); })();
const idbPut = (k, v) => IDB().then(db => new Promise((res, rej) => { const t = db.transaction("f", "readwrite"); t.objectStore("f").put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }));
const idbGet = k => IDB().then(db => new Promise((res, rej) => { const r = db.transaction("f").objectStore("f").get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const idbDel = k => IDB().then(db => new Promise(res => { const t = db.transaction("f", "readwrite"); t.objectStore("f").delete(k); t.oncomplete = res; t.onerror = res; }));
const URLS = {};
async function phUrl(k){ if (URLS[k]) return URLS[k]; const b = await idbGet(k).catch(() => null); return b ? (URLS[k] = URL.createObjectURL(b)) : ""; }
function shrink(file, max = 1600, q = 0.82){
  return new Promise(res => { const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b || file), "image/jpeg", q); };
    im.onerror = () => { URL.revokeObjectURL(u); res(file); }; im.src = u; });
}
function report(d, r){
  const L = [], g = k => r.mt[k] || "—";
  L.push("REVISIÓN FÍSICA · " + d.name, String(d.addr).replace(/<[^>]+>/g, ""), "");
  L.push("Fecha: " + g("fecha") + " · Dotación: " + g("dot") + " · Jefe: " + g("jefe"));
  L.push("Atendió: " + g("aten") + " · Contacto 24 h: " + g("c24"), "");
  const by = s => ALLIT.filter(([id]) => (r.st[id] || {}).s === s);
  const nf = id => ((r.st[id] || {}).p || []).length, fp = id => nf(id) ? ` (${nf(id)} foto${nf(id) > 1 ? "s" : ""})` : "";
  const si = by("si"), no = by("no"), na = by("na");
  L.push(`FALTA Y CONVENIENTE TENER (${no.length})`);
  no.forEach(([id, l, rr, c]) => L.push(`- ${c ? "[CRÍTICO] " : ""}${l}. Conveniente: ${rr}${r.st[id].d ? " Nota: " + r.st[id].d : ""}${fp(id)}`));
  L.push("", `TIENE Y DÓNDE (${si.length})`);
  si.forEach(([id, l]) => L.push(`- ${l}: ${r.st[id].d || "ubicación sin anotar"}${fp(id)}`));
  if (na.length) { L.push("", `NO APLICA (${na.length})`); na.forEach(([id, l]) => L.push("- " + l)); }
  L.push("", `Sin revisar: ${ALLIT.length - si.length - no.length - na.length} de ${ALLIT.length}`);
  if (r.mt.obs) L.push("", "OBSERVACIONES", r.mt.obs);
  const tot = ALLIT.reduce((a, [id]) => a + nf(id), nf("gen")); if (tot) L.push("", `Fotos tomadas en la visita: ${tot}`);
  return L.join("\n");
}

// ---------- Supabase ----------
const SB = window.supabase ? supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } }) : null;
let ses = null, perfil = null;
const miembro = () => perfil && perfil.rol, admin = () => perfil && perfil.rol === "admin", uid = () => ses && ses.user && ses.user.id;
async function cargaPerfil(){
  if (!SB) return;
  try {
    const { data } = await SB.auth.getSession(); ses = data.session; perfil = null;
    if (ses) { const em = (ses.user.email || "").toLowerCase(); const r = await SB.from("autorizados").select("email,rol,nombre").eq("email", em).maybeSingle(); perfil = r.data || { email: em, rol: null }; }
  } catch (e) {}
}
if (SB) SB.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" || ev === "SIGNED_OUT") setTimeout(() => cargaPerfil().then(render), 0); });
async function blobDe(path){
  const k = "pl:" + path;
  try { const b = await idbGet(k); if (b) return b; } catch (e) {}
  const { data, error } = await SB.storage.from(BUCKET).download(path); if (error) throw error;
  try { await idbPut(k, data); } catch (e) {} return data;
}
const avisa = (tabla, id, nombre) => { try { SB.functions.invoke("aviso", { body: { tabla, id, nombre } }).catch(() => {}); } catch (e) {} };
function loginHtml(k, why){
  return `<div class="card" style="display:flex;flex-direction:column;gap:10px">
  <div style="display:flex;gap:10px;align-items:center">${svg("lock", "#1a5c8a", 30)}<b style="font-size:19px">Entrar con tu correo</b></div>
  <p class="muted" style="margin:0">${why || "Planos y revisiones solo para la dotación autorizada."} Sin contraseña: te llega un código al correo.</p>
  <div class="fld"><label for="lm_${k}">Correo</label><input type="email" id="lm_${k}" autocomplete="email" inputmode="email" value="${esc(ls.get("nb_mail", ""))}" placeholder="nombre@gmail.com"></div>
  <button class="btn blu" data-act="otp" data-k="${k}">Enviarme el código</button>
  <div id="lc_${k}" style="display:none;flex-direction:column;gap:10px"><div class="fld"><label for="lt_${k}">Código del correo</label><input id="lt_${k}" inputmode="numeric" autocomplete="one-time-code" placeholder="123456"></div>
  <button class="btn grn" data-act="ver" data-k="${k}">Entrar</button></div>
  <p class="muted" id="lmsg_${k}" style="margin:0"></p></div>`;
}
const noAut = () => `<div class="alert"><b>Tu correo no está autorizado.</b> Pide a Raúl que te dé de alta.<div style="margin-top:8px"><button class="btn sm" data-act="out">Salir</button></div></div>`;

// ---------- cabecera y pestañas ----------
const hdr = (title, back, cls = "", sub = "") => `${back ? `<div class="barra"><a class="bk" href="${back[0]}" aria-label="Volver a ${esc(back[1])}"><span class="bp"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Volver</span><span class="bd2">${esc(back[1])}</span></a><a class="t112" href="tel:112" aria-label="Llamar al 112"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>112</a></div>` : ""}<div class="hdr ${cls}${back ? " cb" : ""}"><h1>${esc(title)}</h1>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;
function setTabs(d, on){
  if (!d || 1) { tabsEl.hidden = true; app.classList.add("notabs"); return; }
  tabsEl.hidden = false; app.classList.remove("notabs");
  const r = revLoad(d.id), step = r.mt._step || 0;
  tabnav.innerHTML = [["emp","Empresa",`#/e/${d.id}`],["int","Intervención",`#/e/${d.id}/int`],["rev","Revisión",`#/e/${d.id}/r/${step}`],["pla","Planos",`#/e/${d.id}/planos`]]
    .map(([k,l,h]) => `<a href="${h}" class="${k === on ? "on" : ""}" ${k === on ? 'aria-current="page"' : ""}>${svg(k, "currentColor", 28, 2)}${l}</a>`).join("");
}

// ---------- INICIO ----------
function vHome(){
  return location.replace("./#inicio"); // la portada antigua ya no se usa
  setTabs(null);
  const pend = pendientes();
  const zs = MUNI[MU].z.filter(z => D.some(d => d.zone === z));
  const nAlto = D.filter(d => muniDe(d) === MU && d.sem === "ROJO").length, nTot = D.filter(d => muniDe(d) === MU).length;
  const fl = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC.int}</svg>`;
  const tile = (z, i) => {
    const it = D.filter(d => d.zone === z), r = it.filter(d => d.sem === "ROJO").length, mp = (typeof ZMAP !== "undefined" && ZMAP[z]) || "";
    return `<a class="ht${i < 2 ? " big" : ""}" href="#/z/${z}">${mp ? `<svg class="map" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${mp}" fill="none" stroke="#f5c518" stroke-width=".6"/></svg>` : ""}
    <span class="tt"><b>${esc(ZS[z][0])}</b><span class="s">${esc(ZS[z][1])}</span></span>
    <span class="bt"><span class="n">${it.length}<small>${it.length === 1 ? "empresa" : "empresas"}</small></span>${r ? `<span class="pill" aria-label="${r} de riesgo alto">${fl}${r}</span>` : ""}</span></a>`;
  };
  const nom = perfil && (perfil.nombre || perfil.email);
  const who = !SB ? "" : ses ? (miembro()
      ? `<div class="hw"><span class="dt" style="background:#43d36b"></span>${esc(nom)} · ${admin() ? "Administrador" : "Dotación"} · <button type="button" class="lk" data-act="out">Salir</button></div>`
      : `<div class="hw"><span class="dt" style="background:#ff6b5e"></span>${esc(ses.user.email)} · no autorizado · <button type="button" class="lk" data-act="out">Salir</button></div>`)
    : `<div class="hw"><span class="dt" style="background:#8fa3bd"></span>No has entrado · <a class="lk" href="#/mis">Entrar</a></div>`;
  const pl = pend.length ? `<div class="hw pend"><span class="dt" style="background:#ff6b5e"></span><b>${pend.length === 1 ? "1 revisión sin enviar" : pend.length + " revisiones sin enviar"}</b> · ${pend.length === 1 ? esc(pend[0].name.replace(/\s*\(.*\)$/, "")) : "en este aparato"} · <a class="lk" style="color:#ff8a80" href="${pend.length === 1 ? `#/e/${pend[0].id}/r/fin` : "#/mis"}">Enviar ›</a></div>` : "";
  app.innerHTML = `<div class="hm">
  <div class="htop"><img src="${LOGO}" alt="Escudo del CEIS-Rioja"><div><div class="k">CEIS-Rioja · ${MU === "calahorra" ? "Parque de Calahorra" : "Parque de Arnedo"}</div><h1>Empresas ${esc(MUNI[MU].n)}</h1></div></div>
  <div class="hstripe"></div>
  <div class="hseg" role="group" aria-label="Municipio">${Object.keys(MUNI).map(k => `<button type="button" class="${k === MU ? "on" : ""}" data-act="muni" data-m="${k}" aria-pressed="${k === MU}">${MUNI[k].n}</button>`).join("")}</div>
  <form class="hsr" id="sform" role="search">${svg("search", "#6b7a8f", 24)}<label for="q" class="sr">Buscar empresa</label><input id="q" placeholder="¿A qué empresa vamos?" autocomplete="off"><button>Buscar</button></form>
  <div id="sres"></div>
  <div id="homebody">
  <div class="hsh"><b>Polígonos</b><span>${nTot} empresas · <b class="ra">${nAlto} riesgo alto</b></span></div>
  <div class="hg">${zs.map(tile).join("")}</div>
  </div>
  <div class="hfoot">Versión de prueba · no es una publicación oficial del CEIS-Rioja</div>
  </div>
  <div class="hbot">${pl}${who}<div class="dock"><a href="#/mis">${svg("rev", "#fff", 22)}Revisiones<span class="bd" id="hbd"${pend.length ? "" : " hidden"}>${pend.length}</span></a><a href="#/guia">${GUIA.ic("checklist", 22)}Guía</a><a class="sos" href="tel:112" aria-label="Llamar al 112">${svg("tel", "#fff", 24, 2.4)}112</a></div></div>`;
  const q = $("q");
  const run = () => {
    const t = q.value.trim().toLowerCase(), box = $("sres"), hb = $("homebody");
    if (!t) { box.innerHTML = ""; hb.hidden = false; return; }
    const nz = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), tn = nz(t);
    const sc = d => { const n = nz(d.name); return (n.startsWith(tn) ? 0 : (" " + n).includes(" " + tn) ? 1 : n.includes(tn) ? 2 : 3) * 2 + (muniDe(d) === MU ? 0 : 1); };
    const res = D.filter(d => nz(d.name + " " + d.group + " " + d.addr + " " + MUNI[muniDe(d)].n).includes(tn)).sort((x, y) => sc(x) - sc(y));
    hb.hidden = true;
    box.innerHTML = res.length ? `<div style="display:flex;flex-direction:column;gap:8px">${res.map(entCard).join("")}</div>` : `<p class="hmut">No hay ninguna empresa con «${esc(q.value)}». Prueba con parte del nombre o con la calle.</p>`;
  };
  q.addEventListener("input", run);
  $("sform").addEventListener("submit", e => { e.preventDefault(); run(); q.blur(); });
  if (SB && ses && admin()) Promise.all([SB.from("revisiones").select("id", { count: "exact", head: true }).eq("estado", "pendiente"), SB.from("planos").select("id", { count: "exact", head: true }).eq("estado", "pendiente")])
    .then(([a, b]) => { const n = pend.length + (a.count || 0) + (b.count || 0), el = $("hbd"); if (el && n) { el.textContent = n; el.hidden = false; } }).catch(() => {});
}
const entCard = d => `<a class="ent" href="#/e/${d.id}"><span class="bar" style="background:${SEMC[d.sem]}"></span><span style="flex:1"><b>${esc(d.name)}</b><span class="s">${SEML[d.sem]} · ${esc(d.group)}${muniDe(d) !== MU ? " · " + MUNI[muniDe(d)].n : ""}</span></span><span style="font-size:24px;color:#4a4a4a">›</span></a>`;

// ---------- LISTA ----------
function vZona(z, t){
  setTabs(null);
  const it = D.filter(d => d.zone === z), alt = it.filter(d => d.sem === "ROJO"), res = it.filter(d => d.sem !== "ROJO");
  const tab = t === "m" || (!t && !alt.length) ? "m" : "a", lst = tab === "a" ? alt : res;
  const tb = (k, l, n, c, tx = "#fff") => `<a class="ztab${tab === k ? " on" : ""}" href="#/z/${z}${k === "m" ? "/m" : ""}" ${tab === k ? 'aria-current="page"' : ""} style="--c:${c};--t:${tx}"><b>${n}</b><span>${l}</span></a>`;
  app.innerHTML = hdr(ZS[z] ? ZS[z][0] : "Empresas", ["#/", "Inicio"], "blu", ZN[z] ? esc(ZN[z].replace(/^Zona \w+ · /, "")) : "") + `<div class="pad">
  <div class="ztabs" role="tablist">${tb("a", "Riesgo alto", alt.length, "#c62828")}${tb("m", "Medio y bajo", res.length, "#f2a516", "#1a1a1a")}</div>
  ${lst.length ? (tab === "a" ? lst.map(entCard).join("") : SEMS.filter(s => s !== "ROJO").map(s => { const g = lst.filter(d => d.sem === s); return g.length ? `<div class="zh">${SEML[s]} (${g.length})</div>${g.map(entCard).join("")}` : ""; }).join("")) : `<p class="muted">${tab === "a" ? "No hay empresas de riesgo alto en este polígono." : "No hay empresas de riesgo medio ni bajo en este polígono."}</p>`}</div>`;
}

// ---------- FICHA ----------
function ficha(d, tab, rest){
  if (muniDe(d) !== MU) { MU = muniDe(d); try { localStorage.setItem("muni", JSON.stringify(MU)); } catch (x) {} }
  const rec = ls.get("recientes", []).filter(x => x !== d.id); rec.unshift(d.id); ls.set("recientes", rec.slice(0, 6));
  if (tab === "int") return vInt(d);
  if (tab === "planos") return vPlanos(d);
  if (tab === "ultima") return vUlt(d);
  if (tab === "mapa") { setTabs(d, "emp"); return MAPA.view(app, fhdr(d), d, esc, rest); }
  if (tab === "r") return vRev(d, rest);
  return vEmp(d);
}
const fhdr = d => hdr(d.name, [`#/e/${d.id}`, "Ficha"]);
function vEmp(d){
  setTabs(d, "emp");
  const tel = String(d.tel || "").replace(/<[^>]+>/g, "").match(/\d[\d\s]{7,}\d/), tn = tel ? tel[0].replace(/\s/g, "") : "";
  const rts = d.routes || [];
  app.innerHTML = fhdr(d) + `<div class="pad">
  <div class="risk ${semCls(d.sem)}"><b>${SEML[d.sem].toUpperCase()}</b><span>${esc(d.group)}</span></div>
  <div class="card" style="font-size:17px">${rich(d.addr)}<br><span class="muted">${esc(ZS[d.zone] ? ZS[d.zone][0] + " · " + ZS[d.zone][1] : "")}</span></div>
  ${rts.map(r => `<div class="row2">
    <a class="btn grn" href="${esc(r.nav)}" target="_blank" rel="noopener">${svg("go", "#fff")} Ir${rts.length > 1 ? " · " + esc(r.label) : ""}</a>
    <a class="btn" href="${esc(r.alt)}" target="_blank" rel="noopener">Ruta alternativa</a></div>`).join("")}
  ${(() => { const locs = [...new Map(rts.filter(r => r.loc).map(r => [r.loc, r.label.replace(/\s*·?\s*desde .*$/, "")])).entries()];
    const tb = tn ? `<a class="btn" href="tel:${tn}">${svg("tel")} Llamar</a>` : `<span class="btn" style="opacity:.5">Sin teléfono</span>`;
    const mb = ([u, l]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Ver en el mapa${locs.length > 1 && l ? " · " + esc(l) : ""}</a>`;
    const vm = `<a class="btn blu" href="#/e/${d.id}/mapa">Mapa y viento</a>`;
    return locs.length > 1 ? `<div class="row2">${locs.map(mb).join("")}</div><div class="row2">${tb}${vm}</div>` : `<div class="row2">${tb}${vm}</div>`; })()}
  <p class="muted" style="margin:-4px 0 0">Teléfono de oficina (no 24 h): ${rich(d.tel)}. Las rutas son de turismo: validar gálibo y giro del camión.${muniDe(d) === "calahorra" ? " Primera ruta desde el parque de Calahorra; la otra, desde Arnedo." : ""}</p>
  <div id="ultrev"></div>
  <details class="card" id="dcq"><summary>Croquis (Catastro)</summary><div class="cq" id="cq"><p class="muted">Cargando…</p></div><p class="muted" id="cqn"></p></details>
  <details class="card"><summary>Ficha de la empresa</summary><p>${rich(d.datos)}</p><p><b>Materiales confirmados:</b> ${rich(d.matC)}</p><p><b>Probables:</b> ${rich(d.matI)}</p></details>
  <details class="card"><summary>Entorno y colindantes</summary><p>${rich(d.neigh)}</p></details>
  <details class="card"><summary>Antecedentes</summary><p>${rich(d.hist)}</p></details>
  <details class="card"><summary>Protección contra incendios</summary><p>${rich(d.pci)}</p></details>
  <details class="card"><summary>Personal de prevención</summary><p>${rich(d.per)}</p></details>
  </div>`;
  $("dcq").addEventListener("toggle", e => { if (e.target.open) loadCq(d); });
  pintaUltRev(d);
}
let CQ = null;
function loadCq(d){
  const put = () => { const b = $("cq"), n = $("cqn"); if (!b) return; const v = CQ && CQ[d.id];
    if (!v) { b.innerHTML = '<p class="muted">Sin croquis: dibujar en la visita.</p>'; return; }
    b.innerHTML = v.svg; n.textContent = (v.pc ? "Ref. catastral " + v.pc + ". " : "") + "Rojo: la empresa · gris: colindantes · azul: dirección al parque. Fuente: Catastro."; };
  if (CQ) return put();
  fetch("croquis.json").then(r => r.json()).then(j => { CQ = j; put(); }).catch(() => { const b = $("cq"); if (b) b.innerHTML = '<p class="muted">Sin conexión.</p>'; });
}
async function vUlt(d){
  setTabs(null);
  app.innerHTML = hdr("Última revisión", [`#/e/${d.id}`, "Ficha"], "", esc(d.name)) + `<div class="pad" id="ultbox"><div id="ultloc"></div><div id="ultrev"><p class="muted">Cargando…</p></div><a class="btn blu" href="#/e/${d.id}/r/0">Hacer revisión</a></div>`;
  const r = revLoad(d.id), n = nMarks(r), sent = ls.get("sent:" + d.id, 0), env = sent && lastT(r) <= sent;
  $("ultloc").innerHTML = env ? `<div class="ok"><b>Enviada desde este móvil el ${fdate(sent)}.</b></div>` : n ? `<a class="warn" href="#/e/${d.id}/r/fin" style="display:block"><b>Tienes una a medias en este móvil.</b> ${n} de ${ALLIT.length} puntos marcados. Pulsa para seguir.</a>` : "";
  if (!SB) { $("ultrev").innerHTML = `<div class="alert">Sin conexión con el parque.</div>`; return; }
  if (!ses) { $("ultrev").innerHTML = loginHtml("ul", "Las revisiones ya validadas solo las ve la dotación autorizada."); return; }
  if (!miembro()) { $("ultrev").innerHTML = noAut(); return; }
  return pintaUltRev(d);
}
async function pintaUltRev(d){
  const box = $("ultrev"); if (!box) return;
  if (!SB || !ses) { box.innerHTML = `<a class="card" href="#/e/${d.id}/planos" style="display:flex;gap:10px;align-items:center">${svg("lock", "#1a5c8a", 26)}<span class="muted">Última revisión y planos: entra con tu correo.</span></a>`; return; }
  if (!miembro()) { box.innerHTML = ""; return; }
  const { data, error } = await SB.from("revisiones").select("id,grupo,resumen,fotos,estado,motivo,creado,validado_por,validado_en,autor_email").eq("empresa", d.id).order("creado", { ascending: false }).limit(20);
  if (!$("ultrev")) return;
  if (error) { box.innerHTML = `<p class="muted">Sin conexión con el parque.</p>`; return; }
  const val = data.filter(r => r.estado === "validada"), mias = data.filter(r => r.estado !== "validada" && r.autor_email === perfil.email);
  let h = "";
  if (val.length) { const r = val[0], s = r.resumen || {};
    const falt = (s.texto || "").split("\n").filter(l => l.startsWith("- ")).slice(0, 0);
    h += `<div class="ok"><b style="font-size:17px;color:#1f5e23">Última revisión: ${fday(s.fecha || r.creado)}</b><br><span><b>${s.si || 0}</b> tiene · <b style="color:#c62828">${s.no || 0} faltan</b> · ${s.na || 0} no aplica · ${r.fotos.length} fotos</span>
    <details style="margin-top:6px"><summary style="font-weight:700;color:#1a5c8a;cursor:pointer">Ver revisión completa</summary><pre class="rp">${esc(s.texto || "")}</pre><button class="btn sm" style="margin-top:8px" data-act="fotos" data-id="${r.id}">Ver fotos (${r.fotos.length})</button><div class="ph" id="th_${r.id}" style="margin-top:8px"></div></details>
    ${val.length > 1 ? `<details style="margin-top:6px"><summary style="font-weight:700;color:#1a5c8a;cursor:pointer">Historial (${val.length - 1})</summary>${val.slice(1).map(x => `<p style="margin:6px 0">${fday((x.resumen || {}).fecha || x.creado)} · ${esc(x.grupo || "")} · ${(x.resumen || {}).no || 0} faltaban</p>`).join("")}</details>` : ""}</div>`;
  } else h += `<div class="card muted">Esta empresa aún no tiene revisiones validadas.</div>`;
  mias.forEach(r => { h += `<div class="${r.estado === "rechazada" ? "alert" : "warn"}" style="margin-top:10px"><b>Tu revisión del ${fdate(r.creado)}</b> <span class="est ${r.estado === "rechazada" ? "r" : "p"}">${r.estado.toUpperCase()}</span>${r.motivo ? `<br>Motivo: ${esc(r.motivo)}` : ""}</div>`; });
  box.innerHTML = h;
  FOTOS = {}; data.forEach(r => FOTOS[r.id] = r.fotos);
}
let FOTOS = {};

// ---------- INTERVENCIÓN ----------
function onu(n){ const k = Object.keys(ONU).find(x => String(n).startsWith(x)); if (!k) return "";
  return `<div class="onu">${ONU[k].filter(x => FONU.hay(x[0])).map(([u, t, g]) => [u.replace("-dep", ""), t, g]).map(([u, t, g]) => `<a href="${PC}${u}" target="_blank" rel="noopener">ONU ${u} · ficha ›<small>${esc(t)} · GRE ${g}</small></a>`).join("")}</div>`; }
function vInt(d){
  setTabs(d, "int");
  app.innerHTML = fhdr(d) + `<div class="pad">
  <a class="btn big gbt" href="#/guia/menu/${d.id}">${GUIA.ic("checklist", 32)}Guía rápida</a>
  ${VIENTO.html(d)}
  <a class="btn blu" href="#/e/${d.id}/mapa" style="margin-top:-4px">Ver el viento sobre el mapa</a>
  ${(() => { const pr = (d.prop || []).filter(p => !/^(<b>)?Con (cierzo|bochorno)|estacionar[^]*viento a la espalda/i.test(p)); return pr.length ? `<div class="warn"><b style="font-size:17px">Propagación y entorno</b>${ul(pr)}</div>` : ""; })()}
  ${(() => { const z = MAPA.zonas(d); return `<a class="zline" href="#/e/${d.id}/mapa/zonas"><span><i style="background:#c62828"></i><i style="background:#f5c518"></i><i style="background:#2e7d32"></i></span><div><b>Zonas: ${z ? `${z.c} / ${z.t} / ${z.f.toLocaleString("es-ES")} m` : "sin producto ONU"}</b><small>${z ? esc(z.nom) + " (ONU " + z.un + ")" : "Fíjalas a mano en el mapa"}</small></div><em>Ver en el mapa ›</em></a>`; })()}
  <div class="alert"><b style="font-size:17px">Peligros principales</b>${ul(d.pel)}</div>
  <b class="h2">Materiales y cómo atacarlos</b>
  ${(d.mat || []).map(([n, p, q]) => `<div class="card mat"><b style="font-size:18px">${rich(n)}</b>${onu(n)}
    <div class="ln"><span class="tag" style="background:#c62828">PELIGRO</span>${ul(p)}</div>
    <div class="ln"><span class="tag" style="background:#2e7d32">ATACAR</span>${ul(q)}</div></div>`).join("") || `<p class="muted">Sin materiales registrados.</p>`}
  <p class="muted" style="margin:0">Etiqueta naranja: ficha oficial de Protección Civil del número ONU (normativa ADR). En la nave manda la ficha de seguridad (FDS) del producto.</p>
  <details class="card" open><summary>Protocolo de actuación (método europeo)</summary>${ul(d.pro)}</details>
  <details class="card"><summary>Base común del método europeo</summary><ul>
  <li>Estrategia ofensiva o defensiva tras valoración 360°; no operar en ofensiva con condiciones defensivas.</li>
  <li>Binomios, control de aire de los ERA, verificar electricidad y gas.</li>
  <li>Abrir la puerta despacio pulverizando la capa de gases alta; entrar por la zona de aire limpio.</li>
  <li>Avanzar agachados con cámara térmica, pulsos para enfriar gases; no dejar fuego a la espalda; pulverizar sobre la base.</li>
  <li>Carga térmica excesiva: ablandar desde fuera por los huecos. Incendio generalizado: líneas de 45 mm.</li>
  <li>Ventilación coordinada con el ataque; presión positiva solo con foco localizado.</li>
  <li>Colapso: vigilar estructura; zona de colapso de 1,5 veces la altura.</li>
  <li>Descontaminación: EPI y FFP3 en la fase posterior, EPI en bolsa y nunca en cabina, ducha.</li></ul></details>
  </div>`;
}

// ---------- REVISIÓN ----------
let R = null, RD = null;
function vRev(d, rest){
  RD = d; R = revLoad(d.id);
  const step = rest === "fin" ? "fin" : Math.max(0, Math.min(NSTEP - 1, parseInt(rest || "0", 10) || 0));
  if (step !== "fin") { R.mt._step = step; revSave(d.id, R); }
  setTabs(d, "rev");
  const done = nMarks(R), sent = ls.get("sent:" + d.id, 0), isSent = sent && lastT(R) <= sent;
  const prog = `<div class="prog" style="grid-template-columns:repeat(${NSTEP},minmax(0,1fr))">${Array.from({length: NSTEP}, (_, k) => `<span style="background:${step === "fin" || k < step ? "#2e7d32" : k === step ? "#1a5c8a" : "#d6dbe0"}"></span>`).join("")}</div>`;
  const head = hdr("Revisión · " + d.name.replace(/\s*\(.*\)$/, ""), [`#/e/${d.id}`, "Ficha"], "ink");
  if (step === "fin") return vRevFin(d, head, isSent);
  if (step === 0) {
    app.innerHTML = head + `<div class="pad">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:20px">Datos de la visita</b><span class="lbl">Paso 1 de ${NSTEP}</span></div>${prog}
    ${isSent ? `<div class="ok">Esta revisión ya se envió el ${fdate(sent)}. Si cambias algo, habrá que volver a enviarla.</div>` : done ? `<div class="warn">Llevas ${done} de ${ALLIT.length} puntos marcados. Sigue donde lo dejaste.</div>` : ""}
    ${META.map(([k, l, t]) => `<div class="fld"><label for="m_${k}">${esc(l)}</label><input id="m_${k}" type="${t || "text"}" data-m="${k}" value="${esc(R.mt[k] || "")}"></div>`).join("")}
    <a class="btn blu big" href="#/e/${d.id}/r/1">Empezar ›</a>
    <a class="btn sm" href="#/e/${d.id}/r/fin">Ir al resumen y enviar</a></div>`;
    return;
  }
  const [g, items, band] = CK[step - 1];
  app.innerHTML = head + `<div class="pad">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:20px;line-height:1.2">${esc(g.replace(/^\d+\.\s*/, ""))}</b><span class="lbl" style="white-space:nowrap">Bloque ${step} de ${CK.length}</span></div>${prog}
  <span class="band">${band === "INTERIOR" || (!band && step > 4) ? "INTERIOR · de la entrada al fondo" : "EXTERIOR · sin entrar en la nave"}</span>
  ${items.map(([id, l, r, c]) => itemHtml(id, l, r, c)).join("")}
  <div style="display:grid;grid-template-columns:1fr 2fr;gap:10px"><a class="btn" href="#/e/${d.id}/r/${step - 1}">‹ Atrás</a><a class="btn blu" href="#/e/${d.id}/r/${step < CK.length ? step + 1 : "fin"}">${step < CK.length ? "Siguiente ›" : "Terminar ›"}</a></div>
  </div>`;
  items.forEach(([id]) => paintPh(id));
}
function itemHtml(id, l, r, c){
  const v = R.st[id] || {};
  return `<div class="it ${v.s || ""}" id="it_${id}"><div class="t">${c ? '<span style="color:#c62828">● </span>' : ""}${esc(l)}</div>
  <div class="r">Conveniente: ${esc(r)}</div>
  <div class="row3 seg">${[["si","Tiene"],["no","No tiene"],["na","No aplica"]].map(([s, t]) => `<button type="button" class="s-${s}" data-act="mark" data-i="${id}" data-s="${s}" aria-pressed="${v.s === s}">${t}</button>`).join("")}</div>
  <div class="det"><label for="d_${id}" class="sr">Dónde está o detalle</label><input id="d_${id}" data-d="${id}" placeholder="Dónde está / detalle" value="${esc(v.d || "")}">
  <label class="cam" for="f_${id}" aria-label="Añadir foto">${svg("cam", "#fff", 26, 2)}</label><input type="file" id="f_${id}" data-f="${id}" accept="image/*" multiple hidden></div>
  <div class="ph" id="ph_${id}"></div></div>`;
}
async function paintPh(id){
  const box = $("ph_" + id); if (!box) return;
  const ps = ((R.st[id] || {}).p) || [];
  const out = [];
  for (const p of ps) { const u = await phUrl(p.id); if (u) out.push(`<span><img src="${u}" alt="Foto"><button type="button" data-act="rmph" data-i="${id}" data-p="${p.id}" aria-label="Quitar foto">✕</button></span>`); }
  if ($("ph_" + id)) $("ph_" + id).innerHTML = out.join("");
}
function touch(){ R.mt._t = Date.now(); revSave(RD.id, R); }
function vRevFin(d, head, isSent){
  const by = s => ALLIT.filter(([id]) => (R.st[id] || {}).s === s);
  const si = by("si"), no = by("no"), na = by("na"), pend = ALLIT.length - si.length - no.length - na.length;
  const nph = ALLIT.reduce((a, [id]) => a + (((R.st[id] || {}).p) || []).length, ((R.st.gen || {}).p || []).length);
  app.innerHTML = head + `<div class="pad">
  <b style="font-size:20px">Resumen</b>
  <div class="num"><div style="background:#e8f3e9"><b style="color:#2e7d32">${si.length}</b>Tiene</div><div style="background:#fdeceb"><b style="color:#c62828">${no.length}</b>Falta</div><div style="background:#e6e9ec"><b>${na.length}</b>No aplica</div></div>
  ${pend ? `<div class="warn">Quedan <b>${pend}</b> puntos sin marcar. <a href="#/e/${d.id}/r/1" style="font-weight:800;color:#1a5c8a">Repasar ›</a></div>` : ""}
  ${no.length ? `<div class="card"><b>Faltan:</b><ul>${no.map(([id, l, r, c]) => `<li>${c ? "<b style='color:#c62828'>Crítico:</b> " : ""}${esc(l)}</li>`).join("")}</ul></div>` : ""}
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="fld"><label for="m_obs">Otros elementos y observaciones</label><textarea id="m_obs" data-m="obs">${esc(R.mt.obs || "")}</textarea></div>
  <div class="det" style="align-items:center"><span style="flex:1;font-weight:700">Fotos generales (fachadas, accesos)</span><label class="cam" for="f_gen" aria-label="Añadir foto general">${svg("cam", "#fff", 26, 2)}</label><input type="file" id="f_gen" data-f="gen" accept="image/*" multiple hidden></div>
  <div class="ph" id="ph_gen"></div><span class="muted">Fotos en total: ${nph}</span></div>
  ${R.mt.dot || R.mt.jefe ? "" : `<div class="card"><div class="fld"><label for="m_dot">¿Quién la ha hecho? (turno o nombre)</label><input id="m_dot" data-m="dot"></div></div>`}
  ${isSent ? `<div class="ok"><b>Revisión enviada.</b></div>` : `<div class="warn"><b>Todavía no se ha enviado.</b> Pulsa «Enviar revisión». No hace falta correo ni clave.</div>`}
  <button class="btn blu big" data-act="send">${svg("send", "#fff", 30, 2.4)} ${isSent ? "Volver a enviar" : "Enviar revisión"}</button>
  <div id="sendbox"></div>
  <span class="muted" style="text-align:center">Necesita cobertura. Si falla, busca señal y vuelve a pulsar.</span>
  <details class="card"><summary>Más opciones</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
  <button class="btn sm" data-act="rep">Ver informe</button><button class="btn sm" data-act="share">Compartir informe (WhatsApp…) · no cuenta como envío</button>
  <button class="btn sm" data-act="clr" style="border-color:#c62828;color:#c62828">Borrar esta revisión del móvil y empezar de cero</button><pre class="rp" id="rep" hidden></pre></div></details>
  </div>`;
  paintPh("gen");
}
async function enviarAbierto(b){
  const box = $("sendbox"), d = RD;
  if (!nMarks(R)) { box.innerHTML = `<div class="alert">No hay nada marcado en la revisión.</div>`; return; }
  b.disabled = true; box.innerHTML = `<div class="card" id="svmsg" role="status">Preparando…</div>`; const msg = $("svmsg"), r = R;
  try {
    const { falta } = await ENVIO({ zona: "baja", d, R: r, items: ALLIT, texto: report(d, r), idbGet, shrink, guarda: () => revSave(d.id, r), aviso: t => msg.textContent = t });
    ls.set("sent:" + d.id, Date.now() + 1000); if (RD !== d) return;
    document.body.className = "th-hib";
    app.innerHTML = hdr("Revisión enviada") + `<div class="pad" style="align-items:center;text-align:center;padding-top:30px">
    <div style="width:120px;height:120px;border-radius:60px;background:#2e7d32;display:flex;align-items:center;justify-content:center">${svg("check", "#fff", 70, 2.8)}</div>
    <b style="font-size:27px;line-height:1.2">Enviada a Raúl</b><span style="font-size:18px">${esc(d.name)}<br>Ya puedes cerrar la app.</span>
    ${falta ? `<div class="warn">${falta} foto(s) ya no estaban en el móvil y no se han enviado.</div>` : ""}
    <a class="btn blu" style="width:100%" href="#/">Volver al inicio</a><a class="btn" style="width:100%" href="#/e/${d.id}">Volver a la ficha</a></div>`;
    setTabs(null); scrollTo(0, 0);
  } catch (e) { msg.innerHTML = `<b style="color:#c62828">Sin enviar.</b> ${esc(errTxt(e))}. La revisión sigue guardada en este móvil: vuelve a pulsar cuando tengas cobertura.`; b.disabled = false; }
}
async function enviar(b){
  const box = $("sendbox"), d = RD;
  if (!SB || !ses || !miembro()) return enviarAbierto(b);
  if (!nMarks(R)) { box.innerHTML = `<div class="alert">No hay nada marcado en la revisión.</div>`; return; }
  b.disabled = true; box.innerHTML = `<div class="card" id="svmsg">Preparando…</div>`;
  const msg = $("svmsg");
  try {
    const id = crypto.randomUUID(), fotos = [], datos = { st: {}, mt: R.mt };
    let n = 0, tot = 0; Object.keys(R.st).forEach(k => tot += ((R.st[k].p || []).length));
    for (const k of Object.keys(R.st)) {
      const v = Object.assign({}, R.st[k]), np = [];
      for (const p of (v.p || [])) {
        msg.textContent = `Subiendo foto ${++n} de ${tot}… no cierres la app`;
        const bl = await idbGet(p.id).catch(() => null); if (!bl) continue;
        const path = `rev/${uid()}/${id}/${k}-${np.length + 1}.jpg`;
        const { error } = await SB.storage.from(BUCKET).upload(path, bl, { contentType: "image/jpeg" });
        if (error) throw error; fotos.push(path); np.push(path);
      }
      v.p = np; datos.st[k] = v;
    }
    msg.textContent = "Guardando la revisión…";
    const by = s => ALLIT.filter(([i]) => (R.st[i] || {}).s === s).length;
    const resumen = { si: by("si"), no: by("no"), na: by("na"), total: ALLIT.length, fecha: R.mt.fecha || null, texto: report(d, R) };
    const { error } = await SB.from("revisiones").insert({ id, empresa: d.id, grupo: R.mt.dot || null, datos, resumen, fotos });
    if (error) throw error;
    avisa("revisiones", id, d.name);
    ls.set("sent:" + d.id, Date.now() + 1000);
    document.body.className = "th-hib";
    app.innerHTML = hdr("Empresas " + MUNI[muniDe(d)].n) + `<div class="pad" style="align-items:center;text-align:center;padding-top:30px">
    <div style="width:120px;height:120px;border-radius:60px;background:#2e7d32;display:flex;align-items:center;justify-content:center">${svg("check", "#fff", 70, 2.8)}</div>
    <b style="font-size:27px;line-height:1.2">Revisión enviada al parque</b>
    <span style="font-size:18px;color:#3a3a3a">${esc(d.name)} · ${fday(Date.now())}<br>Raúl la revisará. Cuando la valide, la verá toda la dotación.</span>
    <div class="card" style="width:100%;display:flex;justify-content:space-between;align-items:center"><span>Estado</span><span class="est p" style="font-size:15px">PENDIENTE</span></div>
    <a class="btn blu" style="width:100%" href="#/">Volver al inicio</a><a class="btn" style="width:100%" href="#/e/${d.id}">Volver a la ficha</a></div>`;
    setTabs(null); scrollTo(0, 0);
  } catch (e) { msg.textContent = "No se pudo enviar: " + errTxt(e) + ". Busca cobertura y vuelve a pulsar."; b.disabled = false; }
}

// ---------- PLANOS ----------
let nuevas = [];
async function vPlanos(d){
  setTabs(d, "pla");
  app.innerHTML = hdr("Planos", [`#/e/${d.id}`, "Ficha"], "", esc(d.name)) + `<div class="pad" id="plbox"><p class="muted">Cargando…</p></div>`;
  const box = $("plbox");
  if (!SB) { box.innerHTML = `<div class="alert">Sin conexión con el parque.</div>`; return; }
  if (!ses) { box.innerHTML = loginHtml("pl", "Los planos solo los ve la dotación autorizada."); return; }
  if (!miembro()) { box.innerHTML = noAut(); return; }
  let rows, off = false;
  const { data, error } = await SB.from("planos").select("id,titulo,tipo,nota,archivos,estado,motivo,creado,autor_email,validado_en").eq("empresa", d.id).order("creado", { ascending: false });
  if (!$("plbox")) return;
  if (error) { off = true; rows = ls.get("plist:" + d.id, []); } else { rows = data; ls.set("plist:" + d.id, rows.filter(r => r.estado === "validado")); }
  box.innerHTML = `${off ? `<div class="warn">Sin cobertura: planos guardados en este móvil.</div>` : ""}
  ${rows.length ? rows.map(r => `<div class="ent" style="${r.estado === "pendiente" ? "border:2px dashed #f2a516" : ""}"><span style="flex:1"><b>${esc(r.titulo)} ${r.estado !== "validado" ? `<span class="est ${r.estado === "rechazado" ? "r" : "p"}">${r.estado.toUpperCase()}</span>` : ""}</b><span class="s">${esc(r.tipo || "")} · ${r.archivos.length} pág.${r.motivo ? " · Motivo: " + esc(r.motivo) : ""}</span></span>
    <button class="btn blu sm" data-act="ver" data-v='${esc(JSON.stringify({t: r.titulo, a: r.archivos}))}'>Ver</button></div>`).join("") : `<div class="card muted">${off ? "No hay planos guardados en este móvil." : "Esta empresa todavía no tiene planos."}</div>`}
  <button class="btn out-blu" style="border-style:dashed" data-act="plnuevo">+ Añadir plano</button><div id="plform"></div>
  <p class="muted" style="margin:0">Se guardan en el móvil al abrirlos: se ven sin cobertura. Solo con permiso de la empresa y para emergencias.</p>`;
  if (!off) rows.filter(r => r.estado === "validado").forEach(r => r.archivos.forEach(p => blobDe(p).catch(() => {})));
}
function formPlano(){
  nuevas = [];
  $("plform").innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:18px">Añadir plano</b>
  <div class="row2"><label class="btn blu" for="plcam">${svg("cam", "#fff")} Cámara</label><label class="btn" for="plfil">Subir PDF o foto</label></div>
  <input type="file" id="plcam" data-pl="1" accept="image/*" capture="environment" hidden><input type="file" id="plfil" data-pl="1" accept="image/*,application/pdf" multiple hidden>
  <span class="muted">Una foto por página, de frente y con buena luz.</span><div class="ph" id="plth"></div>
  <div class="fld"><label for="pltit">Título</label><input id="pltit" placeholder="Planta baja, salidas"></div>
  <div class="fld"><label for="pltip">Tipo</label><select id="pltip"><option>Planta y sectores</option><option>Cubierta y fotovoltaica</option><option>Instalaciones PCI y cortes</option><option>Almacén de químicos</option><option>Evacuación</option><option>Otro</option></select></div>
  <div class="fld"><label for="plnot">Nota (opcional)</label><input id="plnot"></div>
  <button class="btn grn" data-act="plsend">Enviar para validar</button><span class="muted" id="plmsg">Llega al parque como pendiente.</span></div>`;
  $("plform").scrollIntoView({behavior: "smooth", block: "start"});
}
const pintaNuevas = () => { $("plth").innerHTML = nuevas.map((n, i) => `<span>${n.pdf ? `<span style="display:flex;width:72px;height:72px;align-items:center;justify-content:center;border:1px solid #d6dbe0;border-radius:8px;font-weight:800">PDF</span>` : `<img src="${n.url}" alt="Página ${i + 1}">`}<button type="button" data-act="plquita" data-i="${i}" aria-label="Quitar">✕</button></span>`).join(""); };
async function enviarPlano(b){
  const d = RDp, msg = $("plmsg"), tit = $("pltit").value.trim();
  if (!nuevas.length) { msg.textContent = "Añade al menos una página."; return; }
  if (!tit) { msg.textContent = "Ponle un título."; return; }
  b.disabled = true;
  try {
    const id = crypto.randomUUID(), paths = [];
    for (let i = 0; i < nuevas.length; i++) {
      msg.textContent = `Subiendo página ${i + 1} de ${nuevas.length}…`;
      const n = nuevas[i], blob = n.pdf ? n.file : await shrink(n.file, 2600, 0.86), ext = n.pdf ? "pdf" : "jpg";
      const p = `planos/${uid()}/${id}/p${i + 1}.${ext}`;
      const { error } = await SB.storage.from(BUCKET).upload(p, blob, { contentType: n.pdf ? "application/pdf" : "image/jpeg" });
      if (error) throw error; paths.push(p);
    }
    const { error } = await SB.from("planos").insert({ id, empresa: d.id, titulo: tit, tipo: $("pltip").value, nota: $("plnot").value.trim() || null, archivos: paths });
    if (error) throw error;
    avisa("planos", id, d.name); toast("Plano enviado"); vPlanos(d);
  } catch (e) { msg.textContent = "No se pudo enviar: " + errTxt(e); b.disabled = false; }
}
let RDp = null;
function visor(t, archivos){
  const v = document.createElement("div"); v.className = "vis"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "Plano " + t);
  v.innerHTML = `<header><b>${esc(t)}</b><span id="vpg"></span><button id="vcl" style="min-height:44px;padding:0 14px">✕ Cerrar</button></header><div class="sc" id="vsc"><p style="padding:16px">Cargando…</p></div>
  <footer><button id="vmn" aria-label="Alejar">−</button><button id="vmx" aria-label="Acercar">+</button><button id="vrt">Girar</button><button id="vnx">Pág. ›</button></footer>`;
  document.body.appendChild(v); document.body.style.overflow = "hidden";
  let pg = 0, z = 1, rot = 0, fit = null; const urls = [];
  v.querySelector("#vcl").onclick = () => { v.remove(); document.body.style.overflow = ""; urls.forEach(u => URL.revokeObjectURL(u)); };
  const pinta = async () => {
    const sc = v.querySelector("#vsc"), p = archivos[pg]; v.querySelector("#vpg").textContent = `${pg + 1} de ${archivos.length}`;
    let b; try { b = await blobDe(p); } catch (e) { sc.innerHTML = `<p style="padding:16px">No disponible sin cobertura.</p>`; return; }
    const u = URL.createObjectURL(b); urls.push(u);
    if (/\.pdf$/i.test(p)) { sc.innerHTML = `<div style="padding:16px"><p>Es un PDF.</p><a class="btn blu" href="${u}" target="_blank" rel="noopener">Abrir PDF</a></div>`; fit = null; return; }
    sc.innerHTML = `<img alt="Página ${pg + 1}" src="${u}">`; const im = sc.querySelector("img");
    fit = () => { const W = sc.clientWidth; im.style.width = (W * z) + "px"; im.style.transform = `rotate(${rot}deg)`; im.style.margin = rot % 180 ? `${W * z * 0.2}px auto` : "0 auto"; };
    im.onload = fit; fit();
  };
  v.querySelector("#vmx").onclick = () => { z = Math.min(5, z + 0.5); fit && fit(); };
  v.querySelector("#vmn").onclick = () => { z = Math.max(1, z - 0.5); fit && fit(); };
  v.querySelector("#vrt").onclick = () => { rot = (rot + 90) % 360; fit && fit(); };
  v.querySelector("#vnx").onclick = () => { pg = (pg + 1) % archivos.length; z = 1; rot = 0; pinta(); };
  if (archivos.length < 2) v.querySelector("#vnx").disabled = true;
  pinta();
}

// ---------- MIS REVISIONES / VALIDAR ----------
async function vMis(){
  setTabs(null);
  app.innerHTML = hdr(admin() ? "Revisiones y validación" : "Mis revisiones", ["#/", "Inicio"], "blu") + `<div class="pad" id="mis"><p class="muted">Cargando…</p></div>`;
  const box = $("mis");
  const pend = pendientes();
  const loc = pend.length ? `<b class="h2">Sin enviar en este aparato</b>${pend.map(d => `<a class="alert" href="#/e/${d.id}/r/fin" style="display:block"><b>${esc(d.name)}</b> · Pulsa para enviarla</a>`).join("")}` : "";
  if (!SB) { box.innerHTML = loc + `<div class="alert">Sin conexión con el parque.</div>`; return; }
  if (!ses) { box.innerHTML = loc + loginHtml("pq"); return; }
  if (!miembro()) { box.innerHTML = loc + noAut(); return; }
  const top = `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b style="color:#2e7d32">● Conectado</b><br><span class="muted">${esc(ses.user.email)} · ${admin() ? "administrador" : "dotación"}</span></span><button class="btn sm" data-act="out">Salir</button></div>`;
  if (!admin()) {
    const [r1, r2] = await Promise.all([SB.from("revisiones").select("id,empresa,estado,motivo,creado").eq("autor", uid()).order("creado", { ascending: false }).limit(50), SB.from("planos").select("id,empresa,titulo,estado,motivo,creado").eq("autor", uid()).order("creado", { ascending: false }).limit(50)]);
    const it = [...(r1.data || []).map(x => ({...x, k: "Revisión"})), ...(r2.data || []).map(x => ({...x, k: "Plano · " + x.titulo}))].sort((a, b) => b.creado < a.creado ? -1 : 1);
    box.innerHTML = top + loc + `<b class="h2">Enviadas</b>` + (it.map(x => `<div class="card"><b>${esc((byId(x.empresa) || {name: x.empresa}).name)}</b> <span class="est ${x.estado.startsWith("valid") ? "v" : x.estado.startsWith("rech") ? "r" : "p"}">${x.estado.toUpperCase()}</span><br><span class="muted">${esc(x.k)} · ${fdate(x.creado)}</span>${x.motivo ? `<br><b>Motivo:</b> ${esc(x.motivo)}` : ""}</div>`).join("") || `<p class="muted">Todavía no has enviado nada.</p>`);
    return;
  }
  const [rv, pl, au] = await Promise.all([SB.from("revisiones").select("id,empresa,grupo,resumen,fotos,creado,autor_email").eq("estado", "pendiente").order("creado"), SB.from("planos").select("id,empresa,titulo,tipo,nota,archivos,creado,autor_email").eq("estado", "pendiente").order("creado"), SB.from("autorizados").select("email,rol").order("rol").order("email")]);
  FOTOS = {}; (rv.data || []).forEach(r => FOTOS[r.id] = r.fotos);
  const mot = id => `<div class="fld"><label for="mo_${id}">Motivo si rechazas</label><input id="mo_${id}" placeholder="Falta indicar dónde está el hidrante"></div>`;
  const nm = id => esc((byId(id) || {name: id}).name);
  box.innerHTML = top + loc + `<b class="h2">Revisiones pendientes (${(rv.data || []).length})</b>` +
   ((rv.data || []).map(r => { const s = r.resumen || {}; return `<div class="card" id="c_${r.id}" style="display:flex;flex-direction:column;gap:8px;border:2px dashed #f2a516"><b style="font-size:18px">${s.nombre && !byId(r.empresa) ? esc(s.nombre) : nm(r.empresa)}</b><span class="muted">${esc(r.grupo || "")} · ${fdate(r.creado)} · ${esc(r.autor_email)}</span><span>${s.si || 0} tiene · <b style="color:#c62828">${s.no || 0} falta</b> · ${s.na || 0} no aplica · ${r.fotos.length} fotos</span>
     <details><summary style="font-weight:700;color:#1a5c8a;cursor:pointer">Ver informe</summary><pre class="rp">${esc(s.texto || "")}</pre><button class="btn sm" data-act="fotos" data-id="${r.id}" style="margin-top:8px">Ver fotos</button><div class="ph" id="th_${r.id}" style="margin-top:8px"></div></details>
     ${mot(r.id)}<div class="row2"><button class="btn grn" data-act="val" data-t="revisiones" data-id="${r.id}">Validar</button><button class="btn" style="border-color:#c62828;color:#c62828" data-act="rech" data-t="revisiones" data-id="${r.id}">Rechazar</button></div></div>`; }).join("") || `<p class="muted">Nada pendiente.</p>`) +
   `<b class="h2">Planos pendientes (${(pl.data || []).length})</b>` +
   ((pl.data || []).map(r => `<div class="card" id="c_${r.id}" style="display:flex;flex-direction:column;gap:8px;border:2px dashed #f2a516"><b style="font-size:18px">${nm(r.empresa)} · ${esc(r.titulo)}</b><span class="muted">${esc(r.tipo || "")} · ${r.archivos.length} pág. · ${fdate(r.creado)} · ${esc(r.autor_email)}</span>${r.nota ? `<span>${esc(r.nota)}</span>` : ""}
     <button class="btn sm" data-act="ver" data-v='${esc(JSON.stringify({t: r.titulo, a: r.archivos}))}'>Ver plano</button>${mot(r.id)}<div class="row2"><button class="btn grn" data-act="val" data-t="planos" data-id="${r.id}">Validar</button><button class="btn" style="border-color:#c62828;color:#c62828" data-act="rech" data-t="planos" data-id="${r.id}">Rechazar</button></div></div>`).join("") || `<p class="muted">Nada pendiente.</p>`) +
   `<details class="card"><summary>Correos autorizados (${(au.data || []).length})</summary>${(au.data || []).map(a => `<p style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin:8px 0"><span>${esc(a.email)}<br><span class="muted">${a.rol === "admin" ? "administrador" : "dotación"}</span></span>${a.email !== perfil.email ? `<button class="btn sm" data-act="baja" data-e="${esc(a.email)}">Quitar</button>` : ""}</p>`).join("")}
   <div class="fld"><label for="nmail">Añadir correo</label><input id="nmail" type="email" inputmode="email" placeholder="bombero@gmail.com"></div>
   <div class="fld" style="margin-top:8px"><label for="nrol">Rol</label><select id="nrol"><option value="dotacion">Dotación</option><option value="admin">Administrador</option></select></div>
   <button class="btn blu" style="margin-top:10px;width:100%" data-act="alta">Dar de alta</button><p class="muted" id="amsg"></p></details>`;
}

// ---------- eventos ----------
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "mark") { const id = b.dataset.i, v = Object.assign({}, R.st[id] || {}); v.s = v.s === b.dataset.s ? "" : b.dataset.s; v.t = Date.now(); R.st[id] = v; revSave(RD.id, R);
    const it = $("it_" + id); it.className = "it " + (v.s || ""); it.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-pressed", x.dataset.s === v.s)); return; }
  if (a === "rmph") { const id = b.dataset.i, v = Object.assign({}, R.st[id] || {}); v.p = (v.p || []).filter(p => p.id !== b.dataset.p); v.t = Date.now(); R.st[id] = v; revSave(RD.id, R); idbDel(b.dataset.p); paintPh(id); return; }
  if (a === "send") return enviar(b);
  if (a === "muni") { MU = b.dataset.m; try { localStorage.setItem("muni", JSON.stringify(MU)); } catch (x) {} return vHome(); }
  if (a === "rep") { const p = $("rep"); p.hidden = !p.hidden; p.textContent = report(RD, R); return; }
  if (a === "share") { const txt = report(RD, R); try { if (navigator.share) await navigator.share({title: "Revisión " + RD.name, text: txt}); else location.href = "https://wa.me/?text=" + encodeURIComponent(txt); } catch (x) {} return; }
  if (a === "clr") { if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Pulsa otra vez para borrarla del móvil"; return; }
    Object.values(R.st).forEach(v => (v.p || []).forEach(p => idbDel(p.id))); R = { st: {}, mt: {} }; revSave(RD.id, R); localStorage.removeItem("sent:" + RD.id); location.hash = `#/e/${RD.id}/r/0`; return; }
  if (a === "otp" || a === "ver") {
    const k = b.dataset.k, msg = $("lmsg_" + k), em = ($("lm_" + k).value || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = "Escribe un correo válido."; return; }
    b.disabled = true;
    try {
      if (a === "otp") { msg.textContent = "Enviando…"; const { error } = await SB.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, ""), shouldCreateUser: true } }); if (error) throw error;
        $("lc_" + k).style.display = "flex"; msg.textContent = "Mira tu correo (y la carpeta Spam) y escribe el código."; ls.set("nb_mail", em); }
      else { const tk = ($("lt_" + k).value || "").replace(/\D/g, ""); if (tk.length < 6) { msg.textContent = "El código tiene 6 cifras o más."; b.disabled = false; return; }
        msg.textContent = "Comprobando…"; const { error } = await SB.auth.verifyOtp({ email: em, token: tk, type: "email" }); if (error) throw error; await cargaPerfil(); render(); return; }
    } catch (x) { msg.textContent = "No se pudo: " + errTxt(x); }
    b.disabled = false; return;
  }
  if (a === "out") { await SB.auth.signOut(); ses = null; perfil = null; render(); return; }
  if (a === "fotos") { const id = b.dataset.id, th = $("th_" + id); th.textContent = "Cargando…"; const out = [];
    for (const p of (FOTOS[id] || [])) { try { const bl = await blobDe(p), u = URL.createObjectURL(bl); out.push(`<a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="Foto"></a>`); } catch (x) {} }
    th.innerHTML = out.join("") || "Sin fotos."; return; }
  if (a === "ver") { const o = JSON.parse(b.dataset.v); return visor(o.t, o.a); }
  if (a === "plnuevo") return formPlano();
  if (a === "plquita") { nuevas.splice(+b.dataset.i, 1); return pintaNuevas(); }
  if (a === "plsend") return enviarPlano(b);
  if (a === "val" || a === "rech") {
    const ok = a === "val", t = b.dataset.t, id = b.dataset.id, c = $("c_" + id), mo = ($("mo_" + id) || {}).value || "";
    if (!ok && !mo.trim()) { $("mo_" + id).focus(); $("mo_" + id).placeholder = "Escribe aquí el motivo"; return; }
    b.disabled = true;
    const est = t === "planos" ? (ok ? "validado" : "rechazado") : (ok ? "validada" : "rechazada");
    const { error } = await SB.from(t).update({ estado: est, motivo: ok ? null : mo.trim(), validado_por: perfil.email, validado_en: new Date().toISOString() }).eq("id", id);
    if (error) { b.disabled = false; toast("No se pudo: " + errTxt(error)); return; }
    c.style.border = "0"; c.className = ok ? "ok" : "alert"; c.innerHTML = `<b>${ok ? "Validado" : "Rechazado"}.</b>`; return;
  }
  if (a === "alta") { const em = ($("nmail").value || "").trim().toLowerCase(), m = $("amsg");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = "Correo no válido."; return; }
    const { error } = await SB.from("autorizados").insert({ email: em, rol: $("nrol").value }); if (error) { m.textContent = "No se pudo: " + errTxt(error); return; }
    toast("Dado de alta"); return vMis(); }
  if (a === "baja") { if (b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "¿Seguro? Pulsa otra vez"; return; } await SB.from("autorizados").delete().eq("email", b.dataset.e); toast("Quitado"); return vMis(); }
});
document.addEventListener("input", e => {
  const el = e.target; if (!R || !RD) return;
  if (el.dataset.d) { const id = el.dataset.d; R.st[id] = Object.assign({}, R.st[id] || {}, { d: el.value, t: Date.now() }); revSave(RD.id, R); }
  else if (el.dataset.m) { R.mt[el.dataset.m] = el.value; touch(); }
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.dataset.f && el.files && el.files.length && R) {
    const id = el.dataset.f, files = [...el.files]; el.value = "";
    for (const f of files) { const bl = await shrink(f); const k = RD.id + ":" + id + ":" + Date.now() + Math.random().toString(36).slice(2, 6); await idbPut(k, bl);
      const v = Object.assign({}, R.st[id] || {}); v.p = (v.p || []).concat([{ id: k, t: Date.now() }]); v.t = Date.now(); R.st[id] = v; revSave(RD.id, R); }
    paintPh(id); toast("Foto guardada"); return;
  }
  if (el.dataset.pl && el.files && el.files.length) { [...el.files].forEach(f => nuevas.push({ file: f, pdf: f.type === "application/pdf", url: URL.createObjectURL(f) })); el.value = ""; pintaNuevas(); }
});

// ---------- rutas ----------
let lastHash = "";
function render(){
  const h = location.hash.replace(/^#\/?/, ""), p = h.split("/");
  if (h && h !== "mis" && h !== "guia" && !h.includes("/") && !h.includes("=")) { location.replace("#/" + (byId(h) ? "e/" + h : "")); return; }
  if (/access_token=/.test(h)) { history.replaceState(null, "", location.pathname + "#/"); return render(); }
  const same = h === lastHash; lastHash = h;
  R = null; RD = null;
  document.body.className = ((p[0] === "z" && ZS[p[1]]) || (p[0] === "e" && byId(p[1])) || p[0] === "mis" || p[0] === "guia") ? "th-hib" : "th-azul";
  if (p[0] === "z" && ZS[p[1]]) vZona(p[1], p[2]);
  else if (p[0] === "e" && byId(p[1])) { const d = byId(p[1]); if (p[2] === "r") { vRev(d, p[3]); } else { if (p[2] === "planos") RDp = d; ficha(d, p[2], p[3]); } }
  else if (p[0] === "guia") { setTabs(null); const g = p[2] && byId(p[2]); GUIA.view(app, hdr, p[1], g ? g.id : "", g ? g.name.replace(/\s*\(.*\)$/, "") : ""); }
  else if (p[0] === "mis") vMis();
  else vHome();
  if (!same) scrollTo(0, 0);
}
addEventListener("hashchange", render);
render();
cargaPerfil().then(() => { if (ses) render(); });
})();
