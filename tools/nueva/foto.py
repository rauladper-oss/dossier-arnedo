import json
def parche(s):
    def R(a,b,n=1):
        nonlocal s
        assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
    R('.fig svg{width:100%;height:100%}','''.fig svg{width:100%;height:100%}.fig #fa{width:100%;height:100%;object-fit:cover}
.fig nav{position:absolute;right:10px;bottom:10px;display:grid;gap:8px}.fig nav button{width:54px;height:54px;border:3px solid #14181c;border-radius:10px;background:var(--re);color:#14181c;font:800 32px/1 var(--ti)}
.dv{margin-top:16px}.dv+.fig{margin-top:0;border-radius:0 0 10px 10px;border-top:0}''')
    R('<div class="fig" id="fig">${d.cq?`<img data-q="1" alt="Croquis de la nave y sus vecinas">`:""}<svg id="fs" role="img"></svg></div>','''${pos(d)?`<div class="par dv" role="group" aria-label="Qué ver"><button type="button" id="k-f" data-k="f">Foto aérea</button><button type="button" id="k-c" data-k="c">${d.cq?"Croquis":"Esquema"}</button></div>`:""}
<div class="fig" id="fig">${d.cq?`<img data-q="1" id="fc" alt="Croquis de la nave y sus vecinas">`:""}<img id="fa" alt="Foto aérea del sitio" hidden><svg id="fs" role="img"></svg><nav id="fz" hidden><button type="button" data-w=".5" aria-label="Acercar la foto">+</button><button type="button" data-w="2" aria-label="Alejar la foto">−</button></nav></div>
<p class="pie" id="fn" style="padding-block:6px 0"></p>''')
    R('function vista(d){saltos=[];','''// posición para la foto: la marcada a mano en este aparato, o la nuestra si es fiable (fo: 1 exacta, 2 por la calle)
function pos(d){try{const g=JSON.parse(localStorage.getItem(PRE[d.c==="emp"?"emp":"cen"]+"geo:"+d.id));if(g&&g.src==="marcada")return[g.lat,g.lon,1]}catch(e){}return d.fo?[d.ll[0],d.ll[1],d.fo]:null}
let VF="c",VZ=1,FE=false;
function foto(p,H){const k=20037508.34/180,x=p[1]*k,y=Math.log(Math.tan((90+p[0])*Math.PI/360))/(Math.PI/180)*k,h=H/Math.cos(p[0]*Math.PI/180);
return"https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&SRS=EPSG:3857&WIDTH=900&HEIGHT=900&FORMAT=image/jpeg&BBOX="+[x-h,y-h,x+h,y+h].map(n=>n.toFixed(1)).join(",")}
function vista(d){saltos=[];VF=pos(d)?"f":"c";VZ=1;FE=false;''')
    R('scrollTo(0,0);pintaV(d);croquis(d);traeV(d)}','const fa=$("fa");fa.onerror=()=>{if(!fa.getAttribute("src"))return;FE=true;VF="c";pintaV(d)};scrollTo(0,0);pintaV(d);croquis(d);traeV(d)}')
    R('Ver en la foto aérea</a>`:""}','Abrir el mapa grande</a>${pos(d)?"":`<p class="pie" style="padding-top:8px">No hay foto porque falta la posición exacta. Márcala en el mapa grande, con «Corregir ubicación», y saldrá aquí en este aparato.</p>`}`:""}')
    R('const H=Math.max(125,em?z.t*1.12:0),u=H/125,im=app.querySelector(".fig img");if(im)','''const p=pos(d),fv=VF==="f"&&!!p,op=fv?.15:.34,H=Math.max(125,em?z.t*1.12:0)*(fv?VZ:1),u=H/125,im=$("fc"),fa=$("fa");
fa.hidden=$("fz").hidden=!fv;if(im)im.hidden=fv;if(fv){const l=foto(p,H);if(fa.getAttribute("src")!==l)fa.src=l}
if(p){$("k-f").setAttribute("aria-pressed",fv);$("k-c").setAttribute("aria-pressed",!fv)}
$("fn").innerHTML=(FE?"<b>La foto no ha cargado.</b> Necesita conexión. ":"")+(fv?(p[2]===2?"<b>Posición aproximada, por la calle.</b> El punto puede no ser el edificio. ":"")+"Foto: PNOA, Instituto Geográfico Nacional.":"");
if(im)''')
    R('fill="#ffd21f" fill-opacity=".34" stroke="#b58f00"','fill="#ffd21f" fill-opacity="${op}" stroke="${fv?"#ffd21f":"#b58f00"}"')
    R('g.innerHTML=(em?`<circle','g.innerHTML=(em&&z.f<H*1.35?`<circle r="${z.f}" fill="none" stroke="${fv?"#4ade6a":"#1d8038"}" stroke-width="${2.500*u}"/>`:"")+(em?`<circle')
    R('fill="#59636c" fill-opacity=".38" stroke="#3b444c"','fill="${fv?"#dfe4e8":"#59636c"}" fill-opacity="${fv?.32:.38}" stroke="${fv?"#fff":"#3b444c"}"')
    R('fill="#d1121c" fill-opacity=".34"','fill="#d1121c" fill-opacity="${op}"',2)
    R('et(pol(to+90,Math.min(z.t,H*.8)),mt(z.t),"#ffd21f","#14181c")','et(pol(to-90,Math.min(z.t,H*.8)),mt(z.t),"#ffd21f","#14181c")+(z.f<H*1.35?et(pol(to+135,Math.min(z.f,H*.9)),mt(z.f),"#1d8038"):"")')
    R('La zona fría no cabe en el dibujo.','Para ver la zona fría, aleja la foto.')
    R('if(s.z)return zoom(+s.z);','if(s.z)return zoom(+s.z);\nif(s.k||s.w){if(s.k){VF=s.k;FE=false}else VZ=Math.max(.25,Math.min(16,VZ*s.w));return pintaV(D.find(x=>x.id===location.hash.slice(3)))}')
    return s
