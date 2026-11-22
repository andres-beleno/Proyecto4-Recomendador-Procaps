# Parches del rediseño visual y del nuevo formato de datos. Se ejecuta desde build.py
# (usa las variables globales html, rep y H del script).
import re

old_form = html[html.index("const FORM = {"):html.index("};", html.index("const FORM = {")) + 2]
html = html.replace(old_form, """const FORM = {
  capsula_blanda:{band:"#F59E0B", ink:"#141414", label:"Cápsulas blandas"},
  capsula:       {band:"#6366F1", ink:"#141414", label:"Cápsulas"},
  tableta:       {band:"#10B981", ink:"#141414", label:"Tabletas"},
  jarabe:        {band:"#EC4899", ink:"#141414", label:"Jarabe o suspensión"},
  gotas:         {band:"#06B6D4", ink:"#141414", label:"Gotas"},
  crema:         {band:"#A855F7", ink:"#141414", label:"Crema o gel"},
  polvo:         {band:"#F97316", ink:"#141414", label:"Polvo o sobres"},
  gomas:         {band:"#F43F5E", ink:"#141414", label:"Gomas"},
  inyectable:    {band:"#3B82F6", ink:"#141414", label:"Inyectable"},
  spray:         {band:"#0EA5E9", ink:"#141414", label:"Spray"},
  dispositivo:   {band:"#64748B", ink:"#141414", label:"Dispositivo médico"},
  otro:          {band:"#14B8A6", ink:"#141414", label:"Caja"}
};""")

# --- portada de producto moderna ---
cs = html.index("function coverInner(i){"); ce = html.index("function spineInner(i){")
html = html[:cs] + r'''function coverInner(i){
  if (COVERS.has(i)) return COVERS.get(i);
  const p = P[i], F = FORM[p.f] || FORM.otro, B = F.band;
  const words = p.n.split(/\s+/), lines = [""];
  for (const w of words){ const cur = lines[lines.length-1]; if (cur && (cur + " " + w).length > 17) lines.push(w); else lines[lines.length-1] = (cur + " " + w).trim(); }
  const L = lines.slice(0, 3), fs = L.length > 2 ? 36 : 42;
  const title = L.map((l,k) => `<text x="40" y="${588 + k*fs*1.06}" font-family="Poppins,Nunito Sans,sans-serif" font-weight="800" font-size="${fs}" fill="#123B5C" letter-spacing="-1">${esc(l)}</text>`).join("");
  const pres = (p.p || F.label).slice(0, 38);
  const lab = F.label.toUpperCase(), lw = Math.min(394, lab.length * 11 + 36);
  const img = IMGS()[p.c];
  const badge = p.rx ? `<rect x="40" y="704" width="210" height="38" rx="19" fill="#FFE9E9"/><text x="145" y="729" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="17" fill="#D93A3A">℞ Fórmula médica</text>`
    : p.vet ? `<rect x="40" y="704" width="210" height="38" rx="19" fill="#FFEDD5"/><text x="145" y="729" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="17" fill="#C2410C">Uso veterinario</text>`
    : `<text x="40" y="730" font-family="Nunito Sans,sans-serif" font-weight="700" font-size="19" fill="#64748B">${esc(pres)}</text>`;
  const s = `<rect width="474" height="760" fill="#fff"/><rect width="474" height="760" fill="${B}" fill-opacity=".07"/>
    <circle cx="410" cy="70" r="150" fill="${B}" fill-opacity=".16"/><circle cx="30" cy="520" r="90" fill="${B}" fill-opacity=".10"/>
    <rect x="40" y="32" width="${lw}" height="40" rx="20" fill="${B}"/><text x="${40 + lw/2}" y="58" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="800" font-size="15" letter-spacing="1.2" fill="#fff">${esc(lab)}</text>
    <rect x="40" y="94" width="394" height="434" rx="34" fill="#fff" stroke="${B}" stroke-opacity=".28" stroke-width="3"/>
    ${img ? `<image href="${img}" x="60" y="112" width="354" height="398" preserveAspectRatio="xMidYMid meet"/>` : `<g transform="translate(0,-40)">${illo(p.f, B, tintOf(p))}</g>`}
    ${title}${badge}`;
  COVERS.set(i, s); return s;
}
''' + html[ce:]

# --- ficha de producto: respaldo de contenido (tipo 1) con explicación propia ---
rep('  $("#rCards").innerHTML = recs.map(([j, com, sim]) => {\n    const q = P[j]; const same = q.n.split(" ")[0].toUpperCase() === fam;\n',
    '  $("#rCards").innerHTML = recs.map(([j, com, sim, tipo]) => {\n    const q = P[j]; const same = q.n.split(" ")[0].toUpperCase() === fam;\n'
    '    if (tipo === 1) return `<button class="card" data-i="${j}">${svgOf(j)}<span class="tag-cnt">✨ Producto parecido</span><b>${esc(q.n)}</b><small>${esc(q.p || (FORM[q.f]||FORM.otro).label)}</small>\n'
    '      <span class="why cnt">Se parece a ${esc(p.n)} por su forma, su uso y su composición. Lo sugerimos porque este producto todavía tiene pocas compras en común con otros.</span>\n'
    '      <span class="aff">Parecido <i style="--w:${Math.min(100,sim)}%"></i> ${sim} %</span>${q.rx ? \'<span class="badge rx">℞ Fórmula médica</span>\' : ""}</button>`;\n')
rep('`Quienes compran ${p.n} también llevan` : "Sin sugerencias para este producto";',
    '(recs[0][3] === 1 ? `Productos parecidos a ${p.n}` : `Quienes compran ${p.n} también llevan`) : "Sin sugerencias para este producto";')
rep('"Ordenadas por afinidad: primero lo que más se compra junto con este producto en la tienda."',
    '(recs.some(r => r[3] === 1) ? "Primero lo que más se compra junto con este producto; cuando hay pocas compras en común, completamos con productos parecidos por forma y composición." : "Ordenadas por afinidad: primero lo que más se compra junto con este producto en la tienda.")')

# --- vista de comprador: dos tipos de explicación ---
rep('      <span class="why">Porque compró <strong>${esc(P[because].n)}</strong>. Lo llevan ${fmt(sop)} de sus ${kk} compradores más parecidos.</span>',
    '      ${sop > 0 ? `<span class="tag-uu">👥 Compradores parecidos</span><span class="why">Lo llevan <strong>${fmt(sop)} de sus ${kk}</strong> compradores con gustos más parecidos. Combina con <strong>${esc(P[because].n)}</strong>, que ya compró.</span>`\n'
    '        : `<span class="tag-cnt">🛒 Según sus compras</span><span class="why">Quienes compran <strong>${esc(P[because].n)}</strong> (está en su historial) suelen llevar también este producto.</span>`}')

# --- pantalla de carga con Proby ---
rep('<div class="loading" id="loading"><span class="lbl">Cargando la estantería…</span></div>',
    '<div class="loading" id="loading"><span class="pb-load" id="pbLoad"></span><span class="lbl">Proby está acomodando la tienda…</span></div>')
rep('<script src="proby_imagenes.js"></script>\n<script>\n(() => {',
    '<script src="proby_imagenes.js"></script>\n<script>try{document.getElementById("pbLoad").style.backgroundImage="url("+window.__PROBY__.avatar+")";}catch(_){}</script>\n<script>\n(() => {')

# --- tarjetas: foto cuadrada sobre fondo de color por forma (sin repetir el nombre) ---
rep('  if (src && cls === "thumb") return `<span class="thumb ph"><img src="${src}" alt="" loading="lazy"></span>`;\n',
    '  if (src && cls === "thumb") return `<span class="thumb ph"><img src="${src}" alt="" loading="lazy"></span>`;\n'
    '  if (src && cls === "art") { const F = FORM[P[i].f] || FORM.otro; return `<span class="art ph2" style="--b:${F.band}"><em>${esc(F.label)}</em><img src="${src}" alt="${esc(P[i].n)}" loading="lazy"></span>`; }\n')
