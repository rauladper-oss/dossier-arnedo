"""Genera croquis del Catastro (SVG) y distancias a naves vecinas para las empresas de Calahorra.
Lo ejecuta GitHub Actions (el Catastro no es accesible desde el entorno de edición)."""
import json, math, re, sys, time, xml.etree.ElementTree as ET
import requests
from pyproj import Transformer
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union

T = Transformer.from_crs("EPSG:4326", "EPSG:25830", always_xy=True)
H = {"User-Agent": "dossier-ceis/1.0"}
W, HGT, PXM = 560, 400, 1.6  # px por metro -> 350 x 250 m
C = json.load(open("tools/cal_coords.json"))
plat, plon, pname = C["parque"]
PX, PY = T.transform(plon, plat)
LOG = []

def get(url, **kw):
    for i in range(6):
        try:
            r = requests.get(url, headers=H, timeout=60, **kw)
            if r.status_code == 200:
                return r.text
            LOG.append(f"HTTP {r.status_code} {url[:140]}")
        except Exception as e:
            LOG.append(f"ERR {e} {url[:140]}")
        time.sleep(4 + i * 6)
    return ""

def rc_at(lat, lon):
    base = "https://ovc.catastro.meh.es/ovcservweb/OVCSWLocalizacionRC/OVCCoordenadas.asmx/"
    t = get(base + "Consulta_RCCOOR", params={"SRS": "EPSG:4326", "Coordenada_X": lon, "Coordenada_Y": lat})
    pc1, pc2, ldt = re.search(r"<pc1>(\w+)</pc1>", t), re.search(r"<pc2>(\w+)</pc2>", t), re.search(r"<ldt>([^<]*)</ldt>", t)
    if pc1 and pc2:
        return pc1.group(1) + pc2.group(1), (ldt.group(1) if ldt else ""), 0
    t = get(base + "Consulta_RCCOOR_Distancia", params={"SRS": "EPSG:4326", "Coordenada_X": lon, "Coordenada_Y": lat})
    best = None
    for blk in re.findall(r"<coordd>.*?</coordd>", t, re.S):
        a, b = re.search(r"<pc1>(\w+)</pc1>", blk), re.search(r"<pc2>(\w+)</pc2>", blk)
        d, l = re.search(r"<dis>([\d.,]+)</dis>", blk), re.search(r"<ldt>([^<]*)</ldt>", blk)
        if a and b and d:
            dv = float(d.group(1).replace(",", "."))
            if best is None or dv < best[2]:
                best = (a.group(1) + b.group(1), l.group(1) if l else "", dv)
    return best or (None, "", None)

def polys(gml, kind):
    out = []
    try:
        root = ET.fromstring(gml.encode("utf-8") if isinstance(gml, str) else gml)
    except Exception as e:
        LOG.append(f"XML {kind} {e} {gml[:200]}")
        return out
    for mem in root.iter():
        if not mem.tag.endswith("}member") and not mem.tag.endswith("}featureMember"):
            continue
        feat = list(mem)[0] if len(mem) else None
        if feat is None:
            continue
        fid = feat.attrib.get("{http://www.opengis.net/gml/3.2}id", "") or feat.attrib.get("gml:id", "")
        m = re.search(r"(\d{7}[A-Z]{2}\d{4}[A-Z]|\d{5}[A-Z]\d{8})", fid)
        ref = m.group(1) if m else ""
        for pl in feat.iter():
            if pl.tag.endswith("}posList") and pl.text:
                v = [float(x) for x in pl.text.split()]
                pts = list(zip(v[0::2], v[1::2]))
                if len(pts) >= 3:
                    out.append((ref, pts))
    return out

def wfs(svc, types, bbox):
    for tn in types:
        url = f"https://ovc.catastro.meh.es/INSPIRE/{svc}.aspx"
        t = get(url, params={"service": "wfs", "version": "2.0.0", "request": "GetFeature", "typeNames": tn,
                             "bbox": ",".join(f"{x:.1f}" for x in bbox), "srsName": "EPSG::25830"})
        if "posList" in t:
            return t
        LOG.append(f"{svc} {tn} sin geometría: {t[:200]}")
    return ""

def fixorder(pts, cx, cy):
    # Catastro puede devolver (y,x); detectarlo por distancia al centro
    x, y = pts[0]
    if abs(x - cx) > 5000 and abs(y - cx) < 5000:
        return [(b, a) for a, b in pts]
    return pts

import os
REDO = [x for x in open("tools/cal_redo.txt").read().split() if x] if os.path.exists("tools/cal_redo.txt") else []
try:
    prop0 = json.load(open("tools/cal_prop.json"))
except Exception:
    prop0 = {}
out, prop = {}, dict(prop0)
for cid, (lat, lon) in C["emp"].items():
    if REDO and cid not in REDO:
        continue
    cx, cy = T.transform(lon, lat)
    rc, ldt, dist = rc_at(lat, lon)
    pc = rc[:14] if rc else None
    hw, hh = W / PXM / 2, HGT / PXM / 2
    pc = pc if (pc and re.fullmatch(r"\d{7}[A-Z]{2}\d{4}[A-Z]|\d{5}[A-Z]\d{8}", pc)) else (rc[:14] if rc else None)
    bb = (cx - hw, cy - hh, cx + hw, cy + hh)
    P = [(r, fixorder(p, cx, cy)) for r, p in polys(wfs("wfsCP", ["CP.CadastralParcel", "cp:CadastralParcel"], bb), "CP")]
    B = [(r, fixorder(p, cx, cy)) for r, p in polys(wfs("wfsBU", ["BU.Building", "bu:Building"], bb), "BU")]
    # recentrar en la parcela de la empresa
    mine_p = [Polygon(p) for r, p in P if pc and r == pc]
    if mine_p:
        c = unary_union(mine_p).centroid
        ox, oy = c.x, c.y
    else:
        ox, oy = cx, cy
    sx = lambda x: (x - (ox - hw)) * PXM
    sy = lambda y: ((oy + hh) - y) * PXM
    pth = lambda pts: " ".join(f"{sx(x):.1f},{sy(y):.1f}" for x, y in pts)
    g = [f'<rect x="0" y="0" width="{W}" height="{HGT}" fill="#fff" stroke="#1f2935" stroke-width="0.8"/>']
    for r, p in P:
        if r != pc:
            g.append(f'<polygon points="{pth(p)}" fill="none" stroke="#8c99a3" stroke-width="0.3"/>')
    for r, p in B:
        own = pc and r == pc
        g.append(f'<polygon points="{pth(p)}" fill="{"#e37373" if own else "#b8c2c9"}" stroke="{"#8c1a1a" if own else "#69757f"}" stroke-width="{0.6 if own else 0.4}"/>')
    for r, p in P:
        if pc and r == pc:
            g.append(f'<polygon points="{pth(p)}" fill="none" stroke="#c42626" stroke-width="2"/>')
    if not mine_p:
        g.append(f'<path d="M{sx(cx)-6},{sy(cy)} h12 M{sx(cx)},{sy(cy)-6} v12" stroke="#c42626" stroke-width="2"/>')
    # flecha al parque
    dx, dy = PX - ox, PY - oy
    dd = math.hypot(dx, dy)
    ux, uy = dx / dd, -dy / dd
    x0, y0 = W / 2 + ux * 120, HGT / 2 + uy * 85
    x1, y1 = W / 2 + ux * 165, HGT / 2 + uy * 125
    ang = math.atan2(uy, ux)
    h1 = (x1 - 9 * math.cos(ang - 0.45), y1 - 9 * math.sin(ang - 0.45))
    h2 = (x1 - 9 * math.cos(ang + 0.45), y1 - 9 * math.sin(ang + 0.45))
    g.append(f'<path d="M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f} M{h1[0]:.1f},{h1[1]:.1f} L{x1:.1f},{y1:.1f} L{h2[0]:.1f},{h2[1]:.1f}" stroke="#1a5eb3" stroke-width="2.2" fill="none"/>')
    tx = min(max(x1 - 75, 4), W - 154)
    ty = min(max(y1 + (14 if uy >= 0 else -8), 12), HGT - 6)
    g.append(f'<rect x="{tx-2:.1f}" y="{ty-10:.1f}" width="152" height="13" fill="#fff"/><text x="{tx:.1f}" y="{ty:.1f}" font-family="Helvetica,Arial" font-weight="700" font-size="8.5" fill="#1a5eb3">Parque Calahorra: {dd/1000:.1f} km en línea recta</text>')
    g.append(f'<polygon points="538,14 531,40 538,34 545,40" fill="#1f2935"/><text x="534" y="11" font-family="Helvetica,Arial" font-weight="700" font-size="11" fill="#1f2935">N</text>')
    g.append(f'<rect x="8" y="{HGT-28}" width="120" height="20" fill="#fff"/><rect x="12" y="{HGT-22}" width="40" height="4" fill="#1f2935"/><rect x="52" y="{HGT-22}" width="40" height="4" fill="#fff" stroke="#1f2935"/>'
             f'<text x="12" y="{HGT-11}" font-size="7" font-family="Times">0</text><text x="46" y="{HGT-11}" font-size="7" font-family="Times">25</text><text x="88" y="{HGT-11}" font-size="7" font-family="Times">50 m</text>')
    svg = f'<svg viewBox="0 0 {W} {HGT}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet">{"".join(g)}</svg>'
    ok = bool(P or B)
    if ok:
        out[cid] = {"svg": svg, "pc": pc or "", "l": ldt}
    # distancias
    own_b = [Polygon(p) for r, p in B if pc and r == pc and len(p) > 2]
    own = unary_union(own_b) if own_b else (unary_union(mine_p) if mine_p else Point(cx, cy).buffer(15))
    nb = []
    for r, p in B:
        if pc and r == pc:
            continue
        try:
            d = own.distance(Polygon(p))
        except Exception:
            continue
        nb.append((round(d, 1), r))
    nb.sort()
    seen, near = set(), []
    for d, r in nb:
        if r in seen:
            continue
        seen.add(r); near.append([d, r])
        if len(near) == 4:
            break
    prop[cid] = {"pc": pc, "ldt": ldt, "dist_punto": dist, "parcela": bool(mine_p), "naves_propias": len(own_b),
                 "vecinas": near, "parque_m": round(dd), "ok": ok, "nP": len(P), "nB": len(B)}
    print(cid, pc, len(P), len(B), near[:2], flush=True)
    time.sleep(1.5)

try:
    cq = json.load(open("croquis.json"))
except Exception:
    cq = {}
cq.update(out)
json.dump(cq, open("croquis.json", "w"), ensure_ascii=False)
json.dump(prop, open("tools/cal_prop.json", "w"), ensure_ascii=False, indent=0)
open("tools/cal_log.txt", "w").write("\n".join(LOG[-300:]))
print("croquis:", len(out), "de", len(C["emp"]))
