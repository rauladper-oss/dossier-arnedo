import json,re,subprocess,time,collections
from playwright.sync_api import sync_playwright
out={}
with sync_playwright() as p:
  b=p.chromium.launch()
  for port,r,z in((8303,'dossier-rioja-alta','alta'),(8304,'dossier-arnedo','baja')):
    s=subprocess.Popen(['python3','-m','http.server',str(port)],cwd='/home/claude/rauladper-oss/'+r,stdout=-3,stderr=-3); time.sleep(1)
    js=open(f'/home/claude/rauladper-oss/{r}/mapa.js').read(); assert js.count('zonas: peor }')==1; js=js.replace('zonas: peor }','zonas: peor, lista }')
    g=b.new_page(); g.route('**/*',lambda q:q.fulfill(body=js,content_type='text/javascript') if 'mapa.js' in q.request.url else q.continue_() if 'localhost' in q.request.url else q.abort())
    g.goto(f'http://localhost:{port}/'); g.wait_for_timeout(1500)
    out[z]=g.evaluate("()=>Object.fromEntries(D.map(d=>[d.id,{p:MAPA.zonas(d),l:MAPA.lista(d)}]))"); s.kill()
    print(z,len(out[z]),collections.Counter((v['p'] or {}).get('c') and tuple(v['p'][k] for k in 'ctf') for v in out[z].values()))
json.dump(out,open('/home/claude/demo/zonas.json','w'),ensure_ascii=False); print(json.dumps(out['alta']['agromendoza-fitosanitarios'],ensure_ascii=False)[:1200])
