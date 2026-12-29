# ADR-004: Capa Academia, contenido del temario oficial y modo Campaña gamificado

- **Estado:** Propuesto para validación (primera rebanada vertical implementada en el MVP 1.2 como propuesta técnica).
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
| A6 | **Progreso local Zero-PII** | `academia_progress_v1` en `localStorage` (mediante `StorageRepository`): lecciones leídas, mejor resultado de test, insignias. Sin datos personales, sin login obligatorio, exportable/borrable. Límite de tamaño y normalización. |
| A7 | **Gamificación opcional y no punitiva** | Modos **Campaña** y **Ficha oficial**. Sin rachas punitivas, urgencias, rankings con datos personales ni recompensas sonoras como única señal. Las insignias se ganan al superar el test de la misión (umbral configurable, 75 %). |
| A8 | **Accesibilidad WCAG 2.2 AAA** | Se mantiene el mínimo de 7:1 (no se baja a AA como sugería la propuesta inicial). El texto de la paleta arcade principal pasa AAA; los grises apagados tipo `#8B949E` quedan prohibidos para texto normal. Foco visible, teclado completo, sin información solo por color, `prefers-reduced-motion`, zoom 200 %, impresión. |
| A9 | **Sin fuentes externas** | La CSP es `default-src 'self'`: nada de Google Fonts. Se usa la pila del sistema y monoespaciada existente; si en el futuro se autoalojan WOFF2, irán en el repo. |
| A10 | **Tema arcade como capa visual opcional** | La estética «terminal retro-moderna» se implementará con tokens `data-theme="arcade"`/`data-theme="ficha"` cuando se aborde el tema visual completo. La primera rebanada usa la identidad actual para no romper contraste ni la auditoría UI. Sin degradados neón ni sombras difusas (coherente con el sistema de diseño). |
| A11 | **Prácticas deterministas antes de ejecutar código** | La primera versión de laboratorio usa test, ordenar bloques, completar huecos, predecir salida y revisión de código. La ejecución real de HTML/JS irá en iframe aislado y PHP en backend Docker; prohibido `eval`. |
| A12 | **Metodología del proyecto** | Test de esquema/contenido/progreso en `tests/harnesses/test-academia.mjs`; `pnpm test` y, si se toca UI, `pnpm audit:ui` deben seguir en verde. |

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
      ]
    }
  ]
}
```

---

## 4. Experiencia de juego (bucle)

1. **Mapa de campaña:** regiones por MF → subzonas UF. Estado visual + textual (insignia, porcentaje, «disponible/próximamente»).
2. **Misión (= lección):** explicación oficial en llano + puente moderno + código comparado + puntos clave.
3. **Test de misión:** preguntas con opciones, corrección inmediata, explicación y nota; superar el umbral desbloquea la insignia y suma progreso.
4. **Ficha oficial:** vista sobria e imprimible con módulos, UFs, resultados de aprendizaje y referencia BOE (modo «sin juego»).
5. **Progreso:** barra por misiones dominadas, insignias, botón de reinicio local.

---

## 5. Consecuencias

- **Positivas:** base sólida para exámenes oficiales y para el MVP 2; contenido desacoplado de la UI; fácil añadir nuevas UF; Zero-PII desde el día 1; sin coste ni dependencias.
- **Riesgos:** la calidad pedagógica de los textos y preguntas requiere revisión docente; el contenido trilingüe multiplica el trabajo editorial; la ejecución de código queda explícitamente para una fase posterior con sandbox/backend.
- **Pendiente:** MF0492_3 (UF1844–UF1846, con PHP 8.5), MF0493_3 y MP0391; tema arcade opcional, laboratorio autocorregible con ejecución segura, simulador de examen completo, validación docente (firma) y ampliación de `ui-audit.mjs` a Academia.

---

## 6. Estado de implementación (2026-12-29)

- [x] Diseño y modelo de datos.
- [x] `syllabus.json` con MF0491_3, MF0492_3, MF0493_3 y MP0391.
- [x] Contenido inicial **UF1841** (4 lecciones + banco de preguntas) en CA/ES/EN.
- [x] Contenido **UF1842** y **UF1843** (4 lecciones y 16 preguntas cada una) en CA/ES/EN; `syllabus.json` las marca `disponible` con su archivo y el harness de Academia valida las 3 UF (12 lecciones, 48 preguntas, 3 zonas/insignias).
- [x] Núcleo puro de progreso `academia-progress.js` + tests.
- [x] Vista **Academia** en frontend: mapa de campaña, misión, test, ficha oficial, progreso local.
- [x] `test-academia.mjs` integrado en `pnpm test` y parametrizado para las 3 UF de MF0491_3.
- [ ] MF0492_3 (UF1844–UF1846 con PHP 8.5), MF0493_3 y MP0391.
- [ ] Tema arcade `data-theme` completo y toggle visual.
- [ ] Laboratorio de código editable y simulacro de examen cronometrado.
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
- `pnpm audit:ui` **no se ha re-ejecutado** en este corte (solo cambian datos JSON y tests, no la UI); el smoke y la pasada axe de Academia siguen siendo scripts temporales fuera del repo.
