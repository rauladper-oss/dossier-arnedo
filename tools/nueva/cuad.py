def cambia(s):
    i=s.index('return `<div class="sec"><button'); j=s.index('${o?`<div class="lis">',i)
    s=s[:i]+'''const rj=i.filter(d=>d.s==="ROJO").length;return `<div class="sec"><button type="button" id="z-${k}" data-s="${k}" aria-expanded="${o}"><span class="t">${esc(S[k][0])}</span><small>${esc(S[k][1])}</small><span class="cu${E.c==="emp"?" ap":""}"><span><b>${i.length}</b></span>${rj?`<i aria-label="${rj} ${E.c==="emp"?"de riesgo alto":"no salen solos"}">${ic(E.c==="emp"?"fue":"per",17)}${rj}${E.c==="emp"?" riesgo alto":""}</i>`:""}</span></button>'''+s[j:]
    return s
CSS='''.cua{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:row dense;gap:10px;margin-top:14px}.sec{display:contents}
.sec>button{min-width:0;overflow-wrap:anywhere;hyphens:auto;display:flex;flex-direction:column;align-items:flex-start;gap:0;min-height:138px;padding:13px 13px 12px;border:3px solid transparent;border-radius:12px;background:var(--pl);text-align:left}@media(max-width:350px){.sec>button .t{font-size:20px!important}.cu i{font-size:15px!important}.sec>button{padding-inline:9px!important}}
.sec>button .t{font:700 23px/1.08 var(--ti)}.sec>button small{font-size:16px;line-height:1.2;margin-top:4px}.sec>button span:first-child{flex:none}
.cu{flex-wrap:wrap;display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;margin-top:auto;padding-top:10px;font-size:16px;font-weight:600;color:var(--ink)}.cu b{font:800 31px/1 var(--ti)}
.sec .cu.ap{flex-direction:column;align-items:flex-start;justify-content:flex-end}.cu i svg{flex:none}.cu i{flex:none;white-space:nowrap;display:inline-flex;align-items:center;gap:3px;padding:3px 7px;border-radius:99px;background:var(--ro);color:#fff;font:700 17px/1.2 var(--ti)}
.sec>button[aria-expanded=true]{border-color:var(--re)}.lis{grid-column:1/-1;padding:0 0 4px}
'''
def todo(s):
    s=cambia(s)
    a='${Object.keys(S).map(k=>{const i=l.filter'; assert s.count(a)==1; s=s.replace(a,'<div class="cua">'+a)
    a='</div>`}).join("")}`}\nfunction ficha'; assert s.count(a)==1; s=s.replace(a,'</div>`}).join("")}</div>`}\nfunction ficha')
    i=s.index('</style>'); return s[:i]+CSS+s[i:]
