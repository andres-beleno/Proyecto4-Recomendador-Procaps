import base64, io, json, os, re
from PIL import Image

H = "/home/claude"
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "estanteria_base.html")
OUT = f"{H}/app"
os.makedirs(OUT, exist_ok=True)

lines = open(SRC, encoding="utf-8").read().split("\n")
data_line = lines[376]
assert data_line.startswith("<script>window.__DATOS__ = ")
html = "\n".join(lines[:376] + lines[377:])          # index.html sin datos (como lo genera el proyecto)

def rep(old, new, count=1):
    global html
    assert html.count(old) == count, (old[:60], html.count(old))
    html = html.replace(old, new)

# --- cambios mínimos a la app existente ---
rep('addEventListener("wheel", e => { if (sheetOpen || e.target.closest(".results")) return;',
    'addEventListener("wheel", e => { if (sheetOpen || e.target.closest(".results, .proby")) return;')
rep('  if (e.target.matches("input")) return;\n',
    '  if (e.target.matches("input") || (e.target.closest && e.target.closest(".proby, .p-launch"))) return;\n')
rep('  requestAnimationFrame(t => { last = t; frame(t); });\n',
    '  requestAnimationFrame(t => { last = t; frame(t); });\n'
    '  // API mínima para el asistente Proby\n'
    '  window.ESTANTERIA = { D, P, FORM, svgOf, showProduct, openBuyer, closeSheet,\n'
    '    get curBuyer(){ return curBuyer; }, get detailItem(){ return detailItem; }, get sheetOpen(){ return sheetOpen; } };\n'
    '  dispatchEvent(new CustomEvent("estanteria:lista"));\n')
rep('      <li><b>Ilustraciones.</b>',
    '      <li><b>Proby, el asistente.</b> El botón con la mascota abre un chat que busca productos por nombre o principio activo, orienta según la necesidad con una o dos preguntas, avisa cuándo un medicamento requiere fórmula médica y nunca reemplaza al médico. Sus sugerencias de «también llevan» y «según tus compras» salen de estos mismos modelos.</li>\n      <li><b>Ilustraciones.</b>')
rep('<span class="lbl">Proyecto 4 · Estadística Industrial · Unimagdalena</span>',
    '<span class="lbl">Proyecto 4 · Estadística Industrial · Unimagdalena</span>')

# --- historial seguro (en vistas previas tipo about:srcdoc replaceState lanza SecurityError) ---
rep('const smooth = t => t*t*(3-2*t);\n',
    'const smooth = t => t*t*(3-2*t);\n'
    'const setHash = h => { try { history.replaceState(null, "", h); } catch (_) { /* vista previa sin historial */ } };\n'
    'const IMGS = () => window.__IMG__ || {};\n')
n = html.count('history.replaceState(null, "", ')
html = html.replace('history.replaceState(null, "", ', 'setHash(')
html = html.replace('const setHash = h => { try { setHash(h); }', 'const setHash = h => { try { history.replaceState(null, "", h); }')
assert html.count("history.replaceState") == 1, html.count("history.replaceState")
# --- fotos de producto en la portada (estantería, búsqueda, tarjetas, ficha) ---
rep('    ${title}${illo(p.f, F.band, tintOf(p))}\n',
    '    ${title}${IMGS()[p.c] ? `<rect x="72" y="328" width="330" height="306" rx="16" fill="#fff" stroke="${INK}" stroke-width="2"/>'
    '<image href="${IMGS()[p.c]}" x="84" y="338" width="306" height="286" preserveAspectRatio="xMidYMid meet"/>` : illo(p.f, F.band, tintOf(p))}\n')
rep('const svgOf = (i, cls="art") => `<svg class="${cls}" viewBox="0 0 474 760" role="img" aria-label="${esc(P[i].n)}">${coverInner(i)}</svg>`;',
    'const svgOf = (i, cls="art") => { const src = IMGS()[P[i].c];\n'
    '  if (src && cls === "thumb") return `<span class="thumb ph"><img src="${src}" alt="" loading="lazy"></span>`;\n'
    '  return `<svg class="${cls}" viewBox="0 0 474 760" role="img" aria-label="${esc(P[i].n)}">${coverInner(i)}</svg>`; };')
rep('.hrow .thumb{width:30px;aspect-ratio:474/760;display:block}',
    '.hrow .thumb{width:30px;aspect-ratio:474/760;display:block}\n'
    '.thumb.ph{background:#fff;border:1px solid var(--line);border-radius:3px;overflow:hidden;display:grid;place-items:center}\n'
    '.thumb.ph img{width:100%;height:100%;object-fit:contain;display:block}')
rep('      <li><b>Ilustraciones.</b> Las imágenes se dibujan según la forma del producto (cápsulas, tabletas, jarabe, crema…). Muestran el nombre que figura en la factura y no inventan marcas.</li>',
    '      <li><b>Imágenes.</b> Cada caja lleva una foto referencial del producto (722 de los 732). Cuando no hay foto, se dibuja una ilustración según la forma (cápsulas, tabletas, jarabe, crema…).</li>')
# leyenda de la estantería: cambios rápidos dejaban copias superpuestas del título
rep('  if (RM || !el.textContent){ el.innerHTML = html; return; }\n',
    '  box.querySelectorAll(":scope > :not([id])").forEach(n => n.remove()); el.getAnimations().forEach(a => a.cancel());\n'
    '  if (RM || !el.textContent){ el.innerHTML = html; return; }\n')
print("replaceState reemplazados:", n)

# --- tienda: encabezado, vista de inicio y paleta nueva ---
hs = html.index('<header class="top">'); he = html.index('</header>', hs) + len('</header>')
html = html[:hs] + open(f"{H}/src/intro.html", encoding="utf-8").read() + open(f"{H}/src/tienda_header.html", encoding="utf-8").read() + '\n<main class="home-view" id="homeView" aria-label="Tienda"></main>' + html[he:]
rep('<body>', '<body class="home">')
rep('family=DM+Serif+Display&', 'family=DM+Serif+Display&family=Nunito+Sans:opsz,wght@6..12,500;6..12,600;6..12,700;6..12,800&family=Poppins:wght@600;700;800&')
rep('<title>Estantería Procaps</title>', '<title>Procaps · Tienda de colaboradores</title>')
rep('  const dt = Math.min(.05, (now - last)/1000); last = now;\n',
    '  const dt = Math.min(.05, (now - last)/1000); last = now;\n'
    '  if (document.body.classList.contains("home")) { requestAnimationFrame(frame); return; }   // la tienda tapa la estantería\n')
rep('  if (sheetOpen) return;\n  if (e.key === "ArrowLeft")', '  if (sheetOpen || document.body.classList.contains("home")) return;\n  if (e.key === "ArrowLeft")')
rep('e.target.closest(".results, .proby")', 'e.target.closest(".results, .proby, .home-view")')
rep('function showProduct(i, open){\n',
    'function showProduct(i, open){\n'
    '  if (document.body.classList.contains("home") && sheetOpen !== "detail"){ s = T = POS[i]; openDetail(i, true); return; }\n')
rep("""    : `<div class="noresult">No encontramos""", """    + `<button class="res all" data-all="1">Ver todos los resultados para «${esc(q)}»</button>`
    : `<div class="noresult">No encontramos""")
rep('qRes.addEventListener("click", e => { const b = e.target.closest(".res"); if (b) pick(+b.dataset.i); });',
    'qRes.addEventListener("click", e => { const b = e.target.closest(".res"); if (!b) return;\n'
    '  if (b.dataset.all){ const q = qEl.value.trim(); closeResults(); qEl.value = ""; qEl.blur(); dispatchEvent(new CustomEvent("tienda:buscar", {detail: q})); return; }\n'
    '  pick(+b.dataset.i); });')
rep('function setNav(id){ $("#navProd").setAttribute("aria-current", String(!id || id === "detail"));',
    'function setNav(id){ if (window.TIENDA) { $("#navBuyer").setAttribute("aria-current", String(id === "buyer")); $("#navAbout").setAttribute("aria-current", String(id === "about")); return; } $("#navProd").setAttribute("aria-current", String(!id || id === "detail"));')

css = open(f"{H}/src/proby.css", encoding="utf-8").read()
markup = open(f"{H}/src/proby.html", encoding="utf-8").read()
js = open(f"{H}/src/proby.js", encoding="utf-8").read()
rep("</style>\n</head>", css + open(f"{H}/src/tienda.css", encoding="utf-8").read() + open(f"{H}/src/fresh.css", encoding="utf-8").read() + open(f"{H}/src/landing.css", encoding="utf-8").read() + "</style>\n</head>")
rep('<div class="loading" id="loading">', markup + '\n<div class="loading" id="loading">')
rep("<script>\n(() => {", '<script src="proby_imagenes.js"></script>\n<script>\n(() => {')
rep("</script>\n</body>",
    '</script>\n<script>\n/* Proby */\n' + js + "</script>\n<script>\n/* Tienda */\n" + open(f"{H}/src/tienda.js", encoding="utf-8").read() + "</script>\n</body>")
exec(open(f"{H}/src/patches_fresh.py", encoding="utf-8").read())
open(f"{OUT}/index.html", "w", encoding="utf-8").write(html)

# --- imágenes: miniaturas de producto + mascota ---
def b64(path_or_img, fmt="WEBP", q=72):
    im = path_or_img if isinstance(path_or_img, Image.Image) else Image.open(path_or_img)
    buf = io.BytesIO(); im.save(buf, fmt, quality=q, method=6) if fmt == "WEBP" else im.save(buf, fmt)
    return f"data:image/{fmt.lower()};base64," + base64.b64encode(buf.getvalue()).decode()
imgs = {}
for f in sorted(os.listdir(f"{H}/thumbs")):
    imgs[f.split(".")[0]] = "data:image/webp;base64," + base64.b64encode(open(f"{H}/thumbs/{f}", "rb").read()).decode()
av = Image.open(f"{H}/mascota/proby_avatar.png").convert("RGBA").resize((144, 144), Image.LANCZOS)
cu = Image.open(f"{H}/mascota/proby_cuerpo.jpg").convert("RGB"); cu.thumbnail((300, 300))
masc = {"avatar": b64(av, "WEBP", 82), "cuerpo": b64(cu, "WEBP", 78)}
jsimg = ("/* Miniaturas de producto (imagen referencial, 180 px, WebP) y mascota Proby.\n"
         "   Fotos referenciales (zip del proyecto + tiendas en línea) e ilustraciones fieles a la forma. */\n"
         "window.__IMG__ = " + json.dumps(imgs, separators=(",", ":")) + ";\n"
         "window.__PROBY__ = " + json.dumps(masc, separators=(",", ":")) + ";\n")
open(f"{OUT}/proby_imagenes.js", "w", encoding="utf-8").write(jsimg)
NEW = f"{H}/repo/app/datos_app.json"
if os.path.exists(NEW):
    datos = open(NEW, encoding="utf-8").read().strip()
    data_line = "<script>window.__DATOS__ = " + datos.replace("</", "<\\/") + ";</script>"
else:
    datos = data_line[len("<script>window.__DATOS__ = "):-len(";</script>")]
open(f"{OUT}/datos_app.json", "w", encoding="utf-8").write(datos)

# --- versión de un solo archivo (misma lógica que el paso 8 del script R) ---
one = html.replace("<script>\n(() => {", data_line + "\n<script>\n(() => {", 1)
one = one.replace('<script src="proby_imagenes.js"></script>', "<script>" + jsimg + "</script>", 1)
assert "window.__DATOS__" in one and "window.__IMG__" in one
open(f"{OUT}/estanteria_procaps_proby.html", "w", encoding="utf-8").write(one)
for f in os.listdir(OUT): print(f, round(os.path.getsize(f"{OUT}/{f}") / 1e6, 2), "MB")
