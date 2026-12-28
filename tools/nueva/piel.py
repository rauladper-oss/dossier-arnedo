import re
CSS='''/* Diseño nuevo para las pantallas de revisión, planos, mapa y normas. Va después de los estilos antiguos */
:root{color-scheme:light dark;--z:%s;--ink:light-dark(#14181c,#f4f6f7);--mut:light-dark(#4a545c,#b6bfc6);--bg:light-dark(#fff,#14181c);--card:light-dark(#ecf0f3,#23292e);--line:light-dark(#c5ccd1,#465058);--red:#d1121c;--amb:#ffad05;--grn:#1d8038;--blu:#0b5cc4;--ti:"Barlow Semi Condensed","Arial Narrow",sans-serif}
html,body,body.th-hib,body.th-azul{background:var(--bg);color:var(--ink);font:500 18px/1.4 Barlow,system-ui,sans-serif}
body.th-azul #app{background:none;color:inherit}
#app,#app.notabs{max-width:680px;padding-bottom:40px;overflow-x:clip}
.tabs{display:none!important}
b,strong{font-weight:700}
.bk{background:var(--z);max-width:none;padding:8px 0 8px 16px;padding-top:calc(8px + env(safe-area-inset-top))}
.barra{position:sticky;top:0;z-index:600;display:flex;align-items:center;justify-content:space-between;background:var(--z);color:#fff;padding-right:16px;box-shadow:0 0 0 100vmax var(--z);clip-path:inset(0 -100vmax)}
.barra .bk{position:static}
.bk .bp{min-height:50px;padding:0 16px 0 11px;border-radius:8px;color:#14181c;font:700 21px var(--ti)}.bk:active .bp{background:#e2f01f}.bk .bd2{display:none}
.t112{display:inline-flex;align-items:center;gap:7px;min-height:50px;padding:0 14px;border-radius:8px;background:#fff;color:#b50d17;font:800 22px var(--ti);margin-top:env(safe-area-inset-top)}
.hdr,.hdr.blu,.hdr.ink,.hdr.cb{background:var(--z);padding:4px 16px 30px;box-shadow:0 0 0 100vmax var(--z);clip-path:inset(0 -100vmax)}
.hdr::after{left:-100vmax;right:-100vmax;height:14px;background:repeating-linear-gradient(45deg,#e2f01f 0 14px,var(--z) 14px 28px)}
.hdr h1{font:800 33px/1.1 var(--ti);overflow-wrap:anywhere;text-wrap:balance}.hdr .sub{font-size:18px;font-weight:600;margin-top:5px;opacity:1}
.pad{padding:18px 16px;gap:14px}
.card,.it,.gc,.gb,.zline{background:var(--card);color:var(--ink);border-radius:10px;box-shadow:none}
.it{border-color:var(--line)}.it .t{font:700 21px/1.2 var(--ti)}.it .r,.muted,.lbl,.foot{font-size:16px;color:var(--mut)}
.btn,.btn.big,.btn.sm{border:3px solid var(--ink);border-radius:10px;background:var(--bg);color:var(--ink);font:700 20px/1.12 var(--ti);min-height:62px;padding:6px 12px}
.btn.sm{min-height:54px;font-size:18px}
.btn.blu,.btn.big{min-height:76px;font-size:23px;font-weight:800}
.btn.blu{background:#e2f01f;border-color:#14181c;color:#14181c}.btn.blu svg{stroke:#14181c}
.btn.grn{background:var(--grn);border-color:var(--grn);color:#fff}.btn.red{background:#b50d17;border-color:#b50d17;color:#fff}
.btn[style*="c62828"]{border-color:light-dark(#b50d17,#ff8b85)!important;color:light-dark(#b50d17,#ff8b85)!important}
.seg button{background:var(--bg);border-radius:8px;font:700 18px var(--ti);padding:0 4px}
.seg .s-si{color:light-dark(#17692d,#7ddb93)}.seg .s-no{color:light-dark(#b50d17,#ff8b85)}.seg .s-na{color:var(--ink)}
.fld label{font-size:17px;font-weight:600;color:var(--ink)}
.fld input,.fld select,.fld textarea,.det input,.gf input,.gf select{border:3px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font-size:18px;min-height:56px}
.fld input:focus,.fld textarea:focus,.det input:focus{border-color:var(--ink);outline:3px solid var(--amb)}
.det input{font-size:17px}.cam{border-radius:8px;background:#0b5cc4}
.prog span{border-radius:2px;height:9px}
.band{background:#14181c;color:#fff;border-radius:6px;font-size:16px;font-weight:600;padding:6px 12px}
.warn,.alert,.ok,.num div{color:#14181c;border:0;border-radius:10px}.warn{background:#ffad05}.alert{background:#ffd5d3}.ok{background:#cfeed6}
.warn .muted,.alert .muted,.ok .muted{color:#333c43}.warn a[style*="1a5c8a"]{color:#14181c!important;text-decoration:underline}
.ok .btn,.warn .btn,.alert .btn{background:#fff;color:#14181c;border-color:#14181c}
.num b{font:800 38px/1.1 var(--ti)}
.card [style*="1a5c8a"],.card svg[stroke="#1a5c8a"]{color:light-dark(#0b4aa2,#9cc7ff)!important;stroke:light-dark(#0b4aa2,#9cc7ff)}
.card [style*="c62828"]:not(.btn),.it [style*="c62828"]{color:light-dark(#b50d17,#ff8b85)!important}.card [style*="2e7d32"]{color:light-dark(#17692d,#7ddb93)!important}
.h2,.zh{font:800 25px/1.1 var(--ti);color:var(--ink);margin-top:14px}
details.card summary{font:700 20px var(--ti);min-height:44px}
pre.rp{background:light-dark(#fff,#14181c);color:var(--ink);font:500 16px/1.45 Barlow,sans-serif;border-radius:8px}
.est{font-size:14px;color:#14181c}.est.v,.est.r{color:#fff}
.toast{bottom:40px;border-radius:8px;background:#14181c;color:#fff;border:2px solid #fff}
.mseg{background:var(--bg);padding:12px 16px}.mseg button{border:3px solid var(--ink);border-radius:8px;background:var(--bg);color:var(--ink);font:700 18px var(--ti);min-height:54px}.mseg button.on{background:var(--z);border-color:var(--z);color:#fff}
.mapw{height:calc(100vh - 270px);color:#14181c}.mapw .muted{color:#4a545c}.mbtn .btn{background:#fff;color:#14181c;border-color:#14181c}.mnota{padding:12px 16px}
.gb .gh{border-radius:0}.gb .gh b{font:800 24px/1.1 var(--ti)}.gb>ul{font-size:18px}
.src a{text-decoration:underline;display:block;padding:10px 0}
'''
def rep(s,a,b,n=1,f=''):
    assert s.count(a)==n,(f,s.count(a),a[:90]); return s.replace(a,b)
LOCAL='''async function vUlt(d){
  setTabs(null);
  app.innerHTML = hdr("Última revisión", [`#/e/${d.id}`, "Ficha"], "", esc(d.name)) + `<div class="pad" id="ultbox"><div id="ultloc"></div><div id="ultrev"><p class="muted">Cargando…</p></div><a class="btn blu" href="#/e/${d.id}/r/0">Hacer revisión</a></div>`;
  const r = revLoad(d.id), n = nMarks(r), sent = ls.get("sent:" + d.id, 0), env = sent && lastT(r) <= sent;
  $("ultloc").innerHTML = env ? `<div class="ok"><b>Enviada desde este móvil el ${fdate(sent)}.</b></div>` : n ? `<a class="warn" href="#/e/${d.id}/r/fin" style="display:block"><b>Tienes una a medias en este móvil.</b> ${n} de ${ALLIT.length} puntos marcados. Pulsa para seguir.</a>` : "";
  if (!SB) { $("ultrev").innerHTML = `<div class="alert">Sin conexión con el parque.</div>`; return; }
  if (!ses) { $("ultrev").innerHTML = loginHtml("ul", "Las revisiones ya validadas solo las ve la dotación autorizada."); return; }
  if (!miembro()) { $("ultrev").innerHTML = noAut(); return; }
  return pintaUltRev(d);
}
'''
SOS='<a class="t112" href="tel:112" aria-label="Llamar al 112"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>112</a>'
FONT='<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=Barlow+Semi+Condensed:wght@700;800&display=swap" rel="stylesheet">'
for r,z,s0,s1 in(('dossier-arnedo','#a80f1a','"dossier-v34"','"dossier-v35"'),('dossier-rioja-alta','#0b4aa2','"ra-v19"','"ra-v20"')):
    H=f'/home/claude/{r}/'; open(H+'piel.css','w').write(CSS.replace('%s',z))
    for f in('empresas.html','centros.html'):
        s=open(H+f).read()
        s,n=re.subn(r'<link href="https://fonts.googleapis.com/css2\?family=Inter[^>]*>',FONT,s); assert n==1
        i=s.index('</head>'); s=s[:i]+'<link rel="stylesheet" href="piel.css">\n'+s[i:]
        s,n=re.subn(r'(<meta name="theme-color" content=")[^"]*',r'\g<1>'+z,s); assert n==1
        if f=='centros.html':
            s,n=re.subn(r'if\(m&&!\(m\[2\]&&true\)\)','if(m)',s); assert n==1
            s=rep(s,'if(h.startsWith("#/z/"))','if(/^#\\/guia/.test(h)&&!/^#\\/guia\\/norma/.test(h))return location.replace("./#guia");\nif(h.startsWith("#/z/"))',f=f)
        open(H+f,'w').write(s)
    for f in('app.js','centros.html'):
        s=open(H+f).read()
        s=rep(s,'`${back ? `<a class="bk"','`${back ? `<div class="barra"><a class="bk"',f=f)
        s=rep(s,'<span class="bd2">${esc(back[1])}</span></a>`','<span class="bd2">${esc(back[1])}</span></a>'+SOS+'</div>`',f=f)
        s=rep(s,'if (!d) { tabsEl.hidden = true;','if (!d || 1) { tabsEl.hidden = true;',f=f)
        s=rep(s,'if (tab === "planos") return vPlanos(d);','if (tab === "planos") return vPlanos(d);\n  if (tab === "ultima") return vUlt(d);',f=f)
        s=rep(s,'async function pintaUltRev(d){',LOCAL+'async function pintaUltRev(d){',f=f)
        s,n=re.subn(r'const fhdr = d => hdr\(d\.name, .*?\);\n','const fhdr = d => hdr(d.name, [`#/e/${d.id}`, "Ficha"]);\n',s); assert n==1
        open(H+f,'w').write(s)
    s=open(H+'index.html').read()
    s=rep(s,'${em?`<div class="dos" style="grid-template-columns:1fr">${int(web+"/ultima","Última revisión")}</div>`:""}','<div class="dos" style="grid-template-columns:1fr">${int(web+"/ultima","Última revisión")}</div>'); open(H+'index.html','w').write(s)
    s=open(H+'sw.js').read(); s=rep(s,s0,s1); s=rep(s,'"envio.js",','"envio.js", "piel.css",'); open(H+'sw.js','w').write(s)
