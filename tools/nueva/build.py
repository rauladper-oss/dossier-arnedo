import json,re,os,shutil
from svgmin import mini
t=open('v2/tpl.html').read(); old=open('page.html').read(); logo=open('/home/claude/logo.txt').read()
pa={k[4:]:v for k,v in json.load(open('pautas.json')).items() if k.startswith('alta')}
def sec(k):
    i=old.index(k+':{',old.index('const SEC=')); j=old.index(']}',i)+2
    return re.sub(r'([{,])([A-Z]{1,2}):',r'\1"\2":',old[i+len(k)+1:j])
for z,n,pq,app,c,ct in (('alta','Rioja Alta',{'najera':'Nájera','haro':'Haro'},{'emp':'dossier-rioja-alta','cen':'centros-rioja-alta'},'#0b4aa2','#0b4aa2'),('baja','Rioja Baja',{'arnedo':'Arnedo','calahorra':'Calahorra'},{'emp':'dossier-arnedo','cen':'centros-rioja-baja'},'#a80f1a','#a80f1a')):
    J=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
    s=t
    for k,v in dict(CT=ct,C=c,N=n,P=' y '.join(pq.values()),Z=z,PQ=J(pq),LOGO=logo,PAUTAS=J(pa),APP=J(app),SEC=J({'emp':json.loads(sec(z+'emp')),'cen':json.loads(sec(z+'cen'))})).items(): s=s.replace('@@'+k+'@@',v)
    assert '@@' not in s
    os.makedirs('v2/'+z,exist_ok=True); open(f'v2/{z}/index.html','w').write(s)
    C=json.load(open('/home/claude/rauladper-oss/'+app['emp']+'/croquis.json')); D=json.load(open(z+'/datos.json')); shutil.rmtree(f'v2/{z}/croquis',ignore_errors=True); sh=[[] for _ in range(8)]; k=0
    for d in D:
        if d['c']=='emp' and d['id'] in C:
            v=C[d['id']]['svg']; d['cq']=k%8+1; sh[k%8].append(dict(id=d['id'],svg=mini(v))); k+=1
            f=1 if 'aproximada' in v else 0 if '#c42626' in v or 'rgb(77%,15%,15%)' in v else 2
            if f: d['cf']=f
    ZO=json.load(open('zonas.json'))[z]
    for d in D:
        if d['c']!='emp': continue
        q=ZO[d['id']]; p=q['p']
        if p: d['zp']={k:p[k] for k in('c','t','f','nom')}; d['zp']['por']=(p.get('fpor') or p)['nom']; d['zl']=[{**{k:x[k] for k in('c','t','f','nom')},'un':x['un'].replace('-dep',''),**({'nota':x['nota']} if x.get('nota') else {})} for x in q['l']]
        if p and p['nom']=='Amoníaco anhidro' and all('(I)' in m[0] or '(si ' in m[0] for m in d['mat'] if 'moníaco' in m[0]): d['zp']['am']=1
        if d.get('cq'):
            sc=round((float(re.search(r'<text x="([\d.]+)"[^>]*>25</text>',C[d['id']]['svg']).group(1))-6)/25,3)
            if sc!=1.6: d['sc']=sc
    for i,l in enumerate(sh): open(f'v2/{z}/croquis-{i+1}.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in l)+'\n]')
    print(z,k,{f:sum(d.get('cf')==f for d in D) for f in(1,2)})
    open(f'v2/{z}/datos.json','w').write('[\n'+',\n'.join(json.dumps(d,ensure_ascii=False,separators=(',',':')) for d in D)+'\n]')
