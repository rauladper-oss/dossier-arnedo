"""Plano de fondo de cada zona, con las naves reales del Catastro que ya están en croquis.json."""
import json,re,math,collections
import numpy as np
from PIL import Image,ImageDraw
R="./"
C=json.load(open(R+"croquis.json")); D=[d for d in json.load(open(R+"datos.json")) if d["c"]=="emp"]
PXM=1.6; LA0,LO0=42.24,-1.98; KX=111320*math.cos(math.radians(LA0)); KY=111200
E={}
for d in D:
    if d["id"] not in C or not d.get("ll"): continue
    P=[]; v=C[d["id"]]["svg"]
    if 'id="group"' in v: # croquis antiguos de Arnedo: eje vertical invertido y escala propia
        esc=float(re.search(r'<rect x="12(?:\.0)?" y="14(?:\.0)?" width="([\d.]+)" height="4',v).group(1))/25
        for pts,f in re.findall(r'<polygon points="([^"]+)" style="[^"]*?fill: ([^;]+);',v):
            if f=="rgb(12%,16%,21%)": continue
            p=np.array([tuple(map(float,q.split())) for q in pts.split(",")])
            P.append(((p*[1,-1]+[0,400])/esc-np.array([280,200])/esc,f))
        for dd,f in re.findall(r'<path d="([^"]+)" style="[^"]*?fill: (rgb[^;]+);',v):
            for sub in dd.split("M")[1:]:
                p=np.array(re.findall(r"-?[\d.]+",sub),float).reshape(-1,2)
                if len(p)>2 and p[:,0].min()>1 and p[:,0].max()<559 and p[:,1].min()>1 and p[:,1].max()<399: P.append(((p*[1,-1]+[0,400])/esc-np.array([280,200])/esc,f))
    for pts,fill in re.findall(r'<polygon points="([^"]+)" fill="([^"]+)"',v):
        if fill=="#1f2935": continue
        p=[tuple(map(float,q.split(","))) for q in pts.split()]
        P.append((np.array(p)/PXM-np.array([175,125]),fill))
    if not P: continue
    E[d["id"]]=dict(P=P,z=d["zo"],o=np.array([(d["ll"][1]-LO0)*KX,-(d["ll"][0]-LA0)*KY]))
def key(p): q=p-p[0]; return (len(p),)+tuple(np.round(q[[len(p)//3,len(p)//2,2*len(p)//3]]).astype(int).ravel())
K={i:{key(p):p[0] for p,f in e["P"]} for i,e in E.items()}
# casar croquis vecinos por parcelas/naves idénticas: así encajan con exactitud
comp={i:i for i in E}
ids=list(E); vis=set()
for s in ids:
    if s in vis: continue
    vis.add(s); st=[s]
    while st:
        a=st.pop()
        for b in ids:
            if b in vis or np.hypot(*(E[a]["o"]-E[b]["o"]))>1500: continue
            sh=[k for k in K[a] if k in K[b]]
            if len(sh)<2: continue
            df=np.array([K[a][k]-K[b][k] for k in sh]); m=np.median(df,0)
            if (np.hypot(*(df-m).T)<1.2).sum()<2: continue
            E[b]["o"]=E[a]["o"]+m; comp[b]=s; vis.add(b); st.append(b)
def area(p): x,y=p.T; return abs(np.dot(x,np.roll(y,-1))-np.dot(y,np.roll(x,-1)))/2
def simp(p,t):
    if len(p)<3: return p
    a,b=p[0],p[-1]; d=b-a; n=np.hypot(*d)
    ds=np.hypot(*(p-a).T) if n<1e-6 else np.abs(d[0]*(p[:,1]-a[1])-d[1]*(p[:,0]-a[0]))/n
    i=int(ds.argmax())
    return np.vstack([simp(p[:i+1],t)[:-1],simp(p[i:],t)]) if ds[i]>t else np.array([a,b])
W,H=360,320 # metros
import sys
A=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
OK=lambda i,z:E[i]['z']==z.split('_')[0] and (z not in A or i==A[z])
out={}; R1=80
for z in (A or sorted({d["zo"] for d in D})):
    best=None
    for s in {comp[i] for i in E if OK(i,z)}:
        B={}
        for i in E:
            if comp[i]!=s: continue
            for p,f in E[i]["P"]:
                if f=="none": continue
                q=p+E[i]["o"]; B.setdefault(tuple(np.round(q.mean(0)/2).astype(int)),q)
        if not B: continue
        B=list(B.values()); al=np.vstack(B); mn=al.min(0)-10; sz=((al.max(0)-mn)/4).astype(int)+4
        if max(sz)>3000: sz=np.minimum(sz,3000)
        im=Image.new("F",tuple(int(v) for v in sz)); dr=ImageDraw.Draw(im)
        for q in sorted(B,key=area,reverse=True): dr.polygon([tuple(v) for v in (q-mn)/4],fill=1.0 if area(q)>350 else -.6)
        I=np.pad(np.asarray(im).cumsum(0).cumsum(1),((1,0),(1,0)))
        for i in E:
            if comp[i]!=s or not OK(i,z): continue
            for dx in range(-R1,R1+1,20):
                for dy in range(-R1,R1+1,20):
                    c=E[i]["o"]+[dx,dy]; a=np.clip(((c-[W/2,H/2]-mn)/4).astype(int),0,None); b=((c+[W/2,H/2]-mn)/4).astype(int)
                    x0,y0=np.minimum(a,sz); x1,y1=np.minimum(np.maximum(b,0),sz)
                    v=I[y1,x1]-I[y0,x1]-I[y1,x0]+I[y0,x0]
                    if best is None or v>best[0]: best=(v,c,B,i)
    if best is None: print(z,"SIN PLANO"); continue
    v,c,B,i=best; ds=[]
    U=[]
    for q in B:
        if any(np.hypot(*(q.mean(0)-u.mean(0)))<5 and .7<(area(q)+1)/(area(u)+1)<1.4 for u in U): continue
        U.append(q)
    for q in U:
        p=q-c+[W/2,H/2]
        if p.max(0)[0]<0 or p.max(0)[1]<0 or p.min(0)[0]>W or p.min(0)[1]>H or area(p)<25: continue
        p=np.round(simp(p,.8)).astype(int)
        if len(p)>3: ds.append("M"+" ".join(f"{x},{y}" for x,y in p)+"Z")
    out[z]="".join(ds); n=sum(1 for i in E if E[i]["z"]==z)
    print(z,"junto a",i,"| naves",len(ds),"| ocupación",round(v*16/W/H,2),"| kB",round(len(out[z])/1000,1))
json.dump(out,open("planos.json","w"))
