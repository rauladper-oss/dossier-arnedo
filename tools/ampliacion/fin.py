import json,re,collections
from playwright.sync_api import sync_playwright
H='/home/claude/'
with sync_playwright() as p:
  b=p.chromium.launch()
  for z,r in(('alta','dossier-rioja-alta'),('baja','dossier-arnedo')):
    o=H+r+'/'; D=json.load(open(o+'datos.json')); ids={d['id'] for d in D}; N=json.load(open(f'{H}amp/nue-{z}.json'))
    js=open(o+'mapa.js').read(); assert js.count('zonas: peor }')==1; js=js.replace('zonas: peor }','zonas: peor, lista }')
    g=b.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.route('**/*',lambda q:q.fulfill(body=js,content_type='text/javascript') if '/mapa.js' in q.request.url else q.continue_() if 'localhost' in q.request.url else q.abort())
    g.goto(f'http://localhost:8400/{r}/empresas.html#/mis'); g.wait_for_timeout(1500)
    Q=g.evaluate("()=>Object.fromEntries(D.map(d=>[d.id,{p:MAPA.zonas(d),l:MAPA.lista(d)}]))"); print(z,'app antigua',len(Q),er)
    for d in N:
        q=Q[d['id']]; pp=q['p']
        if pp:
            d['zp']={k:pp[k] for k in('c','t','f','nom')}; d['zp']['por']=(pp.get('fpor') or pp)['nom']; d['zl']=[{**{k:x[k] for k in('c','t','f','nom')},'un':x['un'].replace('-dep',''),**({'nota':x['nota']} if x.get('nota') else {})} for x in q['l']]
            if pp['nom']=='Amoníaco anhidro': d['zp']['am']=1
    g.goto(f'http://localhost:8400/{r}/centros.html#/mis'); g.wait_for_timeout(1500)
    CC=g.evaluate("()=>D.map(d=>{const o={...d,vec:(d.vec||[]).map(v=>v.name)};return JSON.parse(JSON.stringify(o))})")
    pueblo=collections.defaultdict(list)
    for d in D:
        if d['c']!='emp' and d.get('ll'): pueblo[d['a'].split(' · ')[-1].split(' · ')[0] if ' · ' in d['a'] else d['a']].append(d['ll'])
        if d['c']!='emp' and d.get('ll'): pueblo[d['id'].split('-')[-1]].append(d['ll'])
    new=[]
    for d in CC:
        if d['id'] in ids:
            if 'coletitas' in d['id']:
                e=next(x for x in D if x['id']==d['id']); e['a']=d['addr']; e['map']=d['map']
                for a,q in zip(e['r'],d['routes']): a['nav']=q['nav']; a['alt']=a['alt'] if a.get('x') else q['alt']
            continue
        k,x={'M':('Evacuación asistida',''),'S':('Evacuación autónoma',''),'R':('No salen solos','Hay que moverlos uno a uno. De noche, con muy poco personal.'),'D':('No salen solos','La mayoría necesita ayuda. Abre de día y con personal.')}[d['t']]
        lo=d['loc']; L=pueblo.get(lo); 
        if not L: 
            L=[[42.4735,-2.8830]] if lo=='San Torcuato' else None; assert L,lo
        c=dict(id=d['id'],z=z,c='may' if d.get('may') else 'col',n=d['name'],s=d['sem'],g=d['group'],zo=d['zone'],m=d['muni'],a=d['addr'],t=d.get('tel') or '',r=[dict(l=q['label'],nav=q['nav'],alt=q['alt']) for q in d['routes']],map=d['map'],tp=d['t'],x=('Alumnado adulto: sale por su pie, salvo movilidad reducida.' if 'adultos' in d['group'] else 'Puede haber niños pequeños: salen con ayuda.' if d['group']=='Actividades con menores' else x),k=k)
        if d.get('n'): c['num']=d['n']
        if d.get('nota'): c['nota']=d['nota']
        if d.get('vec'): c['vec']=d['vec']
        c['ll']=[round(sum(v[i] for v in L)/len(L),4) for i in(0,1)]; new.append(c)
    for d in D:   # vecinos de la misma dirección que ahora tienen compañía
        v=next((x for x in CC if x['id']==d['id']),None)
        if v and v.get('vec'): d['vec']=v['vec']
    print('centros nuevos',len(new),er,[ (c['n'],c['k'],c['x'][:30]) for c in new][:4])
    A=D+N+new; assert len({d['id'] for d in A})==len(A); assert '@@' not in json.dumps(A)
    open(o+'datos.json','w').write('[\n'+',\n'.join(json.dumps(d,ensure_ascii=False,separators=(',',':')) for d in A)+'\n]')
    print(collections.Counter((d['c'],d['m']) for d in A),len(A))
