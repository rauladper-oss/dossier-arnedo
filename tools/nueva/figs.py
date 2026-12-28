import re,json,collections
T='/home/claude/tab/node_modules/@tabler/icons/icons/outline/'
def g(n):
    s=open(T+n+'.svg').read(); return re.sub(r'\s+',' ',''.join(re.findall(r'<(?:path|circle|rect)[^>]*/>',s))).replace(' />','/>')
F=dict(bebe='baby-carriage',nino='backpack',inst='school',musica='music',juego='horse-toy',adultos='book',cama='bed',silla='wheelchair',baston='old',vino='glass-full',zapato='shoe',madera='hammer',mueble='armchair',frio='snowflake',carne='meat',quimica='flask',recicla='recycle',coche='car',camion='truck',caja='package',metal='tool',textil='shirt',papel='printer',gas='gas-station',seta='mushroom',gota='droplet',bateria='battery-charging',cereal='wheat',planta='seedling',muro='wall',comida='soup',pintura='spray',cubo='bucket',engranaje='settings',grupo='users-group',fabrica='building-factory-2')
P={k:g(v) for k,v in F.items()}
P['lata']='<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3 2.5 7 2.5s7-1.1 7-2.5V5"/><path d="M12 10.500c3-1.500 4.500 0 4.500 2.200S14 17 12 17s-4.500-2-4.500-4.300 1.500-3.700 4.500-2.200zM12 10.500l1.500-1.500"/>'
P['rueda']='<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12h2.500M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>'
P={k:v.replace('.500"','.5"').replace('.400 ','.4 ') for k,v in P.items()}
# el orden importa: gana la primera regla que encaja con la actividad
R=[('bateria','litio'),('seta','champiñ|compost'),('muro','yeso|cerámica|hormigón'),('gas','gasóleo|combustibles|glp'),('rueda','caucho'),('zapato','calzado|alpargat'),
('quimica','fitosanitari|agroquímic|seveso|químic|biocidas|enológic|cosmétic|laboratorio|vinagre|alcohol'),('vino','bodega|tonelería'),('recicla','residuos|biomasa'),('coche','desguace|vehículos|carrocería'),
('pintura','lacado|disolventes|pintado|pintura en polvo|litografía'),('mueble','mueble|mobiliario|butacas|tapicería'),('quimica','espuma'),('madera','carpintería de madera|madera|tablero'),
('metal','metal|oxicorte|inoxidable'),('lata','conserv|hojalata'),('carne','cárnic|embutidos|matadero|bacalao'),('frio','frío|cámaras'),('comida','alimentaria|precocinados'),('gota','almazara|aguas'),
('cereal','cereal|cooperativa|almacén agrícola'),('planta','semillas'),('textil','textil|confección'),('papel','imprenta'),('caja','cartón|envases|embalaje'),('cubo','plástico'),('camion','logística|distribución|almacén'),('engranaje','maquinaria|taller'),('grupo','pública concurrencia')]
JS='const FIG='+json.dumps(P,ensure_ascii=False)+';\nconst FGR='+'['+','.join(f'["{k}",/{r}/i]' for k,r in R)+'];\n'+'''// figura según el tipo de sitio; el color de fondo sigue siendo el riesgo
const figu=d=>d.c==="emp"?(FGR.find(r=>r[1].test(d.g))||["fabrica"])[0]:{I:"bebe",P:"nino",R:"cama",D:"silla",H:"baston"}[d.tp]||(/m[uú]sica|conservatorio/i.test(d.n)?"musica":/ludoteca/i.test(d.n)?"juego":/adultos/i.test(d.g+d.n)?"adultos":d.tp==="S"?"inst":"nino");
const fig=(d,s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FIG[figu(d)]}</svg>`;
'''
if __name__=='__main__':
    c=collections.defaultdict(collections.Counter)
    for r,s0,s1 in(('dossier-arnedo','"dossier-v33"','"dossier-v34"'),('dossier-rioja-alta','"ra-v18"','"ra-v19"')):
        for f in json.load(open(f'/home/claude/{r}/datos.json')):
            if f['c']=='emp': c[next((k for k,x in R if re.search(x,f['g'],re.I)),'fabrica')][f['g']]+=1
        p=f'/home/claude/{r}/index.html'; s=open(p).read()
        for a,b in[('const item=(d,b)=>',JS+'const item=(d,b)=>'),('<i class="ro ${d.s}"></i><span><span class="t">','<i class="fi2 ${d.s}">${fig(d)}</i><span><span class="t">'),
          ('<i>${ic(em?"fue":"per",24)}</i>','<i>${fig(d,24)}</i>'),
          ('.ro{width:21px','.fi2{display:grid;place-items:center;width:50px;height:50px;border-radius:9px;background:var(--gr);color:#fff;flex:none}.fi2.ROJO{background:var(--ro)}.fi2.ÁMBAR{background:var(--am);color:#14181c}.fi2.VERDE{background:var(--ve)}\n.ro{width:21px')]:
            assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
        open(p,'w').write(s); p=f'/home/claude/{r}/sw.js'; s=open(p).read(); assert s0 in s; open(p,'w').write(s.replace(s0,s1))
    for k,v in c.items(): print(k,sum(v.values()),dict(v))
