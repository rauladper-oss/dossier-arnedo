import base64
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
F=base64.b64encode(open('/tmp/fo/barlow-semi-condensed-latin-800-normal.woff2','rb').read()).decode()
def svg(z,c,d):
    ch=''.join(f'<path d="M{x},336 l28,0 l-28,28 l-28,0z" fill="#e2f01f"/>' for x in range(-28,285,56))
    ch=f'<g clip-path="url(#l)">{ch}</g><g transform="translate(512 0) scale(-1 1)" clip-path="url(#l)">{ch}</g>'
    P='stroke-linecap="round" stroke-linejoin="round" fill="none"'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><clipPath id="l"><rect y="336" width="256" height="28"/></clipPath></defs>
<rect width="512" height="512" fill="{c}"/>
<g transform="translate(30.7 -2) scale(.88)"><path d="M96 336V170l84 54v-54l84 54v-54l84 54V62h68v274z" fill="#e2f01f"/>
<g fill="{c}"><rect x="366" y="96" width="32" height="14"/></g>
<g stroke="{c}" {P}><path d="M172 188v0" stroke-width="78"/><path d="M160 240c-8 20-10 34-8 52" stroke-width="64"/><path d="M150 296l-14 36M156 296l16 36" stroke-width="42"/><path d="M168 244l40 32" stroke-width="40"/><path d="M212 332v-50c0-16 22-16 22 0" stroke-width="33"/></g>
<g stroke="{c}" {P}><path d="M322 226v0" stroke-width="76"/><path d="M322 272v20" stroke-width="64"/><path d="M314 298v34M330 298v34" stroke-width="39"/><path d="M306 268l-26-20M338 268l26-20" stroke-width="38"/></g>
<g stroke="#fff" {P}><path d="M172 188v0" stroke-width="56"/><path d="M160 240c-8 20-10 34-8 52" stroke-width="42"/><path d="M150 296l-14 36M156 296l16 36" stroke-width="20"/><path d="M168 244l40 32" stroke-width="18"/><path d="M212 332v-50c0-16 22-16 22 0" stroke-width="11"/></g>
<g stroke="#fff" {P}><path d="M322 226v0" stroke-width="54"/><path d="M322 272v20" stroke-width="42"/><path d="M314 298v34M330 298v34" stroke-width="17"/><path d="M306 268l-26-20M338 268l26-20" stroke-width="16"/></g>
</g><g transform="translate(0 -43)"><rect y="336" width="512" height="28" fill="{d}"/>{ch}</g>
<rect y="321" width="512" height="191" fill="#14181c"/><text x="256" y="394" text-anchor="middle" font-family="B" font-size="84" letter-spacing="5" fill="#e2f01f">RIOJA</text>
<text x="256" y="488" text-anchor="middle" font-family="B" font-size="116" letter-spacing="4" fill="#fff">{z}</text></svg>'''
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':512,'height':512})
    for k,z,c in(('alta','ALTA','#0b4aa2'),('baja','BAJA','#b5121d')):
        g.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{F})}}body{{margin:0}}svg{{display:block}}</style>'+svg(z,c,c)); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300); g.screenshot(path=f'{k}-512.png')
        m=Image.open(f'{k}-512.png').convert('RGB')
        for s in(180,192): m.resize((s,s),Image.LANCZOS).save(f'{k}-{s}.png')
o=Image.new('RGB',(1100,680),'#cfd6dd')
for i,k in enumerate(('alta','baja')):
    m=Image.open(f'{k}-512.png').convert('RGB'); a=Image.new('L',(512,512)); ImageDraw.Draw(a).rounded_rectangle((0,0,511,511),115,fill=255); o.paste(m,(20+i*540,10),a)
    for j,s in enumerate((120,60)): o.paste(m.resize((s,s),Image.LANCZOS),(20+i*540+j*140,540),a.resize((s,s)))
o.save('v.png')
