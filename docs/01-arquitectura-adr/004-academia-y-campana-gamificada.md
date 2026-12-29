# ADR-004: Capa Academia, contenido del temario oficial y modo Campaña gamificado

- **Estado:** Propuesto para validación (MF0491_3 completo, tema arcade opcional y laboratorio autocorregible determinista implementados en el MVP 1.2 como propuesta técnica).
- **Fecha:** 2026-12-28
- **Decisores:** Jose Robles (docente/arquitecto) y alumnado piloto.
- **Relacionados:** [ADR-003](003-briefing-ia-github-evidencia.md), [ADR-005](005-backend-php-8.5-docker.md), [Programa oficial IFCD0210](../../docs/IFCD0210%20Programa%20oficial.pdf), [Planificación didáctica](../../docs/Planificaci%C3%B3%20did%C3%A0ctica.pdf), [Calendario](../../docs/Calendari%20aula.pdf), [Sistema de diseño](../../.ai/skills/ui-design-system.md).

---

## 1. Contexto y problema

El MVP 1.1 resolvió el **flujo profesional** (briefing guiado, contrato de prompt, evolución v1→v2, auditoría de UI). Sin embargo, el objetivo declarado del proyecto es también que **una persona sin conocimientos técnicos pueda estudiar el temario oficial del certificado IFCD0210 y superar sus exámenes**, complementando cada concepto oficial con su equivalente moderno.

El programa oficial (BOE-A-2011-19503) es technology-agnostic en gran parte y contiene referencias obsoletas (applets, Flash, frames, XHTML, SOAP/WSDL). El alumnado necesita:

1. Una lectura guiada del temario oficial (por módulo y UF, con referencias a criterios de evaluación).
2. Explicaciones en lenguaje llano y bloques «¿Para qué sirve esto en la vida real?».
3. Puentes «concepto oficial → código moderno» (HTML5/CSS3/JS, PHP 8.5, REST/OpenAPI, Docker…).
4. Práctica y autoevaluación con retroalimentación inmediata.
5. Motivación y progreso sin convertir el estudio en un juego infantil ni sacrificar el rigor.

La propuesta evaluada el 2026-12-28 convierte el temario en una **campaña de regiones/misiones** con estética de terminal retro-moderna y un bucle briefing → laboratorio → jefe de unidad → insignia. Se acepta como dirección, con correcciones de accesibilidad, tipografía, rigor y alcance.

---

## 2. Decisiones

| # | Decisión | Detalle |
| :--- | :--- | :--- |
| A1 | **Capa Academia separada del Workbench** | La app mantiene sus módulos profesionales (01–04) y añade la vista **Academia** (campaña + ficha oficial) como capa de estudio. No se reescriben los módulos existentes. |
| A2 | **Contenido estructurado y versionado en JSON** | `src/frontend/data/academia/syllabus.json` (mapa de regiones/MF/UF) y un archivo por UF (`uf1841.json`, …). Separado de los diccionarios i18n para no inflar las claves de interfaz. |
| A3 | **Ficha trazable al BOE** | Cada lección guarda `uf`, `refOficial` (C/CE/contenido), resumen oficial, explicación llana, puente moderno, código de ejemplo, puntos clave y preguntas de test con explicación. |
| A4 | **Sin fechas ni horas en la capa de juego** | Los PDFs de aula no son consistentes entre sí (442/590 h, 208/278/104 h, fin 14 o 15/07/2027). El progreso se mide por misiones/UF completadas y por aciertos del test. La ficha oficial cita el BOE y los códigos MF/UF, sin convertir horas en barra de XP. |
| A5 | **Contenido trilingüe CA/ES/EN** | Cada texto del contenido lleva campos `{ca, es, en}`; la interfaz usa las claves i18n existentes/nuevas sincronizadas en los 3 JSON. |
| A6 | **Progreso local Zero-PII** | `academia_progress_v1` en `localStorage` (mediante `StorageRepository`): lecciones leídas, mejor resultado de test, insignias, laboratorios resueltos e intentos. Sin datos personales, sin login obligatorio, exportable/borrable. Límite de tamaño, normalización y compatibilidad con datos antiguos sin `labs`. |
| A7 | **Gamificación opcional y no punitiva** | Modos **Campaña** y **Ficha oficial**. Sin rachas punitivas, urgencias, rankings con datos personales ni recompensas sonoras como única señal. Las insignias se ganan al superar el test de la misión (umbral configurable, 75 %). |
| A8 | **Accesibilidad WCAG 2.2 AAA** | Se mantiene el mínimo de 7:1 (no se baja a AA como sugería la propuesta inicial). El texto de la paleta arcade principal pasa AAA; los grises apagados tipo `#8B949E` quedan prohibidos para texto normal. Foco visible, teclado completo, sin información solo por color, `prefers-reduced-motion`, zoom 200 %, impresión. |
| A9 | **Sin fuentes externas** | La CSP es `default-src 'self'`: nada de Google Fonts. Se usa la pila del sistema y monoespaciada existente; si en el futuro se autoalojan WOFF2, irán en el repo. |
| A10 | **Tema arcade como capa visual opcional (implementado)** | Selector Clásico/Arcade en la barra superior (`ifcd0210_wb_theme` mediante `StorageRepository`), aplicado con `data-theme="arcade"` en `<html>` (por defecto, clásico). La ficha oficial y la impresión usan siempre superficies claras (`data-theme="ficha"`/tokens editoriales). Tokens oscuros AAA ≥7:1 (`#E6EDF3` sobre `#0D1117` = 16:1; cian `#38BDF8` 8,1:1; ámbar `#F59E0B` 8,3:1; verde `#4ADE80` 9,7:1; prohibido `#8B949E` para texto normal), `prefers-reduced-motion` global, sin fuentes externas, degradados neón ni sombras difusas. |
| A11 | **Laboratorio determinista antes de ejecutar código (implementado)** | `order` (ordenar bloques), `fill` (completar huecos), `predict` (predecir salida) y `review` (revisar código) se corrigen en el navegador con un evaluador puro y determinista (`academia-lab.js`), sin `eval`, sin `new Function` y sin ejecutar código del alumnado en el dominio público. La ejecución real de HTML/JS irá en iframe aislado y un intérprete PHP-lite documentado (subconjunto en JS) o backend Docker quedan para fases posteriores; nunca se ejecutará PHP enviado por estudiantes en el dominio público. |
| A12 | **Metodología del proyecto** | Test de esquema/contenido/progreso/laboratorio/tema en `tests/harnesses/test-academia.mjs`; `pnpm test` y, si se toca UI, `pnpm audit:ui` deben seguir en verde. |

---

## 3. Modelo de datos resumido

### 3.1 `syllabus.json`

- `certificado`: código, nombre, referencia BOE, URL.
- `regiones[]`: `id`, `codigo` (MF), `nombre` i18n, `region` (nombre de campaña i18n), `zonas[]` con `codigo` (UF o módulo), `nombre` i18n, `archivo` de contenido, `estado` (`disponible` | `proximamente`), `insignia` i18n. (Se usa `zonas` en lugar de `ufs` porque MF0493_3 y MP0391 no tienen UF asociadas en el BOE.)
- **No incluye horas ni fechas.**

### 3.2 `uf1841.json` (y siguientes)

```json
{
  "uf": "UF1841",
  "modulo": "MF0491_3",
  "boe": "BOE-A-2011-19503",
  "lecciones": [
    {
      "id": "uf1841-l1",
      "titulo": { "ca": "…", "es": "…", "en": "…" },
      "refOficial": "UF1841 · C1 · CE1.1",
      "oficial": { "ca": "…", "es": "…", "en": "…" },
      "explicacion": { "ca": "…", "es": "…", "en": "…" },
      "moderno": { "ca": "…", "es": "…", "en": "…" },
      "codigo": { "lenguaje": "html", "antiguo": "…", "actual": "…" },
      "puntosClave": [{ "ca": "…", "es": "…", "en": "…" }],
      "preguntas": [
        { "id": "…", "enunciado": {…}, "opciones": [{…}, …], "correcta": 1, "explicacion": {…} }
      ],
      "laboratorio": [
        {
          "id": "uf1841-l1-lab1",
          "tipo": "fill",
          "enunciado": { "ca": "…", "es": "…", "en": "…" },
          "plantilla": "@media {{1}} { nav { display: {{2}}; } }",
          "banco": ["print", "screen", "none", "block"],
          "solucion": ["print", "none"],
          "explicacion": { "ca": "…", "es": "…", "en": "…" }
        }
      ]
    }
  ]
}
```

### 3.3 Laboratorio determinista (`laboratorio` por lección)

Cada lección incluye al menos un ejercicio con `id` estable (`ufXXXX-lN-labM`), `tipo` (`order` | `fill` | `predict` | `review`), `enunciado` y `explicacion` trilingües y los campos propios de su tipo:

- `order`: `bloques[]` de código; la respuesta es una permutación de índices y el estado inicial se genera con una permutación determinista a partir del `id` (nunca ya resuelta para 2+ bloques).
- `fill`: `plantilla` (texto o `{ca, es, en}` con huecos `{{1}}`, `{{2}}`… consecutivos), `banco[]` de fichas y `solucion[]` alineada con los huecos.
- `predict` / `review`: `codigo` y `opciones[]` trilingües (o texto) con índice `correcta`.

La evaluación (`evaluateLabExercise`) devuelve `{valid, answered, correct}` sin mutar la entrada: tolera respuestas incompletas, duplicadas o fuera de rango y ejercicios mal formados; una respuesta incompleta no registra intento. El progreso del laboratorio vive en `progress.labs[id] = {completed, attempts}` y no altera misiones, tests ni insignias.

---

## 4. Experiencia de juego (bucle)

1. **Mapa de campaña:** regiones por MF → subzonas UF. Estado visual + textual (insignia, porcentaje, «disponible/próximamente»).
2. **Misión (= lección):** explicación oficial en llano + puente moderno + código comparado + puntos clave.
3. **Test de misión:** preguntas con opciones, corrección inmediata, explicación y nota; superar el umbral desbloquea la insignia y suma progreso.
4. **Laboratorio determinista:** reto complementario por lección (ordenar, completar, predecir o revisar); corrección inmediata con solución, explicación y reintentos; contador independiente de laboratorios resueltos.
5. **Ficha oficial:** vista sobria e imprimible con módulos, UFs, resultados de aprendizaje y referencia BOE (modo «sin juego»).
6. **Progreso:** barra por misiones dominadas, insignias, contador de laboratorios resueltos y botón de reinicio local.

---

## 5. Consecuencias

- **Positivas:** base sólida para exámenes oficiales y para el MVP 2; contenido desacoplado de la UI; fácil añadir nuevas UF; Zero-PII desde el día 1; sin coste ni dependencias.
- **Riesgos:** la calidad pedagógica de los textos y preguntas requiere revisión docente; el contenido trilingüe multiplica el trabajo editorial; la ejecución de código queda explícitamente para una fase posterior con sandbox/backend.
- **Pendiente:** MF0492_3 (UF1844–UF1846, con PHP 8.5), MF0493_3 y MP0391; laboratorio avanzado (más retos, intérprete PHP-lite documentado en JS y ejecución aislada futura de HTML/JS), simulacro de examen completo, validación docente (firma) y ampliación de `ui-audit.mjs` a Academia y laboratorio.

---

## 6. Estado de implementación (2026-12-29)

- [x] Diseño y modelo de datos.
- [x] `syllabus.json` con MF0491_3, MF0492_3, MF0493_3 y MP0391.
- [x] Contenido inicial **UF1841** (4 lecciones + banco de preguntas) en CA/ES/EN.
- [x] Contenido **UF1842** y **UF1843** (4 lecciones y 16 preguntas cada una) en CA/ES/EN; `syllabus.json` las marca `disponible` con su archivo y el harness de Academia valida las 3 UF (12 lecciones, 48 preguntas, 3 zonas/insignias).
- [x] Núcleo puro de progreso `academia-progress.js` + tests.
- [x] Vista **Academia** en frontend: mapa de campaña, misión, test, ficha oficial, progreso local.
- [x] `test-academia.mjs` integrado en `pnpm test` y parametrizado para las 3 UF de MF0491_3.
- [x] Tema arcade opcional `data-theme="arcade"`/`ficha`, selector Clásico/Arcade persistido, `prefers-reduced-motion` global e impresión en tokens claros.
- [x] **Laboratorio autocorregible determinista:** 12 retos (uno por lección; los 4 tipos `order`/`fill`/`predict`/`review` en cada UF), evaluador puro `academia-lab.js`, vista de laboratorio accesible con reintentos y progreso `labs` independiente de misiones/insignias.
- [ ] MF0492_3 (UF1844–UF1846 con PHP 8.5), MF0493_3 y MP0391.
- [ ] Laboratorio avanzado (intérprete PHP-lite y ejecución aislada futura) y simulacro de examen cronometrado.
- [ ] Firma/validación docente.

### Verificación del corte (2026-12-28)

- `pnpm test` en verde: **63 pruebas** (audit-frontend 23 + test-core 20 + test-academia 20).
- `pnpm audit:ui` en verde: **66/66** (la vista Academia añade un botón de navegación y no rompe las pantallas 0–3).
- Smoke en Chrome headless vía CDP (script temporal, no versionado): **29/29** comprobaciones sobre mapa, lección, test incompleto y correcto, persistencia, ficha oficial, cambio CA→ES→CA, reinicio de progreso, carrera de vistas y cero violaciones CSP.
- axe-core 4.14.1 sobre mapa, lección, test y ficha oficial (CA/ES): **0 violaciones** (1 `incomplete` de contraste en el código de la lección, sin impacto serious/critical).
- Limitación consciente: el smoke y la pasada axe de Academia no están versionados en `tests/harnesses/ui-audit.mjs`; queda como mejora ampliar el arnés oficial de UI para cubrir también Academia.

### Verificación del corte (2026-12-29)

- **Contenido MF0491_3 completo:** `uf1842.json` (arquitectura web y capa cliente, lenguajes de guion, DOM/eventos/asincronía, multimedia y componentes) y `uf1843.json` (marco y conformidad WCAG, pautas prácticas, usabilidad y diseño centrado en usuario, evaluación y mejora), 4 lecciones × 4 preguntas cada uno en CA/ES/EN.
- `syllabus.json`: UF1841, UF1842 y UF1843 `disponible`; el resto sigue `proximamente` con `archivo: null`.
- **`pnpm test` en verde: 63/63** (audit-frontend 23 + test-core 20 + test-academia 20), con el harness de Academia ampliado a las 3 UF (esquema, ids, 12 lecciones, 48 preguntas, filtraciones de castellano en CA, campaña de 12 misiones / 3 insignias).
- `pnpm audit:ui` **no se ha re-ejecutado** en ese subcorte (solo cambian datos JSON y tests, no la UI); el smoke y la pasada axe de Academia siguen siendo scripts temporales fuera del repo.

### Verificación del corte (2026-12-29, tema arcade opcional)

- **Tema opcional:** `src/frontend/js/core/theme.js` (normalización `classic`/`arcade`, resolución `ficha` en modo oficial, persistencia `ifcd0210_wb_theme`), tokens `:root[data-theme="arcade"]` en `tokens.css`, selector Clásico/Arcade en la barra superior (`index.html` + `app.js` + `academia.js`), claves i18n `theme_label`/`theme_classic`/`theme_arcade` en CA/ES/EN (**417 claves** sincronizadas) y `prefers-reduced-motion` global.
- **Impresión:** `print.css` resetea los tokens a la paleta clara editorial y los bloques de código a negro sobre blanco, de modo que imprimir desde Arcade o Ficha oficial es legible aunque el navegador no imprima fondos.
- **`pnpm test` en verde: 67/67** (audit-frontend 24 + test-core 20 + test-academia 23), con 3 pruebas nuevas de tema arcade en `test-academia.mjs`: normalización/superficie, contraste AAA calculado sobre los tokens (≥7:1 en todos los pares, 16:1 en texto principal) y selector/persistencia/impresión/i18n/reduced-motion.
- **`pnpm audit:ui` en verde: 66/66** sin regresiones en las pantallas 0–3.
- **Smoke arcade en Chrome headless vía CDP (temporal, no versionado): 26/26** con axe-core 4.14.1: 0 violaciones serious/critical y 0 violaciones totales en wizard, mapa, lección y ficha oficial con tema arcade/ficha; persistencia tras recarga, cambio CA→ES, CSP sin violaciones y consola limpia. La impresión desde arcade se comprobó aparte (tokens claros, código negro sobre blanco, controles ocultos).
- Limitación consciente: el smoke arcade y la pasada axe de Academia siguen siendo scripts temporales; ampliar `ui-audit.mjs` versionado a Academia y al tema arcade queda pendiente.

### Verificación del corte (2026-12-29, laboratorio autocorregible determinista)

- **Núcleo puro:** `src/frontend/js/core/academia-lab.js` con `LAB_TYPES`, `isSupportedLabType`, `isValidLabId`, `listLessonLabs`, `parseFillTemplate`, `createOrderedLab`, `evaluateLabExercise`; sin DOM, red, `eval`, `new Function`, `Math.random` ni ejecución de código del alumnado.
- **Progreso:** `academia-progress.js` amplía el estado con `labs` (`getLabProgress`, `recordLabResult`, `computeUfLabProgress`, `computeCampaignLabProgress`), normaliza entradas corruptas, conserva el acierto al fallar después y mantiene compatibilidad con progreso antiguo sin `labs`; los laboratorios no alteran misiones, tests ni insignias.
- **Contenido:** 12 ejercicios `laboratorio` (uno por lección) en `uf1841.json`–`uf1843.json`, trilingües CA/ES/EN, con los cuatro tipos por UF y validados por el harness.
- **Vista:** ruta `lab` en `academia.js` con formularios accesibles (ordenar con botones `Pujar`/`Baixar` y foco gestionado, huecos con `<select>` etiquetados, radios para predecir/revisar, error `role="alert"` sin sumar intento, resultado con solución, explicación y reintento), estado de laboratorio en mapa/lección, estilos `ac-lab-*` solo con tokens existentes en `components.css` y sin estilos inline.
- **i18n:** +27 claves `academia_lab_*`/`academia_lesson_lab` en CA/ES/EN → **444 claves** sincronizadas.
- **Pruebas:** `test-academia.mjs` pasa a **31 pruebas** (contenido del laboratorio, evaluador y determinismo, progreso e inmutabilidad, seguridad y claves i18n); `audit-frontend.mjs` pasa a **25** al auditar `academia-lab.js`. **`pnpm test` en verde: 76/76** (25 + 20 + 31).
- **`pnpm audit:ui` en verde: 66/66** sin regresiones en las pantallas 0–3.
- **Smoke temporal del laboratorio en Chrome headless vía CDP (no versionado): 53/53**, con recorrido real de los 4 tipos (fill correcto/incorrecto/reintento, order con botones, review, predict incorrecto y acierto), persistencia tras recarga, tema arcade y ficha oficial, reflow a 320 px, CSP sin violaciones, consola limpia y axe-core 4.14.1 con **0 violaciones** en mapa, laboratorio (claro y arcade) y ficha oficial.
- Limitación consciente: el smoke del laboratorio sigue siendo un script temporal; `ui-audit.mjs` versionado aún no recorre Academia/laboratorio. Un intérprete PHP-lite documentado queda explícitamente para una fase posterior y no se ejecuta PHP del alumnado en el dominio público.
