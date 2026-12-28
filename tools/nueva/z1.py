import re
for r,a,b in(('dossier-arnedo','"dossier-v37"','"dossier-v38"'),('dossier-rioja-alta','"ra-v22"','"ra-v23"')):
    H=f'/home/claude/{r}/'; s=open(H+'mapa.js').read()
    def rx(p,y,fl=re.S):
        global s
        s,n=re.subn(p,lambda m:y,s,count=0,flags=fl); assert n==1,(r,n,p[:60])
    rx(r', SELP = \{\};',';')
    rx(r'const ZON = modo === "zonas", LS = .*?;\n  const PZ = .*?;\n','const ZON = modo === "zonas", PZ = ZON ? peor(d) : null; // siempre la distancia más restrictiva de sus productos\n')
    i=s.index('<div class="mzon">'); j=s.index('` : `<div class="mley">',i)
    s=s[:i]+'''<div class="mzon"><div class="mz3"><span style="background:#d1121c;color:#fff"><small>Caliente</small>${Z.c} m</span><span style="background:#ffd21f;color:#14181c"><small>Templada</small>${Z.t} m</span><span style="background:#1d8038;color:#fff"><small>Fría</small>${Z.f.toLocaleString("es-ES")} m</span></div></div>'''+s[j:]
    rx(r'  const ms = document\.getElementById\("mpsel"\);[^\n]*\n','')
    rx(r'      const zp = document\.getElementById\("mzr"\);\n.*?pinta\(\); \}\); \}\n','')
    x='${ZON ? `<p class="muted mnota">'; assert s.count(x)==1
    s=s.replace(x,x+'${PZ ? `<b>Lo más restrictivo de sus productos:</b> caliente por ${esc(PZ.nom)}${PZ.fpor && PZ.fpor.nom !== PZ.nom ? `, fría por ${esc(PZ.fpor.nom)}` : ""}.${PZ.nota ? " " + esc(PZ.nota) : ""}` : "<b>Sin producto identificado:</b> son distancias por defecto."}</p><p class="muted mnota" style="padding-top:0">')
    # rótulos en direcciones distintas para que no se tapen
    x='[[Z.c, "#c62828"], [Z.t, "#a88400"], [Z.f, "#2e7d32"]].forEach(([r, c]) => L.marker(dest(g.lat, g.lon, to - 90, r)'; assert s.count(x)==1
    s=s.replace(x,'[[Z.c, "#ff8b85", to + 90], [Z.t, "#ffd21f", to - 90], [Z.f, "#7ddb93", to - 90]].forEach(([r, c, ru]) => L.marker(dest(g.lat, g.lon, ru, r)')
    # zoom: que se vean bien caliente y templada
    x='const rv = Math.min(Z.f + 60, Math.max(Z.t * 2.5, 250))'; assert s.count(x)==1; s=s.replace(x,'const rv = Math.min(Z.f + 60, Math.max(Z.t * 1.7, 150))')
    x='paddingTopLeft: [10, 110], paddingBottomRight: [10, 170]'; assert s.count(x)==1; s=s.replace(x,'paddingTopLeft: [10, 90], paddingBottomRight: [10, 150]')
    open(H+'mapa.js','w').write(s)
    c=open(H+'piel.css').read(); c+='.mzon{padding:0;overflow:hidden;background:none}.mz3{display:grid;grid-template-columns:repeat(3,1fr);text-align:center}.mz3 span{min-width:0;padding:7px 4px;font:800 24px/1.1 var(--ti)}.mz3 small{display:block;font:600 16px/1.2 Barlow,sans-serif}.mhl{font-size:14px;line-height:22px;width:auto!important;height:22px!important;padding:0 7px;white-space:nowrap}\n'; open(H+'piel.css','w').write(c)
    t=open(H+'index.html').read(); x=' Ajustar en la intervención."'; assert t.count(x)==1; open(H+'index.html','w').write(t.replace(x,'"'))
    t=open(H+'sw.js').read(); assert a in t; open(H+'sw.js','w').write(t.replace(a,b))
