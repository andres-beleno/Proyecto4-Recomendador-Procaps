/* =====================================================================
   Tienda — inicio tipo droguería virtual sobre los datos del proyecto.
   Usa: window.ESTANTERIA (datos, ficha, compradores) y window.PROBY (pedido, conocimiento de producto).
   ===================================================================== */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = n => Number(n).toLocaleString("es-CO");
const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const setHash = h => { try { history.replaceState(null, "", h); } catch (_) {} };
let E, P, D, PB, INFO, IMG, MASC;

const IC = {
  pill:'<path d="M10.2 20.3a5.5 5.5 0 0 1-7.8-7.8l7.4-7.4a5.5 5.5 0 0 1 7.8 7.8z"/><path d="M6.1 8.8l9.1 9.1"/>',
  thermo:'<path d="M14 14.8V4.5a2.5 2.5 0 0 0-5 0v10.3a4.5 4.5 0 1 0 5 0z"/><path d="M11.5 9v8"/>',
  nose:'<path d="M12 3c-1 4-4 7-4 11a4 4 0 0 0 8 0c0-4-3-7-4-11z"/><path d="M5 9c-1.5 1-2 2.5-2 4M19 9c1.5 1 2 2.5 2 4"/>',
  stomach:'<path d="M9 3v4c0 2-3 2.5-4 5.5S5.5 20 11 20s9-3 9-7-3-5-6-4-3-2-3-6"/>',
  vitamin:'<rect x="7" y="8" width="10" height="13" rx="2.5"/><path d="M8.5 5h7v3h-7zM12 12v5M9.5 14.5h5"/>',
  leaf:'<path d="M20 4C9 4 4 9.5 4 16c0 1.5.3 2.8.8 4C6 14 10 10 15 8 10 11 7.5 14.5 6.5 19.5 14 20 20 14 20 4z"/>',
  baby:'<path d="M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z"/><path d="M7 12h10M7 16h10"/>',
  heart:'<path d="M12 20s-7.5-4.6-9-9.5C2 7 4.5 4 7.5 4c2 0 3.5 1.2 4.5 2.6C13 5.2 14.5 4 16.5 4 19.5 4 22 7 21 10.5 19.5 15.4 12 20 12 20z"/><path d="M5 12h4l1.5-3 2.5 6 1.5-3H19"/>',
  woman:'<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  device:'<rect x="4" y="3" width="16" height="18" rx="3"/><rect x="7" y="6" width="10" height="6" rx="1"/><circle cx="12" cy="16.5" r="2"/>',
  paw:'<circle cx="7" cy="9" r="2"/><circle cx="17" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><path d="M12 11c-3 0-6 4-6 6.5S8 21 12 19.5 18 20 18 17.5 15 11 12 11z"/>',
  rx:'<path d="M6 20V4h6a4 4 0 0 1 0 8H6M11 12l8 8M19 12l-8 8"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
/* iconos duotono (relleno suave + trazo) para la portada */
const DUO = {
  caps:'<g transform="rotate(-40 24 24)"><rect x="6" y="16" width="36" height="16" rx="8" class="f"/><path d="M24 16h10a8 8 0 0 1 0 16H24z" class="a"/><rect x="6" y="16" width="36" height="16" rx="8" class="s"/></g><circle cx="38" cy="38" r="2.2" class="a"/><circle cx="33" cy="42" r="1.6" class="a"/>',
  leaf:'<path d="M40 8C22 8 10 17 10 30c0 3 .7 5.6 1.8 8C20 37 37 30 40 8z" class="f"/><path d="M40 8C22 8 10 17 10 30c0 3 .7 5.6 1.8 8C20 37 37 30 40 8z" class="s"/><path d="M8 42c6-10 14-17 24-22" class="s"/><circle cx="36" cy="36" r="6" class="a"/><path d="M36 33v6M33 36h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  data:'<rect x="7" y="9" width="34" height="28" rx="7" class="f"/><path d="M14 30l7-8 6 5 8-10" class="s"/><circle cx="35" cy="17" r="3" class="a"/><circle cx="21" cy="22" r="2.4" class="a"/><path d="M16 42h16" class="s"/><rect x="7" y="9" width="34" height="28" rx="7" class="s"/>',
  chat:'<path d="M8 12a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H20l-9 7v-7.5A6 6 0 0 1 8 25z" class="f"/><path d="M8 12a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H20l-9 7v-7.5A6 6 0 0 1 8 25z" class="s"/><path d="M24 24.5s-6-3.6-6-7.4a3.2 3.2 0 0 1 6-1.5 3.2 3.2 0 0 1 6 1.5c0 3.8-6 7.4-6 7.4z" class="a"/>',
  truck:'<rect x="5" y="13" width="24" height="18" rx="3" class="f"/><path d="M29 18h7l6 7v6H29z" class="f"/><rect x="5" y="13" width="24" height="18" rx="3" class="s"/><path d="M29 18h7l6 7v6H29z" class="s"/><circle cx="14" cy="34" r="4" class="a"/><circle cx="35" cy="34" r="4" class="a"/>',
  shield:'<path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z" class="f"/><path d="M24 5l15 6v11c0 10-6.5 17-15 21C15.5 39 9 32 9 22V11z" class="s"/><path d="M17 24l5 5 9-10" class="s" stroke-width="3"/>'
};
const duo = (k, c1, c2) => `<svg viewBox="0 0 48 48" aria-hidden="true" style="--c1:${c1};--c2:${c2}">${DUO[k]}</svg>`;
const ARR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const CATS = [
  {id:"dolor", label:"Dolor y fiebre", icon:"thermo", c:["dolor","fiebre","dolor_muscular","migrana","dolor_rx"]},
  {id:"respiratorio", label:"Gripa, tos y alergia", icon:"nose", c:["gripa","gripa_apoyo","tos","alergia","alergia_rx"]},
  {id:"digestivo", label:"Digestivo", icon:"stomach", c:["acidez","gases","colon","estrenimiento","diarrea","parasitos","digestion"]},
  {id:"vitaminas", label:"Vitaminas y suplementos", icon:"vitamin", c:["vitaminas","cansancio","defensas","omega","memoria","huesos","antioxidante","articulaciones","nutricion"]},
  {id:"piel", label:"Piel y cabello", icon:"leaf", c:["piel","piel_seca","hongos_piel","cabello"]},
  {id:"bebe", label:"Bebé y mamá", icon:"baby", c:["bebe_formula","embarazo_vitaminas","panalitis"], kids:1},
  {id:"diabetes", label:"Diabetes y corazón", icon:"heart", c:["diabetes_insumos","diabetes_nutricion","diabetes_apoyo","diabetes_rx","colesterol_rx","presion","presion_rx"]},
  {id:"mujer", label:"Salud femenina", icon:"woman", c:["vaginal_hongos","vaginal_rx","anticoncepcion","anticoncepcion_emergencia","intima"]},
  {id:"ojos", label:"Ojos", icon:"eye", c:["ojo_seco","alergia_ojos"]},
  {id:"equipos", label:"Equipos y cuidado", icon:"device", c:["tapabocas","medicion","acaros","presion"]},
  {id:"mascotas", label:"Mascotas", icon:"paw", c:["mascotas"]},
  {id:"formula", label:"Con fórmula médica", icon:"rx", rx:1},
  {id:"promos", label:"Promociones", icon:"tag", promo:1, hot:1}
];
const SEEDS = [["300001925","Para el cuidado de la diabetes"],["300001535","Para los hongos de la piel"],["300000738","Para el dolor y la fiebre"],["300000712","Para la memoria y el bienestar"]];

/* ---------- utilidades ---------- */
const pop = i => P[i].b || 0;
const isDulce = i => INFO[i].k && INFO[i].k.t === "dulce";
const inCat = (i, cat) => {
  const I = INFO[i];
  if (cat.rx) return I.rx;
  if (cat.promo) return I.promo && !I.rx && !I.vet && !isDulce(i);
  if (!I.k || !I.k.c) return cat.kids && I.k && I.k.e === "n";
  return I.k.c.some(c => cat.c.includes(c)) || (cat.kids && I.k.e === "n");
};
function distinctFam(list, n){
  const seen = new Set(), out = [];
  for (const i of list){ if (seen.has(INFO[i].fam)) continue; seen.add(INFO[i].fam); out.push(i); if (out.length === n) break; }
  return out;
}
const byPop = (a, b) => pop(b) - pop(a);
const ALL = () => P.map((_, i) => i);
function photo(i){ const s = IMG[P[i].c]; return s ? `<img src="${s}" alt="" loading="lazy">` : E.svgOf(i, "art"); }
function card(i, o = {}){
  const p = P[i], I = INFO[i];
  const bd = [];
  if (o.rank) bd.push(`<span class="best">#${o.rank} más vendido</span>`);
  if (I.promo) bd.push(`<span class="pro">Promoción</span>`);
  if (I.rx) bd.push(`<span class="rx">℞ Fórmula médica</span>`);
  if (I.vet) bd.push(`<span class="vet">Uso veterinario</span>`);
  const forma = (E.FORM[p.f] || E.FORM.otro).label;
  const inCart = PB.st.bolsa.has(i);
  return `<article class="pcard" data-i="${i}" tabindex="0" aria-label="${esc(p.n)}">
    ${bd.length ? `<div class="bdg">${bd.join("")}</div>` : ""}
    <div class="ph">${photo(i)}</div>
    <span class="br">Procaps · ${esc(forma)}</span>
    <span class="nm">${esc(p.n)}</span><span class="pp">${esc(p.p || forma)}</span>
    <span class="soc"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.5"/><path d="M3 19c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M14.5 14.6c2.8-.6 5.6.8 6.5 4.4"/></svg>${p.b ? `${fmt(p.b)} compradores` : "Nuevo"}</span>
    ${p.pr ? `<span class="pr">$ ${fmt(p.pr)}</span>` : `<span class="soc"><small>Código ${p.c}</small></span>`}
    ${o.why ? `<span class="why">${o.why}</span>` : ""}
    <button class="add${I.rx ? " rx" : ""}${inCart ? " done" : ""}" data-add="${i}" type="button"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.5l2.2 10.5h10.6L21 7H6.4"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg></i>${inCart ? "✓ En tu pedido" : I.rx ? "Agregar · con fórmula" : "Agregar al pedido"}</button>
  </article>`;
}
function row(list, o = {}){
  return `<div class="rowwrap"><button class="rnav p" type="button" aria-label="Anteriores"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button>
    <div class="row">${list.map((i, k) => card(i, {rank: o.rank ? k + 1 : 0, why: o.why ? o.why(i, k) : ""})).join("")}</div>
    <button class="rnav n" type="button" aria-label="Siguientes"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button></div>`;
}
const title = (h, p, more) => `<div class="h-title"><h2>${h}</h2>${p ? `<p>${p}</p>` : ""}${more ? `<button type="button" data-go="${more}">Ver todos</button>` : ""}</div>`;

/* ---------- vistas ---------- */
let view = "home", slideT = null, slideK = 0;
const host = () => $("#homeView");
function showHome(push = true){
  view = "home"; document.body.classList.add("home"); stopShelf(false);
  const best = distinctFam(ALL().filter(i => !INFO[i].rx && !INFO[i].vet && !isDulce(i)).sort(byPop), 12);
  const promos = distinctFam(ALL().filter(i => inCat(i, CATS[12])).sort(byPop), 10);
  const kids = distinctFam(ALL().filter(i => INFO[i].k && INFO[i].k.e === "n" && !INFO[i].rx).sort(byPop), 10);
  const vit = distinctFam(ALL().filter(i => inCat(i, CATS[3]) && !INFO[i].rx).sort(byPop), 10);
  const dia = distinctFam(ALL().filter(i => inCat(i, CATS[6]) && !INFO[i].rx).sort(byPop), 10);
  const ph = c => { const i = P.findIndex(p => p.c === c); return i >= 0 && IMG[c] ? `<span><img src="${IMG[c]}" alt=""></span>` : ""; };
  const used = new Set();
  const topImg = (cat, n) => { const L = distinctFam(ALL().filter(i => inCat(i, cat) && !INFO[i].rx && !INFO[i].vet && IMG[P[i].c] && !used.has(INFO[i].fam)).sort(byPop), n); L.forEach(i => used.add(INFO[i].fam)); return L; };
  const pic = i => `<img src="${IMG[P[i].c]}" alt="${esc(P[i].n)}" loading="lazy">`;
  const catBy = id => CATS.find(c => c.id === id);
  const BAN = [
    {cat:"dolor", k:"Todo en un lugar", h:"Tu botiquín de venta libre", bg:"#DCE8F4", ac:"#1F3A7A"},
    {cat:"vitaminas", k:"Bienestar diario", h:"Naturalmente bien", bg:"#FBE3EC", ac:"#C2185B"},
    {cat:"piel", k:"Cuidado personal", h:"Piel sana y protegida", bg:"#E2F3DB", ac:"#2E7D32"},
    {cat:"diabetes", k:"Control en casa", h:"Diabetes bajo control", bg:"#FFF4C7", ac:"#A16207"}
  ];
  const CIRC = ["dolor","respiratorio","digestivo","vitaminas","piel","bebe","diabetes","mujer","ojos","equipos","mascotas","promos"];
  const CBG = ["#FFF1E6","#E8F4FD","#FFF8DB","#E9F9EF","#FCEFF5","#EEF0FF","#FFEDEA","#F4ECFF","#E6FAFA","#EEF2F6","#FFF3E0","#FFF6D6"];
  const circPic = c => { const L = c.id === "mascotas" ? ALL().filter(i => INFO[i].vet && IMG[P[i].c]).sort(byPop) : c.id === "promos" ? ALL().filter(i => inCat(i, c) && IMG[P[i].c] && !used.has(INFO[i].fam)).sort(byPop) : topImg(c, 1); if (L[0] != null) used.add(INFO[L[0]].fam); return L[0]; };
  const heroPics = [...topImg(catBy("vitaminas"), 2), ...topImg(catBy("dolor"), 1), ...topImg(catBy("diabetes"), 1)];
  host().innerHTML = `<section class="lhero" aria-label="Bienvenida">
      <div class="lh-deco" aria-hidden="true">
        <svg class="lh-blister" viewBox="0 0 220 150"><rect x="6" y="6" width="208" height="138" rx="18" fill="#EAF2F8" stroke="#C9D9E6" stroke-width="3"/>${[0,1,2,3].map(c => [0,1].map(r => `<g transform="translate(${36 + c*48} ${48 + r*54}) rotate(-35)"><rect x="-18" y="-9" width="36" height="18" rx="9" fill="#fff"/><path d="M0 -9h9a9 9 0 0 1 0 18H0z" fill="#1F3A7A"/><rect x="-18" y="-9" width="36" height="18" rx="9" fill="none" stroke="#B8C6D3" stroke-width="1.5"/></g>`).join("")).join("")}</svg>
        <svg class="lh-cap1" viewBox="0 0 64 28"><path d="M32 2H15A12 12 0 0 0 15 26h17z" fill="#fff"/><path d="M31 2h18a12 12 0 0 1 0 24H31z" fill="#1F3A7A"/><path d="M8 9c3-3 9-3.6 14-3.6" stroke="#E6EEF6" stroke-width="2" stroke-linecap="round" fill="none"/></svg>
        <svg class="lh-cap2" viewBox="0 0 64 28"><path d="M32 2H15A12 12 0 0 0 15 26h17z" fill="#fff"/><path d="M31 2h18a12 12 0 0 1 0 24H31z" fill="#C2412D"/></svg>
        <svg class="lh-tab" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#fff" stroke="#D5E1EC" stroke-width="2"/><path d="M8 20h24" stroke="#D5E1EC" stroke-width="2.5"/></svg>
        <svg class="lh-tab t2" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#FFD9A8"/><circle cx="14" cy="14" r="5" fill="#fff" opacity=".55"/></svg>
        <div class="lh-prods">${heroPics.map((i, k) => `<span class="p${k}">${pic(i)}</span>`).join("")}</div>
      </div>
      <div class="lh-in">
        <span class="lh-kick">Tienda de colaboradores Procaps</span>
        <h1>Tu salud, con las recomendaciones <em>de quienes compran como tú</em></h1>
        <form class="lh-search" id="lhSearch" role="search">
          <select id="lhCat" aria-label="Categoría"><option value="">Todas las categorías</option>${CATS.filter(c => !c.rx).map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select>
          <input id="lhQ" type="search" placeholder="Busca por nombre: Dolofen, vitamina E, omega 3…" aria-label="Buscar producto por nombre" autocomplete="off">
          <button type="submit" aria-label="Buscar"><svg viewBox="0 0 18 18"><circle cx="7.5" cy="7.5" r="6"/><path d="M12 12l5 5"/></svg></button>
        </form>
        <div class="lh-btns"><button class="b-dark" type="button" data-go="categoria-masvendidos">Ver más vendidos</button><button class="b-light" type="button" data-proby=""><img src="${MASC.avatar || ""}" alt="">Habla con Proby</button></div>
      </div>
    </section>
    <div class="hv-wrap">
    <section class="feats">
      ${[["caps","#DCE8F4","#1F3A7A","Medicamentos","Venta libre y con fórmula médica, siempre con su advertencia ℞."],
         ["leaf","#E2F3DB","#2E7D32","Bienestar","Vitaminas, suplementos y cuidado personal para toda la familia."],
         ["data","#FFF1E0","#E8590C","Recomendaciones","Aprendidas de 496.375 compras reales de los colaboradores."],
         ["chat","#FBE3EC","#C2412D","Proby te orienta","Pregúntale por síntoma o por nombre; no reemplaza al médico."]]
        .map(([k, c1, c2, h, t]) => `<div class="feat"><span class="fi">${duo(k, c1, c2)}</span><div><h4>${h}</h4><p>${t}</p></div></div>`).join("")}
    </section>
    <section class="banners">${BAN.map(b => { const c = catBy(b.cat), L = topImg(c, 2);
      return `<button class="ban" type="button" data-go="categoria-${b.cat}" style="--bg:${b.bg};--ac:${b.ac}"><span class="bk">${b.k}</span><b>${b.h}</b><span class="bgo"><i>${ARR}</i>Comprar ahora</span><span class="bimg">${L.map(pic).join("")}</span></button>`; }).join("")}</section>
    <section class="h-sec cats2"><div class="h-title"><span class="kk">Nuestras categorías</span><h2>Categorías populares</h2></div>
      <div class="rowwrap"><button class="rnav p" type="button" aria-label="Anteriores"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button>
      <div class="row crow">${CIRC.map((id, k) => { const c = catBy(id), i = circPic(c);
        return `<button class="ccat${c.hot ? " hot" : ""}" type="button" data-go="categoria-${id}" style="--cb:${CBG[k]}"><span class="cimg">${i != null ? pic(i) : ico(c.icon)}<em>${ico(c.icon)}</em></span><b>${esc(c.label)}</b></button>`; }).join("")}</div>
      <button class="rnav n" type="button" aria-label="Siguientes"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button></div></section>
    <section class="h-sec"><div class="h-title"><span class="kk">Lo más comprado</span><h2>${fmt(P.length)} productos, recomendados con datos</h2><p>Los más comprados en la tienda de colaboradores, de venta libre.</p><button type="button" data-go="categoria-masvendidos">Ver todos</button></div>${row(best, {rank: 1})}</section>
    <section class="h-sec"><div class="tabs" role="tablist">
        <button role="tab" type="button" aria-selected="true" data-tab="0">Aprovecha las promociones</button>
        <button role="tab" type="button" aria-selected="false" data-tab="1">Vitaminas</button>
        <button role="tab" type="button" aria-selected="false" data-tab="2">Para los niños</button>
        <button role="tab" type="button" aria-selected="false" data-tab="3">Diabetes y corazón</button></div>
      <div id="tabBody">${row(promos)}</div></section>
    <section class="pband"><img src="${MASC.cuerpo || ""}" alt=""><div><h3>¿No sabes qué llevar? Pregúntale a Proby</h3>
      <p>Escríbele «algo para la acidez» o «vitaminas para mi hijo»: te hace una o dos preguntas y te muestra hasta tres opciones. No reemplaza al médico.</p></div>
      <button class="cta" type="button" data-proby="">Abrir el chat</button></section>
    <section class="h-sec" id="paraTi">${title("Recomendado para ti", "Elige un perfil de comprador o escribe un código: te mostramos lo que llevan los ${D.metodo.k} compradores con hábitos más parecidos (modelo usuario–usuario).")}
      <div class="forme" id="fyChips">${(D.perfiles || []).map(pf => `<button class="pchip" type="button" data-buyer="${esc(pf.colaborador)}">${esc(pf.etiqueta)}</button>`).join("")}
        <input id="fyCode" inputmode="numeric" placeholder="Código de comprador" aria-label="Código de comprador"><button class="pchip" type="button" data-buyer="rand">Al azar</button></div>
      <div id="fyBody"></div></section>
    <section class="h-sec">${title("Se compran juntos", "Lo que más se lleva junto con estos productos, según el recomendador ítem–ítem.")}
      <div class="combos">${SEEDS.map(([c, lab]) => combo(c, lab)).join("")}</div></section>
    <section class="stats"><div><b>${fmt(P.length)}</b><span>productos en el catálogo</span></div><div><b>${fmt(D.metodo.n_compradores)}</b><span>colaboradores compradores (2013–2022)</span></div>
      <div><b>${Math.round(D.metodo.hit_rate10 * 100)} %</b><span>compró después algo que le habríamos sugerido</span></div><div><b>${Math.round(D.metodo.hit_rate10_base * 100)} %</b><span>si solo mostráramos los 10 más vendidos</span></div></section>
  </div>${footer()}`;
  const tabsData = [promos, vit, kids, dia];
  host().querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
    host().querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-selected", String(x === b)));
    $("#tabBody").innerHTML = row(tabsData[+b.dataset.tab]);
  });
  const first = (D.perfiles || [])[0]; if (first) forYou(String(first.colaborador));
  const f = $("#lhSearch"); if (f) f.onsubmit = e => { e.preventDefault(); const q = $("#lhQ").value.trim(), c = $("#lhCat").value;
    if (q) return showList("q", q); if (c) return showList("cat", c); showList("cat", "masvendidos"); };
  host().scrollTop = 0;
  setActive("inicio");
  if (push) setHash("#inicio");
}
function combo(code, lab){
  const i = P.findIndex(p => p.c === code); if (i < 0) return "";
  const recs = (D.recsProducto[i] || []).filter(([j]) => !INFO[j].rx && !INFO[j].vet && !isDulce(j) && INFO[j].fam !== INFO[i].fam).slice(0, 2);
  const it = (j, extra) => `<div class="it" data-open="${j}"><span class="ph">${photo(j)}</span><span><b>${esc(P[j].n)}</b><small>${esc(P[j].p || "")}${extra ? " · " + extra : ""}</small></span></div>`;
  return `<div class="combo"><h4>${esc(lab)}</h4>${it(i)}${recs.map(([j, com]) => `<span class="plus">+</span>${it(j, fmt(com) + " lo compraron junto")}`).join("")}
    <button class="add" type="button" data-addall="${[i, ...recs.map(r => r[0])].join(",")}">Agregar los ${recs.length + 1} al pedido</button></div>`;
}
function forYou(code){
  let k = code === "rand" ? null : E.D.compradores.codigos.findIndex(c => String(c) === code);
  if (code === "rand"){ const C = D.compradores; do { k = Math.floor(Math.random() * C.codigos.length); } while ((C.recs[k] || []).length < 6); }
  const body = $("#fyBody"); if (!body) return;
  document.querySelectorAll("#fyChips .pchip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.buyer === code)));
  if (k == null || k < 0){ body.innerHTML = `<div class="empty">No encontramos el comprador «${esc(code)}». Revisa el código o prueba con un perfil.</div>`; return; }
  const C = D.compradores, recs = (C.recs[k] || []).filter(([j]) => !INFO[j].vet && !isDulce(j));
  if (!recs.length){ body.innerHTML = `<div class="empty">Este comprador tiene muy pocas compras para encontrar compradores parecidos.</div>`; return; }
  const kk = D.metodo.k;
  body.innerHTML = `<p class="h-title" style="margin-bottom:12px"><span style="font:700 14px/1.4 var(--sans);color:var(--muted)">Comprador <b style="color:var(--ink)">${C.codigos[k]}</b> · ${fmt((C.historial[k] || []).length)} productos comprados entre ${C.desde[k]} y ${C.hasta[k]} · <button type="button" data-openbuyer="${k}" style="color:var(--cobalt);font-weight:800;text-decoration:underline">ver su historial</button></span></p>` +
    `<div class="rowwrap"><div class="row">${recs.map(([j, sop, because]) => card(j, {why: sop > 0 ? `Lo llevan <b>${sop} de sus ${kk}</b> compradores más parecidos · combina con <b>${esc(P[because].n)}</b>` : `Quienes compran <b>${esc(P[because].n)}</b> (ya lo compró) también llevan este`})).join("")}</div></div>`;
}
function footer(){
  return `<footer class="hfoot"><div class="in">
    <div><a class="t-logo" href="#inicio"><span class="pill">${$("#tLogo .pill").innerHTML}</span><span><b>Procaps</b><small>Tienda de colaboradores</small></span></a>
      <p style="margin-top:14px">Prototipo académico de un sistema de recomendación con las compras reales de la tienda de colaboradores (2013–2022). Proyecto 4 · Estadística Industrial · Universidad del Magdalena.</p></div>
    <div><h5>Categorías</h5><ul>${CATS.slice(0, 6).map(c => `<li><button type="button" data-go="categoria-${c.id}">${esc(c.label)}</button></li>`).join("")}</ul></div>
    <div><h5>Explora</h5><ul><li><button type="button" data-go="estanteria">Estantería 3D</button></li><li><button type="button" data-nav="buyer">Compradores</button></li>
      <li><button type="button" data-nav="about">Cómo funcionan las recomendaciones</button></li><li><button type="button" data-proby="">Hablar con Proby</button></li></ul></div>
    <div><h5>Tu salud primero</h5><p>Proby y las recomendaciones orientan, pero no reemplazan al médico ni al químico farmacéutico. Los medicamentos con ℞ requieren fórmula médica vigente.</p><p style="margin-top:8px"><b style="color:#fff">Emergencias: línea 123</b></p></div>
  </div><div class="legal">Imágenes de producto referenciales. Los precios y la disponibilidad se confirman al facturar. Este sitio es un prototipo y no procesa pedidos.</div></footer>`;
}
const PAGE = 24;
function showList(kind, arg, push = true){
  view = "list"; document.body.classList.add("home"); stopShelf(false); stopSlides();
  let items, h, sub, crumb;
  if (kind === "cat"){
    if (arg === "masvendidos"){ items = ALL().filter(i => !INFO[i].rx && !INFO[i].vet && !isDulce(i)); h = "Más vendidos"; sub = "Productos de venta libre ordenados por número de compradores."; }
    else { const c = CATS.find(x => x.id === arg) || CATS[0]; items = ALL().filter(i => inCat(i, c)); h = c.label; arg = c.id;
      sub = c.rx ? "Se despachan solo con fórmula médica vigente." : c.id === "mascotas" ? "Productos de uso veterinario: no son para personas." : `${fmt(items.length)} productos en esta categoría.`; }
    crumb = "Categorías";
  } else {
    const terms = norm(arg).split(/\s+/).filter(Boolean);
    items = ALL().filter(i => terms.every(t => INFO[i].s.includes(t)));
    h = `Resultados para «${esc(arg)}»`; sub = items.length ? `${fmt(items.length)} productos encontrados.` : ""; crumb = "Búsqueda";
  }
  const st = {forma: null, libre: false, sort: "pop", n: PAGE};
  const forms = [...new Set(items.map(i => P[i].f))].filter(f => f !== "otro").sort((a, b) => items.filter(i => P[i].f === b).length - items.filter(i => P[i].f === a).length).slice(0, 6);
  function render(){
    let L = items.filter(i => (!st.forma || P[i].f === st.forma) && (!st.libre || !INFO[i].rx));
    L.sort(st.sort === "az" ? (a, b) => norm(P[a].n).localeCompare(norm(P[b].n), "es") : st.sort === "promo" ? (a, b) => (INFO[b].promo - INFO[a].promo) || byPop(a, b) : byPop);
    const body = $("#lBody");
    body.innerHTML = L.length ? `<div class="grid">${L.slice(0, st.n).map(i => card(i)).join("")}</div>${L.length > st.n ? `<button class="more" type="button" id="lMore">Ver más (${fmt(L.length - st.n)})</button>` : ""}`
      : `<div class="empty">${kind === "q" ? `No encontramos «${esc(arg)}» en el catálogo.` : "No hay productos con estos filtros."}<br><button type="button" data-proby="${kind === "q" ? esc(arg) : ""}">Pregúntale a Proby</button></div>`;
    const m = $("#lMore"); if (m) m.onclick = () => { st.n += PAGE; render(); };
  }
  host().innerHTML = `<div class="hv-wrap"><div class="lhead"><div><div class="crumb"><button type="button" data-go="inicio">Inicio</button> / ${crumb}</div><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
    <div class="lfil">${forms.length > 1 ? `<button class="pchip" type="button" data-f="" aria-pressed="true">Todas</button>${forms.map(f => `<button class="pchip" type="button" data-f="${f}" aria-pressed="false">${esc((E.FORM[f] || E.FORM.otro).label)}</button>`).join("")}` : ""}
      ${items.some(i => INFO[i].rx) && items.some(i => !INFO[i].rx) ? `<button class="pchip" type="button" id="lLibre" aria-pressed="false">Solo venta libre</button>` : ""}
      <select id="lSort" aria-label="Ordenar"><option value="pop">Más comprados</option><option value="promo">Promociones primero</option><option value="az">Nombre A–Z</option></select></div></div>
    <div id="lBody"></div></div>${footer()}`;
  host().querySelectorAll("[data-f]").forEach(b => b.onclick = () => { st.forma = b.dataset.f || null; st.n = PAGE; host().querySelectorAll("[data-f]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); render(); });
  const lb = $("#lLibre"); if (lb) lb.onclick = () => { st.libre = !st.libre; lb.setAttribute("aria-pressed", String(st.libre)); render(); };
  $("#lSort").onchange = e => { st.sort = e.target.value; render(); };
  render(); host().scrollTop = 0;
  setActive(kind === "cat" ? arg : null);
  if (push) setHash(kind === "cat" ? "#categoria-" + arg : "#buscar-" + encodeURIComponent(arg));
}
function showShelf(push = true){
  view = "shelf"; stopSlides(); document.body.classList.remove("home"); stopShelf(true);
  setActive("shelf"); if (push) setHash("#estanteria");
  try { $("#shelf").focus({preventScroll: true}); } catch (_) {}
}
function stopShelf(){ /* el bucle de la estantería se pausa solo cuando body.home está activo */ }
function setActive(id){
  $("#navProd").setAttribute("aria-current", String(id === "inicio"));
  $("#navShelf").setAttribute("aria-current", String(id === "shelf"));
  document.querySelectorAll("#tCatBtns button").forEach(b => b.setAttribute("aria-current", String(b.dataset.go === "categoria-" + id)));
}

/* ---------- carrusel ---------- */
function go(k){
  const S = host().querySelectorAll(".slide"); if (!S.length) return;
  slideK = (k + S.length) % S.length;
  S.forEach((s, j) => s.classList.toggle("on", j === slideK));
  host().querySelectorAll(".h-dots button").forEach((d, j) => d.setAttribute("aria-current", String(j === slideK)));
}
function startSlides(keep){ stopSlides(); if (!keep) slideK = 0; if (!RM) slideT = setInterval(() => { if (!document.hidden && view === "home") go(slideK + 1); }, 6500); }
function stopSlides(){ clearInterval(slideT); slideT = null; }

/* ---------- pedido ---------- */
let toastT;
function toast(html){
  const t = $("#tToast"); t.innerHTML = html + `<button type="button" data-cart="">Ver pedido</button>`; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 4200);
}
function add(i, quiet){
  PB.addToCart(i, true);
  document.querySelectorAll(`.pcard[data-i="${i}"] .add`).forEach(b => { b.classList.add("done"); b.textContent = "✓ En tu pedido"; });
  if (!quiet) toast(`<span>Agregaste <b>${esc(P[i].n)}</b>.${INFO[i].rx ? ` <span class="rx">Requiere fórmula médica vigente.</span>` : ""}</span>`);
}
function cartCount(){
  const n = [...PB.st.bolsa.values()].reduce((a, b) => a + b, 0);
  const em = $("#hCart"); em.textContent = n; em.hidden = n === 0;
}
function openCart(){ PB.toggle(true); setTimeout(() => PB.showCart(), 60); }

/* ---------- enrutado ---------- */
function route(){
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === "estanteria") return showShelf(false);
  if (h.startsWith("categoria-")) return showList("cat", h.slice(10), false);
  if (h.startsWith("buscar-")) return showList("q", h.slice(7), false);
  if (!h || h === "inicio" || h === "productos"){ if (view !== "home" || !host().innerHTML) showHome(false); }
}

function init(){
  E = window.ESTANTERIA; PB = window.PROBY; P = E.P; D = E.D; INFO = PB.INFO; IMG = window.__IMG__ || {}; MASC = window.__PROBY__ || {};
  $("#tCatBtns").innerHTML = CATS.filter(c => !["formula","promos","ojos","equipos","mascotas"].includes(c.id)).map(c => `<button type="button" data-go="categoria-${c.id}">${esc(c.label)}</button>`).join("");
  const av = $("#tCtaAv"); if (av) { if (MASC.avatar) av.src = MASC.avatar; else av.remove(); }
  const toastEl = document.createElement("div"); toastEl.className = "t-toast"; toastEl.id = "tToast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl);

  // navegación del encabezado
  $("#navProd").onclick = () => { if (E.sheetOpen) E.closeSheet(); showHome(); };
  $("#tLogo").onclick = e => { e.preventDefault(); if (E.sheetOpen) E.closeSheet(); showHome(); };
  $("#navShelf").onclick = () => { if (E.sheetOpen) E.closeSheet(); showShelf(); };
  $("#navCart").onclick = openCart;
  $("#tStripProby").onclick = () => PB.toggle(true);
  const dShelf = $("#dShelf"); if (dShelf){ dShelf.textContent = "Ver en la estantería 3D"; dShelf.onclick = () => { showShelf(); E.closeSheet(); }; }
  document.querySelectorAll(".sheet [data-close]").forEach(b => { const svg = b.querySelector("svg"); b.textContent = " Volver"; if (svg) b.prepend(svg); });

  // clics dentro de la tienda (delegados)
  document.addEventListener("click", e => {
    const t = e.target;
    const goEl = t.closest("[data-go]");
    if (goEl && (goEl.closest("#homeView") || goEl.closest("#tCats"))){
      e.preventDefault(); const g = goEl.dataset.go;
      if (E.sheetOpen) E.closeSheet();
      if (g === "inicio") return showHome();
      if (g === "estanteria") return showShelf();
      if (g.startsWith("categoria-")) return showList("cat", g.slice(10));
    }
    const pr = t.closest("[data-proby]");
    if (pr){ PB.toggle(true); if (pr.dataset.proby) setTimeout(() => PB.handle(pr.dataset.proby), 400); return; }
    if (t.closest("[data-cart]")){ $("#tToast").classList.remove("on"); return openCart(); }
    const nav = t.closest("[data-nav]");
    if (nav){ if (nav.dataset.nav === "buyer") $("#navBuyer").click(); else $("#navAbout").click(); return; }
    const sc = t.closest("[data-scroll]");
    if (sc){ const el = document.getElementById(sc.dataset.scroll); if (el) host().scrollTo({top: el.offsetTop - 10, behavior: RM ? "auto" : "smooth"}); return; }
    const ad = t.closest("[data-add]"); if (ad){ e.stopPropagation(); return add(+ad.dataset.add); }
    const all = t.closest("[data-addall]");
    if (all){ const L = all.dataset.addall.split(",").map(Number); L.forEach(i => add(i, true)); all.textContent = "✓ Agregados a tu pedido";
      return toast(`<span>Agregaste ${L.length} productos a tu pedido.</span>`); }
    const by = t.closest("[data-buyer]"); if (by) return forYou(by.dataset.buyer);
    const ob = t.closest("[data-openbuyer]"); if (ob) return E.openBuyer(+ob.dataset.openbuyer);
    const nv = t.closest(".rnav");
    if (nv){ const r = nv.parentElement.querySelector(".row"); r.scrollBy({left: (nv.classList.contains("n") ? 1 : -1) * r.clientWidth * .9, behavior: RM ? "auto" : "smooth"}); return; }
    const hn = t.closest(".h-nav"); if (hn){ go(slideK + (hn.classList.contains("n") ? 1 : -1)); startSlides(true); return; }
    const dot = t.closest(".h-dots button"); if (dot){ go([...dot.parentElement.children].indexOf(dot)); startSlides(true); return; }
    const op = t.closest("[data-open]"); if (op) return E.showProduct(+op.dataset.open, true);
    const pc = t.closest(".pcard"); if (pc && pc.closest("#homeView")) return E.showProduct(+pc.dataset.i, true);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "fyCode"){ forYou(e.target.value.replace(/\D/g, "")); return; }
    if (e.key === "Enter" && e.target.classList && e.target.classList.contains("pcard")) E.showProduct(+e.target.dataset.i, true);
  });
  addEventListener("pedido:cambio", cartCount);
  addEventListener("hashchange", route);
  addEventListener("tienda:buscar", ev => { if (E.sheetOpen) E.closeSheet(); showList("q", ev.detail); });

  const h = location.hash.slice(1);
  if (h.startsWith("producto-") || h.startsWith("comprador") || h === "como-funciona") showHome(false);
  else route();
  cartCount();
  window.TIENDA = {showHome, showList, showShelf};
}
function boot(){ if (window.ESTANTERIA && window.PROBY) init(); else setTimeout(boot, 30); }
boot();
})();
