import re
for r in('dossier-arnedo','dossier-rioja-alta'):
    H=f'/home/claude/{r}/'; a=open(H+'app.js').read(); u=re.search(r'const SB_URL = "([^"]+)"',a)[1]; k=re.search(r'const SB_KEY = "([^"]+)"',a)[1]
    s=open(H+'centros.html').read()
    x='const SB = null; // demo: sin conexión con la base de datos'; assert s.count(x)==1
    s=s.replace(x,f'const SB = window.supabase ? supabase.createClient("{u}", "{k}", {{ auth: {{ persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" }} }}) : null; // la misma entrada que empresas.html')
    x='<script src="envio.js"></script>'; assert s.count(x)==1; s=s.replace(x,'<script src="supabase.js"></script>'+x); open(H+'centros.html','w').write(s)
    for f in('app.js','centros.html'):
        s=open(H+f).read(); x='app.innerHTML = fhdr(d) + `<div class="pad" id="plbox">'; assert s.count(x)==1,(f)
        s=s.replace(x,'app.innerHTML = hdr("Planos", [`#/e/${d.id}`, "Ficha"], "", esc(d.name)) + `<div class="pad" id="plbox">'); open(H+f,'w').write(s)
    s=open(H+'piel.css').read()
    s=s.replace('.mbtn .btn{','.mbtn .btn.sm{min-height:48px;font-size:17px;padding:4px 6px;white-space:nowrap}.mzon{bottom:68px;color:#14181c;font-size:15px}.mprod{font-size:15px}.mley{bottom:68px}.mbtn .btn{'); s=s.replace('.mapw{height:calc(100vh - 270px)','.mapw{min-height:380px;height:calc(100vh - 330px);height:calc(100dvh - 330px)'); open(H+'piel.css','w').write(s)
