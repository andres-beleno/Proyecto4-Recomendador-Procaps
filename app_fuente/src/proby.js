/* =====================================================================
   Proby — asistente virtual de orientación de la Tienda de Colaboradores Procaps
   Motor de reglas local (sin servidor): todo lo que recomienda sale del catálogo
   exportado por exportar_prototipo.R (D.productos) y de los modelos del proyecto
   (D.recsProducto: ítem–ítem; D.compradores.recs: usuario–usuario).
   ===================================================================== */
(function(){
"use strict";
const IMG = window.__IMG__ || {}, MASC = window.__PROBY__ || {};
const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = n => Number(n).toLocaleString("es-CO");
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));

/* ---------------------------------------------------------------------
   1. Base de conocimiento por familia de producto.
   Cada regla se prueba, en orden, contra el nombre + descripción normalizados.
   pa: principio activo o tipo · u: para qué sirve (lenguaje sencillo)
   c: categorías de necesidad · rx: 1 = requiere fórmula médica, 2 = control especial
   e: público (a adultos, n niños, t todos, b bebés) · k: tiene formas pediátricas
   bb: se puede mostrar para bebés · w: precaución propia · q: palabras para búsqueda directa
   t: tipo (vet, dulce, hogar, disp) · rxIf: regex que vuelve rx solo esa presentación
   Los productos sin regla se muestran en búsqueda directa, pero nunca se recomiendan por síntoma.
   --------------------------------------------------------------------- */
const W_AINE = "Evítalo si tienes gastritis o úlcera, presión alta, problemas renales o estás embarazada, salvo indicación médica.";
const W_ACET = "No lo combines con otros productos que contengan acetaminofén.";
const W_ANTICOAG = "Si tomas anticoagulantes o aspirina, consulta antes de usarlo.";
const KB = [
  // ---- no medicamentos ----
  {re:"\\bvet\\b|iverblan|ketoblan|teniblan|omegel|flexigel|carprodyl|keprofen|amicaps|o3 horse|vit- b", id:"vet", pa:"producto veterinario", u:"Producto de uso veterinario (mascotas o animales). No es para personas: úsalo solo con indicación del veterinario.", c:["mascotas"], t:"vet"},
  {re:"trolli|classic bears|sour glowworms", id:"dulce", pa:"golosina", u:"Gomitas de dulce. No es un medicamento ni un suplemento.", c:["golosina"], t:"dulce"},
  {re:"acar klean", id:"acar", pa:"antiácaros de uso doméstico", u:"Spray para eliminar los ácaros del polvo en colchones, muebles y textiles; ayuda a reducir alérgenos en casa. No se aplica sobre la piel.", c:["acaros"], t:"hogar", q:["antiacaros","acaros"]},
  // ---- dolor y fiebre ----
  {re:"acetamino.*codeina", id:"codeina", pa:"acetaminofén + codeína", u:"Analgésico para dolor moderado a intenso.", c:["dolor_rx"], rx:2, q:["codeina"]},
  {re:"dolofen gripa", id:"dolgripa", ne:1, nh:1, pa:"acetaminofén con componentes antigripales", u:"Alivia los síntomas de la gripa: fiebre, dolor de cuerpo y malestar general.", c:["gripa","fiebre"], e:"a", w:"Si tienes presión alta o ya tomas otro antigripal, consulta antes de usarlo. "+W_ACET},
  {re:"dolofen forte", id:"dolforte", pa:"acetaminofén (fórmula forte)", u:"Analgésico de la línea Dolofen para el dolor de cabeza y el dolor general más intenso.", c:["dolor"], e:"a", w:W_ACET},
  {re:"dolofen", id:"dolofen", pa:"acetaminofén", u:"Alivia el dolor leve a moderado (cabeza, cuerpo, dientes) y baja la fiebre.", c:["dolor","fiebre"], e:"t", k:1, w:W_ACET, q:["acetaminofen"]},
  {re:"naproxeno", id:"naproxeno", ne:1, pa:"naproxeno", u:"Antiinflamatorio que alivia el dolor de cabeza, muscular, menstrual y de articulaciones.", c:["dolor","dolor_muscular"], e:"a", w:W_AINE, q:["naproxeno"]},
  {re:"\\btrass\\b", id:"trass", pa:"naproxeno + sumatriptán", u:"Tratamiento de las crisis de migraña.", c:["migrana"], rx:1, q:["sumatriptan"]},
  {re:"meloxicam|bienex", id:"meloxicam", pa:"meloxicam", u:"Antiinflamatorio para el dolor y la inflamación de articulaciones y músculos.", c:["dolor_rx"], rx:1, q:["meloxicam"]},
  {re:"nimesulida", id:"nimesulida", pa:"nimesulida", u:"Antiinflamatorio oral para dolor e inflamación.", c:["dolor_rx"], rx:1, q:["nimesulida"]},
  {re:"indometacina", id:"indometacina", pa:"indometacina", u:"Antiinflamatorio oral para dolor e inflamación.", c:["dolor_rx"], rx:1, q:["indometacina"]},
  {re:"diclofenaco\\+|diclofen protect", id:"diclooral", pa:"diclofenaco oral", u:"Antiinflamatorio oral para dolor e inflamación.", c:["dolor_rx"], rx:1},
  {re:"diclofenac", id:"dicloiny", pa:"diclofenaco inyectable", u:"Antiinflamatorio inyectable; lo aplica un profesional de la salud.", c:["dolor_rx"], rx:1, q:["diclofenaco"]},
  {re:"diclofen", id:"diclofen", ne:1, pa:"diclofenaco tópico en aerosol", u:"Spray de diclofenaco para aplicar sobre la piel: alivia dolores musculares, golpes, torceduras y dolor de espalda.", c:["dolor_muscular","dolor"], e:"a", w:"Solo uso externo; no lo apliques sobre heridas abiertas ni en los ojos.", q:["diclofenaco"]},
  {re:"tramadol", id:"tramadol", pa:"tramadol", u:"Analgésico opioide para dolor moderado a intenso.", c:["dolor_rx"], rx:2, q:["tramadol"]},
  {re:"betaduo|betametaso", id:"betametasona", pa:"betametasona (corticoide inyectable)", u:"Corticoide inyectable para procesos inflamatorios y alérgicos según indicación médica.", rx:1, q:["betametasona","corticoide"]},
  {re:"dexametasona", id:"dexametasona", pa:"dexametasona (corticoide inyectable)", u:"Corticoide inyectable para procesos inflamatorios y alérgicos según indicación médica.", rx:1, q:["dexametasona","corticoide"]},
  // ---- alergia, gripa y tos ----
  {re:"alercet d", id:"alercetd", ne:1, nh:1, pa:"cetirizina + descongestionante", u:"Alivia la alergia con nariz tapada: estornudos, picazón y congestión nasal.", c:["alergia","gripa"], e:"t", k:1, w:"Tiene descongestionante: si tienes presión alta, problemas del corazón o de tiroides, consulta antes."},
  {re:"alercet", id:"alercet", pa:"cetirizina", u:"Antialérgico: alivia estornudos, picazón, nariz que gotea, ojos llorosos y ronchas.", c:["alergia"], e:"t", k:1, w:"Puede dar algo de sueño.", q:["cetirizina"]},
  {re:"levotrex|levocetirizina", id:"levocetirizina", pa:"levocetirizina", u:"Antialérgico: alivia estornudos, picazón, nariz que gotea, ojos llorosos y ronchas.", c:["alergia"], e:"t", k:1, w:"Puede dar algo de sueño.", q:["levocetirizina"]},
  {re:"loratadina", id:"loratadina", pa:"loratadina", u:"Antialérgico que casi no da sueño: alivia estornudos, picazón, rinitis y ronchas.", c:["alergia"], e:"t", k:1, q:["loratadina"]},
  {re:"fexofenadina", id:"fexofenadina", pa:"fexofenadina", u:"Antialérgico que casi no da sueño, para rinitis alérgica y ronchas.", c:["alergia"], e:"a", q:["fexofenadina"]},
  {re:"\\balap\\b", id:"alap", pa:"olopatadina oftálmica", u:"Gotas para los ojos que alivian la picazón, el lagrimeo y el enrojecimiento por alergia.", c:["alergia_ojos"], e:"t", q:["olopatadina"]},
  {re:"mometasona|broner", id:"mometasona", pa:"mometasona (spray nasal)", u:"Spray nasal con corticoide para la rinitis alérgica y la congestión nasal persistente.", c:["alergia_rx"], rx:1, q:["mometasona"]},
  {re:"\\bxalar\\b", id:"xalar", pa:"montelukast", u:"Controla el asma y la rinitis alérgica.", rx:1, q:["montelukast"]},
  {re:"fluxal", id:"fluxal", pa:"fluticasona + salmeterol (inhalador)", u:"Inhalador para el control del asma.", rx:1, q:["fluticasona","inhalador"]},
  {re:"renestex", id:"renestex", pa:"combinación para el asma (Unigel)", u:"Tratamiento de control del asma.", rx:1},
  {re:"klear kids", id:"klearkids", pa:"jarabe para la tos infantil", u:"Jarabe para aliviar la tos en los niños.", c:["tos"], e:"n"},
  {re:"klear tos", id:"kleartos", pa:"cápsulas para la tos", u:"Cápsulas blandas sabor menta para aliviar la tos.", c:["tos"], e:"a"},
  // ---- vitaminas, defensas y suplementos ----
  {re:"lemovit c \\+ zinc", id:"lemovitzn", pa:"vitamina C + zinc", u:"Vitamina C con zinc para apoyar las defensas.", c:["defensas","gripa_apoyo"], e:"a", q:["vitamina c","zinc"]},
  {re:"lemovit|vitamina c 500", id:"vitc", pa:"vitamina C", u:"Vitamina C para apoyar las defensas, sobre todo en temporada de gripa.", c:["defensas","gripa_apoyo"], e:"a", q:["vitamina c"]},
  {re:"gumivit kids (vit c|vitamina c)", id:"gkidsc", pa:"vitamina C en gomitas para niños", u:"Gomitas de vitamina C (algunas con zinc) para apoyar las defensas de los niños.", c:["defensas"], e:"n", q:["vitamina c"]},
  {re:"gumivit kids omega", id:"gkidsomega", pa:"omega 3 en gomitas para niños", u:"Gomitas con omega 3 para niños.", c:["omega","vitaminas"], e:"n", q:["omega"]},
  {re:"gumivit kids multi", id:"gkidsmulti", pa:"multivitamínico en gomitas para niños", u:"Gomitas multivitamínicas para complementar la alimentación de los niños.", c:["vitaminas"], e:"n", q:["multivitaminico"]},
  {re:"gumivit cal|gumi calcio", id:"gcalcio", pa:"calcio + vitamina D en gomitas", u:"Gomitas de calcio y vitamina D para huesos y dientes.", c:["huesos"], e:"t", q:["calcio"]},
  {re:"gumivit probiotico", id:"gprobio", pa:"probióticos en gomitas", u:"Gomitas con probióticos para el equilibrio de la flora intestinal.", c:["diarrea","digestion"], e:"t", q:["probiotico"]},
  {re:"gumivit omega", id:"gomega", pa:"omega 3 en gomitas", u:"Gomitas de omega 3.", c:["omega"], e:"t", q:["omega"]},
  {re:"gumivit multi", id:"gmulti", pa:"multivitamínico en gomitas", u:"Gomitas multivitamínicas para complementar la alimentación.", c:["vitaminas"], e:"t", q:["multivitaminico"]},
  {re:"gumivit", id:"gumivitc", pa:"vitamina C en gomitas", u:"Gomitas de vitamina C (algunas con zinc) para apoyar las defensas; las comen niños y adultos.", c:["defensas"], e:"t", q:["vitamina c"]},
  {re:"vitamina e gomas", id:"vitegomas", pa:"vitamina E en gomitas", u:"Gomitas de vitamina E, antioxidante para el cuidado de la piel.", c:["piel","antioxidante"], e:"a", q:["vitamina e"]},
  {re:"vitamina e|aquasol e", id:"vite", pa:"vitamina E", u:"Antioxidante: contribuye al cuidado de la piel y protege las células del desgaste.", c:["piel","antioxidante","vitaminas"], e:"a", w:"En dosis altas puede aumentar el riesgo de sangrado si tomas anticoagulantes.", q:["vitamina e"]},
  {re:"aquasol b6", id:"b6", pa:"vitamina B6 (piridoxina)", u:"Vitamina B6 para el sistema nervioso y el metabolismo.", c:["vitaminas"], e:"a", q:["vitamina b6","piridoxina"]},
  {re:"b-vit (plus )?iny", id:"bvitiny", pa:"complejo B inyectable", u:"Vitaminas del grupo B inyectables; las aplica un profesional de la salud.", rx:1, q:["complejo b"]},
  {re:"b-vit|complejo b", id:"complejob", pa:"complejo B", u:"Vitaminas del grupo B para la energía y el sistema nervioso.", c:["vitaminas","cansancio"], e:"a", q:["complejo b","vitamina b"]},
  {re:"benexol", id:"benexol", pa:"vitaminas B1, B6 y B12 + vitamina D3", u:"Vitaminas del complejo B con vitamina D3 para el sistema nervioso y los huesos.", c:["vitaminas","cansancio"], e:"a", q:["vitamina b12","complejo b"]},
  {re:"sulbutiamina", id:"sulbutiamina", pa:"sulbutiamina", u:"Derivado de la vitamina B1 que se usa para el cansancio físico y mental.", c:["cansancio"], e:"a", q:["sulbutiamina"]},
  {re:"multivit m mayores", id:"multimay", pa:"multivitamínico para adultos mayores", u:"Multivitamínico y minerales pensado para adultos mayores.", c:["vitaminas","cansancio"], e:"a", q:["multivitaminico"]},
  {re:"multivit|polivitaminas|preventia multi|preventia complex", id:"multi", pa:"multivitamínico", u:"Multivitamínico y minerales para complementar la alimentación y apoyar la energía diaria.", c:["vitaminas","cansancio"], e:"a", q:["multivitaminico"]},
  {re:"pediavit", id:"pediavit", pa:"multivitamínico infantil", u:"Vitaminas para niños (gotas, jalea o polvo; algunas con zinc) para complementar la alimentación.", c:["vitaminas","defensas"], e:"n", q:["multivitaminico"]},
  {re:"fortzink|fort-zink", id:"zinc", pa:"zinc", u:"Suplemento de zinc para apoyar las defensas y el crecimiento.", c:["defensas"], e:"t", k:1, q:["zinc"]},
  {re:"vitybell", id:"vitybell", pa:"vitaminas para cabello, piel y uñas", u:"Vitaminas y minerales para el cuidado del cabello, la piel y las uñas.", c:["cabello","piel"], e:"a"},
  {re:"gestavit", id:"gestavit", pa:"multivitamínico prenatal", u:"Vitaminas y minerales prenatales (con ácido fólico) para el embarazo y la lactancia.", c:["embarazo_vitaminas"], e:"a", q:["prenatal","acido folico"]},
  {re:"gestafer", id:"gestafer", pa:"hierro + vitaminas", u:"Hierro y vitaminas para prevenir la anemia en el embarazo.", c:["embarazo_vitaminas"], e:"a", q:["hierro"]},
  {re:"pleniv", id:"pleniv", pa:"doxilamina + piridoxina", u:"Náuseas y vómitos del embarazo.", rx:1, q:["doxilamina"]},
  {re:"ginkgo", id:"ginkgo", ne:1, pa:"Ginkgo biloba", u:"Extracto natural que se usa para apoyar la memoria, la concentración y la circulación.", c:["memoria"], e:"a", w:"No lo tomes si usas anticoagulantes o aspirina, ni en el embarazo, sin consultar.", q:["ginkgo"]},
  {re:"aceite de hgdo|bacalao", id:"bacalao", pa:"aceite de hígado de bacalao", u:"Aporta vitaminas A y D y ácidos grasos omega 3.", c:["vitaminas","omega"], e:"a", q:["bacalao"]},
  {re:"epacor|epapure", id:"omegarx", pa:"omega 3 de prescripción", u:"Omega 3 en dosis terapéutica para bajar los triglicéridos.", c:["colesterol_rx"], rx:1},
  {re:"lipomega", id:"lipomega", pa:"omega 3 + estatina (Unigel)", u:"Combinación para controlar el colesterol y los triglicéridos.", c:["colesterol_rx"], rx:1},
  {re:"fenovas", id:"fenovas", pa:"estatina + ácido fenofíbrico (Unigel)", u:"Combinación para controlar el colesterol y los triglicéridos.", c:["colesterol_rx"], rx:1},
  {re:"omega|\\bepax\\b|cromega", id:"omega", pa:"omega 3", u:"Ácidos grasos omega 3 para la salud del corazón y el control de los triglicéridos.", c:["omega"], e:"a", w:W_ANTICOAG, q:["omega"]},
  {re:"calcio\\+vit d\\+isof", id:"calcioisof", pa:"calcio + vitamina D + isoflavonas de soya", u:"Calcio y vitamina D para los huesos, con isoflavonas de soya para la mujer en la menopausia.", c:["huesos"], e:"a", q:["calcio","isoflavonas"]},
  {re:"calcitriol", id:"calcitriol", pa:"calcitriol", u:"Forma activa de la vitamina D, para usar con indicación médica.", rx:1, q:["calcitriol"]},
  {re:"citragel|calcio", id:"calcio", pa:"calcio + vitamina D", u:"Calcio con vitamina D para mantener los huesos y los dientes fuertes.", c:["huesos"], e:"a", q:["calcio"]},
  {re:"deferol (7000|14000)", id:"deferolalto", pa:"vitamina D3 en dosis alta", u:"Vitamina D3 en dosis alta (semanal) para corregir la deficiencia de vitamina D.", c:["huesos_rx"], rx:1, q:["vitamina d"]},
  {re:"deferol|vitamina d3|vit d3|d-ferol", id:"vitd", pa:"vitamina D3", u:"Vitamina D para los huesos, los músculos y las defensas.", c:["huesos","defensas"], e:"a", q:["vitamina d"]},
  {re:"ibandronico|bonese", id:"ibandronato", pa:"ácido ibandrónico", u:"Tratamiento de la osteoporosis.", rx:1, q:["ibandronico"]},
  {re:"colageno", id:"colageno", pa:"colágeno", u:"Colágeno para la piel, el cabello, las uñas y las articulaciones.", c:["articulaciones","piel"], e:"a", q:["colageno"]},
  {re:"nutrigel", id:"nutrigel", pa:"colágeno hidrolizado con vitaminas", u:"Colágeno hidrolizado en polvo para las articulaciones, los huesos y la piel.", c:["articulaciones","piel"], e:"a", q:["colageno"]},
  {re:"flexure|glucosamina|gluco 500|glucosa 500", id:"glucosamina", ne:1, pa:"glucosamina + condroitina", u:"Glucosamina y condroitina para el cuidado del cartílago y las articulaciones (rodillas, cadera).", c:["articulaciones"], e:"a", w:"Si eres alérgico a los mariscos o tomas anticoagulantes, consulta antes.", q:["glucosamina","condroitina"]},
  {re:"lipotic", id:"lipotic", pa:"ácido alfa lipoico", u:"Antioxidante que se usa como complemento en el cuidado de los nervios, por ejemplo en personas con diabetes.", c:["diabetes_apoyo"], e:"a", q:["alfa lipoico"]},
  {re:"gluvid", id:"gluvid", pa:"suplemento nutricional para diabetes", u:"Alimento en polvo para personas con diabetes; apoya una nutrición balanceada.", c:["diabetes_nutricion"], e:"a"},
  {re:"delisoy", id:"delisoy", pa:"bebida de soya en polvo", u:"Bebida en polvo a base de soya, alternativa a la leche de vaca (hay versión sin lactosa).", c:["nutricion"], e:"t", q:["soya"]},
  {re:"preventia soy", id:"prevsoy", pa:"bebida nutricional de soya", u:"Bebida nutricional a base de soya.", c:["nutricion"], e:"a", q:["soya"]},
  {re:"bonfibra|preventia gomas", id:"fibra", pa:"fibra en gomitas", u:"Gomitas con fibra que ayudan a regular el tránsito intestinal y a combatir el estreñimiento.", c:["estrenimiento"], e:"a", q:["fibra"]},
  {re:"procaps bioflor", id:"bioflor", pa:"probiótico", u:"Probiótico para recuperar la flora intestinal; sirve de apoyo en la diarrea.", c:["diarrea"], e:"t", q:["probiotico"]},
  {re:"preventia probiotico", id:"prevprobio", pa:"probióticos", u:"Probióticos para el equilibrio de la flora intestinal.", c:["diarrea","digestion"], e:"a", q:["probiotico"]},
  // ---- bebés ----
  {re:"novamil premium 1", id:"nov1", pa:"fórmula infantil etapa 1", u:"Fórmula láctea para bebés de 0 a 6 meses cuando no es posible la lactancia materna exclusiva.", c:["bebe_formula"], e:"b", bb:1, q:["formula infantil"]},
  {re:"novamil premium 2", id:"nov2", pa:"fórmula infantil etapa 2", u:"Fórmula de continuación para bebés de 6 a 12 meses.", c:["bebe_formula"], e:"b", bb:1, q:["formula infantil"]},
  {re:"novamil premium 3", id:"nov3", pa:"fórmula infantil etapa 3", u:"Fórmula de crecimiento para niños desde 1 año.", c:["bebe_formula"], e:"b", bb:1, q:["formula infantil"]},
  {re:"novamil ar", id:"novar", pa:"fórmula antirregurgitación", u:"Fórmula espesada para bebés que regurgitan (devuelven la leche) con frecuencia.", c:["bebe_formula"], e:"b", bb:1},
  {re:"novamil ac", id:"novac", pa:"fórmula anticólicos", u:"Fórmula para bebés con cólicos.", c:["bebe_formula"], e:"b", bb:1},
  {re:"novamil ae", id:"novae", pa:"fórmula antiestreñimiento", u:"Fórmula para bebés con estreñimiento.", c:["bebe_formula"], e:"b", bb:1},
  {re:"novamil hidrolizado", id:"novhid", pa:"fórmula hidrolizada", u:"Fórmula para bebés con alergia a la proteína de la leche de vaca.", c:["bebe_formula"], e:"b", bb:1},
  // ---- digestivo ----
  {re:"digesta", id:"simeticona", pa:"simeticona", u:"Alivia los gases, la llenura y la inflamación abdominal (en gotas, también los cólicos del bebé).", c:["gases"], e:"t", k:1, bb:1, q:["simeticona"]},
  {re:"muvett s|trimebutina \\+ simeticona", id:"trimesime", pa:"trimebutina + simeticona", u:"Alivia el dolor abdominal, los cólicos y los gases del colon irritable.", c:["colon","gases"], e:"a", q:["trimebutina"]},
  {re:"muvett 50 mg/5|muvett.*iny", id:"muvettiny", pa:"trimebutina inyectable", u:"Antiespasmódico inyectable; lo aplica un profesional de la salud.", rx:1},
  {re:"muvett(?! flora)|trimebutina", id:"trimebutina", pa:"trimebutina", u:"Regula el movimiento del intestino y alivia el dolor y los cólicos del colon irritable.", c:["colon","gases"], e:"a", q:["trimebutina"]},
  {re:"esomeprazol|ezolium", id:"esomeprazol", pa:"esomeprazol", u:"Disminuye el ácido del estómago: alivia la acidez y el reflujo y protege el estómago.", c:["acidez"], e:"a", rxIf:"\\b40 ?mg", w:"Si la acidez dura más de 2 semanas o tienes dificultad para tragar, consulta al médico.", q:["esomeprazol"]},
  {re:"omeprazol", id:"omeprazol", pa:"omeprazol", u:"Disminuye el ácido del estómago: alivia la acidez y el reflujo y protege el estómago.", c:["acidez"], e:"a", w:"Si la acidez dura más de 2 semanas o tienes dificultad para tragar, consulta al médico.", q:["omeprazol"]},
  {re:"lansopep", id:"lansoprazol", pa:"lansoprazol", u:"Disminuye el ácido del estómago: alivia la acidez y el reflujo.", c:["acidez"], e:"a", w:"Si la acidez dura más de 2 semanas, consulta al médico.", q:["lansoprazol"]},
  {re:"pantoprazol", id:"pantoprazol", pa:"pantoprazol", u:"Disminuye el ácido del estómago: alivia la acidez y el reflujo.", c:["acidez"], e:"a", rxIf:"\\b40 ?mg", w:"Si la acidez dura más de 2 semanas, consulta al médico.", q:["pantoprazol"]},
  {re:"ifaxim", id:"rifaximina", pa:"rifaximina", u:"Antibiótico intestinal para la diarrea del viajero y otras infecciones intestinales.", rx:1, q:["rifaximina"]},
  {re:"nitazoxanida|nytax", id:"nitazoxanida", pa:"nitazoxanida", u:"Antiparasitario para los parásitos intestinales que causan diarrea.", c:["parasitos"], e:"t", k:1, w:"Si hay fiebre, sangre en las heces o la diarrea dura más de 3 días, consulta al médico.", q:["nitazoxanida"]},
  {re:"albisec", id:"albisec", ne:1, pa:"antiparasitario", u:"Antiparasitario para tratar parásitos intestinales (lombrices).", c:["parasitos"], e:"a", w:"No se recomienda en el embarazo."},
  // ---- infecciones (fórmula médica) ----
  {re:"metrozin nistatina|metronist|femduo|vaxiduo|metronidazol ovul|metrozin ovul", id:"ovulos", pa:"óvulos vaginales con antibiótico/antimicótico", u:"Óvulos para infecciones vaginales (flujo, mal olor, picazón).", c:["vaginal_rx"], rx:1, q:["ovulos"]},
  {re:"metrozin", id:"metronidazol", pa:"metronidazol", u:"Antibiótico y antiparasitario (amebas, giardia y algunas infecciones).", rx:1, q:["metronidazol"]},
  {re:"azitromicina|zitrim", id:"azitromicina", pa:"azitromicina (antibiótico)", u:"Antibiótico para infecciones bacterianas.", rx:1, q:["azitromicina","antibiotico"]},
  {re:"claritromicina", id:"claritromicina", pa:"claritromicina (antibiótico)", u:"Antibiótico para infecciones bacterianas.", rx:1, q:["claritromicina","antibiotico"]},
  {re:"eritromicina", id:"eritromicina", pa:"eritromicina (antibiótico)", u:"Antibiótico para infecciones bacterianas.", rx:1, q:["eritromicina","antibiotico"]},
  {re:"cloranfenicol", id:"cloranfenicol", pa:"cloranfenicol (antibiótico)", u:"Antibiótico para infecciones bacterianas.", rx:1, q:["cloranfenicol","antibiotico"]},
  {re:"rifampicina", id:"rifampicina", pa:"rifampicina (antibiótico)", u:"Antibiótico, por ejemplo para la tuberculosis.", rx:1, q:["rifampicina","antibiotico"]},
  {re:"gentamicina", id:"gentamicina", pa:"gentamicina (antibiótico)", u:"Antibiótico tópico (crema o gotas oftálmicas) para infecciones bacterianas.", rx:1, q:["gentamicina","antibiotico"]},
  {re:"rifamicina", id:"rifamicina", pa:"rifamicina (antibiótico en spray)", u:"Antibiótico en spray para heridas infectadas.", rx:1, q:["rifamicina","antibiotico"]},
  {re:"clindamicina", id:"clindamicina", pa:"clindamicina vaginal (antibiótico)", u:"Antibiótico en crema vaginal para la vaginosis bacteriana.", rx:1, q:["clindamicina","antibiotico"]},
  {re:"tobracort", id:"tobracort", pa:"tobramicina + dexametasona oftálmica", u:"Gotas oftálmicas para infecciones e inflamación del ojo.", rx:1, q:["tobramicina"]},
  {re:"otosec", id:"otosec", pa:"ciprofloxacino ótico", u:"Gotas para el oído para infecciones (otitis externa).", rx:1, q:["ciprofloxacino"]},
  {re:"fluconazol", id:"fluconazol", pa:"fluconazol", u:"Antimicótico oral para infecciones por hongos.", rx:1, q:["fluconazol"]},
  // ---- piel, hongos y zona íntima ----
  {re:"clotrimazol.*(vaginal|ovulo)", id:"clotrivag", pa:"clotrimazol vaginal", u:"Antimicótico para la candidiasis vaginal (picazón y flujo blanco espeso).", c:["vaginal_hongos"], e:"a", w:"Si es la primera vez, el flujo tiene mal olor, hay fiebre o dolor, o estás embarazada, consulta al médico antes de usarlo.", q:["clotrimazol"]},
  {re:"clotrimazol", id:"clotrimazol", pa:"clotrimazol", u:"Crema antimicótica para hongos en la piel: pie de atleta, tiña y hongos en los pliegues.", c:["hongos_piel"], e:"t", q:["clotrimazol","antimicotico"]},
  {re:"nistatina\\+oxido|oxido de zinc", id:"zincpomada", pa:"óxido de zinc (con o sin nistatina)", u:"Pomada protectora para la pañalitis y la piel irritada; la versión con nistatina también combate los hongos.", c:["panalitis"], e:"t", bb:1, q:["oxido de zinc","nistatina"]},
  {re:"cromus", id:"tacrolimus", pa:"tacrolimus tópico", u:"Ungüento para la dermatitis atópica.", rx:1, q:["tacrolimus"]},
  {re:"isoface|isotretinoina", id:"isotretinoina", pa:"isotretinoína", u:"Tratamiento del acné severo, formulado y controlado por el dermatólogo.", rx:1, w:"Está contraindicada en el embarazo.", q:["isotretinoina"]},
  {re:"dryderma", id:"dryderma", pa:"crema humectante", u:"Crema humectante para piel seca o muy seca.", c:["piel_seca"], e:"t", q:["humectante"]},
  {re:"saforelle", id:"saforelle", pa:"higiene íntima", u:"Limpieza íntima suave para el cuidado diario.", c:["intima"], e:"a"},
  {re:"minoxidil", id:"minoxidil", ne:1, pa:"minoxidil al 5 %", u:"Loción que ayuda a frenar la caída del cabello y a estimular su crecimiento.", c:["cabello"], e:"a", w:"No se recomienda en el embarazo ni en la lactancia.", q:["minoxidil"]},
  {re:"folister 1 mg", id:"finasterida", pa:"finasterida", u:"Caída del cabello de patrón masculino.", rx:1, q:["finasterida"]},
  {re:"folister", id:"folisterloc", pa:"loción capilar", u:"Loción capilar para la caída del cabello.", c:["cabello"], e:"a"},
  // ---- ojos ----
  {re:"lagrifresh|lagrigen|tearsoft", id:"lagrimas", pa:"lágrimas artificiales", u:"Gotas lubricantes para el ojo seco, irritado o cansado (pantallas, viento, aire acondicionado).", c:["ojo_seco"], e:"t", q:["lagrimas","lubricante ocular"]},
  {re:"brimodor|dorzopt|latanox|acetazolamida", id:"glaucoma", pa:"tratamiento del glaucoma", u:"Medicamento para bajar la presión dentro del ojo (glaucoma).", rx:1, q:["glaucoma"]},
  // ---- salud femenina ----
  {re:"evinet", id:"evinet", pa:"levonorgestrel", u:"Anticoncepción de emergencia: se toma lo antes posible después de una relación sin protección. No es un método de uso regular.", c:["anticoncepcion_emergencia"], e:"a", w:"No protege contra infecciones de transmisión sexual.", q:["levonorgestrel","pastilla del dia despues"]},
  {re:"adella|isbela|marcelle|veroniq|yael", id:"anticonceptivo", pa:"anticonceptivo oral", u:"Anticonceptivo hormonal oral para planificación familiar.", c:["anticoncepcion"], rx:1, w:"La elección del anticonceptivo requiere valoración médica.", q:["anticonceptivo"]},
  {re:"jarit", id:"progesterona", pa:"progesterona", u:"Hormona para uso ginecológico según indicación médica.", rx:1, q:["progesterona"]},
  {re:"alactin", id:"cabergolina", pa:"cabergolina", u:"Reduce la prolactina; se usa, por ejemplo, para suspender la producción de leche.", rx:1, q:["cabergolina"]},
  {re:"eclamp", id:"eclamp", pa:"ácido acetilsalicílico 150 mg", u:"Se usa por indicación médica, por ejemplo para prevenir la preeclampsia en el embarazo.", rx:1, q:["aspirina","acido acetilsalicilico"]},
  // ---- crónicos (fórmula médica) ----
  {re:"ateplax", id:"clopidogrel", pa:"clopidogrel", u:"Antiagregante: ayuda a prevenir coágulos en personas con riesgo cardiovascular.", rx:1, q:["clopidogrel"]},
  {re:"clenox", id:"enoxaparina", pa:"enoxaparina", u:"Anticoagulante inyectable para prevenir y tratar coágulos.", rx:1, q:["enoxaparina"]},
  {re:"epoyet", id:"epo", pa:"eritropoyetina", u:"Tratamiento de la anemia, por ejemplo en enfermedad renal.", rx:1, q:["eritropoyetina"]},
  {re:"biofigran", id:"filgrastim", pa:"filgrastim", u:"Estimula la producción de glóbulos blancos, según indicación médica.", rx:1, q:["filgrastim"]},
  {re:"atorvastatina|atovarol", id:"atorvastatina", pa:"atorvastatina", u:"Baja el colesterol.", c:["colesterol_rx"], rx:1, q:["atorvastatina"]},
  {re:"rosuvastatina", id:"rosuvastatina", pa:"rosuvastatina", u:"Baja el colesterol.", c:["colesterol_rx"], rx:1, q:["rosuvastatina"]},
  {re:"ezetimiba", id:"ezetimiba", pa:"ezetimiba + simvastatina", u:"Baja el colesterol.", c:["colesterol_rx"], rx:1, q:["ezetimiba","simvastatina"]},
  {re:"gemfibrozilo", id:"gemfibrozilo", pa:"gemfibrozilo", u:"Baja los triglicéridos.", c:["colesterol_rx"], rx:1, q:["gemfibrozilo"]},
  {re:"enalapril", id:"enalapril", pa:"enalapril", u:"Controla la presión arterial alta.", c:["presion_rx"], rx:1, q:["enalapril"]},
  {re:"valsartan|varteral", id:"valsartan", pa:"valsartán (solo o combinado)", u:"Controla la presión arterial alta.", c:["presion_rx"], rx:1, q:["valsartan"]},
  {re:"metformina|g-met|g\\.met|predial", id:"metformina", pa:"metformina", u:"Controla el azúcar en la sangre en la diabetes tipo 2.", c:["diabetes_rx"], rx:1, q:["metformina"]},
  {re:"metglital|norboral", id:"metcomb", pa:"metformina combinada", u:"Combinación para controlar la diabetes tipo 2.", c:["diabetes_rx"], rx:1, q:["metformina"]},
  {re:"levotiroxina", id:"levotiroxina", pa:"levotiroxina", u:"Hormona tiroidea para el hipotiroidismo.", rx:1, q:["levotiroxina","tiroides"]},
  {re:"goutex", id:"febuxostat", pa:"febuxostat", u:"Baja el ácido úrico en personas con gota.", rx:1, q:["febuxostat","acido urico"]},
  {re:"valudar", id:"tamsulosina", pa:"tamsulosina", u:"Mejora los síntomas urinarios por crecimiento de la próstata.", rx:1, q:["tamsulosina","prostata"]},
  {re:"terotol", id:"tolterodina", pa:"tolterodina", u:"Tratamiento de la vejiga hiperactiva.", rx:1, q:["tolterodina"]},
  {re:"vertigen", id:"betahistina", pa:"betahistina", u:"Tratamiento del vértigo y el mareo de origen en el oído.", rx:1, q:["betahistina","vertigo"]},
  {re:"orlistat", id:"orlistat", pa:"orlistat", u:"Apoyo para bajar de peso, junto con dieta, en personas con obesidad.", c:["peso"], rx:1, q:["orlistat"]},
  {re:"gelpin", id:"sildenafil", pa:"sildenafil", u:"Tratamiento de la disfunción eréctil.", c:["erectil"], rx:1, q:["sildenafil"]},
  {re:"vayaplin", id:"tadalafil", pa:"tadalafil", u:"Tratamiento de la disfunción eréctil.", c:["erectil"], rx:1, q:["tadalafil"]},
  {re:"quetiapina|ketian", id:"quetiapina", pa:"quetiapina", u:"Medicamento psiquiátrico (antipsicótico).", rx:1, q:["quetiapina"]},
  {re:"prolanz", id:"olanzapina", pa:"olanzapina", u:"Medicamento psiquiátrico (antipsicótico).", rx:1, q:["olanzapina"]},
  {re:"isperin", id:"risperidona", pa:"risperidona", u:"Medicamento psiquiátrico (antipsicótico).", rx:1, q:["risperidona"]},
  {re:"sertralina", id:"sertralina", pa:"sertralina", u:"Antidepresivo.", rx:1, q:["sertralina"]},
  {re:"eduxon", id:"venlafaxina", pa:"venlafaxina", u:"Antidepresivo.", rx:1, q:["venlafaxina"]},
  {re:"moxetin", id:"fluoxetina", pa:"fluoxetina", u:"Antidepresivo.", rx:1, q:["fluoxetina"]},
  {re:"neviot", id:"levetiracetam", pa:"levetiracetam", u:"Antiepiléptico.", rx:1, q:["levetiracetam"]},
  {re:"neuract", id:"rivastigmina", pa:"rivastigmina (parche)", u:"Tratamiento de la demencia tipo Alzheimer.", rx:1, q:["rivastigmina"]},
  {re:"zolpidem", id:"zolpidem", pa:"zolpidem", u:"Hipnótico para el insomnio (medicamento de control especial).", rx:2, q:["zolpidem"]},
  {re:"zopiclona", id:"zopiclona", pa:"zopiclona", u:"Hipnótico para el insomnio (medicamento de control especial).", rx:2, q:["zopiclona"]},
  {re:"\\bvigia\\b", id:"modafinil", pa:"modafinil", u:"Medicamento para la somnolencia excesiva (narcolepsia); de control especial.", rx:2, q:["modafinil"]},
  // ---- dispositivos ----
  {re:"glucometro \\+ tensiometro", id:"gluco2en1", pa:"glucómetro + tensiómetro", u:"Equipo 2 en 1 para medir la glucosa y la presión arterial en casa.", c:["diabetes_insumos","presion"], t:"disp", q:["glucometro","tensiometro"]},
  {re:"tensiometro", id:"tensiometro", pa:"tensiómetro", u:"Mide la presión arterial en casa.", c:["presion"], t:"disp", q:["tensiometro"]},
  {re:"termometro", id:"termometro", pa:"termómetro", u:"Mide la temperatura corporal.", c:["medicion"], t:"disp", q:["termometro"]},
  {re:"test covid", id:"testcovid", pa:"prueba rápida de COVID-19", u:"Prueba rápida de antígeno para detectar COVID-19.", c:["medicion"], t:"disp", q:["prueba covid","test covid"]},
  {re:"bascula", id:"bascula", pa:"báscula", u:"Báscula para controlar el peso en casa.", c:["medicion"], t:"disp", q:["bascula"]},
  {re:"glucoquick dual|colesterol test", id:"colestest", pa:"medidor de glucosa y colesterol", u:"Para controlar la glucosa y el colesterol en casa.", c:["diabetes_insumos"], t:"disp"},
  {re:"glucometro|diamond mini|diamond voice", id:"glucometro", pa:"glucómetro", u:"Mide el azúcar (glucosa) en la sangre en casa.", c:["diabetes_insumos"], t:"disp", q:["glucometro"]},
  {re:"tiras|dimond", id:"tiras", pa:"tiras reactivas de glucosa", u:"Tiras para medir la glucosa con el glucómetro (verifica que sean compatibles con tu equipo).", c:["diabetes_insumos"], t:"disp", q:["tiras"]},
  {re:"lanceta", id:"lancetas", pa:"lancetas", u:"Lancetas para obtener la gota de sangre en el control de la glucosa.", c:["diabetes_insumos"], t:"disp", q:["lancetas"]},
  {re:"aguj|jeringa|nanopass", id:"agujas", pa:"agujas y jeringas para insulina", u:"Para aplicar la insulina con pluma o jeringa.", c:["diabetes_insumos"], t:"disp", q:["agujas","jeringas","insulina"]},
  {re:"tapa ?bocas|protekta", id:"tapabocas", pa:"tapabocas", u:"Tapabocas desechables para protección respiratoria.", c:["tapabocas"], t:"disp", q:["tapabocas"]}
];
KB.forEach(k => { k.R = new RegExp(k.re); if (k.rxIf) k.RX = new RegExp(k.rxIf); });

const FORMLBL = {capsula_blanda:"Cápsulas blandas", capsula:"Cápsulas duras", tableta:"Tabletas", jarabe:"Jarabe o suspensión", gotas:"Gotas",
  crema:"Crema, gel o ungüento", polvo:"Polvo o sobres", gomas:"Gomitas", inyectable:"Inyectable", spray:"Spray o aerosol", dispositivo:"Dispositivo médico", otro:"Caja"};
const FORMEXP = {capsula_blanda:"cápsula de gelatina suave, fácil de tragar", capsula:"cápsula dura", tableta:"tableta para tomar con agua", jarabe:"líquido para tomar",
  gotas:"gotas", crema:"de uso externo, se aplica sobre la piel", polvo:"polvo para disolver en agua o en una bebida", gomas:"gomitas masticables",
  inyectable:"la aplica un profesional de la salud", spray:"se aplica en spray", dispositivo:"equipo o insumo de uso en casa", otro:""};
const GROUPS = {solido:["capsula","capsula_blanda","tableta","otro"], liquido:["jarabe","gotas"], gomas:["gomas"], topico:["crema","spray"], polvo:["polvo"]};
const PROMO = /pague|lleve|gratis|\bgtis\b|\bgrt\b|obsequio|duo ?pack|\(1\+1\)|2x1|oferta|\bprom\b|bombonera|extracontenido|dos frascos/;
const GENERIC = new Set(["vitamina","omega","acido","calcio","tiras","tiras50","aceite","carbonato","complejo","oferta","ofert","prom","test","aguja","aguj","jeringa",
  "lancetas","tapa","oxido","procaps","glucosa","gluco","colageno","nistatina","betametasona","betametaso","diclofenaco","diclofenac","polivitaminas","vit-","r-aguja","gumi","vit","multivit"]);
const STOP = new Set("a al algo alguna alguno algun busco buscando buscar cual cuales de del el ella ellos en es esta este esto estoy favor hay la las le lo los me mi mis necesito necesitaria para por porfa porfavor puedes puede que quiero quisiera recomiendas recomienda recomiendame se si sirve sirven su sus te tendran tendras tiene tienen tienes tu un una uno unos unas venden vendes y o hola buenas buenos dias tardes noches gracias producto productos favor alguien tengo tenga tener dame darme dar ver mostrar muestrame ayuda ayudame anos ano meses mes".split(" "));
const MODIF = /^(nino|ninos|nina|ninas|hijo|hija|hijos|bebe|bebes|adulto|adultos|mayor|mayores|jarabe|capsula|capsulas|tableta|tabletas|pastilla|pastillas|gomas|gomitas|crema|spray|gotas|polvo|sobres|presentacion|presentaciones|barato|barata|economico|economica|grande|pequeno|caja|frasco)$/;

/* ---------------------------------------------------------------------
   2. Intenciones por necesidad (orden = prioridad)
   --------------------------------------------------------------------- */
const F_DOLOR = [["Cápsulas o tabletas","solido"],["Jarabe","liquido"],["En la piel (spray o crema)","topico"]];
const F_ORAL = [["Cápsulas o tabletas","solido"],["Jarabe o gotas","liquido"]];
const F_VIT = [["Cápsulas o tabletas","solido"],["Gomitas","gomas"],["Polvo o sobres","polvo"],["Jarabe o gotas","liquido"]];
const INTENTS = [
  {id:"mascotas", re:/\b(perro|perra|perrito|gato|gata|gatito|mascota|veterinari|caballo|cachorro)/, cats:["mascotas"], ask:[], vet:1,
    intro:"Para mascotas tenemos estos productos de <b>uso veterinario</b>:", adv:"Úsalos solo con indicación del veterinario: la dosis depende de la especie y del peso del animal."},
  {id:"acaros", re:/acaro|colchon|polvo de la casa/, cats:["acaros"], ask:[], intro:"Para los ácaros del hogar tenemos:"},
  {id:"tapabocas", re:/tapaboca|mascarilla|cubreboca|kn ?95/, cats:["tapabocas"], ask:[], intro:"Estos son los tapabocas disponibles:"},
  {id:"emergencia", re:/dia despues|pastilla de emergencia|anticoncepcion de emergencia|sin proteccion|se rompio el condon|se rompio el preservativo/, cats:["anticoncepcion_emergencia"], ask:[],
    intro:"Para anticoncepción de emergencia tenemos:", adv:"Funciona mejor cuanto antes se tome. No reemplaza un método anticonceptivo regular ni protege contra infecciones de transmisión sexual. El químico farmacéutico puede orientarte sobre cómo tomarla."},
  {id:"anticoncepcion", re:/anticoncep|planificar|planificacion/, cats:["anticoncepcion"], ask:[], rxOk:1,
    intro:"Tenemos estos anticonceptivos orales. Todos requieren <b>valoración y fórmula médica</b>:", adv:"Tu médico o ginecólogo te ayuda a elegir el más adecuado para ti."},
  {id:"erectil", re:/ereccion|erectil|disfuncion sexual|impotencia/, cats:["erectil"], ask:[], rxOk:1,
    intro:"En el catálogo hay estas opciones, que requieren <b>fórmula médica</b>:", adv:"Consulta con tu médico: no deben usarse si tomas nitratos para el corazón."},
  {id:"animo", re:/dormir|insomnio|ansiedad|ansios|depresi|deprimid|nervios|estres|estresad|angustia|panico/, special:"animo"},
  {id:"peso", re:/bajar de peso|adelgaz|obesidad|rebajar|quemar grasa|perder peso/, cats:["peso"], ask:[], rxOk:1,
    intro:"En el catálogo hay esta opción, que requiere <b>valoración y fórmula médica</b>:", adv:"El control de peso se planea con un profesional de la salud, junto con alimentación y actividad física."},
  {id:"formula", re:/formula infantil|formula para (el )?bebe|leche (para|de) (bebe|tarro)|leche en polvo para|tetero/, cats:["bebe_formula"], ask:[], bebeOk:1,
    intro:"Estas son las fórmulas infantiles del catálogo:", adv:"La leche materna es el mejor alimento para el bebé. Si necesitas fórmula, elígela con el pediatra según la edad y las necesidades de tu bebé."},
  {id:"panalitis", re:/panalitis|rozadura|escaldad|colita roja|dermatitis del panal|irritacion del panal/, cats:["panalitis"], ask:[], bebeOk:1,
    intro:"Para la pañalitis te puede servir:", adv:"Cambia el pañal con frecuencia y deja la piel secar al aire. Si hay heridas, granitos con pus o no mejora en 3 días, consulta al pediatra."},
  {id:"vaginal", re:/flujo|candid|infeccion vaginal|vaginosis|picazon (vaginal|intima|en la vagina)|hongos? vaginal|hongos en la vagina/, cats:["vaginal_hongos"], ask:[],
    intro:"Para la candidiasis vaginal (picazón con flujo blanco espeso) hay opciones de venta libre:", adv:"Si es la primera vez, el flujo tiene mal olor o color verdoso, hay fiebre o dolor, o estás embarazada, consulta al médico: puede ser otra infección que requiere tratamiento con fórmula."},
  {id:"intima", re:/higiene intima|jabon intimo|zona intima/, cats:["intima"], ask:[], intro:"Para la higiene íntima tenemos:"},
  {id:"hongos", re:/hongo|pie de atleta|\btina\b|micosis|entre los dedos|onicomic/, cats:["hongos_piel"], ask:[],
    intro:"Para hongos en la piel te puede servir:", adv:"Mantén la zona limpia y seca. Si los hongos están en las uñas o no mejoras en 2 a 4 semanas, consulta al médico."},
  {id:"ojos", re:/\bojo|\bojos|lagrim|vista cansada|irritacion ocular|parpado/, cats:["ojo_seco","alergia_ojos"], ask:[],
    intro:"Para los ojos tenemos:", adv:"Si hay dolor fuerte, pus, visión borrosa o un golpe en el ojo, acude al médico."},
  {id:"tos", re:/\btos\b|toser|tosiendo|flema|garganta|carraspera/, cats:["tos"], ask:["edad"],
    intro:"Para aliviar la tos te puede servir:", adv:"Si la tos dura más de 3 semanas, hay fiebre alta, silbido en el pecho o dificultad para respirar, consulta al médico."},
  {id:"gripa", re:/gripa|gripe|resfri|congestion|nariz tapada|mocos|catarro|moqueo/, cats:["gripa","gripa_apoyo","defensas"], ask:["edad"],
    intro:"Para los síntomas de la gripa te puede servir:", adv:"Descansa e hidrátate bien. Si la fiebre pasa de 3 días o hay dificultad para respirar, consulta al médico."},
  {id:"alergia", re:/alergi|rinitis|estornud|picazon|comezon|ronchas|urticaria|rasquina/, cats:["alergia"], ask:["edad","formato"], formatos:F_ORAL,
    intro:"Para la alergia te puede servir:", adv:"Si se te hinchan los labios, la cara o la garganta, o te cuesta respirar, acude a urgencias de inmediato."},
  {id:"acidez", re:/acidez|reflujo|agriera|gastritis|ardor (en el|de|del) estomago|ulcera|indigest|vinagrera/, cats:["acidez"], ask:[], adulto:1,
    intro:"Para la acidez y el reflujo te puede servir:", adv:"Evita las comidas muy grasosas, el café y el alcohol, y no te acuestes justo después de comer. Si la acidez dura más de 2 semanas, tienes dificultad para tragar o pierdes peso sin razón, consulta al médico."},
  {id:"gases", re:/gases|inflamad|llenura|distension|barriga hinchada|estomago hinchado|flatulen|colon|colico/, cats:["gases","colon"], ask:["edad"], bebeOk:1,
    intro:"Para los gases y la inflamación abdominal te puede servir:", adv:"Si el dolor es muy fuerte, hay fiebre, vómito persistente o sangre en las heces, consulta al médico."},
  {id:"estrenimiento", re:/estren|no puedo ir al bano|no hago del cuerpo|no he podido ir al bano|transito lento|\bfibra\b/, cats:["estrenimiento"], ask:[],
    intro:"Para el estreñimiento te puede servir:", adv:"Toma suficiente agua y come frutas, verduras y cereales integrales. Si dura más de una semana o hay dolor fuerte o sangre, consulta al médico."},
  {id:"diarrea", re:/diarrea|soltura|deposiciones liquidas|flora intestinal|probiotic|estomago suelto/, cats:["diarrea"], ask:["edad"],
    intro:"Como apoyo para la diarrea te puede servir:", adv:"Lo más importante es hidratarse (suero oral). Consulta si hay sangre en las heces, fiebre alta, signos de deshidratación, si dura más de 3 días o si es un niño pequeño."},
  {id:"parasitos", re:/parasit|lombri|amiba|oxiuro|giardia|desparasit/, cats:["parasitos"], ask:["edad"],
    intro:"Para parásitos intestinales tenemos:", adv:"Lo ideal es confirmar el tipo de parásito con un examen de heces y que el médico indique el tratamiento, sobre todo en niños."},
  {id:"muscular", re:/muscul|espalda|torcedura|golpe|contractura|esguince|lumbago|cuello|torticolis|calambre|me torci/, cats:["dolor_muscular","dolor"], ask:["edad","formato"], formatos:F_DOLOR,
    intro:"Para el dolor muscular o por golpes te puede servir:", adv:"Aplica frío en las primeras 48 horas de un golpe. Si hay deformidad, no puedes apoyar o mover la zona, o el dolor no mejora en unos días, consulta al médico."},
  {id:"articulaciones", re:/articula|rodilla|artritis|artrosis|cartilago|coyuntura|cadera|desgaste/, cats:["articulaciones","dolor"], ask:["formato"], formatos:[["Cápsulas o tabletas","solido"],["Polvo o sobres","polvo"]], adulto:1,
    intro:"Para el cuidado de las articulaciones te puede servir:", adv:"Los suplementos para las articulaciones actúan a largo plazo. Si hay hinchazón, calor o enrojecimiento en la articulación, consulta al médico."},
  {id:"dolor", re:/dolor|duele|fiebre|temperatura|malestar|cefalea|jaqueca|migrana|colico menstrual|menstrua|muela/, cats:["dolor","fiebre"], ask:["edad","formato"], formatos:F_DOLOR,
    intro:"Para el dolor o la fiebre te puede servir:", adv:"Si el dolor es muy intenso, dura más de 3 días o la fiebre más de 3 días, consulta al médico. Para el dolor de muela, visita al odontólogo."},
  {id:"cabello", re:/cabello|\bpelo\b|calvicie|alopecia|\bunas\b|se me cae el pelo/, cats:["cabello"], ask:[], adulto:1,
    intro:"Para el cuidado del cabello y las uñas tenemos:", adv:"Si la caída es repentina o en parches, consulta al dermatólogo."},
  {id:"piel", re:/piel seca|reseca|resequedad|hidrat|humect|\bpiel\b/, cats:["piel_seca","piel"], ask:[],
    intro:"Para el cuidado de la piel te puede servir:"},
  {id:"embarazo", re:/(embaraz|gestante|lactancia|lactando).*(vitamin|suplement|hierro|folico)|(vitamin|suplement).*(embaraz|lactancia)|prenatal|acido folico/, cats:["embarazo_vitaminas"], ask:[], adulto:1, embOk:1,
    intro:"Estas son las vitaminas prenatales del catálogo:", adv:"Tu médico o ginecólogo debe indicarte cuál tomar y desde cuándo."},
  {id:"huesos", re:/hueso|osteopor|menopaus|vitamina d\b/, cats:["huesos"], ask:["formato"], formatos:F_VIT, adulto:1,
    intro:"Para los huesos te puede servir:", adv:"Si tienes osteoporosis diagnosticada, tu médico puede indicarte un tratamiento específico."},
  {id:"memoria", re:/memoria|concentra|olvid|estudiar|\bmente\b/, cats:["memoria","omega"], ask:[], adulto:1,
    intro:"Para apoyar la memoria y la concentración tenemos:", adv:"Dormir bien y una alimentación balanceada también ayudan mucho."},
  {id:"corazon", re:/corazon|trigliceri|colesterol|circulacion|cardiovascular/, cats:["omega"], ask:[], adulto:1, rxNote:"colesterol_rx",
    intro:"Como apoyo para la salud del corazón tenemos:", adv:"Si tienes el colesterol o los triglicéridos altos, tu médico puede formularte un tratamiento; el omega 3 es un complemento, no lo reemplaza."},
  {id:"defensas", re:/defensa|inmun|me enfermo|enfermo seguido|vitamina c\b/, cats:["defensas"], ask:["edad","formato"], formatos:F_VIT,
    intro:"Para apoyar las defensas te puede servir:"},
  {id:"vitaminas", re:/vitamin|cansancio|cansad|fatiga|energia|agotad|decaid|suplement|sin animo|desanimad|debilidad/, cats:["vitaminas","cansancio"], ask:["edad","formato"], formatos:F_VIT,
    intro:"Para complementar tu alimentación y apoyar la energía te puede servir:", adv:"Si el cansancio es intenso o dura varias semanas, consulta al médico: puede deberse a anemia, tiroides u otras causas."},
  {id:"diabetes", re:/diabet|glucosa|azucar en la sangre|glucometro|medir el azucar|insulina/, cats:["diabetes_insumos","diabetes_nutricion","diabetes_apoyo"], ask:[], rxNote:"diabetes_rx",
    intro:"Para el control de la diabetes en casa tenemos:", adv:"Tus medicamentos para la diabetes (como la metformina) requieren fórmula médica y se ajustan con tu médico."},
  {id:"presion", re:/tensiometro|medir (la )?presion|tomar (la )?presion/, cats:["presion"], ask:[], intro:"Para medir la presión arterial en casa tenemos:"},
  {id:"medicion", re:/termometro|prueba covid|test covid|bascula/, cats:["medicion"], ask:[], intro:"Tenemos estos equipos:"},
  {id:"golosina", re:/golosina|dulces|gomitas de dulce/, cats:["golosina"], ask:[], dulce:1, intro:"Gomitas de dulce (no son medicamentos):"}
];
// principios activos que no están en el catálogo -> necesidad equivalente
const NOCAT = [
  [/ibuprofeno|advil|aspirina|acido acetilsalicilico|paracetamol forte|dipirona|metamizol/, "dolor", "ibuprofeno"],
  [/loperamida|suero oral|electrolitos/, "diarrea", null], [/ranitidina|sal de frutas|hidroxido de aluminio|magnesia|sucralfato/, "acidez", null],
  [/buscapina|hioscina|butilbromuro/, "gases", null], [/desloratadina|clorfeniramina|difenhidramina/, "alergia", null],
  [/ambroxol|bromhexina|dextrometorfano|guaifenesina|acetilcisteina/, "tos", null], [/ketoconazol|terbinafina|miconazol/, "hongos", null],
  [/melatonina|valeriana/, "animo", null]
];
const ANTIBIOTIC = /amoxicilina|cefalexina|ciprofloxacino|doxiciclina|penicilina|ampicilina|cefradina|trimetoprim|antibiotico/;

/* ---------------------------------------------------------------------
   3. Seguridad: señales de alarma, autolesión y poblaciones especiales
   --------------------------------------------------------------------- */
const RED = [
  [/dolor (fuerte |intenso )?(en el|de|del) pecho|opresion en el pecho|presion en el pecho|me aprieta el pecho/, "dolor en el pecho"],
  [/(dificultad|problema|me cuesta|no puedo|no puede|le cuesta) (para )?respirar|falta de aire|me ahogo|se ahoga|ahogando|no respira|respira con dificultad/, "dificultad para respirar"],
  [/fiebre (muy )?(alta|persistente|de 39|de 40|de 41|que no (baja|cede|se quita))|fiebre (hace|por|desde hace|de) (mas de )?(3|tres|4|cuatro|5|cinco|varios|muchos) dias|39[,.]5|\b(40|41) ?(grados|°)/, "fiebre alta o persistente"],
  [/sangr(ado|e|ando) (abundante|mucho|que no para|no para|sin parar)|vomit\w* (con )?sangre|(heces|popo|materia fecal|orina|deposicion) con sangre|tos con sangre|tose sangre|escupe sangre/, "sangrado"],
  [/(hinchazon|se (me |le )?hincho|se (me |le )?hincharon|se (me |le )?inflamaron?) (de )?(la |los )?(cara|labios|lengua|garganta|parpados)|reaccion alergica (grave|fuerte|severa)|anafilaxia|no puedo tragar|se cierra la garganta/, "reacción alérgica severa"],
  [/convulsi|desmay|perdio el conocimiento|perdi el conocimiento|inconsciente|no reacciona|no despierta/, "convulsión o pérdida del conocimiento"],
  [/intoxica|sobredosis|envenen|se tomo (muchas|todas|varias|un frasco)|me tome (muchas|todas|varias|un frasco)|se trago|trago (veneno|pastillas|cloro|liquido)/, "posible intoxicación"],
  [/cara torcida|boca torcida|no puedo mover (un lado|el brazo|la pierna)|debilidad (de|en) un lado|habla enredada|no puede hablar|perdi la vision/, "signos de alarma neurológicos"],
  [/(peor|mas fuerte) dolor de cabeza de mi vida|dolor de cabeza (muy fuerte y )?(subito|repentino|insoportable)|rigidez (de|en el) cuello|nuca rigida/, "dolor de cabeza súbito e intenso"],
  [/(bebe|recien nacido|de \d+ (meses|semanas)).*(fiebre|no come|no quiere comer|morado)|fiebre.*(bebe|recien nacido)/, "fiebre o decaimiento en un bebé"],
  [/mordedura de (serpiente|culebra)|picadura de (alacran|escorpion|serpiente|culebra)|quemadura (grave|grande|extensa)|me quem(e|o) con acido/, "mordedura, picadura o quemadura grave"],
  [/(embaraz\w*).*(sangr|dolor fuerte|me duele mucho)|sangr\w*.*embaraz/, "sangrado o dolor en el embarazo"]
];
const SELFHARM = /suicid|quitarme la vida|no quiero vivir|hacerme dano|matarme|me quiero morir|acabar con mi vida|cortarme|no vale la pena vivir/;
function specialFlags(t, F){
  if (/embarazad|embarazo|gestante|estoy en embarazo|semanas de embarazo/.test(t)) F.emb = 1;
  if (/lactancia|lactando|amamant|dando pecho|dando seno/.test(t)) F.lac = 1;
  if (/hipertens|presion alta|tension alta/.test(t)) F.hta = 1;
  if (/diabet|azucar alta/.test(t)) F.dm = 1;
  if (/alergic[oa] a|alergia a (la |los |las )?(medicament|penicilina|aspirina|sulfa|ibuprofeno|acetaminofen)/.test(t)) F.alm = 1;
  if (/rinon|renal|dialisis|higado|hepatic|cirrosis/.test(t)) F.ren = 1;
  if (/anticoagul|warfarina|rivaroxaban|apixaban|clopidogrel|aspirina diaria/.test(t)) F.acg = 1;
  if (/asma|asmatic/.test(t)) F.asma = 1;
}
function cautions(edad, F, it){
  const out = [];
  const self = !edad || edad === "a";
  if (!self || (it && (it.vet || it.dulce || /acaros|tapabocas|presion|medicion/.test(it.id)))) F = {hta: F.hta && self, dm: F.dm && self};
  if (F.emb && !(it && it.embOk)) out.push("Como estás <b>embarazada</b>, consulta con tu médico o el químico farmacéutico antes de tomar cualquier producto, incluso vitaminas o productos naturales.");
  else if (F.emb) out.push("En el embarazo, la vitamina adecuada y la dosis las define tu médico.");
  if (F.lac) out.push("Durante la <b>lactancia</b>, confirma con tu médico o el químico farmacéutico que el producto sea seguro para tu bebé.");
  if (edad === "b") out.push("Para <b>bebés</b>, consulta al pediatra antes de darle cualquier producto: la dosis depende del peso y de la edad exacta.");
  if (edad === "n") out.push("Para <b>niños</b>, la dosis depende de la edad y del peso: revisa la tabla del empaque y confírmala con el pediatra o el químico farmacéutico.");
  if (edad === "m") out.push("En <b>adultos mayores</b> conviene confirmar con el médico, sobre todo si ya toman otros medicamentos.");
  if (F.hta) out.push("Si tienes <b>presión alta</b>, evita los antigripales con descongestionante y los antiinflamatorios sin consultar antes.");
  if (F.dm) out.push("Si tienes <b>diabetes</b>, revisa la etiqueta: algunos jarabes y gomitas contienen azúcar. Consulta si tienes dudas.");
  if (F.alm) out.push("Como eres <b>alérgico a un medicamento</b>, revisa los componentes del empaque y confírmalos con el químico farmacéutico.");
  if (F.ren) out.push("Con <b>enfermedad renal o del hígado</b>, algunos medicamentos requieren ajuste: consulta antes de usarlos.");
  if (F.acg) out.push("Si tomas <b>anticoagulantes</b>, evita el Ginkgo biloba, la vitamina E y el omega 3 en dosis altas y los antiinflamatorios sin consultar.");
  if (F.asma && it && /dolor|muscular/.test(it.id)) out.push("Si tienes <b>asma</b>, algunos antiinflamatorios pueden empeorarla: consulta antes.");
  return out;
}

/* ---------------------------------------------------------------------
   4. Estado, catálogo enriquecido y utilidades
   --------------------------------------------------------------------- */
let E, P, D, INFO = [], FAM = new Map(), BRAND = new Set(), QTERMS = [], BUY = new Map();
const st = {open:false, pend:null, F:{}, edad:null, last:[], bolsa:new Map(), waitBuyer:false, started:false};

function enrich(){
  E = window.ESTANTERIA; P = E.P; D = E.D;
  const qs = new Set();
  P.forEach((p, i) => {
    const txt = norm(p.n + " " + p.d);
    const k = KB.find(k => k.R.test(txt)) || null;
    const rx = !!p.rx || !!(k && (k.rx || (k.RX && k.RX.test(txt))));
    const fw = norm(p.n).replace(/^(ofert\w*( precio especial)?|ob|prom|r-)\s+/, "").split(/\s+/)[0].replace(/[^a-z0-9-]/g, "");
    const fam = (k ? k.id : "x") + "|" + fw;
    const units = Math.max(0, ...[...(p.p || "").matchAll(/×\s*(\d+)/g)].map(m => +m[1]));
    INFO[i] = {k, rx, ctrl: !!(k && k.rx === 2), vet: !!(p.vet || (k && k.t === "vet")), fam, units, promo: PROMO.test(txt), txt,
      s: norm(p.n + " " + p.d + " " + (k ? k.pa + " " + (k.q || []).join(" ") : "") + " " + p.c)};
    if (!FAM.has(fam)) FAM.set(fam, []); FAM.get(fam).push(i);
    if (fw.length >= 4 && !GENERIC.has(fw) && !/^\d/.test(fw)) BRAND.add(fw);
    if (k && k.q) k.q.forEach(q => qs.add(norm(q)));
  });
  QTERMS = [...qs].sort((a, b) => b.length - a.length);
  D.compradores.codigos.forEach((c, k) => BUY.set(String(c), k));
}
const pop = i => P[i].b || 0;
function famOf(i){ return FAM.get(INFO[i].fam) || [i]; }
function imgOf(i){
  const src = IMG[P[i].c];
  return src ? `<img src="${src}" alt="" loading="lazy">` : E.svgOf(i, "art");
}
function formatoOf(i){
  const p = P[i], d = norm(p.d + " " + p.n);
  if (/unigel/.test(d)) return "Unigel: una cápsula blanda que trae varios medicamentos en una sola toma.";
  if (/g-?tabs|\bgtab\b|geltab/.test(d)) return "G-tabs: tableta recubierta con gelatina, fácil de tragar.";
  if (/ovul/.test(d)) return "Óvulo vaginal.";
  if (/transdermico/.test(d)) return "Parche que se pega sobre la piel.";
  if (/\bxr\b|\blp\b|liberacion prolongada/.test(d)) return "Liberación prolongada: libera el medicamento poco a poco durante el día.";
  if (/\bfdt\b|bucodisp|\bfast\b/.test(d)) return "Tableta que se disuelve en la boca.";
  if (/\bec\b/.test(d) && p.f === "capsula_blanda") return "Cápsulas blandas con cubierta entérica: se disuelven en el intestino y no en el estómago.";
  const f = p.f === "otro" ? (/inhal|dosis/.test(d) ? "spray" : null) : p.f;
  if (!f) return esc(p.p || "Consulta el empaque") + ".";
  const ex = FORMEXP[f];
  return FORMLBL[f] + (ex ? ": " + ex : "") + ".";
}
function nameWithPres(i){ const p = P[i]; return `${esc(p.n)}${p.p ? " — " + esc(p.p) : ""}`; }

/* ---------------------------------------------------------------------
   5. Render de mensajes
   --------------------------------------------------------------------- */
const log = () => $("#pLog");
function scrollEnd(el){ const L = log(); if (el && el.offsetTop - L.scrollTop > L.clientHeight * .9) L.scrollTo({top: el.offsetTop - 10, behavior: RM ? "auto" : "smooth"}); else L.scrollTo({top: L.scrollHeight, behavior: RM ? "auto" : "smooth"}); }
function addUser(text){
  const d = document.createElement("div"); d.className = "pm me"; d.innerHTML = `<div class="bb">${esc(text)}</div>`;
  log().appendChild(d); scrollEnd();
}
let queue = Promise.resolve();
function bot(html, chips, wide){
  queue = queue.then(async () => {
    const t = document.createElement("div"); t.className = "pm p-typing"; t.innerHTML = `<img class="av" src="${MASC.avatar || ""}" alt=""><div class="bb"><i></i><i></i><i></i></div>`;
    log().appendChild(t); scrollEnd();
    await sleep(Math.min(900, 280 + html.length * .9));
    t.remove();
    const d = document.createElement("div"); d.className = "pm" + (wide ? " wide" : "");
    d.innerHTML = `<img class="av" src="${MASC.avatar || ""}" alt=""><div class="bb">${html}</div>`;
    log().appendChild(d);
    let c = null;
    if (chips && chips.length){
      c = document.createElement("div"); c.className = "p-chips";
      c.innerHTML = chips.map(ch => { const [lab, val, alt] = Array.isArray(ch) ? ch : [ch, ch];
        return `<button class="p-chip${alt ? " alt" : ""}" data-say="${esc(val)}">${esc(lab)}</button>`; }).join("");
      log().appendChild(c);
    }
    scrollEnd(d);
  });
  return queue;
}
function card(i, o = {}){
  const p = P[i], I = INFO[i], k = I.k;
  const tags = [];
  if (I.rx) tags.push(`<span class="tag rx">℞ ${I.ctrl ? "Control especial · fórmula médica" : "Requiere fórmula médica"}</span>`);
  if (I.vet) tags.push(`<span class="tag vet">Uso veterinario</span>`);
  if (I.promo) tags.push(`<span class="tag pro">Promoción</span>`);
  if (o.pop && p.b) tags.push(`<span class="tag pop">${fmt(p.b)} compradores</span>`);
  const uso = k ? esc(k.u) : "No tengo la ficha de uso de este producto. Confírmalo con el químico farmacéutico antes de comprarlo.";
  const n = famOf(i).length;
  const inCart = st.bolsa.has(i);
  const extra = o.why ? `<p class="p-note">${o.why}</p>` : "";
  const warn = (k && k.w && !o.mini) ? `<p class="p-note">⚠ ${esc(k.w)}</p>` : "";
  const price = p.pr ? `<p><em>Precio de referencia:</em> $${fmt(p.pr)}</p>` : "";
  return `<div class="pc${o.mini ? " mini" : ""}" data-i="${i}"><div class="im">${imgOf(i)}</div><div class="bd">
    <b>${esc(p.n)}</b>${p.p ? `<span class="pr">${esc(p.p)}</span>` : ""}<span class="cd">Código ${p.c}</span>
    ${o.mini ? `<p>${uso}</p>` : `<p><em>Para qué sirve:</em> ${uso}</p><p><em>Formato:</em> ${formatoOf(i)}</p>`}${price}
    ${tags.length ? `<div class="tags">${tags.join("")}</div>` : ""}${warn}${extra}
    <div class="ac"><button class="add${inCart ? " done" : ""}" data-act="add">${inCart ? "✓ En el pedido" : (I.rx ? "Agregar (con fórmula)" : "Agregar al pedido")}</button>
    <button data-act="ficha">Ver ficha</button>${!o.mini && n > 1 ? `<button data-act="pres">Otras presentaciones (${n - 1})</button>` : ""}</div></div></div>`;
}
const CLOSE = [["Agregar al pedido", "__add_last"], ["¿Cuánto cuesta?", "precio"], ["Ver otra presentación", "otra presentacion"], ["Buscar otra cosa", "__menu", 1]];

/* ---------------------------------------------------------------------
   6. Búsqueda y selección
   --------------------------------------------------------------------- */
function cleanTerms(t){
  return t.replace(/(vitamina|vit)\s+([abcde])\b/g, "vitamina_$2").split(/[^a-z0-9_.%-]+/)
    .filter(w => w && !STOP.has(w) && (w.length > 2 || /^\d/.test(w)) && !MODIF.test(w)).map(w => w.replace("_", " "));
}
function directSearch(t){
  const keys = new Set(), words = t.split(/[^a-z0-9-]+/).filter(Boolean);
  for (const w of words){
    if (w.length < 4 || STOP.has(w)) continue;
    if (BRAND.has(w)) { keys.add(w); continue; }
    if (w.length >= 5) for (const b of BRAND) if (b.startsWith(w) || (w.startsWith(b) && b.length >= 5)) { keys.add(b); break; }
  }
  for (const q of QTERMS) if (new RegExp("(^|[^a-z])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)").test(t)) keys.add(q);
  // términos no genéricos que aparecen en un único lugar del catálogo (ej. códigos)
  const code = t.match(/\b[35]000\d{5}\b/); if (code) keys.add(code[0]);
  if (!keys.size) return null;
  const K = [...keys];
  let hits = P.map((_, i) => i).filter(i => K.some(k => INFO[i].s.includes(k)));
  const extra = cleanTerms(t).filter(w => !K.some(k => k.includes(w) || w.includes(k)));
  if (extra.length){ const h2 = hits.filter(i => extra.every(w => INFO[i].s.includes(w))); if (h2.length) hits = h2; }
  return hits.length ? {hits, keys: K} : null;
}
function looseSearch(t){
  const terms = cleanTerms(t).filter(w => w.length >= 4);
  if (!terms.length) return [];
  const res = terms.map(w => new RegExp("(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  return P.map((_, i) => i).filter(i => res.some(r => r.test(INFO[i].s))).sort((a, b) => pop(b) - pop(a));
}
function preferScore(i, pref){
  const p = P[i], I = INFO[i]; let s = Math.log10(1 + pop(i)) * 10;
  if (pref.formato && pref.formato !== "any") s += GROUPS[pref.formato].includes(p.f) ? 60 : -40;
  if (pref.edad === "b"){ s += ["gotas","jarabe","crema","polvo"].includes(p.f) ? 80 : -200; }
  else if (pref.edad === "n"){ if (["jarabe","gotas","gomas"].includes(p.f) || /kids|pediat|infantil|jalea/.test(I.txt)) s += 45; else if (I.k && I.k.k) s -= 30; }
  else if (pref.edad) { if (/kids|pediat|infantil|\bped\b|jalea/.test(I.txt)) s -= 40; if (I.k && I.k.k && ["jarabe","gotas"].includes(p.f) && pref.formato !== "liquido") s -= 20; }
  if (/\binst\b|insti|institucional|panama|pricesmart/.test(I.txt)) s -= 25;
  return s;
}
function bestOfFamily(list, pref){ return [...list].sort((a, b) => preferScore(b, pref) - preferScore(a, pref))[0]; }
function edadOk(k, edad){
  if (!k) return false;
  const e = k.e || "t";
  if (edad === "b") return !!k.bb || e === "b";
  if (edad === "n") return e === "n" || e === "t";
  return e === "a" || e === "t";
}
function valueAlternative(i){
  const fam = famOf(i).filter(j => j !== i && !INFO[j].vet);
  const promo = fam.filter(j => INFO[j].promo).sort((a, b) => pop(b) - pop(a))[0];
  if (promo != null) return `💡 <b>Alternativa de valor:</b> ${nameWithPres(promo)} (promoción del catálogo, código ${P[promo].c}).`;
  const big = fam.filter(j => INFO[j].units > INFO[i].units * 1.4 && P[j].f === P[i].f).sort((a, b) => INFO[b].units - INFO[a].units)[0];
  if (big != null) return `💡 Si lo usas con frecuencia, también está ${nameWithPres(big)}, que rinde más (código ${P[big].c}).`;
  return "";
}

/* ---------------------------------------------------------------------
   7. Flujos de conversación
   --------------------------------------------------------------------- */
function parseEdad(t){
  const m = t.match(/(\d{1,2})\s*(anos|ano|meses|mes)\b/);
  if (m){ const n = +m[1]; if (/mes/.test(m[2])) return n < 24 ? "b" : "n"; return n < 2 ? "b" : n < 12 ? "n" : n < 60 ? "a" : "m"; }
  if (/\bbebe|recien nacido|lactante|menor de (dos|2)/.test(t)) return "b";
  if (/\bnino|\bnina|\bhijo|\bhija|\bninos|nene|infantil|pediatr|chiquit|sobrin/.test(t)) return "n";
  if (/adulto mayor|abuel|tercera edad|anciano|mayor de (60|65|70)/.test(t)) return "m";
  if (/adulto|para mi\b|\byo\b|grande|adolescente|mi (esposo|esposa|mama|papa|pareja)/.test(t)) return "a";
  return null;
}
function parseFormato(t){
  if (/igual|cualquiera|no importa|lo que sea|da lo mismo/.test(t)) return "any";
  if (/goma|gomita|masticable/.test(t)) return "gomas";
  if (/jarabe|suspension|liquid|gota/.test(t)) return "liquido";
  if (/crema|\bgel\b|unguento|pomada|topic|untar|spray|aerosol|en la piel/.test(t)) return "topico";
  if (/polvo|sobre|sachet/.test(t)) return "polvo";
  if (/capsul|tableta|pastilla|comprimid|pepa/.test(t)) return "solido";
  return null;
}
const EDAD_CHIPS = [["Adulto","adulto"],["Niño (2 a 11 años)","nino"],["Bebé (menor de 2 años)","bebe"],["Adulto mayor","adulto mayor"]];
function startIntent(it, t){
  const e = parseEdad(t) || (it.adulto || /embaraz|lactan|amamant/.test(t) ? "a" : null);
  st.pend = {it, edad: e, formato: parseFormato(t), asked: 0};
  next();
}
function next(){
  const p = st.pend, it = p.it;
  if (it.ask.includes("edad") && !p.edad && p.asked < 2){ p.asked++; p.q = "edad";
    bot("Para orientarte mejor: ¿es para un adulto o para un niño?", EDAD_CHIPS); return; }
  if (it.ask.includes("formato") && !p.formato && p.asked < 2 && p.edad !== "b"){ p.asked++; p.q = "formato";
    bot(p.edad === "n" ? "¿Qué presentación le queda más fácil al niño?" : "¿Qué presentación prefieres?", [...(it.formatos || F_ORAL), ["Me da igual","me da igual",1]]); return; }
  st.pend = null; st.lastIt = it; st.lastPref = {edad: p.edad, formato: p.formato}; recommend(it, p);
}
function recommend(it, pref){
  const edad = pref.edad || "a";
  if (edad === "b" && !it.bebeOk){
    bot(`En bebés menores de 2 años no te recomiendo ${it.id === "vitaminas" || it.id === "defensas" ? "suplementos" : "medicamentos"} sin la valoración del <b>pediatra</b>: la dosis depende del peso y muchos productos no están indicados a esa edad.<span class="p-note">Si el bebé tiene fiebre, no quiere comer, está muy decaído o le cuesta respirar, llévalo a urgencias.</span>`,
      [["Pañalitis","panalitis"],["Fórmula infantil","formula infantil"],["Gases y cólicos del bebé","gases bebe"],["Buscar otra cosa","__menu",1]]);
    return;
  }
  if (it.adulto && edad === "n" && it.id !== "huesos"){
    bot(`Para niños, ${it.id === "acidez" ? "la acidez o el reflujo deben ser valorados por el pediatra" : "este tipo de producto debe indicarlo el pediatra"}. Te sugiero consultarlo antes de comprar.`, [["Buscar otra cosa","__menu",1]]);
    return;
  }
  const cand = [];
  P.forEach((p, i) => { const I = INFO[i], k = I.k; if (!k || !k.c) return;
    if (!k.c.some(c => it.cats.includes(c))) return;
    if (I.vet && !it.vet) return; if (k.t === "dulce" && !it.dulce) return;
    if (I.rx && !it.rxOk) return;
    if (!it.vet && !it.dulce && k.t !== "disp" && k.t !== "hogar" && !edadOk(k, edad)) return;
    if ((!edad || edad === "a") && ((st.F.emb || st.F.lac) && k.ne || st.F.hta && k.nh)) return;
    if (edad === "b" && k.t !== "disp" && !["gotas","jarabe","crema","polvo"].includes(p.f)) return;
    cand.push(i); });
  const fams = new Map();
  cand.forEach(i => { const f = INFO[i].fam; if (!fams.has(f)) fams.set(f, []); fams.get(f).push(i); });
  const ranked = [...fams.values()].map(list => {
    const b = bestOfFamily(list, {...pref, edad});
    const k = INFO[b].k; const ci = Math.min(...k.c.map(c => it.cats.indexOf(c)).filter(x => x >= 0));
    const tot = list.reduce((s, i) => s + pop(i), 0);
    let sc = -ci * 400 + preferScore(b, {...pref, edad}) + Math.log10(1 + tot) * 12;
    return {b, sc};
  }).sort((a, b) => b.sc - a.sc);
  const top = ranked.slice(0, 3).map(r => r.b);
  const cau = cautions(edad, st.F, it);
  if (!top.length){
    bot(`No encontré opciones de venta libre en nuestro catálogo para eso${edad === "n" ? " en niños" : ""}. Te sugiero consultar con el químico farmacéutico o tu médico.`, [["Buscar otra cosa","__menu",1]]);
    return;
  }
  st.last = top;
  let html = `<p>${it.intro}</p>` + (cau.length ? cau.map(c => `<span class="p-warn">${c}</span>`).join("") : "") + top.map(i => card(i)).join("");
  const va = valueAlternative(top[0]); if (va) html += `<p class="p-note">${va}</p>`;
  if (it.rxNote){
    const rxs = P.map((_, i) => i).filter(i => INFO[i].k && INFO[i].k.c && INFO[i].k.c.includes(it.rxNote));
    const names = [...new Set(rxs.map(i => P[i].n.split(" ")[0]))].slice(0, 5);
    if (names.length) html += `<p class="p-note">También tenemos medicamentos con <b>fórmula médica</b> para esto (${esc(names.join(", "))}); se despachan solo con fórmula vigente.</p>`;
  }
  if (it.adv) html += `<p class="p-note">${it.adv}</p>`;
  html += `<p>¿Quieres agregar alguno a tu pedido, conocer el precio o ver otra presentación?</p>`;
  bot(html, CLOSE, true);
}
function showDirect(res, t){
  const fams = new Map();
  res.hits.forEach(i => { const f = INFO[i].fam; if (!fams.has(f)) fams.set(f, []); fams.get(f).push(i); });
  const pref = {edad: parseEdad(t), formato: parseFormato(t)};
  const famPop = l => l.reduce((s, i) => s + pop(i), 0) * (INFO[l[0]].rx ? .2 : 1) * (INFO[l[0]].vet ? .3 : 1);
  const list = [...fams.values()].sort((a, b) => famPop(b) - famPop(a));
  const brands = new Set(res.hits.map(i => INFO[i].fam.split("|")[1]));
  let top, intro;
  if (list.length > 1 && brands.size === 1){
    top = list.slice(0, 3).map(l => bestOfFamily(l, pref));
    const forms = [...new Set(res.hits.map(i => (FORMLBL[P[i].f] || "").toLowerCase()).filter(f => f && f !== "caja"))].slice(0, 4);
    intro = `Sí, tenemos <b>${esc(P[top[0]].n.split(" ")[0])}</b> en ${res.hits.length} presentaciones${forms.length ? " (" + forms.join(", ") + ")" : ""}. Estas son las más compradas:`;
  } else if (list.length === 1){
    const L = [...list[0]].sort((a, b) => preferScore(b, pref) - preferScore(a, pref));
    top = L.slice(0, 3);
    intro = L.length > 1 ? `Sí, tenemos <b>${esc(P[L[0]].n.split(" ")[0])}</b> en ${L.length} presentaciones. Estas son las más compradas${pref.formato && pref.formato !== "any" ? " en el formato que buscas" : ""}:`
      : `Sí, lo tenemos en el catálogo:`;
  } else {
    top = list.slice(0, 3).map(l => bestOfFamily(l, pref));
    intro = `Encontré ${list.length > 3 ? "varias opciones; estas son las más compradas" : "estas opciones"} en el catálogo:`;
  }
  st.last = top;
  const anyRx = top.some(i => INFO[i].rx), anyVet = top.some(i => INFO[i].vet);
  const cau = top.every(i => INFO[i].vet || (INFO[i].k && /disp|hogar|dulce/.test(INFO[i].k.t || ""))) ? [] : cautions(pref.edad, st.F, null);
  let html = `<p>${intro}</p>`;
  if (anyRx) html += `<span class="p-warn">℞ ${top.every(i => INFO[i].rx) ? "Este medicamento requiere" : "Los marcados con ℞ requieren"} la presentación de una <b>fórmula médica vigente</b> para su despacho.</span>`;
  if (anyVet) html += `<span class="p-warn">Los productos de uso veterinario no son para personas.</span>`;
  html += cau.map(c => `<span class="p-warn">${c}</span>`).join("");
  html += top.map(i => card(i)).join("");
  const va = valueAlternative(top[0]); if (va) html += `<p class="p-note">${va}</p>`;
  if (list.length === 1 && list[0].length > 3) html += `<p class="p-note">Hay ${list[0].length - 3} presentaciones más: toca «Otras presentaciones».</p>`;
  html += `<p>¿Quieres agregarlo a tu pedido, conocer el precio o ver otra presentación?</p>`;
  bot(html, CLOSE, true);
}
function showPresentations(i){
  const L = [...famOf(i)].sort((a, b) => pop(b) - pop(a));
  if (L.length < 2) return bot(`<b>${esc(P[i].n)}</b> solo tiene esta presentación en el catálogo${P[i].p ? " (" + esc(P[i].p) + ")" : ""}.`, [["Agregar al pedido","__add_last"],["Buscar otra cosa","__menu",1]]);
  st.last = L;
  bot(`<p><b>${esc(P[i].n.split(" ")[0])}</b>: ${L.length} presentaciones en el catálogo.</p>` + L.map(j => `<div class="p-row" data-i="${j}"><div class="im">${imgOf(j)}</div>
    <div><b>${esc(P[j].n)}</b><small>${esc(P[j].p || FORMLBL[P[j].f] || "")} · código ${P[j].c}${INFO[j].promo ? " · promoción" : ""}${INFO[j].rx ? " · ℞ fórmula" : ""}</small></div>
    <button data-act="add">${st.bolsa.has(j) ? "✓" : "Agregar"}</button></div>`).join(""),
    [["Ver mi pedido","ver pedido"],["Buscar otra cosa","__menu",1]], true);
}
function crossSell(i){
  const recs = (D.recsProducto[i] || []).filter(([j]) => !INFO[j].rx && !INFO[j].vet && !(INFO[j].k && INFO[j].k.t === "dulce") && !st.bolsa.has(j) && INFO[j].fam !== INFO[i].fam).slice(0, 2);
  if (!recs.length) return;
  bot(`<p>Quienes compran <b>${esc(P[i].n)}</b> en la tienda también suelen llevar:</p>` +
    recs.map(([j, com]) => card(j, {mini: 1, why: `${fmt(com)} personas compraron ambos.`})).join("") +
    `<p class="p-note">Sugerencia del recomendador ítem–ítem del proyecto (coseno sobre compras reales 2013–2022).</p>`,
    [["Ver mi pedido","ver pedido"],["Seguir buscando","__menu",1]], true);
}
function addToCart(i, silent){
  st.bolsa.set(i, (st.bolsa.get(i) || 0) + 1); updateBadge();
  document.querySelectorAll(`.pc[data-i="${i}"] button[data-act="add"], .p-row[data-i="${i}"] button[data-act="add"]`).forEach(b => { b.classList.add("done"); b.textContent = b.closest(".p-row") ? "✓" : "✓ En el pedido"; });
  if (silent) return;
  const I = INFO[i];
  bot(`Listo, agregué <b>${esc(P[i].n)}</b>${P[i].p ? ` (${esc(P[i].p)})` : ""} a tu pedido.` +
    (I.rx ? `<span class="p-warn">℞ Recuerda presentar la <b>fórmula médica vigente</b> al reclamarlo${I.ctrl ? " (es un medicamento de control especial)" : ""}.</span>` : ""),
    [["Ver mi pedido","ver pedido"],["¿Cuánto cuesta?","precio"],["Seguir buscando","__menu",1]]).then(() => crossSell(i));
}
function updateBadge(){
  const n = [...st.bolsa.values()].reduce((a, b) => a + b, 0);
  const b = $("#pBadge"), c = $("#pCartN");
  b.textContent = c.textContent = n; b.classList.toggle("on", n > 0); c.classList.toggle("on", n > 0);
  dispatchEvent(new CustomEvent("pedido:cambio", {detail: n}));
}
function showCart(){
  if (!st.bolsa.size){ bot("Tu pedido está vacío. Cuéntame qué buscas y te ayudo a encontrarlo.", MENU); return; }
  const rows = [...st.bolsa.entries()].map(([i, q]) => `<div class="p-row" data-i="${i}"><div class="im">${imgOf(i)}</div>
    <div><b>${q > 1 ? q + " × " : ""}${esc(P[i].n)}</b><small>${esc(P[i].p || "")} · código ${P[i].c}${INFO[i].rx ? " · ℞ fórmula" : ""}</small></div>
    <button class="rm" data-act="rm">Quitar</button></div>`).join("");
  const n = [...st.bolsa.values()].reduce((a, b) => a + b, 0);
  const rx = [...st.bolsa.keys()].filter(i => INFO[i].rx);
  bot(`<p><b>Tu pedido</b></p>${rows}<div class="p-tot"><span>${n} ${n === 1 ? "unidad" : "unidades"}</span><span>${st.bolsa.size} ${st.bolsa.size === 1 ? "producto" : "productos"}</span></div>` +
    (rx.length ? `<span class="p-warn">℞ ${rx.length === 1 ? "1 producto requiere" : rx.length + " productos requieren"} fórmula médica vigente.</span>` : ""),
    [["Finalizar pedido","finalizar pedido"],["Vaciar pedido","vaciar pedido",1],["Seguir buscando","__menu",1]], true);
}
function finish(){
  if (!st.bolsa.size){ showCart(); return; }
  const rx = [...st.bolsa.keys()].filter(i => INFO[i].rx);
  const codes = [...st.bolsa.entries()].map(([i, q]) => `<li>${q} × ${esc(P[i].n)} ${P[i].p ? "(" + esc(P[i].p) + ")" : ""} — ${P[i].c}</li>`).join("");
  bot(`<p>¡Gracias! Este es el resumen de tu pedido:</p><ul>${codes}</ul>` +
    (rx.length ? `<span class="p-warn">Para despachar ${rx.map(i => esc(P[i].n)).join(", ")} debes presentar la fórmula médica vigente.</span>` : "") +
    `<p class="p-note">Esto es un prototipo académico: el pedido no se envía a ninguna tienda. El precio y la disponibilidad se confirman al facturar.</p>`,
    [["Empezar de nuevo","__reset",1]]);
}
function priceMsg(){
  const L = st.last.length ? st.last : [...st.bolsa.keys()];
  const withP = L.filter(i => P[i].pr);
  if (withP.length){ bot(withP.map(i => `<b>${esc(P[i].n)}</b>${P[i].p ? " (" + esc(P[i].p) + ")" : ""}: $${fmt(P[i].pr)}`).join("<br>") + `<span class="p-note">Precio de referencia calculado con las facturas históricas; el valor final se confirma al facturar.</span>`, CLOSE); return; }
  bot("En este prototipo no tengo la lista de precios vigente: los datos del proyecto son facturas históricas de la tienda de colaboradores y el valor se confirma al facturar. ¿Quieres que lo agregue a tu pedido para que lo confirmes allí?",
    [["Sí, agrégalo","__add_last"],["Ver otra presentación","otra presentacion"],["Buscar otra cosa","__menu",1]]);
}
function buyerRecs(k){
  st.waitBuyer = false;
  const C = D.compradores, code = C.codigos[k], hist = C.historial[k] || [];
  const recs = (C.recs[k] || []).filter(([j]) => !INFO[j].rx && !INFO[j].vet && !(INFO[j].k && INFO[j].k.t === "dulce")).slice(0, 3);
  if (!recs.length){ bot(`El comprador ${code} tiene muy pocas compras para encontrar compradores parecidos. Cuéntame qué necesitas y te ayudo.`, MENU); return; }
  st.last = recs.map(r => r[0]);
  const kk = D.metodo.k;
  bot(`<p>Comprador <b>${code}</b>: ${fmt(hist.length)} productos distintos comprados entre ${C.desde[k]} y ${C.hasta[k]}. Según los ${kk} compradores con hábitos más parecidos, te sugiero:</p>` +
    recs.map(([j, sop, because]) => card(j, {why: `Porque compraste <b>${esc(P[because].n)}</b>. Lo llevan ${fmt(sop)} de tus ${kk} compradores más parecidos.`})).join("") +
    `<p class="p-note">Recomendador usuario–usuario del proyecto (k = ${kk}); nunca sugiere algo que ya compraste. Los medicamentos con fórmula no se sugieren aquí.</p>`,
    [["Ver todas sus recomendaciones","__buyer_" + k],["Agregar al pedido","__add_last"],["Buscar otra cosa","__menu",1]], true);
}
const MENU = [["Buscar un producto","__buscar"],["Tengo un síntoma","__sintoma"],["Vitaminas y suplementos","vitaminas"],["Recomiéndame según mis compras","__compras"],["Ver mi pedido","ver pedido",1]];
function welcome(){
  log().innerHTML = `<div class="p-hero"><img src="${MASC.cuerpo || MASC.avatar || ""}" alt="Proby, la mascota asistente"><div><b>¡Hola! Soy Proby.</b>
    Te ayudo a encontrar medicamentos, vitaminas y productos de bienestar de la tienda de colaboradores Procaps.</div></div>`;
  const chips = [...MENU];
  if (E.sheetOpen === "detail" && E.detailItem >= 0) chips.unshift([`Sobre ${P[E.detailItem].n}`, "__item_" + E.detailItem]);
  if (E.sheetOpen === "buyer" && E.curBuyer >= 0) chips.unshift([`Recomendar al comprador ${D.compradores.codigos[E.curBuyer]}`, "__buyer_rec_" + E.curBuyer]);
  bot(`Escríbeme el <b>nombre de un producto</b> (por ejemplo, «Dolofen» o «vitamina E») o <b>lo que necesitas</b> (por ejemplo, «algo para la acidez»). Tengo ${fmt(P.length)} productos en el catálogo.`, chips);
  st.started = true;
}

/* ---------------------------------------------------------------------
   8. Enrutador principal
   --------------------------------------------------------------------- */
function handle(raw, label){
  const text = String(raw).trim(); if (!text) return;
  if (text.startsWith("__")) return command(text);
  addUser(label || text);
  let t = norm(text).replace(/\s+/g, " ")
    .replace(/paracetamol/g, "acetaminofen").replace(/acetaminofem/g, "acetaminofen").replace(/omega ?3|omega tres/g, "omega")
    .replace(/tapaboca\b/g, "tapabocas").replace(/\bpastillas?\b/g, "tabletas").replace(/\bvit\b/g, "vitamina");

  // 1) seguridad primero
  if (SELFHARM.test(t)){
    st.pend = null;
    bot(`<span class="p-alarm">Siento mucho que estés pasando por esto, y me alegra que lo hayas escrito. <b>No estás solo ni sola.</b> Habla ahora mismo con alguien que pueda ayudarte: en Colombia puedes llamar gratis a la <b>Línea 192, opción 4</b> (salud mental). Si estás en peligro inmediato, llama al <b>123</b> o ve a urgencias.</span><p>Si puedes, busca a una persona de confianza para que te acompañe. Aquí sigo si quieres contarme cómo te sientes.</p>`);
    return;
  }
  const red = RED.find(([re]) => re.test(t));
  if (red){
    st.pend = null;
    bot(`<span class="p-alarm">⚠ Lo que describes (<b>${red[1]}</b>) puede ser una <b>señal de alarma</b>. Acude de inmediato a un servicio de <b>urgencias</b> o llama a la <b>línea 123</b>. No esperes a que pase ni te automediques.</span>`,
      [["Entendido","__menu",1]]);
    return;
  }
  specialFlags(t, st.F);

  // 2) respuesta a una pregunta pendiente
  if (st.pend){
    const p = st.pend, e = parseEdad(t), f = parseFormato(t);
    if (e) p.edad = e; if (f && p.edad !== "b") p.formato = f;
    if (e || f || (p.q === "edad" && /no se|da igual|cualquiera/.test(t))){ if (!p.edad) p.edad = "a"; return next(); }
    st.pend = null;
  }
  if (st.lastIt && t.split(" ").length <= 5 && !INTENTS.some(x => x.re.test(t)) && !directSearch(t)){
    const e = parseEdad(t), f = parseFormato(t);
    if (e || f){ const pr = {...st.lastPref}; if (e) pr.edad = e; if (f) pr.formato = f; st.lastPref = pr; return recommend(st.lastIt, pr); }
  }
  // 3) código de comprador
  const code = t.match(/\b(\d{6,10})\b/);
  if (code && BUY.has(code[1])) return buyerRecs(BUY.get(code[1]));
  if (st.waitBuyer && code){ bot(`No encontré el comprador ${esc(code[1])}. Revisa el código o elige un perfil de ejemplo.`, profileChips()); return; }

  // 4) comandos en lenguaje natural
  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(t) && t.split(" ").length <= 4) return bot("¡Hola! ¿Qué estás buscando hoy? Puedes escribir un producto o contarme qué necesitas.", MENU);
  if (/^(gracias|muchas gracias|listo|ok|vale|perfecto|chao|adios)\b/.test(t) && t.split(" ").length <= 4) return bot("¡Con gusto! Si necesitas algo más, aquí estoy. Recuerda que ante cualquier duda puedes consultar al químico farmacéutico.", [["Ver mi pedido","ver pedido"],["Buscar otra cosa","__menu",1]]);
  if (/vaciar (el )?(pedido|carrito|bolsa)/.test(t)){ st.bolsa.clear(); updateBadge(); return bot("Listo, vacié tu pedido.", MENU); }
  if (/finalizar|terminar (el )?pedido|confirmar (el )?pedido|pagar/.test(t)) return finish();
  if (/(ver|mi|mostrar|revisar) (el )?(pedido|carrito|bolsa)|^pedido$|^carrito$|^bolsa$/.test(t)) return showCart();
  if (/precio|cuanto (cuesta|vale|sale)|valor/.test(t) && t.split(" ").length <= 6) return priceMsg();
  if (/otra presentacion|otras presentaciones|otro tamano|mas grande|mas pequen/.test(t) && st.last.length) return showPresentations(st.last[0]);
  if (/^(si|sí|dale|agregalo|agregar|lo quiero|si,? agregalo)$/.test(t) && st.last.length) return addToCart(st.last[0]);
  if (/segun mis compras|mis compras|soy (el )?comprador|recomiend\w* (algo )?(para|a) mi|que me recomiendas/.test(t)) return command("__compras");
  if (/que (puedes|sabes) hacer|como funcionas|ayuda$|^menu$/.test(t)) return bot("Puedo buscar productos por nombre, marca o principio activo; orientarte según tu necesidad (dolor, gripa, acidez, vitaminas…); avisarte si un medicamento requiere fórmula; armar tu pedido y sugerirte productos con los modelos de recomendación del proyecto.", MENU);
  if (ANTIBIOTIC.test(t) && !directSearch(t)) return bot("No tenemos ese antibiótico en el catálogo. Los antibióticos solo se venden con fórmula médica y no tienen un reemplazo de venta libre: consulta con tu médico.", [["Buscar otra cosa","__menu",1]]);

  // 5) búsqueda directa por producto, marca o principio activo
  const it = INTENTS.find(x => x.re.test(t));
  const dir = directSearch(t);
  if (dir && (!it || dir.keys.some(k => BRAND.has(k)) || dir.keys.some(k => k.length >= 6 && !/^(omega|calcio|colageno|probiotico|fibra|zinc|tiras)$/.test(k)) || !it.cats)) return showDirect(dir, t);
  // 6) necesidad o síntoma
  if (it){
    if (it.special === "animo") return animoMsg();
    return startIntent(it, t);
  }
  if (dir) return showDirect(dir, t);
  // 7) principio activo que no está en el catálogo -> equivalente terapéutico
  const nc = NOCAT.find(([re]) => re.test(t));
  if (nc){
    const name = (t.match(nc[0]) || [""])[0];
    const it2 = INTENTS.find(x => x.id === nc[1]);
    if (it2.special) return animoMsg();
    bot(`No tenemos <b>${esc(name)}</b> en el catálogo. Te muestro alternativas con un propósito parecido; confirma con el químico farmacéutico si son adecuadas para ti.`);
    return startIntent(it2, t);
  }
  return fallback(t, text);
}
function animoMsg(){
  return bot(`Para el sueño, la ansiedad o el ánimo, los medicamentos de nuestro catálogo (como sertralina, quetiapina o zolpidem) requieren <b>fórmula médica</b>, así que no puedo recomendarte uno por mi cuenta. Te sugiero hablarlo con tu médico.<span class="p-note">Si te sientes muy mal o tienes pensamientos de hacerte daño, llama a la Línea 192, opción 4, o al 123.</span>`, [["Buscar otra cosa","__menu",1]]);
}
function fallback(t, text){
  // 8) búsqueda amplia
  const loose = looseSearch(t);
  if (loose.length){
    const top = []; const seen = new Set();
    for (const i of loose){ if (seen.has(INFO[i].fam)) continue; seen.add(INFO[i].fam); top.push(i); if (top.length === 3) break; }
    st.last = top;
    return bot(`<p>No encontré exactamente «${esc(text)}», pero quizá te sirva:</p>` + top.map(i => card(i)).join(""), CLOSE, true);
  }
  bot(`No encontré «${esc(text)}» en el catálogo. Prueba con otra parte del nombre o el principio activo (por ejemplo, «acetaminofén» o «omega 3»), o cuéntame para qué lo necesitas.`, MENU);
}
function profileChips(){ return (D.perfiles || []).map(pf => [pf.etiqueta, String(pf.colaborador)]).slice(0, 4).concat([["Buscar otra cosa","__menu",1]]); }
function command(c){
  if (c === "__menu") return bot("¿En qué más te ayudo?", MENU);
  if (c === "__reset") return reset();
  if (c === "__buscar") return bot("Escribe el nombre, la marca o el principio activo. Por ejemplo:", [["Dolofen","dolofen"],["Vitamina E","vitamina e"],["Omega 3","omega 3"],["Clotrimazol","clotrimazol"],["Gumivit","gumivit"]]);
  if (c === "__sintoma") return bot("¿Qué necesitas aliviar o cuidar?", [["Dolor o fiebre","dolor"],["Gripa","gripa"],["Tos","tos"],["Alergia","alergia"],["Acidez o reflujo","acidez"],["Gases o colon","gases"],["Estreñimiento","estrenimiento"],["Diarrea","diarrea"],["Hongos en la piel","hongos en la piel"],["Ojos secos","ojos secos"],["Articulaciones","articulaciones"]]);
  if (c === "__compras"){
    if (E.curBuyer >= 0 && E.sheetOpen === "buyer") return buyerRecs(E.curBuyer);
    st.waitBuyer = true;
    return bot("Escribe tu <b>código de comprador</b> (aparece en tus facturas de la tienda) o prueba con un perfil de ejemplo:", profileChips());
  }
  if (c === "__add_last"){ if (st.last.length) return addToCart(st.last[0]); return bot("Primero busquemos un producto. ¿Qué necesitas?", MENU); }
  let m;
  if ((m = c.match(/^__buyer_rec_(\d+)$/))) return buyerRecs(+m[1]);
  if ((m = c.match(/^__buyer_(\d+)$/))){ E.openBuyer(+m[1]); if (innerWidth < 768) toggle(false); return; }
  if ((m = c.match(/^__item_(\d+)$/))){ const i = +m[1]; st.last = [i]; bot(`<p>Esto es lo que sé de este producto:</p>${card(i)}` + (INFO[i].rx ? `<span class="p-warn">℞ Requiere fórmula médica vigente para su despacho.</span>` : ""), CLOSE, true).then(() => crossSell(i)); return; }
}
function reset(){ st.pend = null; st.F = {}; st.edad = null; st.lastIt = null; st.last = []; st.waitBuyer = false; queue = Promise.resolve(); welcome(); }

/* ---------------------------------------------------------------------
   9. Interfaz
   --------------------------------------------------------------------- */
function toggle(on){
  st.open = on == null ? !st.open : on;
  $("#proby").classList.toggle("on", st.open); $("#proby").setAttribute("aria-hidden", String(!st.open));
  $("#pLaunch").classList.toggle("hide", st.open); $("#pLaunch").setAttribute("aria-expanded", String(st.open));
  $("#pTip").classList.remove("on");
  if (st.open){ if (!st.started) welcome(); setTimeout(() => { if (innerWidth >= 768) $("#pIn").focus({preventScroll: true}); }, 250); }
  else $("#pLaunch").focus({preventScroll: true});
}
function init(){
  enrich();
  $("#pLaunchImg").src = MASC.avatar || ""; $("#pHeadImg").src = MASC.avatar || "";
  $("#pLaunch").onclick = () => toggle(true);
  $("#pTip").onclick = () => toggle(true);
  $("#pClose").onclick = () => toggle(false);
  $("#pReset").onclick = reset;
  $("#pCartBtn").onclick = () => showCart();
  $("#pForm").addEventListener("submit", e => { e.preventDefault(); const v = $("#pIn").value; $("#pIn").value = ""; handle(v); });
  log().addEventListener("click", e => {
    const chip = e.target.closest(".p-chip");
    if (chip){ const v = chip.dataset.say; if (v.startsWith("__")) { addUser(chip.textContent); command(v); } else handle(v, chip.textContent);
      chip.parentElement.querySelectorAll(".p-chip").forEach(c => c.disabled = true); return; }
    const btn = e.target.closest("button[data-act]"); if (!btn) return;
    const host = btn.closest("[data-i]"); const i = +host.dataset.i;
    if (btn.dataset.act === "add") addToCart(i);
    else if (btn.dataset.act === "rm"){ st.bolsa.delete(i); updateBadge(); host.remove(); if (!st.bolsa.size) bot("Tu pedido quedó vacío.", MENU); }
    else if (btn.dataset.act === "pres") showPresentations(i);
    else if (btn.dataset.act === "ficha"){ E.showProduct(i, true); if (innerWidth < 1100) toggle(false); }
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && st.open){ e.stopImmediatePropagation(); toggle(false); } }, true);
  try { if (!sessionStorage.getItem("probyTip")) { setTimeout(() => { if (!st.open) $("#pTip").classList.add("on"); }, 1800); setTimeout(() => $("#pTip").classList.remove("on"), 9000); sessionStorage.setItem("probyTip", "1"); } }
  catch (_) { setTimeout(() => { if (!st.open) $("#pTip").classList.add("on"); }, 1800); setTimeout(() => $("#pTip").classList.remove("on"), 9000); }
  window.PROBY = {handle, toggle, st, INFO, KB, reset, addToCart, showCart, updateBadge};   // para pruebas y para la sustentación
}
if (window.ESTANTERIA) init(); else addEventListener("estanteria:lista", init, {once: true});
})();
