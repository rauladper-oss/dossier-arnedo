# Coordenadas de las empresas de Arnedo a partir de su referencia catastral (croquis.json) -> tools/arn_coords.json
import json,re,time,urllib.request
C=json.load(open('croquis.json')); D=json.load(open('datos.json')); K=json.load(open('tools/cal_coords.json'))['emp']; out={}
for d in D:
    pc=C.get(d['id'],{}).get('pc')
    if d['c']!='emp' or d['id'] in K or not pc: continue
    u='https://ovc.catastro.meh.es/OVCServWeb/OVCWcfCallejero/COVCCoordenadas.svc/json/Consulta_CPMRC?SRS=EPSG:4326&RefCat='+pc
    for n in range(4):
        try:
            s=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
            x,y=re.search(r'"xcen":"?(-?[\d.]+)',s),re.search(r'"ycen":"?(-?[\d.]+)',s); ld=re.search(r'"ldt":"([^"]*)',s)
            if x and y: out[d['id']]=[round(float(y[1]),6),round(float(x[1]),6),ld[1] if ld else '']
            else: print('sin dato',d['id'],s[:200])
            break
        except Exception as e: print(d['id'],e); time.sleep(5)
    time.sleep(.6)
json.dump(out,open('tools/arn_coords.json','w'),ensure_ascii=False,indent=0); print(len(out))
