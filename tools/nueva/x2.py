from playwright.sync_api import sync_playwright
import json,re
P={4:('alta','emp'),1:('alta','cen'),3:('baja','emp'),2:('baja','cen')}
rows=[];ints={}
with sync_playwright() as p:
  b=p.chromium.launch()
  for i,(z,t) in P.items():
    g=b.new_page(); g.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    g.goto(f'http://localhost:{8200+i}/'); g.wait_for_timeout(1200)
    D=g.evaluate("()=>D.map(d=>{const o={...d,vec:(d.vec||[]).map(v=>v.name)};return JSON.parse(JSON.stringify(o))})")
    if t=='cen': print(z,g.evaluate("JSON.stringify([ZS,Object.keys(PARK)])")); logo=g.evaluate("LOGO")
    seen=set()
    if t=='cen':
      R=g.evaluate("async()=>{const o={};for(const d of D){location.hash='#/e/'+d.id;await new Promise(r=>setTimeout(r,25));o[d.id]=[document.querySelector('#app h1').textContent,document.querySelector('.risk b').textContent,document.querySelector('.risk span').textContent]}return o}")
      for d in D:
        assert R[d['id']][0]==d['name'],d['id']
        d['k'],d['x']=R[d['id']][1:]
    for d in D:
      r=dict(id=d['id'],z=z,c='emp' if t=='emp' else ('may' if d.get('may') else 'col'),n=d['name'],s=d['sem'],g=d['group'],zo=d['zone'],m=d.get('muni') or 'arnedo',a=re.sub('<[^>]+>','',d['addr']),t=re.sub('<[^>]+>','',str(d.get('tel') or '')))
      r['r']=[{k:v for k,v in dict(l=q['label'],nav=q['nav'],alt=(q.get('a2') or {}).get('u') or q.get('alt'),x=(q.get('a2') or {}).get('x')).items() if v is not None} for q in d['routes']]
      r['map']=d.get('map') or next((q['loc'] for q in d['routes'] if q.get('loc')),None)
      if t=='emp':
        for k in ('datos','pel','mat','pro','prop','neigh'):
          if d.get(k): r[k]=d[k]
      else:
        for k in ('t','n','nota','x','k','vec'):
          if d.get(k): r['num' if k=='n' else 'tp' if k=='t' else k]=d[k]
        if d['t'] not in seen:
          seen.add(d['t']); g.goto(f"http://localhost:{8200+i}/#/e/{d['id']}/int"); g.wait_for_timeout(300)
          v=g.evaluate("()=>[...document.querySelectorAll('#app .gb')].map(e=>[e.style.getPropertyValue('--c'),e.querySelector('b').textContent,[...e.querySelectorAll('li')].map(l=>l.innerHTML)])")
          k=z+d['t']; ints[k]=v; print(k,len(v),[len(q[2]) for q in v])
      rows.append(r)
for t in 'IPMSRDH': print(t, ints.get('alta'+t)==ints.get('baja'+t))
o='/home/claude/demo/'
open(o+'datos.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]')
json.dump(ints,open(o+'pautas.json','w'),ensure_ascii=False,indent=0)
open('/home/claude/logo.txt','w').write(logo)
import collections; print(collections.Counter((r['z'],r['c'],r['m']) for r in rows)); print(json.dumps([r for r in rows if r['c']=='may'][0],ensure_ascii=False)[:900])
print(len(set(r['z']+r['c']+r['id'] for r in rows)),len(rows),[r['id'] for r in rows if not re.fullmatch('[a-z0-9-]+',r['id'])])
print(set(l['l'] for r in rows for l in r['r'])); print(set((r['c'],r['s'],r.get('k'),r.get('x')) for r in rows if r['c']!='emp'))
