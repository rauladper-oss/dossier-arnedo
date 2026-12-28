import json,re,unicodedata,urllib.parse as U,sys,os
sys.path.insert(0,'/home/claude/amp'); from lista import BAJA,ALTA
H='/home/claude/'; P=json.load(open(H+'amp/places.json')); N={v['name'].replace('|','@').strip():v for v in P.values() if 'La Rioja, Spain' in v['address']}
old={r:[d for d in json.load(os.popen(f'git -C {H}{r} show HEAD:datos.json'))] for r in('dossier-rioja-alta','dossier-arnedo')}
M={}
for r in old:
    for d in old[r]:
        for m in d.get('mat',[]): M.setdefault(m[0],m)
S={d['id']:d for r in old for d in old[r]}
def m(*k):
    o=[]
    for x in k:
        c=[v for n,v in M.items() if n.startswith(x)]; assert len(c)>=1,x; o.append(c[0])
    return o
PAJA=["Paja, compost y estiércol en pilas (I)",["Fuego latente muy profundo: se autocalienta y rebrota durante días.","Naves y túneles cerrados: falta oxígeno y puede haber amoníaco, metano y sulfhídrico."],["Agua con humectante; abrir las pilas con maquinaria y remojar.","Medir gases antes de entrar; ERA."]]
ACEITE=["Aceite de oliva en depósitos y orujo (I)",["Cuesta que prenda, pero caliente alimenta un fuego de líquido.","Orujo seco: brasa profunda y autocalentamiento."],["Espuma. Nada de chorro de agua sobre aceite caliente.","Enfriar depósitos y contener el derrame."]]
PELLET=["Pellets y biomasa (I)",["Silo de pellet: monóxido de carbono sin llama; entrar puede matar.","Polvo de madera en suspensión: explosión."],["Medir CO y O₂; nadie en el silo sin ERA.","No meter agua a chorro en el silo: el pellet se hincha."]]
AF,CAM,PAN,CAR,PAL='Amoníaco','Refrigerantes','Panel sándwich','Cartón','Palés'
g=lambda i:(S[i]['pel'],S[i]['pro'])
MET=m('Taller de metal','Botellas de gas','Pintura de estructuras'); MAD=m('Madera maciza','Polvo y serrín','Lacas, barnices','Adhesivos'); BOD=S['marques-de-caceres-union-vitivinicola']['mat']
pb,ab=g('marques-de-caceres-union-vitivinicola'); pf,af=g('amando-loza'); pm=S['maderas-la-calzada']; pq,aq=g('cal-mainorte')
CZ=(["Colas de contacto con disolvente: vapores inflamables en la zona de montado.","Espumas, textiles y cartón: propagación rápida y humo tóxico.","Almacén de cajas con mucha carga."],S['cal-jwest']['pro'],m('Colas de contacto','Piel y cuero','Espuma de poliuretano',CAR))
CON=(["Calderas y autoclaves a presión.","Almacén de cartón, palés y film: mucha carga de fuego.","Cámaras de panel sándwich, si las hay: el fuego corre por dentro del panel."],["Cortar calderas y gas.","Agua con humectante en cartón y palés; proteger naves vecinas.","Panel sándwich: buscar el avance con cámara térmica."],m('Calderas, autoclaves',CAR,PAL,CAM))
LOG=(["Estanterías altas con mucha carga: caen pronto.","Mercancía desconocida: puede haber productos peligrosos.","Carretillas con baterías o gas."],["Pedir qué hay almacenado al llegar.","No meterse entre estanterías con fuego en altura.","Agua en gran caudal; defensiva si la nave está envuelta."],m(CAR,PAL,'Film plástico (PP, PE, PET)','Baterías de litio'))
FRI=(["Cámaras de panel sándwich: fuego oculto y propagación rápida por la cubierta.","Fuga de amoníaco (si lo usan): tóxico e inflamable.","Cámaras de fruta en atmósfera controlada: sin oxígeno para respirar."],["Preguntar el refrigerante; si es amoníaco, zonificar y ERA.","Medir O₂ antes de entrar en cámaras.","Panel sándwich: controlar el avance por cubierta."],m(AF,CAM,PAN,CAR,PAL))
T={
'bodega':('Bodega','ÁMBAR',pb,ab,BOD),
'bodegagr':('Bodega grande','ÁMBAR',pb,ab,BOD),
'calados':('Bodegas excavadas','ÁMBAR',["Calados sin ventilación: humo y calor atrapados.","CO₂ en vendimia: asfixia sin aviso.","Accesos estrechos y varias puertas; riesgo de perderse."],["Línea de vida o de manguera siempre; ERA y equipo de reserva.","Medir CO₂ y O₂ antes de entrar.","Preguntar si los calados se comunican entre sí."],m('CO₂','Barricas')),
'conserva':('Conservas','ÁMBAR',*CON),'conservagr':('Conservas (planta grande)','ÁMBAR',*CON),
'salsas':('Alimentaria grande','ÁMBAR',["Planta muy grande: recorridos largos y riesgo de perderse.","Almacén de cartón, film y envases de plástico: mucha carga de fuego.","Calderas, vapor y gas de proceso."],["Pedir el jefe de emergencias y los planos en el control de acceso.","Confirmar sectores, rociadores y red propia de agua.","Defensiva si el almacén está envuelto; proteger la fábrica."],m('Calderas, autoclaves',CAR,'Film plástico (PP, PE, PET)',PAL,CAM,AF)),
'alimento':('Alimentaria','ÁMBAR',CON[0],CON[1],m(CAR,PAL,PAN,CAM)),
'precoc':('Precocinados','ROJO',["Freidoras industriales y conductos con grasa: el fuego corre por la extracción.","Cámaras de panel sándwich: fuego oculto en el núcleo.","Fuga de amoníaco (si lo usan): tóxico."],["Nada de agua sobre aceite caliente; cortar gas y electricidad.","Revisar conductos y cubierta con cámara térmica.","Preguntar el refrigerante antes de entrar."],m('Aceite de fritura',PAN,AF,CAM,CAR)),
'carnica':('Embutidos y secaderos','ÁMBAR',pf,af,S['amando-loza']['mat']),
'frio':('Almacén con cámaras','ÁMBAR',*FRI),'logfrio':('Logística de frío','ÁMBAR',FRI[0][:2]+["Camiones y equipos de frío con gasóleo."],FRI[1],m(PAN,AF,CAM,'Gasóleo','Vehículos',CAR)),
'patata':('Almacén agrícola','ÁMBAR',["Palés y cajones de madera en pilas altas.","Cámaras de panel sándwich, si las hay.","Producto antigerminante: humo irritante (inferencia)."],["Agua; separar pilas y proteger fachadas.","Preguntar por cámaras, refrigerante y tratamientos.","Vigilar la caída de pilas."],m(PAL,PAN,CAM,CAR)),
'logistica':('Logística','ÁMBAR',*LOG),'almacen':('Almacén y distribución','ÁMBAR',*LOG),'envases':('Envases','ÁMBAR',["Mucho cartón, plástico y palés.","Vidrio que estalla con el calor, si lo hay.","Estanterías altas."],LOG[1],m(CAR,'Film plástico (PP, PE, PET)','Hojalata',PAL)),
'carton':('Cartón y embalaje','ÁMBAR',["Bobinas y pilas de cartón: fuego profundo y mucha carga.","Pilas que se empapan y caen.","Tintas y colas en almacén."],["Agua con humectante; remate con maquinaria.","Vigilar el peso del agua y la caída de pilas.","Proteger naves vecinas."],m(CAR,'Bobinas de papel','Adhesivos','Tintas')),
'plastico':('Plásticos','ROJO',S['arplas']['pel'][:2]+["Acopios de plástico para reciclar: fuego grande y largo."],S['arplas']['pro'],m('Granza','Aceite hidráulico',PAL)),
'metal':('Taller de metal','ÁMBAR',["Botellas de acetileno y oxígeno: riesgo de estallido con el calor.","Chispas de corte y soldadura.","Pinturas y disolventes en la zona de acabado (inferencia)."],aq,MET),
'metalpint':('Metal con pintura en polvo','ROJO',["Pintura en polvo: arde y puede explotar en suspensión.","Depósito de gasóleo enterrado.","Hornos y conductos de pintura."],["Cortar gas, extracción y electricidad.","No levantar el polvo de pintura; agua pulverizada.","Localizar el depósito y sus venteos."],m('Taller de metal','Pintura de estructuras','Botellas de gas','Gasóleo')),
'metalmad':('Mobiliario','ÁMBAR',pm['pel'],pm['pro'],MAD[:3]+m('Taller de metal')),
'madera':('Madera y mueble','ÁMBAR',pm['pel'],pm['pro'],MAD),'mueblegr':('Fábrica grande de muebles','ROJO',pm['pel'],pm['pro']+["Pedir planos y sectores: es una fábrica grande."],MAD+m(CAR)),
'pales':('Envases de madera','ÁMBAR',S['cal-ona']['pel'],S['cal-ona']['pro'],S['cal-ona']['mat']),
'toneleria':('Tonelería','ÁMBAR',["Tostado de barricas con fuego dentro de la nave.","Pilas de roble al aire libre y dentro: mucha carga.","Serrín y aspiración: explosión de polvo."],pm['pro'][:2]+["Agua en gran caudal; proteger las pilas de duelas."],m('Barricas','Madera maciza','Polvo y serrín')),
'expo':('Tienda y exposición de muebles','ÁMBAR',["Espuma y tapizado: fuego muy rápido y humo muy tóxico.","Público dentro: preguntar si falta alguien.","Exposición grande y diáfana: fácil perderse con humo."],["Primero, evacuación y recuento con el encargado.","ERA; línea de vida en la exposición.","Agua en gran caudal; defensiva si está envuelta."],m('Espuma de poliuretano','Madera maciza','Textiles sintéticos',CAR)),
'tapiz':('Tapicería','ROJO',["Espuma de poliuretano: fuego muy rápido y humo muy tóxico.","Colas con disolvente.","Telas y cartón en poco espacio."],["ERA obligatorio; medir HCN y CO.","Agua en gran caudal o espuma.","Proteger los pabellones pegados."],m('Espuma de poliuretano','Textiles sintéticos','Colas de contacto','Madera maciza')),
'calzado':('Calzado','ÁMBAR',*CZ),'alpargata':('Alpargatas de yute','ÁMBAR',S['cal-lormy']['pel'],S['cal-lormy']['pro'],S['cal-lormy']['mat']),
'fito':('Fitosanitarios y abonos','ROJO',S['agroquimicos-arce']['pel'],S['agroquimicos-arce']['pro'],S['agroquimicos-arce']['mat']),
'coop':('Cooperativa agrícola','ROJO',["Posibles abonos con nitrato amónico: comburente, riesgo de explosión.","Gasóleo en depósitos y cisternas.","Grano: polvo explosivo y autocalentamiento."],["Pedir qué hay en cada nave antes de entrar.","Agua controlada y contenida si hay fitosanitarios.","No abrir silos con fuego dentro."],m('Fitosanitarios','Abonos','Gasóleo','Polvos orgánicos',PAL)),
'cereal':('Cereal y legumbre','ÁMBAR',S['cerealistas-riojanos']['pel'],S['cerealistas-riojanos']['pro'],S['cerealistas-riojanos']['mat']),
'champi':('Champiñón y setas','ÁMBAR',["Naves de cultivo de panel sándwich o espuma: el fuego corre por dentro del panel.","Salas cerradas con CO₂ alto y poco oxígeno.","Paja y sustrato: fuego latente y rebrotes."],["Medir O₂ y CO₂ antes de entrar en salas de cultivo; ERA.","Panel sándwich: controlar el avance por cubierta.","Preguntar el refrigerante de las cámaras."],[PAJA]+m(PAN,CAM,AF,CAR)),
'compost':('Compost','ÁMBAR',["Pilas enormes de paja y estiércol: fuego latente durante días.","Túneles y fosos: gases tóxicos y falta de oxígeno.","Maquinaria pesada con gasóleo."],["Agua con humectante y maquinaria para abrir las pilas.","Nadie entra en túneles o fosos sin ERA y medición.","Prever agua para muchas horas."],[PAJA]+m('Gasóleo')),
'aceite':('Almazara','ÁMBAR',["Depósitos de aceite: calientes, alimentan el fuego.","Orujo y hueso de aceituna: brasa profunda.","Caldera de biomasa o gasóleo."],["Espuma sobre aceite; nada de chorro.","Contener el derrame: resbala y contamina.","Cortar la caldera."],[ACEITE]+m('Calderas, autoclaves','Gasóleo')),
'biomasa':('Biomasa','ÁMBAR',["Silos y sacos de pellet: brasa oculta y monóxido de carbono.","Polvo de madera: explosión.","Pilas de sacos sobre palés."],["Medir CO y O₂; nadie en el silo sin ERA.","No abrir silos con fuego dentro.","Agua pulverizada, nunca chorro sobre polvo."],[PELLET]+m('Polvo y serrín',PAL)),
'quimica':('Química','ROJO',["Productos sin confirmar: pueden ser corrosivos, comburentes o tóxicos.","Mezclas incompatibles si se rompen envases.","Aguas de extinción contaminadas."],["Pedir el inventario y las fichas de seguridad al llegar.","Entrar con el viento a la espalda; ERA y traje según producto.","Contener todas las aguas de extinción."],m('Productos químicos inorgánicos','Productos de limpieza',PAL)),
'agua':('Tratamiento de aguas','ÁMBAR',["Puede haber hipoclorito, ácidos y sosa: no deben mezclarse (cloro gas).","Productos sin confirmar."],["Preguntar qué productos hay y dónde.","Si se mezclan ácido e hipoclorito: aislar y ERA.","Contener derrames."],m('Hipoclorito','Hidróxido sódico',PAL)),
'residuos':('Residuos y reciclaje','ROJO',S['recirsa']['pel'],S['recirsa']['pro'],S['recirsa']['mat'][:3]),
'residuoliq':('Residuos y aceites usados','ROJO',["Depósitos de aceite usado: fuego de líquido, y puede llevar disolventes.","Otros residuos peligrosos y baterías de litio en contenedor.","Aguas de extinción muy contaminadas."],["Pedir el responsable y el listado de residuos.","Espuma; enfriar depósitos vecinos.","Contener todas las aguas."],m('Aceites de proceso','Gasóleo','Baterías de litio')),
'desguace':('Desguace','ROJO',["Vehículos apilados: combustible, neumáticos, airbags y baterías.","Coches eléctricos: reignición horas después.","Humo muy negro y tóxico."],["Separar los vehículos que arden con la maquinaria del desguace.","Espuma o agua en gran caudal; vigilar baterías.","Contener aceites y aguas de extinción."],m('Vehículos','Baterías de litio','Aceites de proceso','Botellas de gas')),
'maquinaria':('Maquinaria y taller','ÁMBAR',S['agroindustrial-san-lazaro']['pel'],S['agroindustrial-san-lazaro']['pro'],S['agroindustrial-san-lazaro']['mat']),
'hormigon':('Hormigón y áridos','VERDE',["Maquinaria con gasóleo y neumáticos.","Tolvas y silos: caídas y atrapamientos.","Cuadros eléctricos de la planta."],["Cortar la electricidad de la planta.","Rescate en tolva: parar cintas y asegurar el árido.","Espuma sobre combustible."],m('Gasóleo','Vehículos','Taller de metal')),
'gasoleo':('Distribución de gasóleo','ÁMBAR',["Depósitos y cisternas de gasóleo en carga y descarga.","Derrames hacia el alcantarillado.","Confirmar si aquí hay depósitos o solo oficina."],["Cortar la carga y alejar cisternas.","Espuma; enfriar depósitos y cisternas.","Tapar sumideros."],m('Gasóleo','Vehículos')),
'alcohol':('Alcoholera','ROJO',S['vinagrerias-de-haro']['pel'][:2]+["Orujo y lías: fuego latente (inferencia)."],S['vinagrerias-de-haro']['pro'],m('Alcoholes y bases','Calderas, autoclaves','Gasóleo')),
'sin':('Industria (sin evaluar)','SIN DATOS',["Actividad sin confirmar: preguntar al llegar."],["Pedir qué se fabrica y qué hay almacenado antes de entrar."],m(CAR,PAL)),
}
PK={'arnedo':('Arnedo','Parque%20de%20bomberos%20CEIS%20Arnedo&origin_place_id=ChIJI_xGM9OVWg0Rbn3MBTEbIJw'),'calahorra':('Calahorra','Parque%20de%20bomberos%20CEIS%20Calahorra&origin_place_id=ChIJHw8v7wWTWg0RsgrvLgnB8MI'),'haro':('Haro','Parque%20de%20bomberos%20CEIS%20Haro%2C%20Traves%C3%ADa%20del%20Comercio%202%2C%20Haro'),'najera':('Nájera','Parque%20de%20bomberos%20CEIS%20N%C3%A1jera%2C%20Carretera%20de%20Hu%C3%A9rcanos%2C%20N%C3%A1jera')}
OT={'arnedo':'calahorra','calahorra':'arnedo','haro':'najera','najera':'haro'}
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')
ZN={'CG':'Alfaro','CH':'Aldeanueva de Ebro y Rincón de Soto','CI':'Autol y Pradejón','CJ':'Ausejo, El Villar, Tudelilla, Alcanadre y Galilea','G':'Quel','H':'Cervera del Río Alhama','I':'Arnedillo y Enciso','HF':'Zona HF · San Vicente de la Sonsierra y Ábalos','HG':'Zona HG · Cuzcurrita, Tirgo, Sajazarra y Tormantos'}
def monta(z):
    out=[];co={}
    for l in (BAJA if z=='baja' else ALTA).strip().split('\n'):
        zo,n,di,lo,tel,t,q,k,h=l.split('|')
        if n=='Calzados H2O': continue
        mu=('calahorra' if zo[0]=='C' and len(zo)==2 else 'arnedo') if z=='baja' else ('najera' if zo[0]=='N' else 'haro')
        if k.startswith('='): v=N[k[1:]]; pid,la,lon=v['place_id'],v['latitude'],v['longitude']
        elif k: pid,la,lon=k.split(','); la,lon=float(la),float(lon)
        else: pid,la,lon='',42.1797,-1.7497
        i='n-'+slug(n); G,se,pe,pr,ma=T[t]; co[i]=(la,lon) if k else None
        e=U.quote(n.split(' (')[0]+', '+lo+', La Rioja',safe=''); pd=f'&destination_place_id={pid}' if pid else ''
        R=[dict(label='desde '+PK[p][0],nav=f'https://www.google.com/maps/dir/?api=1&origin={PK[p][1]}&destination={e}{pd}&travelmode=driving&dir_action=navigate',alt=f'https://www.google.com/maps/dir/?api=1&origin={PK[p][1]}&destination={e}{pd}&travelmode=driving',loc=f'https://www.google.com/maps/search/?api=1&query={e}'+(f'&query_place_id={pid}' if pid else '')) for p in(mu,OT[mu])]
        sin='sin calle' in di or 'falta la' in di or 'acceso por' in di
        a=di if sin else f'{di} · {lo}'
        datos=q+(f' <b>Antecedentes:</b> {h}' if h else '')+' <i>Ficha tipo según la actividad, añadida en diciembre de 2026 a partir de fichas públicas. Confirmar en la visita que sigue abierta, los materiales, las cantidades y los contactos.</i>'
        out.append(dict(id=i,name=n,sem=se,group=G,zone=zo,zoneName=ZN.get(zo),muni=mu,addr=a,tel=tel or 'No localizado',datos=datos,matC='Por confirmar en la visita.',matI=', '.join(x[0] for x in ma)+' <i>(inferencia por actividad)</i>',pel=([f'Ya ardió: {h[0].lower()+h[1:]}'] if h.startswith('Incendio') else [])+pe,pci='Verificar en la visita: extintores, BIE, hidrantes cercanos, detección, rociadores, sectorización y cortes de suministro.',per='Pedir responsable de emergencias, horario y teléfono 24 h.',pro=pr,neigh='',hist=h or 'Sin antecedentes encontrados.',routes=R,mat=ma,prop=[],ll=[round(la,3),round(lon,3)]))
    assert len({d['id'] for d in out})==len(out); return out,co
if __name__=='__main__':
    for z,r in(('alta','dossier-rioja-alta'),('baja','dossier-arnedo')):
        o,c=monta(z); print(z,len(o),sum(v is None for v in c.values())); json.dump([o,c],open(f'{H}amp/{z}.json','w'),ensure_ascii=False)
        import collections; print(collections.Counter(d['zone'] for d in o),collections.Counter(d['sem'] for d in o))
