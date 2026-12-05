# Proyecto 4 — Sistema de recomendación para la tienda de colaboradores Procaps

**Estadística Industrial 2026-II · Universidad del Magdalena**
Equipo: Andrés Felipe Beleño Mejía, Mauricio Serrano y Carlos Cadena.

**[▶ Ver el prototipo en línea](https://andres-beleno.github.io/Proyecto4-Recomendador-Procaps/)** · [Informe compilado](https://andres-beleno.github.io/Proyecto4-Recomendador-Procaps/Proyecto4_Procaps_Recomendador.html)

Sistema de recomendación con *feedback* implícito (496.375 líneas de compra, 5.888 compradores, 732 productos), evaluado con una partición temporal e inferencia estadística, y un prototipo web («Tienda de colaboradores» con el asistente **Proby**).

> **En breve:** recomendador de productos con datos reales de compra (496.375 líneas, 5.888 compradores, 732 productos). Los modelos colaborativos superan a la línea base de «más vendidos» con significancia estadística, y un prototipo web con el asistente Proby lo pone en manos del usuario.
>
> **Tecnología:** R · tidyverse · Matrix · R Markdown · filtrado colaborativo usuario–usuario e ítem–ítem · pruebas de McNemar y Wilcoxon con corrección de Holm · HTML/JavaScript

## Contenido

| Ruta | Qué es |
|---|---|
| `Proyecto4_Procaps_Recomendador.Rmd` | Documento principal: fases 1–7, bonificación (contenido e híbrido), configuración del prototipo y exportación de la app. |
| `Proyecto4_Procaps_Recomendador.html` | El mismo documento compilado. |
| `exportar_prototipo.R` | Genera `app/datos_app.json` y la versión de un solo archivo de la app. Se ejecuta desde el Rmd (chunk `export-app`). |
| `recbooks.Rmd` | Tutorial base (Book-Crossing) reproducido y auditado en la Fase 1. |
| `data/` | `cab.csv` (cabeceras de factura) y `pro2.csv` (detalle). |
| `archive.zip` | Book-Crossing (versión de Kaggle) usado por el tutorial. |
| `app/` | Prototipo: `index.html` + `datos_app.json` + `proby_imagenes.js`, y `estanteria_procaps.html` (todo en un archivo, abre sin servidor). |
| `imagenes/` | Las 732 imágenes de producto usadas por la app, su fuente (`fuentes_imagenes.csv`) y el generador de ilustraciones. |
| `proby/` | Prompt de sistema del asistente Proby e imágenes de la mascota. |
| `app_fuente/` | Fuentes de la interfaz (CSS/JS de la tienda, Proby y el rediseño) y `build.py`, que arma `app/index.html`. |
| `informe/` | Informe técnico en Word, formato APA 7, con la bitácora de uso de IA (Apéndice A); el PDF anterior y el enunciado. |
| `presentaciones/` | `Procaps_resultados.pptx` (resultados del proyecto) y `Procaps_presentacion_marca.pptx` (rebranding y plataforma), con transiciones Morph; fuentes Fraunces e Inter; en `recursos/`, el logo reveal y los scripts que generan los renders 3D y las diapositivas. |

## Cómo reproducir

1. Abrir el proyecto en RStudio con R ≥ 4.3 e instalar los paquetes:
   ```r
   install.packages(c("tidyverse", "Matrix", "lsa", "cluster", "jsonlite", "e1071", "knitr", "kableExtra", "rmarkdown"))
   ```
2. *Knit* de `Proyecto4_Procaps_Recomendador.Rmd` (≈ 7 minutos). La semilla global es `20261115`.
3. El último chunk reescribe `app/datos_app.json` y `app/estanteria_procaps.html`. Para usar la app basta con abrir `app/estanteria_procaps.html` en el navegador.

## Resultados principales (partición de prueba 2021-01 a 2022-03, N_eval = 2.533)

* Los recomendadores colaborativos superan a la línea base de «más vendidos» con significancia estadística (McNemar y Wilcoxon pareados, corrección de Holm). El tamaño del efecto es pequeño.
* La preferencia w = ln(1 + unidades) supera a las otras tres definiciones (Wilcoxon pareado con corrección de Holm).
* El híbrido contenido + colaborativo (λ = 0,75) mejora poco la precisión y la cobertura. **No** resuelve el *cold-start* de ítem cuando se mezcla en la lista; por eso en la app el contenido se usa como respaldo explícito.

## El prototipo

* **Buscar un producto por su nombre** (no por el código). La ficha muestra 10 productos relacionados, cada uno con su foto y una explicación en lenguaje natural («86 personas que compraron Metformina 850 mg también compraron este»). Los productos con pocas co-compras se completan con «productos parecidos» por forma y composición, marcados como tales. Ningún producto queda sin sugerencias.
* **Elegir un comprador** (al azar, por código o por perfil de ejemplo). Su historial aparece junto a las 10 recomendaciones, ninguna de las cuales está en el historial (verificado con `stopifnot` en R y en la app).
  * Configuración: usuario–usuario con k = 30 y τ = 2.
  * Descuento suave de popularidad (β = 0,2).
  * Como máximo 2 productos de la misma familia.
  * Sin medicamentos de fórmula médica.
  * Relleno ítem–ítem desde el historial.
  * En la prueba conserva una ventaja significativa sobre la línea base y recomienda unas 2,6 veces más productos distintos que el usuario–usuario de máxima precisión.
* **Proby**, asistente que orienta por síntoma o por nombre. Pide fórmula médica cuando corresponde y no reemplaza al médico.

## Imágenes

Cada producto tiene una imagen fiel a su presentación y forma farmacéutica (`imagenes/fuentes_imagenes.csv`):

* **669** son fotos del paquete de imágenes del proyecto, revisadas una a una.
* **35** son fotos del producto real tomadas de tiendas en línea colombianas (Tu Droguería Virtual, Éxito). Reemplazan imágenes que no correspondían al producto.
* **28** son ilustraciones generadas con `imagenes/generar_ilustraciones.py` para productos sin foto disponible en línea. Muestran la forma farmacéutica real (caja de tabletas, frasco, inyectable, gomas…) con el nombre y la presentación del catálogo, **sin inventar marcas**, y llevan la marca «Imagen ilustrativa».
