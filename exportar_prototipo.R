# =============================================================================
# Exportación de datos para el prototipo web (app/datos_app.json)
# Requiere en el entorno: trx, catalog, R (matriz usuario-ítem w = ln(1+q)),
# S_item (coseno ítem-ítem), best_uu (k y tau elegidos en validación).
# Se ejecuta al final del R Markdown (chunk export-app) o sola tras save.image().
# =============================================================================

# ---- 1. Nombres legibles y forma farmacéutica -------------------------------
# Diccionario de abreviaturas del maestro de materiales (descripciones SAP).
ABREV <- c(
  "CBG" = "cápsulas blandas", "CD" = "cápsulas duras", "CAP" = "cápsulas", "CAPS" = "cápsulas",
  "TAB" = "tabletas", "GTAB" = "tabletas", "COMP" = "comprimidos", "REC" = "recubiertas",
  "JBE" = "jarabe", "SUSP" = "suspensión", "SOL" = "solución", "INY" = "inyectable",
  "OFT" = "oftálmica", "POL" = "polvo", "SOB" = "sobres", "SOBRE" = "sobres",
  "CJA" = "caja", "CAJA" = "caja", "FCO" = "frasco", "UND" = "unid.", "UN" = "unid.",
  "UNDS" = "unid.", "UNID" = "unid.", "NJA" = "naranja", "NRJA" = "naranja", "MP" = "minipack",
  "EC" = "entérica", "JER" = "jeringa", "SAB" = "sabor", "NTRO" = "neutro", "GTIS" = "gratis"
)
QUITAR <- c("CIAL", "CIA", "GEN", "COLMED", "UNDCIAL")
TOKENS_PRESENTACION <- c("CBG", "CD", "CAP", "CAPS", "TAB", "GTAB", "COMP", "JBE", "SUSP", "SOL", "INY",
                         "POL", "SOB", "SOBRE", "CJA", "CAJA", "FCO", "TUBO", "LATA", "BOLSA", "FRASCO",
                         "CREMA", "UNGUENTO", "GEL", "GOTAS", "SPRAY", "AEROSOL", "POLVO", "CAPLETAS",
                         "X", "x", "PAGUE", "CAPSULA", "CAPSULAS", "POMADA", "TABLETAS", "UND", "TOPICA", "MINIPACK", "REBOLSA", "BOMBONERA", "DISPLAY", "RISTRA")
UNIDADES <- c("MG" = "mg", "ML" = "mL", "G" = "g", "UI" = "UI", "MCG" = "mcg", "KG" = "kg", "MM" = "mm")

MINUSC <- c("DE", "DEL", "Y", "CON", "PARA", "EN", "LA", "EL", "SIN")
title_case_es <- function(w) {
  out <- ifelse(toupper(w) %in% MINUSC & seq_along(w) > 1, tolower(w), ifelse(toupper(w) %in% names(UNIDADES), UNIDADES[toupper(w)],
         ifelse(grepl("^[0-9]", w) | nchar(w) <= 1, w,
                paste0(substr(w, 1, 1), tolower(substr(w, 2, nchar(w)))))))
  unname(out)
}

nombre_legible <- function(desc) {
  d <- str_squish(desc)
  d <- str_replace_all(d, "(?i)(\\d)(mg|ml|mcg|ui|g)\\b", "\\1 \\2")      # 500mg -> 500 mg
  d <- str_replace_all(d, "(?i)\\b(CJA|CAJA|FCO|TUBO|BOLSA)\\s*[x*]\\s*(\\d+)", "\\1 x \\2")
  d <- str_replace_all(d, "(?i)\\b(CJA|CAJA|FCO|TUBO|BOLSA)X\\s*(\\d+)", "\\1 x \\2")
  d <- str_replace_all(d, "(?i)(\\d+)\\s*(UN|UND|UNDS)\\b", "\\1 UND")
  toks <- str_split(d, "\\s+")[[1]]
  toks <- toks[!toupper(toks) %in% QUITAR]
  # el "nombre" son los tokens hasta el primer token de presentación (pero al menos uno)
  corte <- which(toupper(toks) %in% TOKENS_PRESENTACION | grepl("^[xX]\\d", toks))
  corte <- if (length(corte) && corte[1] > 1) corte[1] - 1 else length(toks)
  nombre <- paste(title_case_es(toks[seq_len(corte)]), collapse = " ")
  resto <- toks[-seq_len(corte)]
  pres <- vapply(resto, function(t) {
    T <- toupper(t)
    if (T %in% names(ABREV)) ABREV[[T]] else if (T == "X" || t == "x" || t == "*") "×"
    else if (T %in% names(UNIDADES)) UNIDADES[[T]] else tolower(t)
  }, character(1))
  pres <- str_squish(str_replace_all(paste(pres, collapse = " "), "× ?(\\d+)", "× \\1"))
  list(nombre = str_squish(nombre), presentacion = pres)
}

# Forma farmacéutica -> categoría de ilustración (la imagen representa la presentación real)
FORMAS <- list(
  dispositivo  = "TIRAS|LANCETA|AGUJ|JERINGA|GLUC[OÓ]METRO|TENSI[OÓ]METRO|TERM[OÓ]METRO|TAPA ?BOCAS|NEBULIZADOR|PULS[IÍ]METRO",
  inyectable   = "\\bINY\\b|AMPOLLA|VIAL",
  gomas        = "GUMIVIT|GOMAS|TROLLI|BEARS|GUMMY|MASTICABLE|SQUIGGLES",
  crema        = "CREMA|UNGU|\\bGEL\\b|POMADA|TUBO|LOCI[OÓ]N",
  spray        = "SPRAY|AEROSOL|INHAL|DOSIS",
  gotas        = "GOTAS|\\bOFT\\b|NASAL|COLIRIO",
  jarabe       = "\\bJBE\\b|JARABE|\\bSUSP|\\bSOL\\b|SOLUCI[OÓ]N|ELIXIR|\\bFCO\\s*X?\\s*\\d+\\s*ML",
  polvo        = "\\bSOB|SOBRE|POLVO|\\bPOL\\b|LATA|NUTRIGEL|DELISOY|NOVAMIL|LECHE|BONFIBRA",
  capsula_blanda = "\\bCBG\\b|SOFTGEL|PERLAS",
  capsula      = "\\bCD\\b|\\bCAPS?\\b|C[AÁ]PSULA",
  tableta      = "\\bTAB\\b|\\bGTAB\\b|TABLETA|\\bCOMP\\b|CAPLETA|GRAGEA"
)
detectar_forma <- function(desc) {
  d <- toupper(desc)
  for (f in names(FORMAS)) if (str_detect(d, FORMAS[[f]])) return(f)
  "otro"
}
ETIQUETA_FORMA <- c(capsula_blanda = "Cápsulas blandas", capsula = "Cápsulas", tableta = "Tabletas",
                    jarabe = "Jarabe o suspensión", gotas = "Gotas", crema = "Crema o gel",
                    polvo = "Polvo o sobres", gomas = "Gomas", inyectable = "Inyectable",
                    spray = "Spray", dispositivo = "Dispositivo médico", otro = "Otro")

# ---- 2. Catálogo ---------------------------------------------------------------
idx_of <- setNames(seq_along(items_all) - 1L, items_all)     # índice 0-based para JavaScript
nm <- map(catalog$description, nombre_legible)
cat_app <- catalog %>%
  mutate(nombre = map_chr(nm, "nombre"), presentacion = map_chr(nm, "presentacion"),
         forma = map_chr(description, detectar_forma),
         vet = str_detect(description, "\\bVET\\b"),
         familia = toupper(str_extract(nombre, "^[^ ]+"))) %>%
  arrange(match(Material, items_all))
stopifnot(identical(cat_app$Material, items_all))
tabla_formas <- count(cat_app, forma, sort = TRUE)

# ---- 3. Recomendaciones ítem-ítem para la vista «producto» -------------------
# Primero los vecinos específicos (descuento de popularidad beta = 0,3 y >= 20 compradores
# en común, Fase 5); si no alcanzan 10, se completan con el coseno puro (>= 2 compradores comunes)
# y, al final, con la similitud de CONTENIDO de la bonificación (S_content). Cada tupla es
# [índice, compradores en común, afinidad %, tipo] con tipo 0 = co-compra y 1 = producto parecido.
n_comp <- colSums(R > 0)
recs_producto <- map(items_all, function(m) {
  s <- S_item[m, ]; s[m] <- -Inf
  com <- co_buyers[m, ]
  esp <- s / pmax(n_comp, 1)^0.3; esp[com < 20] <- -Inf
  orden1 <- order(-esp); orden1 <- orden1[is.finite(esp[orden1]) & esp[orden1] > 0]
  puro <- s; puro[com < 2] <- -Inf
  orden2 <- order(-puro); orden2 <- orden2[is.finite(puro[orden2]) & puro[orden2] > 0]
  sel <- head(unique(c(orden1, orden2)), 10)
  out <- lapply(sel, function(j) c(j - 1L, as.integer(com[j]), as.integer(round(100 * s[j])), 0L))
  if (length(sel) < 10) {                                   # respaldo de contenido (cold-start de ítem)
    sc <- S_content[m, ]; sc[m] <- -Inf; sc[sel] <- -Inf
    extra <- head(order(-sc), 10 - length(sel))
    out <- c(out, lapply(extra, function(j) c(j - 1L, 0L, as.integer(round(100 * sc[j])), 1L)))
  }
  out
})
n_con_contenido <- sum(map_lgl(recs_producto, ~ any(map_int(.x, 4) == 1L)))
stopifnot(all(lengths(recs_producto) == 10))

# ---- 4. Recomendaciones usuario-usuario para la vista «comprador» -------------
# Entrenado con todo el histórico. Configuración evaluada en «Configuración del recomendador del
# prototipo»: k = 30 y tau = 2 (más diversa que el óptimo de precisión), relleno ítem-ítem desde el
# historial, descuento de popularidad n_j^0,2 y como máximo 2 productos de la misma familia comercial por lista.
k_app <- 30; tau_app <- 2
fam_idx <- toupper(str_extract(catalog$description[match(items_all, catalog$Material)], "^[^ ]+"))
rx_idx <- catalog$formula_medica[match(items_all, catalog$Material)] == "SI"   # sin fórmula médica en la vista comprador
Rn <- normalize_rows(R)
lote <- split(seq_len(nrow(R)), ceiling(seq_len(nrow(R)) / 500))
S0 <- S_item; diag(S0) <- 0
recs_comprador <- vector("list", nrow(R))
for (b in lote) {
  Su <- as.matrix(Rn[b, , drop = FALSE] %*% t(Rn))
  Su[cbind(seq_along(b), b)] <- 0
  Sk <- topk_sparse(Su, k_app)
  sc <- as.matrix(Sk %*% R) / pmax(rowSums(Sk), 1e-12)
  sop <- as.matrix((Sk > 0) %*% (R > 0))
  sc[sop < tau_app] <- 0
  visto <- as.matrix(R[b, , drop = FALSE] > 0)
  sc <- sweep(sc, 2, 1 / pmax(n_comp, 1)^0.2, "*"); sc[visto] <- -Inf       # descuento suave de popularidad (beta = 0,2)
  si <- sweep(as.matrix(R[b, , drop = FALSE] %*% S0), 2, 1 / pmax(n_comp, 1)^0.2, "*"); si[visto] <- -Inf   # ítem-ítem desde el historial (relleno)
  for (r in seq_along(b)) {
    u <- b[r]; hist_u <- which(visto[r, ])
    top <- integer(0); de_uu <- logical(0)
    for (fuente in 1:2) {
      cand <- if (fuente == 1) top_n_idx(sc[r, ], 80) else top_n_idx(si[r, ], 300)
      for (j in cand) {
        if (length(top) == 10) break
        if (j %in% top || rx_idx[j] || sum(fam_idx[top] == fam_idx[j]) >= 2) next
        top <- c(top, j); de_uu <- c(de_uu, fuente == 1)
      }
    }
    stopifnot(!any(top %in% hist_u))                  # Î_u ∩ I_u = ∅
    porque <- vapply(top, function(j) { h <- hist_u[which.max(S0[hist_u, j])]; h }, integer(1))
    recs_comprador[[u]] <- lapply(seq_along(top), function(t)
      c(top[t] - 1L, if (de_uu[t]) as.integer(sop[r, top[t]]) else 0L, porque[t] - 1L))
  }
}
n_vacios <- sum(lengths(recs_comprador) == 0)
todas <- unlist(map(recs_comprador, ~ map_int(.x, 1)))
cat(sprintf("Vista comprador: %d productos distintos recomendados | producto más repetido en el %.1f %% de las listas | %d compradores sin recomendaciones\n",
            n_distinct(todas), 100 * max(table(todas)) / sum(lengths(recs_comprador) > 0), n_vacios))
cat(sprintf("Vista producto: %d productos completados con respaldo de contenido\n", n_con_contenido))

# ---- 5. Historial de cada comprador -------------------------------------------
hist_tab <- trx %>% group_by(colaborador, Material) %>%
  summarise(unid = sum(cantidad), fact = n_distinct(invoice), ultima = max(fecha), .groups = "drop") %>%
  mutate(u = match(colaborador, users_all), i = unname(idx_of[Material]),
         ym = as.integer(format(ultima, "%Y%m"))) %>%
  arrange(u, desc(ultima), desc(unid))
historial <- split(hist_tab %>% transmute(v = pmap(list(i, unid, fact, ym), c)) %>% pull(v),
                   factor(hist_tab$u, levels = seq_along(users_all)))
resumen_u <- trx %>% group_by(colaborador) %>%
  summarise(facturas = n_distinct(invoice), desde = as.integer(format(min(fecha), "%Y")),
            hasta = as.integer(format(max(fecha), "%Y")), .groups = "drop") %>%
  slice(match(users_all, colaborador))

# ---- 6. Perfiles de ejemplo para la sustentación ------------------------------
# Compradores reales con historial de tamaño medio que compraron un producto semilla de cada caso clínico.
set.seed(SEED + 9)
perfil <- function(material, etiqueta) {
  cand <- which(R[, material] > 0 & rowSums(R > 0) >= 12 & rowSums(R > 0) <= 40 & lengths(recs_comprador) >= 10)
  if (!length(cand)) return(NULL)
  list(colaborador = users_all[sample(cand, 1)], etiqueta = etiqueta)
}
perfiles <- compact(list(
  perfil("300001925", "Compra metformina (cuidado de la diabetes)"),
  perfil("300001535", "Compra clotrimazol en crema"),
  perfil("300000869", "Compra vitamina E"),
  perfil("300000738", "Compra Dolofen (acetaminofén)"),
  perfil("300000712", "Compra Ginkgo biloba"),
  perfil("300001313", "Tiene fórmula de isotretinoína")))

# ---- 6b. Precio de referencia (opcional, para que Proby responda «¿cuánto cuesta?») ----
# Busca en el detalle (pro) una columna de precio unitario. Si el nombre de la columna es otro,
# escríbelo en COL_PRECIO. Si no existe, el campo no se exporta y Proby dice que el precio se confirma al facturar.
COL_PRECIO <- names(pro)[str_detect(names(pro), regex("precio|valor unit", ignore_case = TRUE))][1]
precio_ref <- if (!is.na(COL_PRECIO)) {
  trx %>% filter(.data[[COL_PRECIO]] > 0, fecha >= max(fecha) - 365) %>%      # último año del histórico
    group_by(Material) %>% summarise(pr = round(median(.data[[COL_PRECIO]])), .groups = "drop")
} else tibble(Material = character(), pr = numeric())
cat_app <- cat_app %>% left_join(precio_ref, by = "Material")
cat("Columna de precio usada:", ifelse(is.na(COL_PRECIO), "ninguna", COL_PRECIO), "| productos con precio:", sum(!is.na(cat_app$pr)), "\n")

# ---- 7. Escritura --------------------------------------------------------------
app <- list(
  generado = format(Sys.time(), "%Y-%m-%d %H:%M"),
  formas = as.list(ETIQUETA_FORMA),
  productos = pmap(list(cat_app$Material, cat_app$nombre, cat_app$presentacion, cat_app$forma,
                        cat_app$formula_medica == "SI", cat_app$vet, cat_app$unidades, cat_app$compradores,
                        cat_app$rank_popularidad, cat_app$description, cat_app$pr),
                   function(code, nombre, pres, forma, rx, vet, unid, comp, rank, desc, pr)
                     compact(list(c = code, n = nombre, p = pres, f = forma, rx = rx, vet = vet,
                          u = unid, b = comp, r = rank, d = desc, pr = if (is.na(pr)) NULL else pr))),
  recsProducto = recs_producto,
  compradores = list(codigos = users_all,
                     facturas = resumen_u$facturas, desde = resumen_u$desde, hasta = resumen_u$hasta,
                     historial = unname(historial), recs = recs_comprador),
  perfiles = perfiles,
  metodo = list(k = k_app, tau = tau_app, preferencia = "ln(1 + unidades)",
                n_compradores = length(users_all), n_productos = length(items_all),
                hit_rate10 = round(ic_tab$HitRate10[ic_tab$metodo == "item_item"], 3),
                hit_rate10_app = if (exists("comp_app")) round(comp_app$HitRate10[comp_app$metodo == "prototipo"], 3) else NULL,
                hit_rate10_base = round(ic_tab$HitRate10[ic_tab$metodo == "baseline"], 3))
)
dir.create("app", showWarnings = FALSE)
write_json(app, "app/datos_app.json", auto_unbox = TRUE, digits = NA, na = "null")
cat(sprintf("app/datos_app.json: %.2f MB | %d productos | %d compradores | %d sin recomendaciones | %d perfiles\n",
            file.size("app/datos_app.json") / 1e6, length(items_all), length(users_all), n_vacios, length(perfiles)))

# ---- 8. Versión de un solo archivo (datos e imágenes incrustados) --------------
# app/index.html carga app/datos_app.json y app/proby_imagenes.js (miniaturas de producto y la mascota
# Proby); la versión única los lleva dentro y funciona también sin servidor.
if (file.exists("app/index.html")) {
  html <- paste(readLines("app/index.html", encoding = "UTF-8", warn = FALSE), collapse = "\n")
  datos <- gsub("</", "<\\/", paste(readLines("app/datos_app.json", encoding = "UTF-8", warn = FALSE), collapse = ""), fixed = TRUE)
  html1 <- sub("<script>\n(() => {", paste0("<script>window.__DATOS__ = ", datos, ";</script>\n<script>\n(() => {"), html, fixed = TRUE)
  stopifnot(nchar(html1) > nchar(html))
  if (file.exists("app/proby_imagenes.js")) {
    img_js <- paste(readLines("app/proby_imagenes.js", encoding = "UTF-8", warn = FALSE), collapse = "\n")
    html1 <- sub('<script src="proby_imagenes.js"></script>', paste0("<script>", img_js, "</script>"), html1, fixed = TRUE)
  }
  writeLines(html1, "app/estanteria_procaps.html", useBytes = TRUE)
  cat(sprintf("app/estanteria_procaps.html: %.2f MB (aplicación de un solo archivo)\n", file.size("app/estanteria_procaps.html") / 1e6))
}
