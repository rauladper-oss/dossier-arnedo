import re
JS='''// Envío de la revisión sin identificarse: la guarda como pendiente en la base de la zona y la manda por correo a Raúl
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
'''
for z,r,ver in(('alta','dossier-rioja-alta',('"ra-v9"','"ra-v10"')),('baja','dossier-arnedo',('"dossier-v24"','"dossier-v25"'))):
    o=f'/home/claude/{r}/'; open(o+'envio.js','w').write(JS)
    def ed(f,reps):
        s=open(o+f).read()
        for a,b in reps:
            assert s.count(a)==1,(r,f,s.count(a),a[:90]); s=s.replace(a,b)
        open(o+f,'w').write(s)
    ABI=f'''async function enviarAbierto(b){{
  const box = $("sendbox"), d = RD;
  if (!nMarks(R)) {{ box.innerHTML = `<div class="alert">No hay nada marcado en la revisión.</div>`; return; }}
  b.disabled = true; box.innerHTML = `<div class="card" id="svmsg" role="status">Preparando…</div>`; const msg = $("svmsg"), r = R;
  try {{
    const {{ falta }} = await ENVIO({{ zona: "{z}", d, R: r, items: ALLIT, texto: report(d, r), idbGet, shrink, guarda: () => revSave(d.id, r), aviso: t => msg.textContent = t }});
    ls.set("sent:" + d.id, Date.now() + 1000); if (RD !== d) return;
    document.body.className = "th-hib";
    app.innerHTML = hdr("Revisión enviada") + `<div class="pad" style="align-items:center;text-align:center;padding-top:30px">
    <div style="width:120px;height:120px;border-radius:60px;background:#2e7d32;display:flex;align-items:center;justify-content:center">${{svg("check", "#fff", 70, 2.8)}}</div>
    <b style="font-size:27px;line-height:1.2">Enviada a Raúl</b><span style="font-size:18px">${{esc(d.name)}}<br>Ya puedes cerrar la app.</span>
    ${{falta ? `<div class="warn">${{falta}} foto(s) ya no estaban en el móvil y no se han enviado.</div>` : ""}}
    <a class="btn blu" style="width:100%" href="#/">Volver al inicio</a><a class="btn" style="width:100%" href="#/e/${{d.id}}">Volver a la ficha</a></div>`;
    setTabs(null); scrollTo(0, 0);
  }} catch (e) {{ msg.innerHTML = `<b style="color:#c62828">Sin enviar.</b> ${{esc(errTxt(e))}}. La revisión sigue guardada en este móvil: vuelve a pulsar cuando tengas cobertura.`; b.disabled = false; }}
}}
async function enviar(b){{'''
    QUIEN='''${R.mt.dot || R.mt.jefe ? "" : `<div class="card"><div class="fld"><label for="m_dot">¿Quién la ha hecho? (turno o nombre)</label><input id="m_dot" data-m="dot"></div></div>`}
  '''
    nm=('<b style="font-size:18px">${nm(r.empresa)}</b><span class="muted">${esc(r.grupo || "")}','<b style="font-size:18px">${s.nombre && !byId(r.empresa) ? esc(s.nombre) : nm(r.empresa)}</b><span class="muted">${esc(r.grupo || "")}')
    ed('app.js',[('async function enviar(b){',ABI),
      ('  if (!SB) { box.innerHTML = `<div class="alert">Sin conexión con el parque.</div>`; return; }\n  if (!ses) { box.innerHTML = loginHtml("rv", "Para enviar la revisión al parque."); box.scrollIntoView({behavior: "smooth", block: "center"}); return; }\n  if (!miembro()) { box.innerHTML = noAut(); return; }','  if (!SB || !ses || !miembro()) return enviarAbierto(b);'),
      ('${isSent ? `<div class="ok"><b>Enviada al parque.</b> Pendiente de validar.</div>` : `<div class="warn"><b>Todavía no ha llegado al parque.</b> Pulsa el botón azul para enviarla.</div>`}',QUIEN+'${isSent ? `<div class="ok"><b>Revisión enviada.</b></div>` : `<div class="warn"><b>Todavía no se ha enviado.</b> Pulsa «Enviar revisión». No hace falta correo ni clave.</div>`}'),
      ('"Volver a enviar" : "Enviar al parque"','"Volver a enviar" : "Enviar revisión"'),nm])
    ed('centros.html',[('async function enviar(b){',ABI),
      ('  if (!SB) { box.innerHTML = `<div class="warn"><b>Todavía sin conectar.</b> Planos compartidos y envío al parque se activan más adelante, con correo autorizado.</div>`; return; }\n  if (!ses) { box.innerHTML = loginHtml("rv", "Para enviar la revisión al parque.")','  if (!SB) return enviarAbierto(b);\n  if (!ses) { box.innerHTML = loginHtml("rv", "Para enviar la revisión al parque.")'),
      ('<div class="warn"><b>Guardada solo en este móvil.</b> El envío al parque aún no está activado. Comparte el informe para no perderlo.</div>\n  <button class="btn blu big" data-act="share">${svg("send", "#fff", 30, 2.4)} Compartir informe</button>',QUIEN+'${isSent ? `<div class="ok"><b>Revisión enviada.</b></div>` : `<div class="warn"><b>Todavía no se ha enviado.</b> Pulsa «Enviar revisión». No hace falta correo ni clave.</div>`}\n  <button class="btn blu big" data-act="send">${svg("send", "#fff", 30, 2.4)} ${isSent ? "Volver a enviar" : "Enviar revisión"}</button>\n  <div id="sendbox"></div>\n  <span class="muted" style="text-align:center">Necesita cobertura. Si falla, busca señal y vuelve a pulsar.</span>'),
      ('<button class="btn sm" data-act="rep">Ver informe</button>\n','<button class="btn sm" data-act="rep">Ver informe</button><button class="btn sm" data-act="share">Compartir informe (WhatsApp…) · no cuenta como envío</button>\n'),
      ('</title>','</title>\n<script src="envio.js"></script>'),
      ('loc + `<div class="warn"><b>Todavía sin conectar.</b> Planos compartidos y envío al parque se activan más adelante, con correo autorizado.</div>`; return; }','loc + `<div class="warn">Las revisiones se envían a Raúl desde la propia revisión. Los planos compartidos de colegios y mayores aún no están activados.</div>`; return; }')])
    ed('empresas.html',[('<script src="app.js"></script>','<script src="envio.js"></script><script src="app.js"></script>')])
    ed('sw.js',[ver,('"empresas.html",','"empresas.html", "envio.js",')])
    ed('index.html',[
      ('${ic("ga")}</span></a>\n<div class="dos" style="grid-template-columns:1fr">${tel?','${ic("ga")}</span></a>\n<a class="plc" href="${web}/r/0"><span style="background:#0b5cc4">${ic("ok",34)}<span><b>Hacer revisión</b><small>Sin correo ni clave</small></span>${ic("ga")}</span></a>\n<div class="dos" style="grid-template-columns:1fr">${tel?'),
      ('${S.map(([n,i],k)=>`<button type="button" data-j="${k}">','${S.slice(0,-1).map(([n,i],k)=>`<button type="button" data-j="${k}">'),
      ('${ic("vie",28)}Viento</a>`}`).join("")}','${ic("vie",28)}Viento</a>`}`).join("")}<a href="${web}/r/0">${ic("ok",28)}Revisar</a>'),
      ('`<div class="dos"${em?"":` style="grid-template-columns:1fr"`}>${int(web+"/r/0","Hacer revisión")}${em?int(web+"/ultima","Última revisión"):""}</div>','`${em?`<div class="dos" style="grid-template-columns:1fr">${int(web+"/ultima","Última revisión")}</div>`:""}'),
      ('Para empezar una revisión, abre la ficha del sitio y baja hasta Más. Las de colegios y mayores todavía no se envían al parque: se guardan en este aparato.','Para hacer una revisión, abre la ficha del sitio y toca Revisar. Al terminar, el botón Enviar se la manda a Raúl, sin correo ni clave.'),
      ('sec("Actuar","ok","ac",esc(P[0][1])','sec("Actuar","fue","ac",esc(P[0][1])'),('sec("Actuar","ok","ac","Cómo actuar",ul(','sec("Actuar","fue","ac","Cómo actuar",ul('),('sec("Actuar","ok","ac","Cómo actuar",blo(','sec("Actuar","fue","ac","Cómo actuar",blo('),
      ('.plc img:not([src])','.plc svg:first-child+span{flex:1}.plc img:not([src])')])
print('ok')
