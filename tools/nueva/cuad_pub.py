import sys; sys.path.insert(0,'/home/claude/amp')
from cuad import todo
for r,a,b in(('dossier-arnedo','"dossier-v39"','"dossier-v40"'),('dossier-rioja-alta','"ra-v24"','"ra-v25"')):
    H=f'/home/claude/{r}/'; s=open(H+'index.html').read(); assert 'class="cua"' not in s; open(H+'index.html','w').write(todo(s))
    t=open(H+'sw.js').read(); assert a in t; open(H+'sw.js','w').write(t.replace(a,b))
