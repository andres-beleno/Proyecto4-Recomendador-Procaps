import json, html, asyncio
from playwright.async_api import async_playwright
P={p['c']:p for p in json.load(open('app/datos_app.json'))['productos']}
need=json.load(open('imagenes/ilustraciones_lista.json'))
KIND={'300005242':'bottle','300005244':'bottle','300000154':'syringe','300001624':'strip','300006045':'box',
'500000172':'jar','300001911':'jar','300004483':'jar','300004774':'thermo','500000144':'thermo',
'300001355':'dropper','300005331':'vial','300005403':'bags','300001916':'jar'}
COL={'tableta':('#3b82c4','#e3f0fb'),'capsula_blanda':('#d9822b','#fdf0e1'),'jarabe':('#7a4fb5','#efe7fa'),
'inyectable':('#2f9d8f','#e0f5f2'),'gomas':('#e0457b','#fde6ee'),'dispositivo':('#4a6fa5','#e6edf7'),'otro':('#4f8f3a','#e8f4e3')}
def pill(kind,x,y,col):
    if kind in('capsula_blanda',):
        return f'<ellipse cx="{x}" cy="{y}" rx="15" ry="9" fill="{col}" opacity=".9"/><ellipse cx="{x-4}" cy="{y-3}" rx="5" ry="2.5" fill="#fff" opacity=".6"/>'
    return f'<circle cx="{x}" cy="{y}" r="10" fill="#fff" stroke="#c9d3de" stroke-width="2"/><line x1="{x-6}" y1="{y}" x2="{x+6}" y2="{y}" stroke="#c9d3de" stroke-width="1.5"/>'
def wrap(t,n):
    w=t.split();L=[''];
    for s in w:
        if len(L[-1])+len(s)+1>n: L.append(s)
        else: L[-1]=(L[-1]+' '+s).strip()
    return L
def svg(c):
    p=P[c]; f=p['f']; k=KIND.get(c,'box'); dark,light=COL.get(f,COL['otro'])
    name=html.escape(p['n']); pres=html.escape(p['p'] or '')
    nm=wrap(p['n'],16)
    t=[f'<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360"><rect width="360" height="360" fill="#fff"/>',
       '<ellipse cx="180" cy="318" rx="130" ry="14" fill="#000" opacity=".07"/>']
    def label(x,y,w):
        s=''
        for i,l in enumerate(nm[:2]):
            s+=f'<text x="{x}" y="{y+i*26}" font-family="DejaVu Sans" font-weight="bold" font-size="{22 if len(l)<14 else 18}" fill="{dark}">{html.escape(l)}</text>'
        for i,l in enumerate(wrap(p['p'] or '',26)[:2]):
            s+=f'<text x="{x}" y="{y+56+i*16}" font-family="DejaVu Sans" font-size="12.5" fill="#55606e">{html.escape(l)}</text>'
        return s
    if k=='box':
        t.append(f'<polygon points="40,110 250,110 290,80 80,80" fill="{light}" stroke="{dark}" stroke-width="2"/>'
                 f'<polygon points="250,110 290,80 290,260 250,290" fill="{dark}" opacity=".85"/>'
                 f'<rect x="40" y="110" width="210" height="180" fill="#fff" stroke="{dark}" stroke-width="2"/>'
                 f'<rect x="40" y="250" width="210" height="40" fill="{dark}"/>')
        t.append(label(56,150,190))
        for i in range(4): t.append(pill(f,90+i*38,270,'#f3c26b' if f=='capsula_blanda' else '#fff'))
    elif k in('bottle','dropper','vial'):
        h=180 if k!='vial' else 150
        t.append(f'<rect x="120" y="70" width="60" height="30" rx="6" fill="{dark}"/>'
                 f'<path d="M110 100 h80 q20 10 20 40 v{h} q0 12 -12 12 h-96 q-12 0 -12 -12 v-{h} q0 -30 20 -40z" fill="{light}" stroke="{dark}" stroke-width="2"/>'
                 f'<rect x="98" y="160" width="104" height="110" fill="#fff" stroke="{dark}" stroke-width="1.5"/>')
        t.append(f'<g transform="translate(0,0)">'+''.join(f'<text x="150" y="{186+i*20}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="15" fill="{dark}">{html.escape(l)}</text>' for i,l in enumerate(wrap(p['n'],12)[:3]))+'</g>')
        t.append(''.join(f'<text x="150" y="{252+i*13}" text-anchor="middle" font-family="DejaVu Sans" font-size="10" fill="#55606e">{html.escape(l)}</text>' for i,l in enumerate(wrap(p['p'] or '',20)[:2])))
        if k=='dropper': t.append(f'<rect x="230" y="110" width="80" height="200" rx="4" fill="#fff" stroke="{dark}" stroke-width="2"/><rect x="230" y="270" width="80" height="40" fill="{dark}"/><text x="270" y="150" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="13" fill="{dark}">{html.escape(p["n"].split()[0])}</text>')
        if p['vet']: t.append(f'<g transform="translate(250,90)"><circle r="26" fill="{dark}"/><text y="6" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="14" fill="#fff">VET</text></g>')
    elif k=='jar':
        t.append(f'<rect x="95" y="70" width="170" height="40" rx="8" fill="{dark}"/>'
                 f'<rect x="85" y="108" width="190" height="200" rx="24" fill="{light}" stroke="{dark}" stroke-width="2"/>'
                 f'<rect x="85" y="150" width="190" height="115" fill="#fff" stroke="{dark}" stroke-width="1.5"/>')
        t.append(''.join(f'<text x="180" y="{182+i*22}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="18" fill="{dark}">{html.escape(l)}</text>' for i,l in enumerate(wrap(p['n'],14)[:2])))
        t.append(''.join(f'<text x="180" y="{240+i*14}" text-anchor="middle" font-family="DejaVu Sans" font-size="11" fill="#55606e">{html.escape(l)}</text>' for i,l in enumerate(wrap(p['p'] or '',24)[:2])))
        if f=='gomas':
            for i,cc in enumerate(['#f25c54','#f7b267','#7bc950','#5bc0eb']): t.append(f'<circle cx="{120+i*40}" cy="290" r="11" fill="{cc}"/>')
    elif k=='thermo':
        t.append(f'<rect x="60" y="90" width="240" height="200" rx="16" fill="{light}" stroke="{dark}" stroke-width="2"/>'
                 f'<g transform="rotate(-30 180 200)"><rect x="90" y="185" width="190" height="34" rx="17" fill="#fff" stroke="{dark}" stroke-width="2"/><rect x="200" y="192" width="50" height="20" rx="3" fill="#cfe3f5"/><text x="225" y="207" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="12" fill="#234">36.5°</text><circle cx="108" cy="202" r="7" fill="{dark}"/></g>')
        t.append(''.join(f'<text x="180" y="{125+i*22}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="17" fill="{dark}">{html.escape(l)}</text>' for i,l in enumerate(wrap(p['n'],22)[:2])))
    elif k=='syringe':
        t.append(f'<polygon points="30,130 270,130 300,105 60,105" fill="{light}" stroke="{dark}" stroke-width="2"/><polygon points="270,130 300,105 300,250 270,275" fill="{dark}" opacity=".85"/><rect x="30" y="130" width="240" height="145" fill="#fff" stroke="{dark}" stroke-width="2"/>')
        t.append(label(46,165,220))
        t.append(f'<g transform="translate(60,250)"><rect width="150" height="14" rx="3" fill="#eef6f5" stroke="{dark}"/><rect x="150" y="4" width="30" height="6" fill="{dark}"/><line x1="180" y1="7" x2="205" y2="7" stroke="#888" stroke-width="2"/></g>')
    elif k=='strip':
        for i in range(5):
            x=40+i*58; t.append(f'<rect x="{x}" y="150" width="54" height="120" rx="6" fill="{light}" stroke="{dark}" stroke-width="2" stroke-dasharray="{"0" if i else "0"}"/><circle cx="{x+27}" cy="215" r="13" fill="{["#f25c54","#f7b267","#7bc950","#5bc0eb","#f25c54"][i]}"/>')
        t.append(f'<text x="180" y="110" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="24" fill="{dark}">{name}</text><text x="180" y="132" text-anchor="middle" font-family="DejaVu Sans" font-size="12" fill="#55606e">{pres}</text>')
    elif k=='bags':
        for i in range(3):
            x=50+i*90; t.append(f'<path d="M{x} 120 h80 l-6 170 h-68z" fill="{light}" stroke="{dark}" stroke-width="2"/><circle cx="{x+40}" cy="220" r="14" fill="{["#7b5cd6","#5bc0eb","#f25c54"][i]}"/>')
        t.append(f'<text x="180" y="95" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="22" fill="{dark}">{name}</text><text x="180" y="315" text-anchor="middle" font-family="DejaVu Sans" font-size="12" fill="#55606e">{pres}</text>')
    t.append('<text x="352" y="350" text-anchor="end" font-family="DejaVu Sans" font-size="10" fill="#9aa3ad">Imagen ilustrativa</text></svg>')
    return ''.join(t)
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); pg=await b.new_page(viewport={'width':360,'height':360})
        for c in need:
            await pg.set_content('<body style="margin:0">'+svg(c)+'</body>')
            await pg.screenshot(path=f'imagenes/ilustraciones/{c}.png')
        await b.close()
asyncio.run(main())
