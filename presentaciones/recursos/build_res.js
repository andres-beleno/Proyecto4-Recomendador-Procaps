// Presentación de RESULTADOS del Proyecto 4 (misma estética cinematográfica, con Morph)
const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Proyecto 4 — Resultados del sistema de recomendación";
pres.author = "Andrés Felipe Beleño Mejía, Mauricio Serrano y Carlos Cadena";
pres.theme = { headFontFace: "Fraunces", bodyFontFace: "Inter" };

const A = f => `assets/${f}`;
const CREAM = "F7F3EC", COB = "0B2A6B", RED = "C8442A", INK = "141414", STONE = "8A847A", LINE = "D9D2C4", TINT = "EFE9DE";
const SERIF = "Fraunces", SANS = "Inter", W = 13.333;
const CAP_R = 785 / 521, SPH_R = 551 / 467, OPEN_R = 1031 / 620;

const txt = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: SANS, color: COB, valign: "top", ...o });
const cap = (s, x, y, w) => s.addImage({ path: A("capsula_c.png"), x, y, w, h: w / CAP_R, objectName: "!!capsula" });
const kicker = (s, t, n) => txt(s, `${n} · ${t}`, { x: 0.8, y: 0.8, w: 8, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: STONE, objectName: "!!kicker" });
const title = (s, t, o = {}) => txt(s, t, { x: 0.8, y: 1.2, w: 11.7, h: 1.0, fontFace: SERIF, fontSize: 34, bold: true, objectName: "!!titulo", ...o });
const sub = (s, t, o = {}) => txt(s, t, { x: 0.8, y: 2.15, w: 11, h: 0.6, fontFace: SERIF, italic: true, fontSize: 20, color: RED, objectName: "!!sub", ...o });
const note = (s, t, y = 6.75) => txt(s, t, { x: 0.8, y, w: 11.7, h: 0.35, fontSize: 11, color: STONE, objectName: "!!fuente" });
const big = (s, n, l, x, y, color = COB, w = 3.6) => {
  txt(s, n, { x, y, w, h: 1.0, fontFace: SERIF, fontSize: 54, bold: true, color });
  txt(s, l, { x, y: y + 1.0, w, h: 0.7, fontSize: 15, color: INK });
};
const line = (s, x1, y1, x2, y2, color, width = 1, dash) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001, flipV: (y2 < y1) !== (x2 < x1) && x1 !== x2 && y1 !== y2, line: { color, width, dashType: dash } });
const dot = (s, cx, cy, r, color, name) => s.addShape(pres.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color }, line: { color, width: 0 }, objectName: name });
const card = (s, x, y, w, h, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: TINT }, line: { color: TINT, width: 0 }, objectName: name });

// ---------- 1. Portada ----------
let s = pres.addSlide();
s.background = { path: A("bg_portada.jpg") };
cap(s, 4.67, 0.6, 4.0);
txt(s, "RESULTADOS · PROYECTO 4", { x: 3.17, y: 3.55, w: 7, h: 0.35, fontSize: 12, bold: true, charSpacing: 6, color: "C9D3EA", align: "center", objectName: "!!kicker" });
txt(s, "496.375 compras,\nun recomendador.", { x: 2.17, y: 3.95, w: 9, h: 1.7, fontFace: SERIF, fontSize: 48, bold: true, color: CREAM, align: "center", objectName: "!!titulo" });
txt(s, "¿Supera a recomendar lo más vendido?", { x: 2.67, y: 5.65, w: 8, h: 0.5, fontFace: SERIF, italic: true, fontSize: 22, color: "F2A08E", align: "center", objectName: "!!sub" });
txt(s, "Andrés Felipe Beleño Mejía · Mauricio Serrano · Carlos Cadena  —  Estadística Industrial 2026-II · Universidad del Magdalena", { x: 1.17, y: 6.7, w: 11, h: 0.3, fontSize: 10, color: "8E9BBF", align: "center", objectName: "!!fuente" });
s.addNotes("Presentamos los resultados del Proyecto 4: un sistema de recomendación construido con las facturas reales de la tienda de colaboradores de Procaps, evaluado contra la alternativa más simple: mostrar lo más vendido.");

// ---------- 2. La pregunta ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "EL PROBLEMA", "01");
title(s, "Una farmacia no tiene estrellas.", { w: 6.6, h: 1.6, fontSize: 40 });
sub(s, "Solo cantidades compradas.", { y: 2.85, w: 6 });
txt(s, "El tutorial de partida recomendaba libros con calificaciones de 1 a 10. Aquí la señal es implícita: comprar no es calificar, y no comprar no es rechazar.", { x: 0.8, y: 3.75, w: 5.6, h: 1.4, fontSize: 16, color: INK, objectName: "!!apoyo" });
s.addImage({ path: A("capsula_abierta_c.png"), x: 7.0, y: 1.3, w: 5.6, h: 5.6 / OPEN_R, objectName: "!!visual" });
cap(s, 11.6, 0.55, 1.1);
s.addNotes("El reto metodológico: pasar de calificaciones explícitas a feedback implícito. Una celda vacía no es un 'no me gusta', es una compra que no observamos.");

// ---------- 3. Los datos ----------
s = pres.addSlide(); s.background = { color: CREAM };
s.addImage({ path: A("matriz_c.jpg"), x: 0, y: 3.3, w: W, h: 4.2, objectName: "!!visual" });
kicker(s, "LOS DATOS", "02");
title(s, "El 94,98 % de la matriz está vacía.");
const D3 = [["496.375", "líneas de factura (2013–2022)"], ["5.888", "compradores"], ["732", "productos"]];
D3.forEach(([n, l], i) => { txt(s, n, { x: 0.8 + i * 3.4, y: 2.05, w: 3.2, h: 0.8, fontFace: SERIF, fontSize: 38, bold: true }); txt(s, l, { x: 0.8 + i * 3.4, y: 2.85, w: 3.2, h: 0.4, fontSize: 14, color: INK }); });
cap(s, 11.6, 0.55, 1.1);
s.addNotes("Unimos cabecera y detalle sin huérfanos: las 496.375 líneas cruzan. Cada esfera azul es un par comprador–producto con compra; casi toda la matriz está vacía, y el comprador mediano compró 22 de los 732 productos.");

// ---------- 4. Adaptación del tutorial ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "DEL TUTORIAL A LA FARMACIA", "03");
title(s, "El tutorial tenía dos errores.");
const T4 = [["Calificación de 1 a 10", "Unidades compradas (implícito)"], ["Celda vacía = dato faltante", "Celda vacía = 0, no comprado"], ["Libro (ISBN)", "Producto (Material)"]];
txt(s, "LIBROS", { x: 0.8, y: 2.45, w: 3, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: STONE });
txt(s, "FARMACIA", { x: 4.3, y: 2.45, w: 3, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: STONE });
T4.forEach(([a, b], i) => {
  const y = 2.9 + i * 0.85;
  txt(s, a, { x: 0.8, y, w: 3.2, h: 0.6, fontSize: 16, color: STONE, valign: "middle" });
  txt(s, "→", { x: 3.85, y, w: 0.4, h: 0.6, fontSize: 18, color: RED, valign: "middle" });
  txt(s, b, { x: 4.3, y, w: 3.4, h: 0.6, fontSize: 16, bold: true, valign: "middle" });
});
card(s, 8.3, 2.45, 4.25, 3.6, "!!tarjeta");
txt(s, "Errores encontrados", { x: 8.65, y: 2.75, w: 3.6, h: 0.4, fontFace: SERIF, fontSize: 20, bold: true });
txt(s, [
  { text: "recomendar()", options: { bold: true, breakLine: true } },
  { text: "devolvía libros que el usuario ya había leído.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "item_recommendation()", options: { bold: true, breakLine: true } },
  { text: "buscaba el producto entre los usuarios." },
], { x: 8.65, y: 3.3, w: 3.6, h: 2.5, fontSize: 14, color: INK });
note(s, "Fase 1: tutorial reproducido con Book-Crossing y auditado; los dos errores se demuestran con datos reales en el R Markdown.");
s.addNotes("Reproducimos el tutorial con Book-Crossing y encontramos dos errores. En nuestra versión, una prueba stopifnot garantiza que nunca se recomienda algo ya comprado.");

// ---------- 5. Definición de preferencia ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "PREFERENCIA IMPLÍCITA", "04");
title(s, "ln(1 + q) frena a los mayoristas.");
txt(s, "En el par más vendido, el 1 % de compradores más intensos aporta a la similitud:", { x: 0.8, y: 2.2, w: 11, h: 0.5, fontSize: 16, color: INK });
s.addImage({ path: A("esfera_bermellon_c.png"), x: 1.0, y: 3.0, w: 2.6, h: 2.6 / SPH_R, objectName: "!!esfera3" });
txt(s, "19,9 %", { x: 3.9, y: 3.3, w: 3.0, h: 1.0, fontFace: SERIF, fontSize: 54, bold: true, color: RED });
txt(s, "con la suma bruta de unidades", { x: 3.9, y: 4.3, w: 3.0, h: 0.6, fontSize: 15, color: INK });
s.addImage({ path: A("esfera_cobalto_c.png"), x: 7.6, y: 3.8, w: 1.0, h: 1.0 / SPH_R, objectName: "!!esfera2" });
txt(s, "3,3 %", { x: 8.9, y: 3.3, w: 3.0, h: 1.0, fontFace: SERIF, fontSize: 54, bold: true });
txt(s, "con ln(1 + q)", { x: 8.9, y: 4.3, w: 3.0, h: 0.6, fontSize: 15, color: INK });
note(s, "Comparamos 4 definiciones (suma, facturas, binaria y logarítmica). La logarítmica tuvo la mayor Precision@10 (0,124); Wilcoxon pareado con Holm: p = 0,003 frente a la suma, 0,020 frente a facturas y 0,001 frente a la binaria.", 6.35);
s.addNotes("La suma bruta deja que unos pocos compradores dominen la similitud. Con el logaritmo su peso cae de 19,9 % a 3,3 %, y además fue la definición con mejor desempeño, con diferencias significativas aunque pequeñas.");

// ---------- 6. Casos farmacéuticos ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "SIMILITUD DE COSENO", "05");
title(s, "Los vecinos tienen sentido farmacéutico.");
sub(s, "Con descuento de popularidad (β = 0,3, al menos 20 compradores en común).", { fontSize: 16, color: STONE, fontFace: SANS, italic: false });
const C6 = [["Metformina 850 mg", "G-MET 850 mg, tiras, lancetas, glucómetro", "Complemento terapéutico"], ["Clotrimazol crema", "Clotrimazol vaginal (0,60) · Fluconazol (0,44)", "Episodio clínico"], ["Dolofen 500 mg", "Dolofen × 20 (0,68) · Dolofen Forte (0,59)", "Cambio de presentación"]];
C6.forEach(([a, b, c], i) => {
  const x = 0.8 + i * 4.0;
  card(s, x, 3.0, 3.7, 3.0, `!!caso${i + 1}`);
  txt(s, c.toUpperCase(), { x: x + 0.3, y: 3.3, w: 3.1, h: 0.3, fontSize: 10, bold: true, charSpacing: 2, color: RED });
  txt(s, a, { x: x + 0.3, y: 3.7, w: 3.1, h: 0.6, fontFace: SERIF, fontSize: 22, bold: true });
  txt(s, b, { x: x + 0.3, y: 4.5, w: 3.1, h: 1.2, fontSize: 15, color: INK });
});
note(s, "Matriz ítem–ítem 732 × 732 en un solo producto disperso (0,09 s); coincide con lsa::cosine. Entre paréntesis, el coseno.");
cap(s, 11.6, 0.55, 1.1);
s.addNotes("Sin el descuento, todo se parece a Ginkgo y vitamina E porque son masivos. Con el descuento aparece la señal específica: complementos del tratamiento, episodios clínicos y cambios de presentación.");

// ---------- 7. Diseño de evaluación ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "CÓMO EVALUAMOS", "06");
title(s, "Entrenar con el pasado, probar con el futuro.");
const x0 = 0.8, x1 = 12.5, yT = 3.55, yr = y => x0 + (y - 2013) / (2022.25 - 2013) * (x1 - x0);
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: yr(2013), y: yT, w: yr(2021) - yr(2013), h: 0.42, rectRadius: 0.21, fill: { color: COB }, line: { color: COB, width: 0 }, objectName: "!!barra1" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: yr(2021) + 0.06, y: yT, w: yr(2022.25) - yr(2021) - 0.06, h: 0.42, rectRadius: 0.21, fill: { color: RED }, line: { color: RED, width: 0 }, objectName: "!!barra2" });
[2013, 2015, 2017, 2019, 2021].forEach(y => txt(s, String(y), { x: yr(y) - 0.4, y: yT + 0.55, w: 0.8, h: 0.3, fontSize: 12, color: STONE, align: "center" }));
txt(s, "Entrenamiento · hasta 2020-12-31", { x: yr(2013), y: yT - 0.45, w: 5, h: 0.35, fontSize: 14, bold: true });
txt(s, "Prueba · 2021-01 a 2022-03", { x: yr(2021) - 1.4, y: yT - 0.45, w: 3.0, h: 0.35, fontSize: 14, bold: true, color: RED, align: "right" });
const M7 = [["2.533", "compradores en la cohorte de prueba"], ["@10", "HitRate, Precision, Recall y NDCG"], ["IC 95 %", "Wilson y bootstrap (B = 2.000)"], ["p", "McNemar y Wilcoxon pareados, ajuste de Holm"]];
M7.forEach(([n, l], i) => { txt(s, n, { x: 0.8 + i * 3.0, y: 4.75, w: 2.8, h: 0.7, fontFace: SERIF, fontSize: 30, bold: true }); txt(s, l, { x: 0.8 + i * 3.0, y: 5.45, w: 2.6, h: 0.7, fontSize: 13, color: INK }); });
note(s, "k, τ y λ se eligieron en una validación previa (2019/2020), sin mirar la prueba. Línea base: los 10 productos más vendidos que el comprador aún no tiene.");
s.addNotes("La evaluación es temporal para evitar fuga de información: el modelo solo ve compras hasta 2020 y se le pide adivinar qué compró cada persona en 2021–2022.");

// ---------- 8. Resultado principal (forest plot) ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "RESULTADO PRINCIPAL", "07");
title(s, "Los colaborativos superan a lo más vendido: 0,124 frente a 0,112.", { fontSize: 32 });
const F = [["Línea base: más vendidos", .112, .108, .117, "base"], ["Ítem–ítem, β = 0,3", .116, .111, .120], ["Prototipo (k = 30, τ = 2)", .119, .114, .124], ["Ítem–ítem, IUF", .123, .117, .127], ["Ítem–ítem, coseno", .124, .119, .128], ["Usuario–usuario, k = 150", .124, .119, .129], ["Híbrido, λ = 0,75", .126, .121, .131, "hib"]];
const px0 = 4.6, px1 = 11.6, vx = v => px0 + (v - 0.100) / 0.035 * (px1 - px0), ry = i => 2.85 + i * 0.5;
[0.100, 0.110, 0.120, 0.130].forEach(v => { line(s, vx(v), 2.3, vx(v), ry(F.length - 1) + 0.3, LINE, 0.75); txt(s, v.toFixed(3).replace(".", ","), { x: vx(v) - 0.4, y: ry(F.length - 1) + 0.38, w: 0.8, h: 0.3, fontSize: 11, color: STONE, align: "center" }); });
line(s, vx(.112), 2.3, vx(.112), ry(F.length - 1) + 0.3, STONE, 1, "dash");
F.forEach(([n, v, lo, hi, k], i) => {
  const c = k === "base" ? STONE : k === "hib" ? RED : COB, y = ry(i);
  txt(s, n, { x: 0.8, y: y - 0.17, w: 3.6, h: 0.34, fontSize: 14, color: k === "base" ? STONE : INK, align: "right", valign: "middle" });
  line(s, vx(lo), y, vx(hi), y, c, 2.25);
  dot(s, vx(v), y, 0.09, c, `!!punto${i + 1}`);
  txt(s, v.toFixed(3).replace(".", ","), { x: vx(hi) + 0.15, y: y - 0.17, w: 0.8, h: 0.34, fontSize: 13, bold: true, color: c, valign: "middle" });
});
txt(s, "Precision@10 con IC 95 % (bootstrap)", { x: px0, y: ry(F.length - 1) + 0.72, w: 7, h: 0.3, fontSize: 11, color: STONE });
cap(s, 11.6, 0.55, 1.1);
s.addNotes("Cada punto es la precisión con su intervalo de confianza. La línea punteada es la base. Ítem–ítem y usuario–usuario la superan con intervalos que no la tocan; el descuento de popularidad β no. El híbrido es el mejor por poco.");

// ---------- 9. Significancia ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "¿ES REAL LA DIFERENCIA?", "08");
title(s, "Significativa, pero pequeña.");
sub(s, "Ítem–ítem frente a la línea base, en los mismos 2.533 compradores.", { fontSize: 18, color: STONE });
s.addImage({ path: A("esfera_cobalto_c.png"), x: 0.9, y: 3.0, w: 1.9, h: 1.9 / SPH_R, objectName: "!!esfera2" });
big(s, "142", "compradores donde acierta el ítem–ítem y falla la base", 3.0, 3.0, COB, 3.6);
s.addImage({ path: A("esfera_crema_c.png"), x: 7.25, y: 3.45, w: 1.0, h: 1.0 / SPH_R, objectName: "!!esfera1" });
big(s, "73", "compradores donde acierta la base y falla el ítem–ítem", 8.5, 3.0, STONE, 3.6);
note(s, "McNemar p ajustada = 1,4 × 10⁻⁵ (razón 1,95); Wilcoxon de Precision@10 p = 4,6 × 10⁻¹⁷. Tamaño del efecto: h de Cohen = 0,057. HitRate@10: 0,661 frente a 0,634.", 6.35);
s.addNotes("Por cada comprador que la base acierta y nosotros no, hay casi dos al revés. Es significativo con un margen enorme, pero el efecto es pequeño: la popularidad es una base fuerte en farmacia.");

// ---------- 10. Sensibilidad k y τ ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "SENSIBILIDAD", "09");
title(s, "Más vecinos: más precisión, menos variedad.");
const G = { 1: [[5, .0752, .574], [10, .0893, .522], [20, .1006, .428], [30, .1062, .339], [50, .1120, .240], [100, .1151, .163], [150, .1154, .149], [200, .1151, .138]], 2: [[5, .0660, .418], [10, .0829, .369], [20, .0980, .331], [30, .1053, .298], [50, .1120, .240], [100, .1151, .163], [150, .1154, .149], [200, .1151, .138]] };
const gx0 = 1.6, gx1 = 8.6, gy0 = 6.2, gy1 = 2.85, gx = c => gx0 + (c - 0.10) / 0.50 * (gx1 - gx0), gy = p => gy0 - (p - 0.06) / 0.06 * (gy0 - gy1);
[0.06, 0.08, 0.10, 0.12].forEach(v => { line(s, gx0, gy(v), gx1, gy(v), LINE, 0.75); txt(s, v.toFixed(2).replace(".", ","), { x: gx0 - 0.75, y: gy(v) - 0.15, w: 0.6, h: 0.3, fontSize: 11, color: STONE, align: "right" }); });
[0.1, 0.2, 0.3, 0.4, 0.5, 0.6].forEach(v => txt(s, Math.round(v * 100) + " %", { x: gx(v) - 0.4, y: gy0 + 0.1, w: 0.8, h: 0.3, fontSize: 11, color: STONE, align: "center" }));
txt(s, "Cobertura del catálogo →", { x: gx1 - 3, y: gy0 + 0.4, w: 3, h: 0.3, fontSize: 11, color: STONE, align: "right" });
txt(s, "Precision@10", { x: gx0 - 0.8, y: gy1 - 0.45, w: 2, h: 0.3, fontSize: 11, color: STONE });
[1, 2].forEach(t => {
  const L = G[t], c = t === 1 ? "6F6A62" : "B8B1A5";
  for (let i = 1; i < L.length; i++) line(s, gx(L[i - 1][2]), gy(L[i - 1][1]), gx(L[i][2]), gy(L[i][1]), c, 1.75, t === 2 ? "dash" : undefined);
  L.forEach(([k, p, cv]) => dot(s, gx(cv), gy(p), 0.05, c));
  txt(s, `τ = ${t}`, { x: gx(L[0][2]) + 0.12, y: gy(L[0][1]) + 0.02, w: 0.7, h: 0.3, fontSize: 12, color: c });
});
[[10, .0893, .522], [20, .1006, .428], [30, .1062, .339]].forEach(([k, p, cv]) => txt(s, `k = ${k}`, { x: gx(cv) + 0.1, y: gy(p) - 0.35, w: 0.8, h: 0.3, fontSize: 11, color: STONE }));
dot(s, gx(.149), gy(.1154), 0.1, COB, "!!punto6");
txt(s, "Máxima precisión: k = 150", { x: gx(.149) - 0.1, y: gy(.1154) - 0.5, w: 3, h: 0.3, fontSize: 12, bold: true });
dot(s, gx(.298), gy(.1053), 0.12, RED, "!!punto3");
txt(s, "Prototipo: k = 30, τ = 2", { x: gx(.298) - 2.8, y: gy(.1053) + 0.15, w: 2.6, h: 0.3, fontSize: 12, bold: true, color: RED, align: "right" });
card(s, 9.4, 2.85, 3.15, 3.4, "!!tarjeta");
txt(s, "Elegimos k = 30, τ = 2 para la app", { x: 9.7, y: 3.1, w: 2.6, h: 0.9, fontSize: 17, bold: true });
txt(s, "Cede 0,010 de precisión y duplica la cobertura (de 14,9 % a 29,8 %): con k grande todos reciben la misma lista de productos masivos.", { x: 9.7, y: 3.95, w: 2.6, h: 2.2, fontSize: 13, color: INK });
note(s, "Malla k ∈ {5, …, 200} × τ ∈ {1, 2, 3, 5} en validación; τ = 3 y 5 quedan por debajo y se omiten.");
s.addNotes("La precisión sube con el número de vecinos hasta estancarse en k = 100, pero la variedad cae. Para la app preferimos un punto intermedio.");

// ---------- 11. Híbrido y arranque en frío ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "BONIFICACIÓN: HÍBRIDO", "10");
title(s, "El contenido ayuda poco y no rescata lo nuevo.");
big(s, "0,126", "Precision@10 del híbrido λ = 0,75 (Wilcoxon p = 0,006 frente al colaborativo)", 0.8, 2.75, COB, 3.6);
big(s, "23 %", "de cobertura del catálogo, frente a 16 % del colaborativo puro", 4.9, 2.75, COB, 3.4);
big(s, "1 de 60", "productos nuevos que logra recomendar; el 76,8 % de la cohorte compró alguno", 8.8, 2.75, RED, 3.8);
s.addImage({ path: A("esfera_bermellon_c.png"), x: 9.0, y: 4.75, w: 0.8, h: 0.8 / SPH_R, objectName: "!!esfera3" });
txt(s, "Por eso en la app el contenido es un respaldo explícito: completa las sugerencias de los 16 productos con pocas compras en común, marcadas como «producto parecido».", { x: 0.8, y: 5.0, w: 7.8, h: 1.0, fontSize: 15, color: INK, objectName: "!!apoyo" });
note(s, "Contenido = 1 − Gower (forma farmacéutica, fórmula médica, IVA, marca) + TF-IDF de la descripción. λ elegido en validación frente a todos los valores, incluido λ = 1.");
s.addNotes("El híbrido mejora un poco la precisión y la cobertura. Pero lo medimos: no resuelve el arranque en frío, porque con λ = 0,75 el contenido pesa muy poco. Lo decimos tal cual.");

// ---------- 12. Del modelo al prototipo ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "DEL MODELO A LA APP", "11");
title(s, "2,6 veces más variedad, sin perder ante la base.", { fontSize: 30 });
s.addChart(pres.charts.BAR, [{ name: "Productos distintos", labels: ["Línea base", "Usuario–usuario k = 150", "Prototipo"], values: [76, 112, 288] }], {
  x: 0.6, y: 2.4, w: 6.6, h: 3.9, barDir: "bar", chartColors: ["B8B1A5", "6F6A62", RED], varyColors: true,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontFace: SANS, dataLabelFontSize: 14, dataLabelColor: INK, dataLabelFontBold: true,
  catAxisLabelFontFace: SANS, catAxisLabelFontSize: 13, catAxisLabelColor: INK, catAxisOrientation: "maxMin", catAxisLineShow: false,
  valAxisHidden: true, valGridLine: { style: "none" }, valAxisMinVal: 0, valAxisMaxVal: 340,
  showTitle: true, title: "Productos distintos recomendados (prueba)", titleFontFace: SANS, titleFontSize: 12, titleColor: "8A847A", showLegend: false, objectName: "grafico",
});
const R12 = [["0,119", "Precision@10 del prototipo · base 0,112 · Wilcoxon p = 0,002"], ["29,8 %", "de listas con el producto más repetido (antes 41,5 %)"], ["0", "recomendaciones repetidas del historial y 0 con fórmula médica"]];
R12.forEach(([n, l], i) => { txt(s, n, { x: 7.7, y: 2.45 + i * 1.3, w: 4.8, h: 0.6, fontFace: SERIF, fontSize: 30, bold: true, color: i === 0 ? COB : INK }); txt(s, l, { x: 7.7, y: 3.05 + i * 1.3, w: 4.8, h: 0.5, fontSize: 13, color: INK }); });
note(s, "Prototipo: usuario–usuario k = 30, τ = 2, descuento de popularidad n^0,2, máximo 2 productos por familia, sin fórmula médica y relleno ítem–ítem. Misma partición de prueba.");
cap(s, 11.6, 0.55, 1.1);
s.addNotes("Llevamos el modelo a la app con una configuración evaluada: recomienda 2,6 veces más productos distintos, sigue superando a la base y nunca repite algo del historial.");

// ---------- 13. Conclusiones y limitaciones ----------
s = pres.addSlide(); s.background = { color: CREAM };
kicker(s, "CONCLUSIONES", "12");
title(s, "Lo que aprendimos.");
const C13 = ["El filtrado colaborativo con ln(1 + q) supera a lo más vendido, con significancia y un efecto pequeño.", "Penalizar la popularidad da variedad pero cuesta precisión; la app usa un punto intermedio evaluado.", "El contenido sirve como respaldo explícito, no como mezcla, para los productos sin historial."];
C13.forEach((t, i) => { txt(s, String(i + 1), { x: 0.8, y: 2.35 + i * 1.15, w: 0.6, h: 0.8, fontFace: SERIF, fontSize: 40, bold: true, color: RED }); txt(s, t, { x: 1.5, y: 2.45 + i * 1.15, w: 5.6, h: 0.9, fontSize: 16, color: INK }); });
card(s, 7.8, 2.35, 4.75, 3.7, "!!tarjeta");
txt(s, "Limitaciones", { x: 8.15, y: 2.6, w: 4, h: 0.4, fontFace: SERIF, fontSize: 20, bold: true });
txt(s, [
  { text: "60 productos nuevos siguen fuera del alcance.", options: { bullet: true, breakLine: true } },
  { text: "La prueba incluye la pandemia de COVID-19.", options: { bullet: true, breakLine: true } },
  { text: "Un acierto offline no prueba causalidad: falta un A/B.", options: { bullet: true, breakLine: true } },
  { text: "Con más datos: ALS o BPR.", options: { bullet: true } },
], { x: 8.15, y: 3.15, w: 4.1, h: 2.7, fontSize: 14, color: INK, paraSpaceAfter: 8 });
cap(s, 11.6, 0.55, 1.1);
s.addNotes("Tres conclusiones y cuatro limitaciones honestas. El siguiente paso natural sería un experimento A/B con usuarios reales.");

// ---------- 14. Cierre ----------
s = pres.addSlide(); s.background = { path: A("bg_cierre.jpg") };
cap(s, 5.42, 3.1, 2.5);
txt(s, "De 496.375 compras a una recomendación que se explica sola.", { x: 1.67, y: 1.1, w: 10, h: 1.2, fontFace: SERIF, italic: true, fontSize: 32, color: CREAM, align: "center", objectName: "!!titulo" });
txt(s, "AHORA, LA APLICACIÓN EN VIVO", { x: 3.67, y: 5.75, w: 6, h: 0.35, fontSize: 12, bold: true, charSpacing: 6, color: "B8B2A7", align: "center", objectName: "!!kicker" });
s.addNotes("Gracias. Pasamos a la prueba con usuarios: buscar un producto y revisar las recomendaciones de un comprador.");

pres.writeFile({ fileName: "Procaps_resultados.pptx" }).then(f => console.log("ok", f));
