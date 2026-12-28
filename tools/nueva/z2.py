import json
for r in('dossier-arnedo','dossier-rioja-alta'):
    p=f'/home/claude/{r}/datos.json'; t=open(p).read(); D=json.loads(t); sep=(',',':') if '","' in t[:300] and '": "' not in t[:300] else (', ',': '); n=0
    for d in D:
        z=d.get('zp'); 
        if not z: continue
        L=d['zl']; c=next((x['nom'] for x in L if x['c']==z['c']),None); base=next((x for x in L if x['nom']==z['nom']),None)
        if base and base['c']<z['c']: 
            assert not z.get('am'),d['id']; z['nom']=c; n+=1
    open(p,'w').write(json.dumps(D,ensure_ascii=False,separators=sep)); print(r,n,len(t),len(open(p).read()))
