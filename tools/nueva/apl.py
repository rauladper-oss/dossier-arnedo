import json,re
from foto import parche
A={"elastorsa":[42.23016,-2.088763],"ruiz-alejos":[42.22841,-2.091584],"foamiar":[42.228527,-2.092336],"fal":[42.230869,-2.09575],"ranieri":[42.235579,-2.087522],"fluchos":[42.231005,-2.080455],"trueno-safety":[42.235711,-2.085769],"gamez":[42.231177,-2.092177],"troqueles-arnedo":[42.234392,-2.089885],"troqueles-sanper":[42.229146,-2.092951],"sainz-hnos":[42.233649,-2.086004],"caher":[42.231423,-2.092287],"novex-ctcr":[42.235695,-2.088859],"gurcal":[42.226333,-2.09432],"garridosa":[42.229313,-2.088711],"cordon":[42.227377,-2.090154],"elguja":[42.230107,-2.094949],"oses":[42.231972,-2.093867],"hergar-callaghan":[42.222962,-2.098687],"dfm":[42.233116,-2.094356],"leon-pack":[42.232543,-2.094582],"troqueles-garrido":[42.2321,-2.095026],"troqueles-permega":[42.229752,-2.086879],"ancar-caraldiaz":[42.223359,-2.114399],"arcomalla":[42.22316,-2.111078],"toldos-castillo":[42.233682,-2.093584],"aljofer":[42.223198,-2.114091],"dofer":[42.213308,-2.108112],"gaimo":[42.214358,-2.106426],"pitillos":[42.214612,-2.10511],"calnuma-suenjo":[42.214527,-2.107683],"veri":[42.215303,-2.101795],"robusta":[42.213027,-2.108691],"emka":[42.212309,-2.110132],"metalica-roma":[42.215426,-2.103243],"isasa":[42.214136,-2.103694],"macarena":[42.214993,-2.104266],"jefeda":[42.227473,-2.10674],"etilisa":[42.286156,-2.028637],"sacesa":[42.283395,-2.028716],"protec-solana":[42.240464,-2.093125],"raquel-perez":[42.240288,-2.091193],"rivero-ulecia":[42.21918,-2.119891],"moron":[42.231659,-2.091279],"troqueles-berbes":[42.23306,-2.091582],"cauchos-arnedo":[42.228432,-2.08862],"cesar-leon":[42.227686,-2.09333],"duque":[42.233219,-2.095954],"cauchos-alba":[42.213308,-2.108112]}
H='/home/claude/'
for z,r,c in(('alta','dossier-rioja-alta','centros-rioja-alta'),('baja','dossier-arnedo','centros-rioja-baja')):
    o=H+r+'/'; f=o+'index.html'; s=open(f).read()
    if 'function foto(' not in s: open(f,'w').write(parche(s))
    D=json.load(open(o+'datos.json')); cc=json.load(open(H+'rauladper-oss/'+c+'/tools/coords.json')); E=json.load(open(H+'ll_alta.json')) if z=='alta' else {**json.load(open(o+'tools/cal_coords.json'))['emp'],**A}; n={}
    for d in D:
        d.pop('fo',None); q=E.get(d['id']) if d['c']=='emp' else cc.get(d['id'])
        if d['c']=='emp':
            if q and d.get('cq'): d['fo']=2 if d.get('cf') else 1
        elif q and q[2] in('edificio','portal','calle'): d['fo']=2 if q[2]=='calle' else 1
        if d.get('fo'): d['ll']=[round(q[0],6),round(q[1],6)]
        k=(d['c'],d.get('fo')); n[k]=n.get(k,0)+1
    print(z,n); open(o+'datos.json','w').write('[\n'+',\n'.join(json.dumps(d,ensure_ascii=False,separators=(',',':')) for d in D)+'\n]')
    if z=='baja': json.dump(A,open(o+'tools/arn_coords.json','w'),indent=0)
    k=open(o+'sw.js').read(); open(o+'sw.js','w').write(k.replace('"ra-v8"','"ra-v9"').replace('"dossier-v23"','"dossier-v24"'))
