for r in('dossier-rioja-alta','dossier-arnedo'):
    f=f'/home/claude/{r}/index.html'; s=open(f).read()
    def R(a,b):
        global s
        assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
    R('(em?et(pol(to+90,z.c),mt(z.c),"#d1121c")+et(pol(to-90,Math.min(z.t,H*.8)),mt(z.t),"#ffd21f","#14181c")+','(em?(z.t<40*u?"":et(pol(to+90,z.c),mt(z.c),"#d1121c")+et(pol(to-90,Math.min(z.t,H*.8)),mt(z.t),"#ffd21f","#14181c"))+')
    R('et(pol(to+135,Math.min(z.f,H*.9)),mt(z.f)','et(pol(to-90,Math.min(z.f,H*.9)),mt(z.f)')
    R('zn(d).f>250?" Para ver la zona fría, aleja la foto.":""','zn(d).f>250&&pos(d)?" Para ver la zona fría, aleja la foto.":""')
    open(f,'w').write(s)
