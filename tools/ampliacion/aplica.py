import json,re,sys,os,subprocess
sys.path.insert(0,'/home/claude/amp'); from monta import monta,slug
sys.path.insert(0,'/home/claude/dossier-arnedo/tools/nueva'); from svgmin import mini
H='/home/claude/'
SAL={'cq':{},'prop':{}}
for k in range(5):
    f=f'{H}amp/sal-{k}.json'
    if os.path.exists(f):
        j=json.load(open(f)); SAL['cq'].update(j['cq']); SAL['prop'].update(j['prop'])
AVM='Actividad con menores. No sé cuántos caben ni el horario: preguntar.'; AVA='Alumnado adulto, a veces por la tarde. No sé el aforo.'
COL={'alta':f'''HA|M|Escuela Municipal de Música|Haro|Tenerías, s/n|941312270||{AVM}
HA|M|Conservatorio Elemental de Música|Haro|Virgen de la Vega, 36|941303976||{AVM}
HA|S|Escuela Oficial de Idiomas|Haro|Plaza Manuel Bartolomé Cossío, s/n|941310813||{AVA}
NE|M|Escuela Municipal de Música|San Asensio|José Iturmendi, 11|609110179||{AVM}
NB|M|Escuela Municipal de Música|Santo Domingo de la Calzada|Plaza de España, 4|941340004||{AVM}
NB|S|Centro de Adultos Rioja Alta|Santo Domingo de la Calzada|Carretera de Gallinero, 3|941340976||{AVA}
NA|S|Centro de Adultos de Nájera|Nájera|Paseo San Julián, 19|941361258||{AVA}
NC|M|Albergue juvenil Molino Viejo|Ezcaray|Camino del Molino, s/n|618923906||Duermen grupos de menores: de noche hay que despertarlos y contarlos. No sé las plazas.
NB|M|Granja Escuela El Encinar|San Torcuato|Granja escuela El Encinar|652625207||Grupos de menores, y pueden dormir allí. Está fuera del pueblo. No sé las plazas.''',
'baja':f'''CC|M|Escuela de Música de Aldeanueva|Aldeanueva de Ebro|Díaz de Rada, 7|630783972||{AVM}
CB|M|Escuela de Música Marqués de Orovio|Alfaro|De la Sardina, s/n|941181833||{AVM}
CB|S|Centro de Adultos de Alfaro|Alfaro|Paseo de la Florida, 25|941184374||{AVA}
AA|M|Escuela de Música Agustín Ruiz|Arnedo|Carrera de Vico, 9|941383988||{AVM}
AA|S|Centro de Adultos de Arnedo|Arnedo|Avenida Deportiva, s/n|941382345||{AVA}
AA|M|Ludoteca Quinquiribillo|Arnedo|C/ Los Planos, 7|941024225||{AVM}
CD|M|Escuela de Música Maestro Pinilla|Autol|Plaza del Moral, 14|689045958||{AVM}
CA|M|Escuela de Música Maestro Arroyo|Calahorra|Rasillo de San Francisco, s/n|941105058||{AVM}
CA|M|Conservatorio Elemental de Música|Calahorra|Carretil, s/n|941130236||{AVM}
CA|M|Ludoteca Municipal|Calahorra|C/ Ruiz y Menta, 2|941595050||{AVM}
CA|S|Centro de Adultos San Francisco|Calahorra|Rasillo de San Francisco, s/n|941132774||{AVA}
CA|S|Escuela Oficial de Idiomas|Calahorra|Basconia, s/n|941146819||{AVA}
CD|M|Escuela de Música Guillermo Miranda|Pradejón|Plaza de la Constitución, 1|630783972||{AVM}
CC|M|Escuela Municipal de Música|Rincón de Soto|Plaza Eduardo González Gallarza, 5|941160013||{AVM}'''}
MAY={'alta':'','baja':'''CE|R|Residencia de Ausejo|Ausejo|C/ Cava, 3|||Sale en directorios, pero no en la lista de residencias privadas del Gobierno de La Rioja. Confirmar si está abierta, el nombre y las plazas.
CC|D|Centro de día de Aldeanueva (nuevo)|Aldeanueva de Ebro|||30|Obra terminada en abril de 2026. Confirmar si ya está abierto y en qué calle.'''}
Z={'alta':dict(r='dossier-rioja-alta',v=('"ra-v14"','"ra-v15"'),
  ed=[('HE:["Casalarreina y Briones","Pueblos"]};','HE:["Casalarreina y Briones","Ollauri · Castañares"],HF:["La Sonsierra","San Vicente · Ábalos"],HG:["Río Tirón","Cuzcurrita · Tirgo"]};'),('"HD","HE"]}','"HD","HE","HF","HG"]}')],
  sec=[('"HE": ["Casalarreina y Briones", "Pueblos"]}','"HE": ["Casalarreina y Briones", "Ollauri · Castañares"], "HF": ["La Sonsierra", "San Vicente · Ábalos"], "HG": ["Río Tirón", "Cuzcurrita · Tirgo"]}')],
  zn={'HF':'Zona HF · San Vicente de la Sonsierra y Ábalos','HG':'Zona HG · Cuzcurrita, Tirgo, Sajazarra y Tormantos'},ult='<script src="data.js"></script>'),
 'baja':dict(r='dossier-arnedo',v=('"dossier-v29"','"dossier-v30"'),
  ed=[('F:["Otras","Fuera de polígono"],','F:["Otras","Fuera de polígono"],G:["Quel","Polígono y bodegas"],H:["Cervera del Río Alhama","Alpargatas"],I:["Alto Cidacos","Arnedillo · Enciso"],'),('CF:["Sorbán","Ctra. de Logroño"]};','CF:["Sorbán","Ctra. de Logroño"],CG:["Alfaro","Tambarría · La Llanada"],CH:["Rincón y Aldeanueva","de Soto y de Ebro"],CI:["Autol y Pradejón","Champiñón y conservas"],CJ:["Ausejo y El Villar","Tudelilla · Alcanadre"]};'),('"E","F"]}','"E","F","G","H","I"]}'),('"CE","CF"]}','"CE","CF","CG","CH","CI","CJ"]}')],
  sec=[('"F": ["Otras", "Fuera de polígono"], ','"F": ["Otras", "Fuera de polígono"], "G": ["Quel", "Polígono y bodegas"], "H": ["Cervera del Río Alhama", "Alpargatas"], "I": ["Alto Cidacos", "Arnedillo · Enciso"], '),('"CF": ["Sorbán", "Ctra. de Logroño"]}','"CF": ["Sorbán", "Ctra. de Logroño"], "CG": ["Alfaro", "Tambarría · La Llanada"], "CH": ["Rincón y Aldeanueva", "de Soto y de Ebro"], "CI": ["Autol y Pradejón", "Champiñón y conservas"], "CJ": ["Ausejo y El Villar", "Tudelilla · Alcanadre"]}')],
  zn={'G':'Quel','H':'Cervera del Río Alhama','I':'Arnedillo y Enciso','CG':'Alfaro','CH':'Rincón de Soto y Aldeanueva de Ebro','CI':'Autol y Pradejón','CJ':'Ausejo, El Villar, Tudelilla, Alcanadre y Galilea'},ult='<script src="data-cal.js"></script>')}
for z,c in Z.items():
    o=H+c['r']+'/'; subprocess.run(['git','-C',o,'checkout','-q','--','.'],check=True)
    def ed(f,reps):
        s=open(o+f).read()
        for a,b in reps:
            assert s.count(a)==1,(z,f,s.count(a),a[:90]); s=s.replace(a,b)
        open(o+f,'w').write(s)
    E,_=monta(z); D=json.load(open(o+'datos.json')); C=json.load(open(o+'croquis.json')); sh=[json.load(open(f'{o}croquis-{i}.json')) for i in range(1,9)]
    zn=json.load(open('/dev/null')) if 0 else c['zn']; nue=[]; pk={'haro':'Haro','najera':'Nájera','arnedo':'Arnedo','calahorra':'Calahorra'}; k=0; cent={}
    ids={d['id'] for d in D}
    for d in E:
        d['zoneName']=d['zoneName'] or next((zz for zz in [None]),None)
        p=SAL['prop'].get(d['id']); cq=SAL['cq'].get(d['id']); fo=None; aprox=False
        if p and p['pc'] and p['parcela']:
            d['ll']=p['ll']; aprox=bool(p['dist']) or not p['nB'] or not 150<=p['area']<=40000; fo=2 if aprox else 1
            v=[]
            v.append('<b>Ubicación aproximada:</b> confirmar que la parcela marcada es la de la empresa.' if aprox else 'Parcela tomada del Catastro a partir de su ficha en el mapa: confirmar en la visita.')
            if p['cerca'] is not None:
                v.append(f"Naves pegadas (medianera): <b>{p['pegadas']}</b>. Propagación directa por medianera y cubierta: comprobar muro cortafuegos." if p['pegadas'] else f"Nave exenta: el edificio más cercano está a {round(p['cerca'])} m.")
                if p['d25']: v.append(f"Edificios a menos de 10 m: {p['d10']}; a menos de 25 m: {p['d25']}. Por debajo de unos 10 m, el calor radiante puede incendiar fachadas y cubiertas vecinas: cortinas de agua.")
            if p['viv'] is not None: v.append(f"Viviendas más cercanas (Catastro): <b>{p['viv']} m</b>.")
            v.append(f"Parque de {pk[d['muni']]} a {p['parque_m']/1000:.1f} km en línea recta.".replace('.',',',0)); d['prop']=v
        r=dict(id=d['id'],z=z,c='emp',n=d['name'],s=d['sem'],g=d['group'],zo=d['zone'],m=d['muni'],a=re.sub('<[^>]+>','',d['addr']),t=d['tel'],r=[dict(l=q['label'],nav=q['nav'],alt=q['alt']) for q in d['routes']],map=d['routes'][0]['loc'])
        for x in('datos','pel','mat','pro','prop'):
            if d.get(x): r[x]=d[x]
        if cq and fo:
            C[d['id']]=cq; i=min(range(8),key=lambda q:len(sh[q])); sh[i].append(dict(id=d['id'],svg=mini(cq['svg']))); r['cq']=i+1; k+=1
            if aprox: r['cf']=1
        r['ll']=d['ll']
        if fo and cq: r['fo']=fo
        assert r['id'] not in ids; nue.append(r)
    # centros
    s=open(o+'centros.html').read(); g=lambda n:(s.index(n)+len(n))
    a=s.index('const RAW = `'); b=s.index('`;',a); s=s[:b].rstrip('\n')+'\n'+COL[z]+s[b:]
    if MAY[z]: a=s.index('const RAW2 = `'); b=s.index('`;',a); s=s[:b].rstrip('\n')+'\n'+MAY[z]+s[b:]
    def R(x,y,n=1):
        global s
        assert s.count(x)==n,(z,s.count(x),x[:90]); s=s.replace(x,y)
    R('const [zone, t, name, loc, dir, tel, al] = l.split("|"), n = +al,','const [zone, t, name, loc, dir, tel, al, nota] = l.split("|"), n = +al,')
    R('name, t, sem, n, loc, dir, zone, muni:park, tel, group:TIPO[t],','name, t, sem, n, nota, loc, dir, zone, muni:park, tel, group:/Música|Ludoteca|Albergue|Granja/.test(name) ? "Actividades con menores" : /Adultos|Idiomas/.test(name) ? "Educación de adultos" : TIPO[t],')
    R('<b>${nf(d.n)} alumnos</b>','<b>${d.n ? nf(d.n) + " alumnos" : SEML[d.sem]}</b>')
    if z=='baja': R('|E.I.P.C. Coletitas y Cuquim|Galilea||','|E.I.P.C. Coletitas y Cuquim|Galilea|Eduardo Fernández Balmaseda, 5|')
    open(o+'centros.html','w').write(s)
    # datos comunes para la app antigua
    for d in E:
        d['zoneName']=c['zn'].get(d['zone']) or f"@@{d['zone']}"
    js='// Empresas añadidas el 28 de diciembre de 2026 (fichas públicas y Catastro) · generado\nObject.assign(ZN, '+json.dumps(c['zn'],ensure_ascii=False)+');\nD.push(...'+json.dumps(E,ensure_ascii=False).replace('</','<\\/')+'.map(d => (d.zoneName.startsWith("@@") && (d.zoneName = ZN[d.zone] || (typeof ZN_CAL !== "undefined" && ZN_CAL[d.zone]) || ""), d)));\n'
    open(o+'mas.js','w').write(js)
    ed('empresas.html',[(c['ult'],c['ult']+'\n<script src="mas.js"></script>')])
    ed('app.js',c['ed']); ed('index.html',c['sec']); ed('sw.js',[c['v'],('"onu.js",','"onu.js", "mas.js",')])
    json.dump(C,open(o+'croquis.json','w'),ensure_ascii=False)
    for i,l in enumerate(sh): open(f'{o}croquis-{i+1}.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in l)+'\n]')
    json.dump(nue,open(f'{H}amp/nue-{z}.json','w'),ensure_ascii=False)
    print(z,'empresas',len(nue),'croquis',k,'fo',{f:sum(x.get('fo')==f for x in nue) for f in(1,2,None)})
