import re,json
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)
for r,a,b in(('dossier-arnedo','"dossier-v38"','"dossier-v39"'),('dossier-rioja-alta','"ra-v23"','"ra-v24"')):
    H=f'/home/claude/{r}/'
    s=open(H+'index.html').read()
    s=rep(s,':root{color-scheme:light dark;--bg:light-dark(#fff,#15191d);--pl:light-dark(#edf0f2,#23292f);--ink:light-dark(#14181c,#f3f5f6);--mu:light-dark(#4b545d,#b4bdc5);--ln:light-dark(#cdd3d8,#3b444c);',':root{color-scheme:dark;--bg:#0a1c3a;--pl:#17325f;--ink:#f5f8fc;--mu:#b9c8df;--ln:#34517f;--hon:#061329;')
    s=rep(s,':root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}\n','')
    s,n=re.subn(r'@media\(prefers-color-scheme:dark\)\{((?:[^{}]*\{[^{}]*\})+)\}',r'\1',s); print(r,'media',n,'resto',s.count('prefers-color-scheme'),s.count('data-theme'))
    s,n=re.subn(r'(\.sal\{[^}]*background:)#14181c',r'\1var(--hon)',s); print('sal',n)
    s,n=re.subn(r'(\.plc>span\{[^}]*background:)#14181c',r'\1var(--hon)',s); print('plc',n)
    open(H+'index.html','w').write(s)
    c=open(H+'piel.css').read()
    c=rep(c,'color-scheme:light dark;','color-scheme:dark;')
    for x,y in(('--ink:light-dark(#14181c,#f4f6f7)','--ink:#f5f8fc'),('--mut:light-dark(#4a545c,#b6bfc6)','--mut:#b9c8df'),('--bg:light-dark(#fff,#14181c)','--bg:#0a1c3a'),('--card:light-dark(#ecf0f3,#23292e)','--card:#17325f'),('--line:light-dark(#c5ccd1,#465058)','--line:#34517f'),('light-dark(#fff,#14181c)','#061329')): c=rep(c,x,y)
    open(H+'piel.css','w').write(c)
    for m in('manifest.json','manifest.webmanifest'):
        try: j=json.load(open(H+m))
        except FileNotFoundError: continue
        print(m,j.get('background_color'),j.get('theme_color')); j['background_color']='#0a1c3a'; open(H+m,'w').write(json.dumps(j,ensure_ascii=False,indent=1))
    t=open(H+'sw.js').read(); open(H+'sw.js','w').write(rep(t,a,b))
