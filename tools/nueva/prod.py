import json,re,os,shutil,sys
from svgmin import mini
H='/home/claude/'
t=open('v2/tpl.html').read()
def R(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
# --- cabecera
i=t.index('<meta name="claude:search"'); t=t[:i]+t[t.index('\n',i)+1:]
R('<title>CEIS @@N@@ (demo)</title>','''<title>CEIS @@N@@</title>
<meta name="robots" content="noindex"><meta name="theme-color" content="@@C@@"><link rel="manifest" href="manifest.json"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png?v=3"><meta name="apple-mobile-web-app-title" content="CEIS @@N@@">
<script>
// Enlaces de antes (avisos por correo, favoritos, entrada con correo): se mandan a la pantalla que toca
{const h=location.hash;if(/access_token=|error_description=/.test(h))location.replace("empresas.html"+h);
else{const m=h.match(/^#\\/e\\/([^/]+)(\\/.+)?$/);if(m)m[2]?location.replace("empresas.html"+h):history.replaceState(null,"","#f-"+m[1]);else if(/^#\\/(mis|guia)/.test(h))location.replace("empresas.html"+h)}}
</script>''')
# --- 112 de verdad
R('''const b112=`<button type="button" class="s112" data-a="112" aria-label="Llamar al 112">${ic("tel",22)}112</button>`;''','''const b112=`<a class="s112" href="tel:112" aria-label="Llamar al 112">${ic("tel",22)}112</a>`;''')
R('if(s.a)return aviso("En la app definitiva, este botón llama al 112. En la demo no llama.");\n','')
i=t.index('const aviso=t=>'); t=t[:i]+t[t.index('\n',i)+1:]
i=t.index('.av{position:fixed'); t=t[:i]+t[t.index('\n',i)+1:]
R('q="",y0=0,tt,saltos','q="",y0=0,saltos')
# --- inicio: barra con revisiones y guía
R('<p class="pie">Demo. No es una publicación oficial del CEIS-Rioja.</p></div>`;','''<p class="pie" style="padding-bottom:110px">Versión piloto. No es una publicación oficial del CEIS-Rioja.</p></div><div class="sal"><nav><a href="#revisiones">${ic("ok",28)}<span>Revisiones${sinEnviar("emp")+sinEnviar("cen")?` <b class="nu">${sinEnviar("emp")+sinEnviar("cen")}</b>`:""}</span></a><a href="#guia">${ic("mas",28)}Guía</a></nav></div>`;''')
R('.b.no{','.nu{display:inline-block;min-width:24px;padding:0 6px;border-radius:12px;background:var(--ro);color:#fff}\n.b.no{')
R('function busca(){','''// revisiones empezadas y no enviadas en este aparato (las guardan empresas.html y centros.html)
const PRE=@@PRE@@;
function sinEnviar(k){let n=0;try{for(let i=0;i<localStorage.length;i++){const c=localStorage.key(i),p=PRE[k]+"rev:";if(!c.startsWith(p))continue;const id=c.slice(p.length);if(!D.some(d=>d.id===id&&(d.c==="emp")===(k==="emp")))continue;const r=JSON.parse(localStorage.getItem(c))||{},v=Object.values(r.st||{});if(v.some(x=>x.s)&&Math.max(0,(r.mt||{})._t||0,...v.map(x=>x.t||0))>(+localStorage.getItem(PRE[k]+"sent:"+id)||0))n++}}catch(e){}return n}
const pagina=(t,s,b)=>{saltos=[];app.innerHTML=`<div class="bar"><div class="w"><a class="vol" href="#inicio">${ic("v")}Volver</a><span class="t" aria-hidden="true"></span>${b112}</div></div><div class="cab"><div class="w nom"><h1>${t}</h1><p>${s}</p></div></div><div class="gal"></div><div class="w" style="padding-block:4px 40px">${b}</div>`;scrollTo(0,0)};
const pend=k=>{const n=sinEnviar(k);return n?`<small>${n} sin enviar</small>`:""};
const revisiones=()=>pagina("Revisiones","Las tuyas y, si eres administrador, las que hay que validar",`<a class="b ir" href="empresas.html#/mis">${ic("fab",32)}<span>Empresas${pend("emp")}</span></a><a class="b ir" href="centros.html#/mis">${ic("may",32)}<span>Colegios y mayores${pend("cen")}</span></a><p class="pie">Para empezar una revisión, abre la ficha del sitio y baja hasta Más. Las de colegios y mayores todavía no se envían al parque: se guardan en este aparato.</p>`);
const guia=()=>pagina("Guía","Incendio, paso a paso",`<a class="b ir" href="empresas.html#/guia">${ic("fab",32)}Empresas</a><a class="b ir" href="centros.html#/guia">${ic("may",32)}Residencias y mayores</a><p class="pie">En los colegios, las pautas están en cada ficha. Borrador sin validar por el CEIS-Rioja.</p>`);
function busca(){''')
R('function ruta(){const h=location.hash.slice(1),','function ruta(){let h=location.hash.slice(1);if(h==="revisiones"||h==="parque")return revisiones();if(h==="guia")return guia();if(D.some(x=>x.id===h))h="f-"+h;const ')
# --- enlaces internos
R('https://rauladper-oss.github.io/${APP[d.c==="emp"?"emp":"cen"]}/#/e/${d.id}`,P','${APP[d.c==="emp"?"emp":"cen"]}#/e/${d.id}`,P')
R('const ext=(u,t)=>','const int=(u,t)=>`<a class="b" href="${esc(u)}">${t}</a>`,ext=(u,t)=>')
R('${ext(web+"/int","Guía completa")}','${int(web+"/int","Guía completa")}')
R('`<div class="dos" style="grid-template-columns:1fr">${ext(web+"/r/0","Revisión")}</div>','`<div class="dos"${em?"":` style="grid-template-columns:1fr"`}>${int(web+"/r/0","Hacer revisión")}${em?int(web+"/ultima","Última revisión"):""}</div>')
R('${d.c==="may"?"Revisión y Guía completa abren":"Revisión abre"} la app actual. Pautas','Pautas')
R('''.join(""):""))}
else if(col)''','''.join(""):"")+`<div class="dos" style="grid-template-columns:1fr">${int(`${APP.emp}#/guia/menu/${d.id}`,"Guía rápida")}</div>`)}
else if(col)''')
R('const web=`https://rauladper-oss.github.io/${APP[d.c==="emp"?"emp":"cen"]}/#/e/${d.id}/planos`,ext=(c,t)=>`<a class="b ${c}" href="${web}" target="_blank" rel="noopener">${t}</a>`;','const web=`${APP[d.c==="emp"?"emp":"cen"]}#/e/${d.id}/planos`;')
R('''${ext("ir",ic("pla",32)+"Ver planos")}<div class="dos" style="grid-template-columns:1fr">${ext("",ic("mas")+"Añadir un plano")}</div>
<p class="pie">En la demo, estos dos botones abren la app actual. Los planos solo los ve la dotación autorizada, con su correo. En la definitiva saldrán aquí mismo.</p>''','''${d.c==="emp"?`<a class="b ir" href="${web}">${ic("pla",32)}Ver o añadir planos</a><p class="pie">Los planos solo los ve la dotación autorizada, con su correo.</p>`:`<p style="margin-top:14px">Todavía no se pueden guardar planos de colegios y mayores.</p>`}''')
R('<summary>${t}${ic("ga")}</summary>','<summary><span>${t}</span>${ic("ga")}</summary>')
# --- viento en directo
R('<p class="eje"><b>Viento de ejemplo, no es el real.</b> En la app definitiva saldrá en directo.</p>\n<div id="vv" aria-live="polite"></div>','<div id="vv" aria-live="polite"></div>')
i=t.index('<p class="lbl" style="margin-top:18px'); j=t.index('${em&&d.zl?',i); t=t[:i]+t[j:]
R('href="https://rauladper-oss.github.io/${APP.emp}/#/e/${d.id}/mapa/zonas" target="_blank" rel="noopener">Ver el viento real en la app actual</a>','href="${APP.emp}#/e/${d.id}/mapa/zonas">Ver en la foto aérea</a>')
R('scrollTo(0,0);pintaV(d);croquis(d)}','scrollTo(0,0);pintaV(d);croquis(d);traeV(d)}')
R('// viento de ejemplo para la demo: dir = de dónde viene, en grados','// viento en directo de Open-Meteo. W: dir = de dónde viene, en grados; at = hora del dato')
R('VV=[["Flojo",8,14,35],["Medio",22,35,25],["Fuerte",45,70,15]];let W={dir:315,v:1};','oct=g=>Math.round(((g%360)+360)%360/45)%8,hora=t=>new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});let W=null,WF=false;const WK=PRE.emp+"viento2:";')
R('function vista(d){','''const guardado=d=>{try{const w=JSON.parse(localStorage.getItem(WK+d.id));return w&&Date.now()-w.at<2*36e5?w:null}catch(e){return null}};
async function traeV(d,ya){W=guardado(d);WF=false;pintaV(d);if(W&&!ya&&Date.now()-W.at<5*6e4)return;const c=new AbortController(),k=setTimeout(()=>c.abort(),9e3);
try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${d.ll[0]}&longitude=${d.ll[1]}&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=wind_speed_10m,wind_direction_10m&forecast_hours=5&wind_speed_unit=kmh&timeformat=unixtime`,{signal:c.signal});if(!r.ok)throw 0;const j=await r.json(),n=j.current;
if(![n.wind_direction_10m,n.wind_speed_10m].every(Number.isFinite))throw 0;
const w={dir:n.wind_direction_10m,v:Math.round(n.wind_speed_10m),r:Math.round(n.wind_gusts_10m||0),at:Date.now(),h:j.hourly.time.map((t,i)=>[t*1e3,Math.round(j.hourly.wind_speed_10m[i]),j.hourly.wind_direction_10m[i]]).filter(x=>x[0]>Date.now()).slice(0,3)};
try{localStorage.setItem(WK+d.id,JSON.stringify(w))}catch(e){}if(location.hash.slice(3)===d.id){W=w;WF=false;pintaV(d)}}catch(e){if(location.hash.slice(3)===d.id){WF=true;pintaV(d)}}finally{clearTimeout(k)}}
setInterval(()=>{const d=/^#[vf]-/.test(location.hash)&&D.find(x=>x.id===location.hash.slice(3));if(d&&!document.hidden)traeV(d)},6e4);
function vista(d){''')
i=t.index('function pintaV(d){'); j=t.index('// H = medio lado',i)
t=t[:i]+'''function pintaV(d){const em=d.c==="emp",z=zn(d),s=d.sc||1.6,to=W?(W.dir+180)%360:0,i=W?oct(W.dir):0,j=oct(to),an=W?(W.v<10?35:W.v<25?25:15):0,vt=$("vt");
if(vt){if(W)vt.textContent=`${W.v} km/h. El humo va al ${RN[j]}${WF?` (dato de las ${hora(W.at)})`:""}`;return}
if(!$("vv"))return;
const fu=W?Math.max(W.v,W.r*.7):0,gi=W&&W.h.find(x=>Math.abs((x[2]-W.dir+540)%360-180)>=45);
$("vv").innerHTML=!W?`<p class="eje">${WF?"<b>Sin datos del viento.</b> Comprueba la conexión. Mira el humo, una bandera o un árbol.":"Buscando el viento…"}</p>`:`${WF?`<p class="eje"><b>Sin conexión.</b> Viento guardado de las ${hora(W.at)}, puede haber cambiado.</p>`:""}<div class="vto"><svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="57" fill="#fff" stroke="#14181c" stroke-width="5"/>${[["N",0],["E",90],["S",180],["O",270]].map(([l,a])=>{const p=pol(a,42);return`<text x="${p[0]}" y="${p[1]+6}" text-anchor="middle" font-size="17" font-weight="800" fill="${l==="N"?"#d1121c":"#14181c"}">${l}</text>`}).join("")}<path transform="rotate(${to})" d="M0-33 14-6H5V28H-5V-6H-14Z" fill="#0b5cc4"/></svg><div><b>El humo va al ${RN[j]}</b><p>Llega por el ${RN[i]}, con el viento a la espalda.</p><p>${W.v} km/h, rachas ${W.r}</p></div></div>
${fu>=20?`<p class="eje"${fu>=40?` style="background:var(--ro);color:#fff"`:""}><b>${fu>=40?"Viento fuerte.":"Viento moderado."}</b> ${fu>=40?"Propagación rápida: protege primero lo que hay hacia donde va el humo.":"Vigila lo que hay hacia donde va el humo."}</p>`:""}${gi?`<p class="eje"><b>Va a cambiar.</b> A las ${hora(gi[0])} se espera del ${RN[oct(gi[2])]}, ${gi[1]} km/h.</p>`:""}
<p class="pie" style="padding-block:8px 0">Dato de las ${hora(W.at)}, del modelo Open-Meteo a 10 m de altura. Se actualiza solo.</p>`;
'''+t[j:]
R('a=pol(W.dir,H*.8)','a=W?pol(W.dir,H*.8):0')
R('sectorSvg(to,x[3],H*1.5)','sectorSvg(to,an,H*1.5)')
R('''+`<path d="${sectorSvg(to,an,H*1.5)}"''','''+(W?`<path d="${sectorSvg(to,an,H*1.5)}"''')
R('stroke-dasharray="${5*u} ${4*u}"/>`\n+(em?`<path d="${sectorSvg(to,30,z.c*2)}" fill="#d1121c" fill-opacity=".34"/><circle','stroke-dasharray="${5*u} ${4*u}"/>`:"")\n+(em?`${W?`<path d="${sectorSvg(to,30,z.c*2)}" fill="#d1121c" fill-opacity=".34"/>`:""}<circle')
R('+`<path d="M${a.map(','+(W?`<path d="M${a.map(')
R('stroke-dasharray="${9*u} ${5*u}"/><circle r="${5*u}"','stroke-dasharray="${9*u} ${5*u}"/>`:"")+`<circle r="${5*u}"')
R('+et(a,"Llega por aquí","#1d8038")+et(pol(to,H*.82),"Humo","#3b444c")+(em?','+(W?et(a,"Llega por aquí","#1d8038")+et(pol(to,H*.82),"Humo","#3b444c"):"")+(em?')
R('`Viento del ${RN[i]}. El humo va al ${RN[j]}.`','(W?`Viento del ${RN[i]}. El humo va al ${RN[j]}.`:"Sin datos del viento.")')
i=t.index('\nVV.forEach('); t=t[:i]+t[t.index('\n',i+1):].replace('\n','}\n',1) if not t[i:t.index('\n',i+1)].endswith('}') else t[:i]+'}'+t[t.index('\n',i+1):]
i=t.index('\nif(s.g||s.v)'); t=t[:i]+t[t.index('\n',i+1):]
R('<small>${em?"Zonas de peligro sobre el croquis":"Por dónde llegar"}</small>','<small id="vt">${em?"Zonas de peligro sobre el croquis":"Por dónde llegar"}</small>')
R('marca();croquis(d)}','marca();croquis(d);traeV(d)}')
R('.gir{','.gir-no{')if False else None
R('</script></body></html>','</script><script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});</script></body></html>')
assert 'demo' not in t.lower().replace('demora','') and 'app actual' not in t,[m.start() for m in re.finditer('demo|app actual',t)]

HOOK='''<script>
// Esta página pone revisión, planos, guía y mapa. El inicio y las fichas están en index.html
{const K="@K@";const ir=()=>{const h=location.hash;if(/access_token=/.test(h)){const t=setInterval(()=>{if(!/access_token=/.test(location.hash)){clearInterval(t);location.replace("#/mis")}},200);return}
const m=h.match(/^#\\/e\\/([^/]+)(\\/int)?$/),e=h.match(/^#\\/e\\/([^/]+)\\//);let u="";try{if(e)sessionStorage.setItem(K,e[1]);u=sessionStorage.getItem(K)||""}catch(x){}
if(m&&!(m[2]&&@INT@))return location.replace("./#f-"+m[1]);
if(h.startsWith("#/z/"))return location.replace("./#"+(u?"f-"+u:"inicio"));
if(!h||h==="#"||h==="#/")return location.replace("./#inicio")};
ir();addEventListener("hashchange",ir)}
</script>'''
CFG=(('alta','Rioja Alta','dossier-rioja-alta','centros-rioja-alta',{'najera':'Nájera','haro':'Haro'},'#0b4aa2',{'emp':'ra:','cen':'cma:'},'ra-v5','ra-'),
     ('baja','Rioja Baja','dossier-arnedo','centros-rioja-baja',{'arnedo':'Arnedo','calahorra':'Calahorra'},'#a80f1a',{'emp':'','cen':'cmb:'},'dossier-v20','dossier-'))
demo=open('page.html').read()
def sec(k):
    i=demo.index(k+':{',demo.index('const SEC=')); j=demo.index(']}',i)+2
    return json.loads(re.sub(r'([{,])([A-Z]{1,2}):',r'\1"\2":',demo[i+len(k)+1:j]))
pa={k[4:]:v for k,v in json.load(open('pautas.json')).items() if k.startswith('alta')}
J=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
for z,n,re_,ce,pq,c,pre,ver,pf in CFG:
    o=H+re_+'/'; s=t
    for k,v in dict(CT=c,C=c,N=n,Z=z,PRE=J(pre),PQ=J(pq),LOGO=open(H+'logo.txt').read(),PAUTAS=J(pa),APP=J({'emp':'empresas.html','cen':'centros.html'}),SEC=J({'emp':sec(z+'emp'),'cen':sec(z+'cen')})).items(): s=s.replace('@@'+k+'@@',v)
    assert '@@' not in s
    if not os.path.exists(o+'empresas.html'): shutil.copy(o+'index.html',o+'empresas.html')
    e=open(H+'rauladper-oss/'+re_+'/index.html').read(); assert e.count('<head>')==1
    open(o+'empresas.html','w').write(e.replace('<head>','<head>\n'+HOOK.replace('@K@','ult-e-'+z).replace('@INT@','false'),1))
    a=open(H+'rauladper-oss/'+re_+'/app.js').read(); x='emailRedirectTo: location.origin + location.pathname,'; assert a.count(x)==1
    open(o+'app.js','w').write(a.replace(x,'emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, ""),'))
    e=open(H+'rauladper-oss/'+ce+'/index.html').read(); assert e.count('<head>')==1
    open(o+'centros.html','w').write(e.replace('<head>','<head>\n'+HOOK.replace('@K@','ult-c-'+z).replace('@INT@','true'),1))
    open(o+'index.html','w').write(s)
    # datos + coordenadas para el viento
    D=json.load(open(f'v2/{z}/datos.json')); cc=json.load(open(H+'rauladper-oss/'+ce+'/tools/coords.json'))
    if z=='alta': ec={k:v for k,v in re.findall(r'^$','') } if False else json.load(open(H+'ll_alta.json'))
    else: ec=json.load(open(H+re_+'/tools/cal_coords.json'))['emp']
    vj=open(o+'viento.js').read(); ZC={k:[float(a),float(b)] for k,a,b in re.findall(r'\b([A-F]{1,2}|N[A-F]|H[A-F]):\[([\d.]+),(-?[\d.]+)\]',vj)}
    base={'najera':[42.4166,-2.7332],'haro':[42.5766,-2.8464],'arnedo':[42.2276,-2.1010],'calahorra':[42.3050,-1.9650]}; src={}
    for d in D:
        q=(ec if d['c']=='emp' else cc).get(d['id']); w='propia'
        if not q and d['c']=='emp' and z=='baja': q=ZC.get(d['zo']); w='zona'
        if not q: q={'NC':[42.4405,-2.9530],'ND':[42.3360,-2.7610]}.get(d['zo']) or ([42.5450,-2.7850] if 'Briones' in d['a'] else [42.4970,-2.7500] if 'San Asensio' in d['a'] else base[d['m']]); w='pueblo'
        d['ll']=[round(q[0],4),round(q[1],4)]; src[w]=src.get(w,0)+1; assert 41.8<d['ll'][0]<42.8 and -3.2<d['ll'][1]<-1.6,d['id']
        
    print(z,src)
    open(o+'datos.json','w').write('[\n'+',\n'.join(json.dumps(d,ensure_ascii=False,separators=(',',':')) for d in D)+'\n]')
    for i in range(1,9): shutil.copy(f'v2/{z}/croquis-{i}.json',o)
    m=json.load(open(o+'manifest.json')); m.update(name=f'CEIS {n}',short_name=f'CEIS {n}',theme_color=c,background_color=c); open(o+'manifest.json','w').write(json.dumps(m,ensure_ascii=False,indent=1))
    k=open(H+'rauladper-oss/'+re_+'/sw.js').read()
    k=re.sub(r'const C = "[^"]+"',f'const C = "{ver}"',k); k=k.replace('"index.html",','"index.html", "datos.json", "empresas.html", "centros.html",',1)
    k=re.sub(r'c\.addAll\(FILES[^)]*(?:\([^)]*\))?\)' if False else r'c\.addAll\(FILES(?:\.filter\(f => f !== "croquis\.json"\))?\)','c.addAll(FILES.filter(f => f !== "croquis.json")).then(() => Promise.allSettled(["croquis.json", ...[1,2,3,4,5,6,7,8].map(n => `croquis-${n}.json`)].map(f => c.add(f))))',k)
    assert 'allSettled' in k
    k=k.replace('.then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })','.then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })')
    open(o+'sw.js','w').write(k)
