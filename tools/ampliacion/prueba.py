from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
  b=p.chromium.launch()
  for r in('dossier-rioja-alta','dossier-arnedo'):
    D=json.load(open(f'/home/claude/{r}/datos.json')); c=b.new_context(viewport={'width':390,'height':844}); c.route('**/*',lambda q:q.continue_() if 'localhost' in q.request.url else q.abort()); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:150])); B=f'http://localhost:8400/{r}/'; bad=[]
    for d in D:
      for h in 'fv':
        g.goto(B+f'#{h}-'+d['id'])
        try: g.wait_for_function('n=>[...document.querySelectorAll(".cab h1,.cab p")].some(e=>e.textContent===n)',arg=d['n'],timeout=4000)
        except Exception: bad.append((h,d['id']))
        if g.evaluate('document.documentElement.scrollWidth')>390: bad.append(('ancho',h,d['id']))
    print(r,len(D),'fallos',bad[:10],len(bad),er[:3])
    nue=[d for d in D if d['id'].startswith('n-')]
    for d in nue[::9]:
      g.goto(B+'empresas.html#/e/'+d['id']+'/r/0'); g.wait_for_timeout(250); t=g.evaluate('document.body.innerText')
      if d['n'] not in t: bad.append(('rev',d['id']))
    print('revisión',[x for x in bad if x[0]=='rev'],er[:3])
    g.goto(B+'#inicio'); g.wait_for_selector('.tip'); g.wait_for_timeout(200)
    print([ (e) for e in g.eval_on_selector_all('.tip button','a=>a.map(x=>x.innerText.replace(/\\n/g," "))')], g.eval_on_selector_all('.sec .t','a=>a.map(x=>x.textContent)'))
    g.click('.par button:nth-child(2)'); g.wait_for_timeout(200); print(g.eval_on_selector_all('.sec button','a=>a.map(x=>x.innerText.replace(/\\n/g," "))')); g.screenshot(path=f'/home/claude/amp/i_{r}.png',full_page=True)
