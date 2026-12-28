import re
def mini(s):
    s=re.sub(r'>\s+<','><',s)
    def f(m):
        p=m.group(0); q=re.search(r' (?:points|d)="([^"]*)"',p)
        if not q: return p
        n=[float(x) for x in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?',q.group(1))]
        if 'transform' not in p and len(n)>3 and not re.search('[a-gi-ln-uw-y]',q.group(1)):
            X,Y=n[::2],n[1::2]
            if max(X)<0 or min(X)>560 or max(Y)<0 or min(Y)>400: return ''
        r=re.sub(r'-?\d+\.\d+',lambda k:('%.1f'%float(k.group(0))).replace('.0',''),q.group(1))
        return p.replace(q.group(1),r)
    return re.sub(r'<(polygon|path)\b[^>]*?/>',f,s)
