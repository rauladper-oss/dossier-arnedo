// Dossier Arnedo · revisiones y planos compartidos (Supabase)
(() => {
const SB_URL = "https://rzlacqdswxjegrhswcyt.supabase.co";
const SB_KEY = "sb_publishable_shyvtVJ2BRQWCrdNzJ_GeQ_zhb4Iu4Y";
const BUCKET = "privado";
if (!window.supabase || !window.APP) return;
const A = window.APP, esc = A.esc;
const SB = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } });

const css = document.createElement("style");
css.textContent = `
.btn.pltog{background:#1a5c8a!important;border-color:#1a5c8a!important;color:#fff!important}
.nb{border:1px solid var(--line);border-radius:8px;padding:12px;margin:10px 0}
.nb h3{margin:0 0 8px;font-size:18px}.nb p{margin:6px 0}
.nb input,.nb select,.nb textarea{font:16px Inter,sans-serif;width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
.nb label{display:block;font-size:14px;color:var(--mut);margin:8px 0 4px}
.nbb{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.nbb button,.nbb a{font:700 15px Inter,sans-serif;min-height:44px;padding:8px 14px;border-radius:6px;border:2px solid var(--ink);background:var(--bg);color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.nbb .ok{background:#2e7d32;border-color:#2e7d32;color:#fff}.nbb .ko{border-color:#c62828;color:#c62828}.nbb .az{background:#1a5c8a;border-color:#1a5c8a;color:#fff}
.nbv{border-left:6px solid #2e7d32;background:light-dark(#eef7ef,#16261a)}
.nbp{border:2px dashed #f2a516;background:light-dark(#fff8e8,#2a2310)}
.nbr{border-left:6px solid #c62828}
.nbs{font-size:13px;color:var(--mut)}
.est{font-size:12px;font-weight:800;padding:2px 8px;border-radius:10px;margin-left:6px}
.est.p{background:#f2a516;color:#1a1a1a}.est.v{background:#2e7d32;color:#fff}.est.r{background:#c62828;color:#fff}
.plit{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:10px;margin:8px 0}
.plit .tx{flex:1}.plit b{display:block}
.thumbs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.thumbs img{width:84px;height:84px;object-fit:cover;border-radius:4px;border:1px solid var(--line)}
.thumbs .pdf{width:84px;height:84px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:4px;font-weight:800}
.vis{position:fixed;inset:0;z-index:50;background:#111;color:#fff;display:flex;flex-direction:column}
.vis header{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;gap:8px}
.vis header b{font-size:16px}.vis .sc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;background:#222}
.vis .sc img{display:block;margin:0 auto;max-width:none;transform-origin:center}
.vis footer{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px}
.vis button{min-height:48px;font:700 16px Inter,sans-serif;border:0;border-radius:6px;background:#3a3a3a;color:#fff}
pre.rp{white-space:pre-wrap;font:14px/1.45 Inter,sans-serif;background:var(--pan);padding:10px;border-radius:6px;max-height:60vh;overflow:auto}
`;
document.head.appendChild(css);

let ses = null, perfil = null, ctx = null; // ctx: {t:"ficha", d} | {t:"parque"}
const $ = id => document.getElementById(id);
const fdate = s => { try { return new Date(s).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return s; } };
const fday = s => { try { return new Date(s).toLocaleDateString("es-ES"); } catch (e) { return s; } };
const nomEmp = id => (A.D.find(x => x.id === id) || { name: id }).name;
const miembro = () => perfil && perfil.rol;
const admin = () => perfil && perfil.rol === "admin";
const uid = () => ses && ses.user && ses.user.id;
const errTxt = e => (e && (e.message || e.error_description)) || String(e);

async function cargaPerfil(){
  const { data } = await SB.auth.getSession(); ses = data.session; perfil = null;
  if (ses) {
    const em = (ses.user.email || "").toLowerCase();
    const r = await SB.from("autorizados").select("email,rol,nombre").eq("email", em).maybeSingle();
    perfil = r.data || { email: em, rol: null };
  }
}
SB.auth.onAuthStateChange(() => { setTimeout(() => cargaPerfil().then(repinta), 0); });

// ---------- login ----------
function loginHtml(k){
  return `<div class="nb" id="lg_${k}"><h3>Acceso de la dotación</h3>
  <p class="nbs">Planos y revisiones solo para correos autorizados por el parque. Sin contraseña: te llega un correo con un código y un enlace.</p>
  <label for="lm_${k}">Correo</label><input type="email" id="lm_${k}" autocomplete="email" inputmode="email" placeholder="nombre@gmail.com">
  <div class="nbb"><button class="az" data-lg="send" data-k="${k}">Enviarme el código</button></div>
  <div id="lc_${k}" hidden><label for="lt_${k}">Código del correo</label><input id="lt_${k}" inputmode="numeric" autocomplete="one-time-code" placeholder="123456">
  <div class="nbb"><button class="ok" data-lg="ver" data-k="${k}">Entrar</button></div>
  <p class="nbs">Si abres el enlace del correo en vez del código, se abrirá en el navegador. Si usas la app instalada en la pantalla de inicio, mejor escribe el código aquí.</p></div>
  <p class="nbs" id="lmsg_${k}"></p></div>`;
}
async function loginClick(b){
  const k = b.dataset.k, msg = $("lmsg_" + k), em = ($("lm_" + k).value || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = "Escribe un correo válido."; return; }
  b.disabled = true;
  try {
    if (b.dataset.lg === "send") {
      msg.textContent = "Enviando…";
      const { error } = await SB.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
      if (error) throw error;
      $("lc_" + k).hidden = false; msg.textContent = "Mira tu correo (también en spam). Escribe aquí el código.";
      try { localStorage.setItem("nb_mail", em); } catch (e) {}
    } else {
      const tk = ($("lt_" + k).value || "").replace(/\D/g, "");
      if (tk.length < 6) { msg.textContent = "El código tiene 6 cifras o más."; b.disabled = false; return; }
      msg.textContent = "Comprobando…";
      const { error } = await SB.auth.verifyOtp({ email: em, token: tk, type: "email" });
      if (error) throw error;
      msg.textContent = "Dentro.";
    }
  } catch (e) { msg.textContent = "No se pudo: " + errTxt(e); }
  b.disabled = false;
}
function sesHtml(){
  if (!ses) return "";
  return `<p class="nbs">Conectado como <b>${esc(ses.user.email)}</b>${perfil && perfil.rol ? " · " + (perfil.rol === "admin" ? "administrador" : "dotación") : ""} · <a href="#" data-out="1">Salir</a></p>`;
}
const noAut = () => `<div class="nb nbr"><p><b>Tu correo no está autorizado.</b> Pide al parque que te den de alta.</p>${sesHtml()}</div>`;

// ---------- almacenamiento local de planos (sin cobertura) ----------
async function blobDe(path){
  const k = "pl:" + path;
  try { const b = await A.idbGet(k); if (b) return b; } catch (e) {}
  const { data, error } = await SB.storage.from(BUCKET).download(path);
  if (error) throw error;
  try { await A.idbPut(k, data); } catch (e) {}
  return data;
}
const LKP = e => "plist:" + e;

// ---------- ficha: última revisión ----------
async function pintaUltRev(d){
  const box = $("ultrev"); if (!box) return;
  if (!ses) { box.innerHTML = `<div class="nb"><p class="nbs">Revisiones y planos de la dotación: entra con tu correo en «Planos de la empresa».</p></div>`; return; }
  if (!miembro()) { box.innerHTML = ""; return; }
  box.innerHTML = `<div class="nb"><p class="nbs">Cargando revisiones…</p></div>`;
  const { data, error } = await SB.from("revisiones").select("id,grupo,resumen,fotos,estado,motivo,creado,validado_por,validado_en,autor_email").eq("empresa", d.id).order("creado", { ascending: false }).limit(20);
  if (A.cur !== d) return;
  if (error) { box.innerHTML = `<div class="nb"><p class="nbs">Sin conexión con el parque: ${esc(errTxt(error))}</p></div>`; return; }
  const val = data.filter(r => r.estado === "validada"), mias = data.filter(r => r.estado !== "validada" && r.autor_email === perfil.email);
  let h = "";
  if (val.length) {
    const r = val[0], s = r.resumen || {};
    h += `<div class="nb nbv"><h3>Última revisión validada: ${fday(s.fecha || r.creado)}</h3>
    <p>${esc(r.grupo || "Dotación sin indicar")} · <b style="color:#2e7d32">${s.si || 0}</b> tiene · <b style="color:#c62828">${s.no || 0}</b> falta · ${s.na || 0} no aplica · ${r.fotos.length} fotos</p>
    <p class="nbs">Validada por ${esc(r.validado_por || "—")} el ${fday(r.validado_en)}</p>
    <details><summary>Ver informe completo</summary><pre class="rp">${esc(s.texto || "")}</pre><div class="nbb"><button data-fotos="${r.id}">Ver fotos (${r.fotos.length})</button></div><div class="thumbs" id="th_${r.id}"></div></details>
    ${val.length > 1 ? `<details><summary>Historial (${val.length - 1})</summary>${val.slice(1).map(x => `<p>${fday((x.resumen || {}).fecha || x.creado)} · ${esc(x.grupo || "")} · ${(x.resumen || {}).no || 0} faltaban <a href="#" data-verrev="${x.id}">ver</a></p><pre class="rp" id="vr_${x.id}" hidden>${esc((x.resumen || {}).texto || "")}</pre>`).join("")}</details>` : ""}</div>`;
  } else h += `<div class="nb"><p class="nbs">Esta empresa no tiene revisiones validadas todavía.</p></div>`;
  mias.forEach(r => { h += `<div class="nb ${r.estado === "rechazada" ? "nbr" : "nbp"}"><p><b>Tu revisión del ${fdate(r.creado)}</b><span class="est ${r.estado === "rechazada" ? "r" : "p"}">${r.estado === "rechazada" ? "RECHAZADA" : "PENDIENTE"}</span></p>${r.motivo ? `<p>Motivo: ${esc(r.motivo)}</p>` : ""}</div>`; });
  box.innerHTML = h;
}
async function verFotos(id, paths){
  const th = $("th_" + id); if (!th) return;
  th.innerHTML = "Cargando…";
  const out = [];
  for (const p of paths) { try { const b = await blobDe(p); out.push(`<a href="${URL.createObjectURL(b)}" target="_blank" rel="noopener"><img alt="Foto de la revisión" src="${URL.createObjectURL(b)}"></a>`); } catch (e) {} }
  th.innerHTML = out.join("") || "Sin fotos.";
}

// ---------- ficha: planos ----------
let nuevas = []; // páginas a subir {file, url, pdf}
async function pintaPlanos(d){
  const box = $("plsec"); if (!box || box.hidden) return;
  if (!ses) { box.innerHTML = loginHtml("pl"); try { $("lm_pl").value = localStorage.getItem("nb_mail") || ""; } catch (e) {} return; }
  if (!miembro()) { box.innerHTML = noAut(); return; }
  box.innerHTML = `<div class="nb"><h3>Planos de la empresa</h3>${sesHtml()}<div id="pllist"><p class="nbs">Cargando…</p></div>
    <div class="nbb"><button class="az" data-pl="nuevo">+ Añadir plano</button></div><div id="plform"></div>
    <p class="nbs">Solo los ve la dotación con acceso. Uso exclusivo para emergencias, con permiso de la empresa. Los planos que abras quedan guardados en este móvil para verlos sin cobertura.</p></div>`;
  let rows = null, offline = false;
  const { data, error } = await SB.from("planos").select("id,titulo,tipo,nota,archivos,estado,motivo,creado,autor_email,validado_en").eq("empresa", d.id).order("creado", { ascending: false });
  if (A.cur !== d) return;
  if (error) { offline = true; try { rows = JSON.parse(localStorage.getItem(LKP(d.id)) || "[]"); } catch (e) { rows = []; } }
  else { rows = data; try { localStorage.setItem(LKP(d.id), JSON.stringify(rows.filter(r => r.estado === "validado"))); } catch (e) {} }
  const L = $("pllist"); if (!L) return;
  if (!rows.length) { L.innerHTML = `<p class="nbs">${offline ? "Sin cobertura y sin planos guardados en este móvil." : "Todavía no hay planos de esta empresa."}</p>`; return; }
  L.innerHTML = (offline ? `<p class="nbs">Sin cobertura: se muestran los planos guardados.</p>` : "") + rows.map(r => {
    const e = r.estado === "validado" ? "" : `<span class="est ${r.estado === "rechazado" ? "r" : "p"}">${r.estado.toUpperCase()}</span>`;
    return `<div class="plit ${r.estado === "pendiente" ? "nbp" : ""}"><div class="tx"><b>${esc(r.titulo)}${e}</b><span class="nbs">${esc(r.tipo || "")} · ${r.archivos.length} pág. · ${r.estado === "validado" ? "validado " + fday(r.validado_en) : "subido " + fday(r.creado) + " por " + esc(r.autor_email)}</span>${r.motivo ? `<br><span class="nbs">Motivo: ${esc(r.motivo)}</span>` : ""}${r.nota ? `<br><span class="nbs">${esc(r.nota)}</span>` : ""}</div>
    <div class="nbb" style="margin:0"><button data-ver='${esc(JSON.stringify({t: r.titulo, a: r.archivos}))}'>Ver</button></div></div>`;
  }).join("");
  if (!offline) rows.filter(r => r.estado === "validado").forEach(r => r.archivos.forEach(p => blobDe(p).catch(() => {}))); // guardar para sin cobertura
}
function formPlano(){
  nuevas = [];
  $("plform").innerHTML = `<div class="nb"><h3>Añadir plano</h3>
   <div class="nbb"><label class="az" style="margin:0;display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:6px;background:#1a5c8a;color:#fff;font-weight:700;cursor:pointer" for="plcam">Escanear con la cámara</label>
   <label style="margin:0;display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:6px;border:2px solid var(--ink);color:var(--ink);font-weight:700;cursor:pointer" for="plfil">Subir PDF o imagen</label></div>
   <input type="file" id="plcam" accept="image/*" capture="environment" hidden><input type="file" id="plfil" accept="image/*,application/pdf" multiple hidden>
   <p class="nbs">Cámara: una foto por página, de frente y con buena luz. Puedes añadir varias.</p>
   <div class="thumbs" id="plth"></div>
   <label for="pltit">Título</label><input id="pltit" placeholder="Planta baja · sectores y salidas">
   <label for="pltip">Tipo de plano</label><select id="pltip"><option>Planta y sectores</option><option>Cubierta y fotovoltaica</option><option>Instalaciones PCI y cortes</option><option>Almacén de químicos</option><option>Evacuación</option><option>Otro</option></select>
   <label for="plnot">Nota (opcional)</label><input id="plnot" placeholder="Facilitado por el jefe de mantenimiento">
   <div class="nbb"><button class="ok" data-pl="enviar">Enviar para validar</button><button data-pl="cancelar">Cancelar</button></div>
   <p class="nbs" id="plmsg">Llega al parque como pendiente. Hasta que se valide solo lo ves tú.</p></div>`;
  ["plcam", "plfil"].forEach(i => $(i).addEventListener("change", e => { [...e.target.files].forEach(f => nuevas.push({ file: f, pdf: f.type === "application/pdf", url: URL.createObjectURL(f) })); e.target.value = ""; pintaNuevas(); }));
  $("plform").scrollIntoView({ behavior: "smooth", block: "start" });
}
function pintaNuevas(){
  $("plth").innerHTML = nuevas.map((n, i) => (n.pdf ? `<span class="pdf">PDF ${i + 1}</span>` : `<img alt="Página ${i + 1}" src="${n.url}">`) + `<button data-pl="quita" data-i="${i}" aria-label="Quitar página ${i + 1}" style="min-height:44px">✕</button>`).join("");
}
function shrinkBig(file){
  return new Promise(res => { const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 2600 / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b || file), "image/jpeg", 0.86); };
    im.onerror = () => { URL.revokeObjectURL(u); res(file); }; im.src = u; });
}
async function enviarPlano(b){
  const d = A.cur, msg = $("plmsg"), tit = $("pltit").value.trim();
  if (!nuevas.length) { msg.textContent = "Añade al menos una página."; return; }
  if (!tit) { msg.textContent = "Ponle un título."; return; }
  b.disabled = true;
  try {
    const id = crypto.randomUUID(), paths = [];
    for (let i = 0; i < nuevas.length; i++) {
      msg.textContent = `Subiendo página ${i + 1} de ${nuevas.length}…`;
      const n = nuevas[i], blob = n.pdf ? n.file : await shrinkBig(n.file), ext = n.pdf ? "pdf" : "jpg";
      const p = `planos/${uid()}/${id}/p${i + 1}.${ext}`;
      const { error } = await SB.storage.from(BUCKET).upload(p, blob, { contentType: n.pdf ? "application/pdf" : "image/jpeg", upsert: false });
      if (error) throw error; paths.push(p);
    }
    const { error } = await SB.from("planos").insert({ id, empresa: d.id, titulo: tit, tipo: $("pltip").value, nota: $("plnot").value.trim() || null, archivos: paths });
    if (error) throw error;
    avisa("planos", id, d.name);
    $("plform").innerHTML = `<div class="nb nbp"><p><b>Plano enviado · pendiente de validar.</b></p></div>`;
    pintaPlanos(d);
  } catch (e) { msg.textContent = "No se pudo enviar: " + errTxt(e); b.disabled = false; }
}

const avisa = (tabla, id, nombre) => { try { SB.functions.invoke("aviso", { body: { tabla, id, nombre } }).catch(() => {}); } catch (e) {} };

// ---------- visor ----------
async function visor(t, archivos){
  const v = document.createElement("div"); v.className = "vis"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "Plano " + t);
  v.innerHTML = `<header><b>${esc(t)}</b><span id="vpg"></span><button id="vcl">✕ Cerrar</button></header><div class="sc" id="vsc"><p style="padding:16px">Cargando…</p></div>
  <footer><button id="vmn" aria-label="Alejar">−</button><button id="vmx" aria-label="Acercar">+</button><button id="vrt">Girar</button><button id="vnx">Pág. ›</button></footer>`;
  document.body.appendChild(v); document.body.style.overflow = "hidden";
  let pg = 0, z = 1, rot = 0; const urls = [];
  const cierra = () => { v.remove(); document.body.style.overflow = ""; urls.forEach(u => URL.revokeObjectURL(u)); };
  v.querySelector("#vcl").onclick = cierra;
  const pinta = async () => {
    const sc = v.querySelector("#vsc"), p = archivos[pg];
    v.querySelector("#vpg").textContent = `Página ${pg + 1} de ${archivos.length}`;
    let b; try { b = await blobDe(p); } catch (e) { sc.innerHTML = `<p style="padding:16px">No disponible sin cobertura: ábrelo una vez con conexión para guardarlo.</p>`; return; }
    const u = URL.createObjectURL(b); urls.push(u);
    if (/\.pdf$/i.test(p)) { sc.innerHTML = `<div style="padding:16px"><p>Es un PDF.</p><div class="nbb"><a class="az" href="${u}" target="_blank" rel="noopener">Abrir PDF</a></div></div>`; return; }
    sc.innerHTML = `<img alt="Página ${pg + 1} del plano" src="${u}">`;
    const im = sc.querySelector("img"); const fit = () => { const W = sc.clientWidth; im.style.width = (W * z) + "px"; im.style.transform = `rotate(${rot}deg)`; im.style.margin = rot % 180 ? `${(W * z) * 0.2}px auto` : "0 auto"; };
    im.onload = fit; fit(); v._fit = fit;
  };
  v.querySelector("#vmx").onclick = () => { z = Math.min(5, z + 0.5); v._fit && v._fit(); };
  v.querySelector("#vmn").onclick = () => { z = Math.max(1, z - 0.5); v._fit && v._fit(); };
  v.querySelector("#vrt").onclick = () => { rot = (rot + 90) % 360; v._fit && v._fit(); };
  v.querySelector("#vnx").onclick = () => { pg = (pg + 1) % archivos.length; z = 1; rot = 0; pinta(); };
  if (archivos.length < 2) v.querySelector("#vnx").disabled = true;
  pinta();
}

// ---------- enviar revisión ----------
async function enviarRevision(b){
  const box = $("sendbox"), d = A.cur; if (!box || !d) return;
  if (!ses) { box.innerHTML = loginHtml("rv"); try { $("lm_rv").value = localStorage.getItem("nb_mail") || ""; } catch (e) {} box.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (!miembro()) { box.innerHTML = noAut(); return; }
  const st = A.st, mt = A.mt, all = A.ALLIT;
  const by = s => all.filter(([id]) => (st[id] || {}).s === s).length;
  const si = by("si"), no = by("no"), na = by("na");
  if (!si && !no && !na) { box.innerHTML = `<div class="nb nbr"><p>No hay nada marcado en la revisión.</p></div>`; return; }
  b.disabled = true;
  box.innerHTML = `<div class="nb"><p id="svmsg">Preparando…</p></div>`;
  const msg = $("svmsg");
  try {
    const id = crypto.randomUUID(), fotos = [], datos = { st: {}, mt };
    let n = 0, tot = 0; Object.keys(st).forEach(k => tot += ((st[k].p || []).length));
    for (const k of Object.keys(st)) {
      const v = Object.assign({}, st[k]); const np = [];
      for (const p of (v.p || [])) {
        msg.textContent = `Subiendo foto ${++n} de ${tot}…`;
        const bl = await A.idbGet(p.id).catch(() => null); if (!bl) continue;
        const path = `rev/${uid()}/${id}/${k}-${np.length + 1}.jpg`;
        const { error } = await SB.storage.from(BUCKET).upload(path, bl, { contentType: "image/jpeg" });
        if (error) throw error; fotos.push(path); np.push(path);
      }
      v.p = np; datos.st[k] = v;
    }
    msg.textContent = "Guardando la revisión…";
    const resumen = { si, no, na, total: all.length, fecha: mt.fecha || null, texto: A.report() };
    const { error } = await SB.from("revisiones").insert({ id, empresa: d.id, grupo: mt.dot || null, datos, resumen, fotos });
    if (error) throw error;
    avisa("revisiones", id, d.name);
    box.innerHTML = `<div class="nb nbp"><p><b>Enviada · pendiente de validar.</b> Ya está guardada en el parque: aunque se borre el móvil, no se pierde.</p></div>`;
    pintaUltRev(d);
  } catch (e) { msg.textContent = "No se pudo enviar: " + errTxt(e) + ". Revisa la cobertura y vuelve a intentarlo."; }
  b.disabled = false;
}

// ---------- parque: validar ----------
async function pintaParque(){
  const det = $("det");
  det.innerHTML = `<a class="back" href="#">← Todas las empresas</a><h2>Parque · revisiones y planos</h2><div id="pq"></div>`;
  const pq = $("pq");
  if (!ses) { pq.innerHTML = loginHtml("pq"); try { $("lm_pq").value = localStorage.getItem("nb_mail") || ""; } catch (e) {} return; }
  if (!miembro()) { pq.innerHTML = noAut(); return; }
  if (!admin()) {
    const [r1, r2] = await Promise.all([
      SB.from("revisiones").select("id,empresa,estado,motivo,creado").eq("autor", uid()).order("creado", { ascending: false }).limit(50),
      SB.from("planos").select("id,empresa,titulo,estado,motivo,creado").eq("autor", uid()).order("creado", { ascending: false }).limit(50)]);
    const it = [...(r1.data || []).map(x => ({ ...x, k: "Revisión" })), ...(r2.data || []).map(x => ({ ...x, k: "Plano · " + x.titulo }))].sort((a, b) => b.creado < a.creado ? -1 : 1);
    pq.innerHTML = `<div class="nb">${sesHtml()}<h3>Mis envíos</h3>${it.map(x => `<p><b>${esc(nomEmp(x.empresa))}</b> · ${esc(x.k)} · ${fdate(x.creado)} <span class="est ${x.estado.startsWith("valid") ? "v" : x.estado.startsWith("rech") ? "r" : "p"}">${x.estado.toUpperCase()}</span>${x.motivo ? `<br><span class="nbs">Motivo: ${esc(x.motivo)}</span>` : ""}</p>`).join("") || `<p class="nbs">Todavía no has enviado nada.</p>`}</div>`;
    return;
  }
  pq.innerHTML = `<div class="nb">${sesHtml()}</div><div id="pqrev"><p class="nbs">Cargando…</p></div><div id="pqpl"></div><div id="pqaut"></div>`;
  const [rv, pl, au] = await Promise.all([
    SB.from("revisiones").select("id,empresa,grupo,resumen,fotos,creado,autor_email").eq("estado", "pendiente").order("creado"),
    SB.from("planos").select("id,empresa,titulo,tipo,nota,archivos,creado,autor_email").eq("estado", "pendiente").order("creado"),
    SB.from("autorizados").select("email,nombre,rol").order("rol").order("email")]);
  const motivo = id => `<label for="mo_${id}">Motivo si rechazas</label><input id="mo_${id}" placeholder="Falta indicar dónde está el hidrante">`;
  $("pqrev").innerHTML = `<h3>Revisiones pendientes (${(rv.data || []).length})</h3>` + ((rv.data || []).map(r => { const s = r.resumen || {}; return `<div class="nb nbp" id="c_${r.id}"><p><b>${esc(nomEmp(r.empresa))}</b></p><p class="nbs">${esc(r.grupo || "")} · ${fdate(r.creado)} · ${esc(r.autor_email)}</p>
    <p>${s.si || 0} tiene · ${s.no || 0} falta · ${s.na || 0} no aplica · ${r.fotos.length} fotos</p>
    <details><summary>Ver informe</summary><pre class="rp">${esc(s.texto || "")}</pre><div class="nbb"><button data-fotos="${r.id}">Ver fotos</button></div><div class="thumbs" id="th_${r.id}"></div></details>
    ${motivo(r.id)}<div class="nbb"><button class="ok" data-val="revisiones" data-id="${r.id}">Validar</button><button class="ko" data-rech="revisiones" data-id="${r.id}">Rechazar</button></div></div>`; }).join("") || `<p class="nbs">Nada pendiente.</p>`);
  $("pqpl").innerHTML = `<h3>Planos pendientes (${(pl.data || []).length})</h3>` + ((pl.data || []).map(r => `<div class="nb nbp" id="c_${r.id}"><p><b>${esc(nomEmp(r.empresa))} · ${esc(r.titulo)}</b></p><p class="nbs">${esc(r.tipo || "")} · ${r.archivos.length} pág. · ${fdate(r.creado)} · ${esc(r.autor_email)}</p>${r.nota ? `<p>${esc(r.nota)}</p>` : ""}
    <div class="nbb"><button data-ver='${esc(JSON.stringify({t: r.titulo, a: r.archivos}))}'>Ver</button></div>
    ${motivo(r.id)}<div class="nbb"><button class="ok" data-val="planos" data-id="${r.id}">Validar</button><button class="ko" data-rech="planos" data-id="${r.id}">Rechazar</button></div></div>`).join("") || `<p class="nbs">Nada pendiente.</p>`);
  FOTOS = {}; (rv.data || []).forEach(r => FOTOS[r.id] = r.fotos);
  $("pqaut").innerHTML = `<div class="nb"><h3>Correos autorizados</h3>${(au.data || []).map(a => `<p>${esc(a.email)} · ${a.rol === "admin" ? "administrador" : "dotación"}${a.email !== perfil.email ? ` <a href="#" data-baja="${esc(a.email)}">quitar</a>` : ""}</p>`).join("")}
    <label for="nmail">Añadir correo</label><input id="nmail" type="email" inputmode="email" placeholder="bombero@gmail.com">
    <label for="nrol">Rol</label><select id="nrol"><option value="dotacion">Dotación (envía y ve lo validado)</option><option value="admin">Administrador (valida)</option></select>
    <div class="nbb"><button class="az" data-alta="1">Dar de alta</button></div><p class="nbs" id="amsg"></p></div>`;
}
let FOTOS = {};
async function decide(b, ok){
  const t = b.dataset.val || b.dataset.rech, id = b.dataset.id, c = $("c_" + id);
  const mo = ($("mo_" + id) || {}).value || "";
  if (!ok && !mo.trim()) { $("mo_" + id).focus(); $("mo_" + id).placeholder = "Escribe el motivo para rechazar"; return; }
  b.disabled = true;
  const est = t === "planos" ? (ok ? "validado" : "rechazado") : (ok ? "validada" : "rechazada");
  const { error } = await SB.from(t).update({ estado: est, motivo: ok ? null : mo.trim(), validado_por: perfil.email, validado_en: new Date().toISOString() }).eq("id", id);
  if (error) { b.disabled = false; alertIn(c, "No se pudo: " + errTxt(error)); return; }
  c.className = "nb " + (ok ? "nbv" : "nbr"); c.innerHTML = `<p><b>${ok ? "Validado" : "Rechazado"}.</b></p>`;
}
const alertIn = (c, t) => { const p = document.createElement("p"); p.className = "nbs"; p.textContent = t; c.appendChild(p); };

// ---------- eventos ----------
document.addEventListener("click", async e => {
  const b = e.target.closest("button,a"); if (!b) return;
  if (b.dataset.lg) { e.preventDefault(); return loginClick(b); }
  if (b.dataset.out) { e.preventDefault(); await SB.auth.signOut(); return; }
  if (b.id === "bPlanos") { const s = $("plsec"), open = s.hidden; s.hidden = !open; b.setAttribute("aria-expanded", open); b.textContent = open ? "Ocultar planos ▴" : "Planos de la empresa ▾"; if (open) { pintaPlanos(A.cur); s.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
  if (b.id === "bSend") return enviarRevision(b);
  if (b.dataset.pl === "nuevo") return formPlano();
  if (b.dataset.pl === "cancelar") { $("plform").innerHTML = ""; return; }
  if (b.dataset.pl === "quita") { nuevas.splice(+b.dataset.i, 1); return pintaNuevas(); }
  if (b.dataset.pl === "enviar") return enviarPlano(b);
  if (b.dataset.ver) { const o = JSON.parse(b.dataset.ver); return visor(o.t, o.a); }
  if (b.dataset.fotos) { const id = b.dataset.fotos; let ps = FOTOS[id]; if (!ps) { const r = await SB.from("revisiones").select("fotos").eq("id", id).single(); ps = (r.data || {}).fotos || []; } return verFotos(id, ps); }
  if (b.dataset.verrev) { e.preventDefault(); const p = $("vr_" + b.dataset.verrev); if (p) p.hidden = !p.hidden; return; }
  if (b.dataset.val) return decide(b, true);
  if (b.dataset.rech) return decide(b, false);
  if (b.dataset.alta) {
    const em = ($("nmail").value || "").trim().toLowerCase(), m = $("amsg");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = "Correo no válido."; return; }
    const { error } = await SB.from("autorizados").insert({ email: em, rol: $("nrol").value });
    if (error) { m.textContent = "No se pudo: " + errTxt(error); return; }
    return pintaParque();
  }
  if (b.dataset.baja) { e.preventDefault(); if (b.dataset.conf !== "1") { b.dataset.conf = "1"; b.textContent = "pulsa otra vez para quitar"; return; } await SB.from("autorizados").delete().eq("email", b.dataset.baja); return pintaParque(); }
});

function repinta(){
  if (!ctx) return;
  if (ctx.t === "parque") return pintaParque();
  if (ctx.t === "ficha" && A.cur === ctx.d) { pintaUltRev(ctx.d); pintaPlanos(ctx.d); const sb = $("sendbox"); if (sb && sb.querySelector("[id^=lg_]") && ses) sb.innerHTML = ""; }
}
addEventListener("ficha", e => { ctx = { t: "ficha", d: e.detail }; pintaUltRev(e.detail); });
addEventListener("parque", () => { ctx = { t: "parque" }; pintaParque(); });
addEventListener("indice", () => { ctx = null; });

cargaPerfil().then(() => { if (location.hash === "#parque") { ctx = { t: "parque" }; pintaParque(); } else if (A.cur) { ctx = { t: "ficha", d: A.cur }; pintaUltRev(A.cur); } });
})();
