// Presentación Procaps: resultados del proyecto, rebranding y nueva plataforma (10 diapositivas, Morph)
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const A = f => `assets/${f}`;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";            // 13,333 × 7,5 in
pres.title = "Procaps — resultados, rebranding y nueva plataforma";
pres.author = "Andrés Felipe Beleño Mejía, Mauricio Serrano y Carlos Cadena";
pres.theme = { headFontFace: "Fraunces", bodyFontFace: "Inter" };

const CREAM = "F7F3EC", COB = "0B2A6B", RED = "C8442A", INK = "141414", STONE = "8A847A";
const SERIF = "Fraunces", SANS = "Inter";
const W = 13.333, H = 7.5;
const CAP_R = 785 / 521, SPH_R = 551 / 467;

const txt = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: SANS, color: COB, valign: "top", ...o });
const cap = (s, x, y, w, extra = {}) => s.addImage({ path: A("capsula_c.png"), x, y, w, h: w / CAP_R, objectName: "!!capsula", ...extra });
const kicker = (s, t, x, y, color = STONE) => txt(s, t, { x, y, w: 6, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color, objectName: "!!kicker" });
function logo(s, x, y, size, light, name = "!!logo") {
  const base = light ? CREAM : COB;
  txt(s, [
    { text: "Proc", options: { color: base } },
    { text: "ap", options: { color: RED, italic: true } },
    { text: "s", options: { color: base } },
  ], { x, y, w: size * 0.075, h: size / 60, fontFace: SERIF, fontSize: size, bold: true, align: "center", valign: "middle", objectName: name });
}

// ---------- 1. Portada cinematográfica ----------
let s = pres.addSlide();
s.background = { path: A("bg_portada.jpg") };
cap(s, 4.42, 0.55, 4.5);
logo(s, 3.67, 3.75, 80, true);
txt(s, "1977", { x: 5.67, y: 5.08, w: 2, h: 0.35, fontSize: 14, bold: true, charSpacing: 8, color: "C9D3EA", align: "center", objectName: "!!anio" });
txt(s, "Recomendar con datos. Cuidar con diseño.", { x: 3.17, y: 5.55, w: 7, h: 0.5, fontFace: SERIF, italic: true, fontSize: 22, color: CREAM, align: "center", objectName: "!!titulo" });
txt(s, "PROYECTO 4 · ESTADÍSTICA INDUSTRIAL · UNIVERSIDAD DEL MAGDALENA", { x: 2.67, y: 6.75, w: 8, h: 0.3, fontSize: 10, charSpacing: 3, color: "8E9BBF", align: "center", objectName: "!!pie" });
s.addNotes("Abrimos en silencio con la cápsula. Este proyecto convierte 496.375 compras reales de la tienda de colaboradores de Procaps en recomendaciones, y lo presentamos como lo haría la marca: con una identidad nueva y una tienda web.");

// ---------- 2. El legado ----------
s = pres.addSlide();
s.background = { color: CREAM };
s.addImage({ path: A("softgels_c.jpg"), x: 6.4, y: 0, w: 6.933, h: 7.5, objectName: "!!foto" });
cap(s, 0.8, 0.75, 1.5);
kicker(s, "EL LEGADO", 0.8, 2.15);
txt(s, "Barranquilla,\n1977.", { x: 0.8, y: 2.55, w: 5.4, h: 1.7, fontFace: SERIF, fontSize: 48, bold: true, objectName: "!!titulo" });
txt(s, "Casi cincuenta años encapsulando salud.", { x: 0.8, y: 4.35, w: 5.2, h: 1.0, fontFace: SERIF, italic: true, fontSize: 26, color: RED, objectName: "!!sub" });
txt(s, "Pionera en cápsulas blandas de gelatina en Colombia.", { x: 0.8, y: 5.6, w: 5.0, h: 0.6, fontSize: 15, color: STONE, objectName: "!!apoyo" });
s.addNotes("Procaps nació en Barranquilla en 1977 y se hizo conocida por sus cápsulas blandas de gelatina. Casi cincuenta años después, la pregunta es cómo se ve esa herencia en una pantalla.");

// ---------- 3. El reto digital ----------
s = pres.addSlide();
s.background = { color: CREAM };
s.addImage({ path: A("dispersion_blur_c.jpg"), x: 0, y: 3.9, w: W, h: 3.6, objectName: "!!foto" });
s.addImage({ path: A("dispersion_c.jpg"), x: 0, y: 3.9, w: W, h: 3.6, objectName: "nitida" });
cap(s, 11.2, 0.7, 1.4);
kicker(s, "EL RETO DIGITAL", 0.8, 0.85);
txt(s, "496.375 compras.", { x: 0.8, y: 1.25, w: 10, h: 1.3, fontFace: SERIF, fontSize: 80, bold: true, objectName: "!!titulo" });
txt(s, [{ text: "Ninguna recomendación. " }, { text: "Hasta ahora.", options: { color: RED, italic: true } }], { x: 0.8, y: 2.55, w: 10, h: 0.7, fontFace: SERIF, fontSize: 30, objectName: "!!sub" });
txt(s, "5.888 colaboradores · 732 productos · 2013–2022", { x: 0.8, y: 3.35, w: 8, h: 0.4, fontSize: 15, color: STONE, objectName: "!!apoyo" });
s.addNotes("La tienda tenía datos de sobra y ninguna forma de usarlos. Cada esfera es una compra: el reto era ordenarlas para que cada colaborador viera lo que de verdad le sirve.");

// ---------- 4. La nueva identidad (logo reveal) ----------
s = pres.addSlide();
s.background = { color: "E9E4D9" };
cap(s, 4.92, 2.4, 3.5);   // la cápsula llega al centro, donde empieza el video
s.addMedia({ type: "video", path: A("logo_reveal.mp4"), cover: "data:image/png;base64," + fs.readFileSync(A("logo_poster.png")).toString("base64"), x: 0, y: 0, w: W, h: H, objectName: "logoReveal" });
txt(s, [{ text: "La cápsula dual. ", options: { bold: true } }, { text: "Ciencia en cobalto, cuidado en bermellón." }], { x: 0.8, y: 6.55, w: 9, h: 0.45, fontFace: SERIF, fontSize: 20, objectName: "!!titulo" });
s.addNotes("Nuestro logo reveal: la cápsula se abre, suelta sus gránulos y se convierte en el isotipo. «Proc» en serif cobalto aporta el rigor; «ap» en cursiva bermellón, la parte humana. Farmacia desde 1977.");

// ---------- 5. Sistema visual y color ----------
s = pres.addSlide();
s.background = { color: CREAM };
kicker(s, "SISTEMA VISUAL", 0.8, 0.85);
txt(s, "Tres colores, una sola voz.", { x: 0.8, y: 1.25, w: 5.6, h: 1.6, fontFace: SERIF, fontSize: 46, bold: true, objectName: "!!titulo" });
txt(s, "Calma, rigor y calidez.", { x: 0.8, y: 2.95, w: 5.4, h: 0.6, fontFace: SERIF, italic: true, fontSize: 24, color: RED, objectName: "!!sub" });
txt(s, [{ text: "Aa  ", options: { fontFace: SERIF, fontSize: 30, bold: true } }, { text: "Fraunces · títulos", options: { fontSize: 13, color: STONE } }], { x: 0.8, y: 4.4, w: 5, h: 0.6, valign: "middle" });
txt(s, [{ text: "Aa  ", options: { fontFace: SANS, fontSize: 30, bold: true } }, { text: "Inter · textos de apoyo", options: { fontSize: 13, color: STONE } }], { x: 0.8, y: 5.1, w: 5, h: 0.6, valign: "middle" });
cap(s, 8.25, 0.75, 2.6);
const sw = [["esfera_crema", "Crema clínico", "#F7F3EC"], ["esfera_cobalto", "Cobalto", "#0B2A6B"], ["esfera_bermellon", "Bermellón", "#C8442A"]];
sw.forEach(([f, n, hex], i) => {
  const x = 6.9 + i * 2.05;
  s.addImage({ path: A(f + "_c.png"), x, y: 3.1, w: 1.75, h: 1.75 / SPH_R, objectName: `!!esfera${i + 1}` });
  txt(s, n, { x, y: 4.85, w: 1.75, h: 0.35, fontSize: 14, bold: true, align: "center", objectName: `!!rot${i + 1}` });
  txt(s, hex, { x, y: 5.2, w: 1.75, h: 0.3, fontSize: 12, color: STONE, align: "center", objectName: `!!hex${i + 1}` });
});
s.addNotes("La paleta sale del logo: crema clínico para respirar, cobalto para el rigor y un solo acento bermellón por lámina. Fraunces para los títulos e Inter para los datos.");

// ---------- 6. Concepto web (UI/UX) ----------
s = pres.addSlide();
s.background = { color: CREAM };
kicker(s, "CONCEPTO WEB", 0.8, 0.85);
txt(s, "Busca por nombre. Entiende cada sugerencia.", { x: 0.8, y: 1.25, w: 5.3, h: 2.2, fontFace: SERIF, fontSize: 40, bold: true, objectName: "!!titulo" });
txt(s, "Sin instrucciones.", { x: 0.8, y: 3.5, w: 5, h: 0.5, fontFace: SERIF, italic: true, fontSize: 22, color: COB, objectName: "!!sub" });
txt(s, "«86 personas que compraron Metformina 850 mg también compraron este.»", { x: 0.8, y: 4.5, w: 5.0, h: 1.3, fontFace: SERIF, italic: true, fontSize: 20, color: RED, objectName: "!!apoyo" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.45, y: 1.65, w: 6.3, h: 4.15, rectRadius: 0.18, fill: { color: "FFFFFF" }, line: { color: "E6E0D4", width: 0.75 }, shadow: { type: "outer", color: "0B2A6B", opacity: 0.18, blur: 24, offset: 8, angle: 90 }, objectName: "!!pantalla" });
s.addImage({ path: A("web_recs_c.png"), x: 6.6, y: 1.8, w: 6.0, h: 6.0 * 1040 / 1660, objectName: "captura" });
cap(s, 11.6, 0.45, 1.25);
s.addNotes("La tienda se usa como cualquier droguería en línea: se busca por nombre y cada sugerencia explica por qué aparece, con el número real de compradores que lo llevaron juntos.");

// ---------- 7. Mockup hero ----------
s = pres.addSlide();
s.background = { color: CREAM };
kicker(s, "LA PRIMERA IMPRESIÓN", 0.8, 0.85);
txt(s, "La primera impresión", { x: 0.8, y: 1.25, w: 4.3, h: 1.6, fontFace: SERIF, fontSize: 40, bold: true, objectName: "!!titulo" });
txt(s, "es una cápsula que se abre.", { x: 0.8, y: 2.85, w: 4.2, h: 1.0, fontFace: SERIF, italic: true, fontSize: 24, color: RED, objectName: "!!sub" });
txt(s, "Portada tipo droguería, buscador por categoría y el logo reveal al entrar.", { x: 0.8, y: 4.15, w: 4.0, h: 1.0, fontSize: 15, color: STONE, objectName: "!!apoyo" });
s.addImage({ path: A("mock_laptop_c.png"), x: 5.0, y: 1.05, w: 8.0, h: 8.0 / (1586 / 1027), objectName: "!!pantalla" });
cap(s, 4.55, 5.25, 1.6);
s.addNotes("Al abrir la app, la cápsula del logo se abre y aparece la tienda: buscador con categorías, servicios y banners. Todo lo que ven es la aplicación real, no una maqueta.");

// ---------- 8. Experiencia móvil ----------
s = pres.addSlide();
s.background = { color: CREAM };
kicker(s, "EXPERIENCIA MÓVIL", 0.8, 0.85);
txt(s, "Del escritorio al bolsillo.", { x: 0.8, y: 1.25, w: 4.6, h: 1.6, fontFace: SERIF, fontSize: 40, bold: true, objectName: "!!titulo" });
txt(s, "732 productos, cada uno con imagen y explicación.", { x: 0.8, y: 2.95, w: 4.4, h: 1.1, fontFace: SERIF, italic: true, fontSize: 22, color: COB, objectName: "!!sub" });
txt(s, "Portada, ficha con 10 sugerencias y Proby, el asistente que orienta y no reemplaza al médico.", { x: 0.8, y: 4.35, w: 4.3, h: 1.2, fontSize: 15, color: STONE, objectName: "!!apoyo" });
s.addImage({ path: A("mock_phones_c.png"), x: 5.85, y: 0.35, w: 6.9, h: 6.9 / (1156 / 1072), objectName: "!!pantalla" });
cap(s, 11.85, 6.1, 1.1);
s.addNotes("En el celular la experiencia es la misma: portada, ficha del producto con sus diez sugerencias y Proby, que pide fórmula médica cuando corresponde y deriva a urgencias ante signos de alarma.");

// ---------- 9. Impacto y métricas ----------
s = pres.addSlide();
s.background = { color: CREAM };
kicker(s, "IMPACTO", 0.8, 0.85);
txt(s, "Lo que medimos", { x: 0.8, y: 1.25, w: 8, h: 0.9, fontFace: SERIF, fontSize: 40, bold: true, objectName: "!!titulo" });
const M = [["0,8 s", "para cargar la tienda", COB], ["732", "de 732 productos con imagen y explicación", COB], ["66 %", "compró algo que le sugeriríamos", RED]];
M.forEach(([n, l, c], i) => {
  const x = 0.8 + i * 4.1;
  s.addImage({ path: A(["esfera_crema", "esfera_cobalto", "esfera_bermellon"][i] + "_c.png"), x, y: 2.55, w: 0.95, h: 0.95 / SPH_R, objectName: `!!esfera${i + 1}` });
  txt(s, n, { x, y: 3.55, w: 3.8, h: 1.2, fontFace: SERIF, fontSize: 60, bold: true, color: c, objectName: `!!rot${i + 1}` });
  txt(s, l, { x, y: 4.8, w: 3.5, h: 0.7, fontSize: 16, color: INK, objectName: `!!hex${i + 1}` });
});
txt(s, "Prueba temporal 2021–2022 con 2.533 compradores. Recomendar solo los más vendidos acierta el 63 %.", { x: 0.8, y: 6.45, w: 11.5, h: 0.4, fontSize: 12, color: STONE, objectName: "!!apoyo" });
cap(s, 11.45, 0.7, 1.2);
s.addNotes("Tres cifras reales. La tienda carga en 0,8 segundos; los 732 productos tienen imagen fiel y explicación; y en la prueba temporal, el 66 % de los compradores compró después algo que el sistema le habría sugerido, frente al 63 % de recomendar solo lo más vendido. La diferencia es pequeña pero estadísticamente significativa.");

// ---------- 10. Cierre ----------
s = pres.addSlide();
s.background = { path: A("bg_cierre.jpg") };
cap(s, 5.17, 2.95, 3.0);
txt(s, "La salud que entiende a quien la compra.", { x: 1.67, y: 1.05, w: 10, h: 0.9, fontFace: SERIF, italic: true, fontSize: 34, color: CREAM, align: "center", objectName: "!!titulo" });
logo(s, 4.67, 5.35, 54, true);
txt(s, "DESDE 1977", { x: 5.67, y: 6.3, w: 2, h: 0.3, fontSize: 11, bold: true, charSpacing: 8, color: "B8B2A7", align: "center", objectName: "!!anio" });
s.addNotes("Cerramos con la idea central: una farmacia que entiende a quien compra. Gracias; ahora les mostramos la aplicación funcionando.");

pres.writeFile({ fileName: "Procaps_presentacion.pptx" }).then(f => console.log("ok", f));
