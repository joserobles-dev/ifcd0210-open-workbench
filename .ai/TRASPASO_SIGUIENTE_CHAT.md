# Traspaso para continuar en un chat nuevo — IFCD0210 Open Workbench

- **Fecha:** 2026-12-29
- **Repositorio:** `D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench`
- **Remoto:** `origin` HTTPS `https://github.com/joserobles-dev/ifcd0210-open-workbench.git`
- **Rama:** `main`
- **Último estado publicado:** `d8bc497 docs(ai): cerrar checklist del laboratorio` (antes `ebf49fd feat(academia): laboratorio autocorregible determinista`, `b9e4eda feat(ui): tema arcade opcional con tokens AAA y selector`)
- **Árbol de trabajo:** limpio al cerrar el traspaso, salvo este documento si aún no se ha commiteado.

> **Cómo usar este escrito:** pide al chat nuevo que lea este archivo y los documentos indicados en «Orden de lectura». Al final hay una plantilla de primer mensaje lista para copiar y pegar.

---

## 1. Estado actual verificado

- **MVP 1.1 (briefing guiado):** implementado y cerrado técnicamente; las evals con IA real siguen pendientes de ejecución manual.
- **Academia IFCD0210 (MF0491_3):** implementada con **UF1841, UF1842 y UF1843** disponibles: 12 lecciones, 48 preguntas y 12 retos de laboratorio en CA/ES/EN.
- **Tema arcade opcional:** implementado (`classic` por defecto, `arcade` opcional, `ficha` forzado en modo oficial; persistencia `ifcd0210_wb_theme`; impresión siempre en claro).
- **Laboratorio autocorregible determinista:** implementado con 4 tipos (`order`, `fill`, `predict`, `review`), un reto por lección, corrección inmediata, solución, explicación, reintentos y progreso `labs` independiente de misiones/insignias.
- **i18n:** **444 claves** sincronizadas en `ca.json`, `es.json` y `en.json` (CA por defecto).
- **Pruebas automáticas:** `pnpm test` → **76/76** en verde:
  - `audit-frontend.mjs`: 25
  - `test-core.mjs`: 20
  - `test-academia.mjs`: 31
- **Auditoría real de UI:** `pnpm audit:ui` → **66/66** en verde (pantallas 0–3 del MVP 1.1).
- **Smoke temporal del laboratorio:** `%TEMP%\opencode\smoke-lab.mjs` → **53/53**, axe-core 4.14.1 con **0 violaciones** en mapa, laboratorio (claro y arcade), resultados y ficha oficial; persistencia, reflow 320 px, CSP y consola limpias. No está versionado.
- **Smokes temporales previos:** Academia 29/29 y arcade 26/26, tampoco versionados.

---

## 2. Qué está implementado y es estable

### 2.1 Núcleos puros
- `src/frontend/js/core/academia-progress.js`: progreso local puro, inmutable y tolerante a datos corruptos. Estado normalizado actual: `{ version: 1, lessons: {}, labs: {} }`.
  - APIs de misiones/tests: `createInitialProgress`, `normalizeProgress`, `recordLessonRead`, `scoreQuiz`, `recordQuizResult`, `computeUfProgress`, `computeCampaignProgress`.
  - APIs de laboratorio: `getLabProgress`, `recordLabResult`, `computeUfLabProgress`, `computeCampaignLabProgress`.
  - Los datos antiguos sin `labs` se normalizan sin perder el progreso de misiones.
- `src/frontend/js/core/academia-lab.js`: evaluador determinista puro, sin DOM, red, `eval`, `new Function`, `Math.random` ni ejecución de código del alumnado.
  - Exporta `LAB_TYPES`, `isSupportedLabType`, `isValidLabId`, `listLessonLabs`, `parseFillTemplate`, `createOrderedLab`, `evaluateLabExercise`.
  - `evaluateLabExercise` devuelve `{ valid, answered, correct }`; una respuesta incompleta no registra intento; un acierto se conserva aunque se falle después.
- `src/frontend/js/core/theme.js`: tema `classic`/`arcade`/`ficha`, persistencia Zero-PII en `ifcd0210_wb_theme`.
- `src/frontend/js/core/academia-progress.js` y `src/frontend/js/core/theme.js` están cubiertos por `test-academia.mjs`.

### 2.2 Contenido
- `src/frontend/data/academia/syllabus.json`: 4 regiones (`MF0491_3`, `MF0492_3`, `MF0493_3`, `MP0391`); UF1841, UF1842 y UF1843 `disponible`; el resto `proximamente` con `archivo: null`.
- `uf1841.json`, `uf1842.json`, `uf1843.json`: 4 lecciones × 4 preguntas + 1 reto `laboratorio` por lección, todo trilingüe CA/ES/EN, sin horas ni fechas.
- Cada UF incluye los 4 tipos de laboratorio: `order`, `fill`, `predict`, `review`.
- Los textos catalanes están revisados contra la lista de filtraciones de castellano del harness.

### 2.3 Vista y estilos
- `src/frontend/js/modules/academia.js`: rutas `map`, `lesson`, `quiz`, `lab` y `official`; estado de laboratorio en mapa y lección; botón `Obrir el laboratori`; formularios accesibles (botones, selecciones etiquetadas, radios, `role="alert"`, foco gestionado, solución/explicación/reintento).
- `src/frontend/css/components.css`: estilos `ac-lab-*` con tokens existentes, sin estilos inline, compatibles con arcade, ficha oficial e impresión.
- `src/frontend/css/tokens.css`: paleta clásica y `:root[data-theme="arcade"]` con contraste AAA; `prefers-reduced-motion` global.
- `src/frontend/css/print.css`: resetea tokens a paleta clara y bloques de código a negro sobre blanco.

### 2.4 Documentación actualizada
- `README.md`
- `docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md` (A6, A11, A12, §3.3, §4, §5, checklist y verificación del laboratorio)
- `docs/01-arquitectura-adr/005-backend-php-8.5-docker.md` (propuesto, no implementado)
- `docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md`
- `.ai/SESSION_STATE.md` (§8 y §9)
- `.ai/CONTEXTO_2026-12-29.md` (§2.6)
- `.ai/skills/ui-design-system.md`

---

## 3. Pendientes priorizados

### Prioridad 1 — Siguiente corte recomendado: simulacro de examen
- Objetivo: simulacro por UF/módulo usando el banco de preguntas existente (48 preguntas) y/o preguntas nuevas, con corrección, resultado y reintento.
- Requisitos a decidir antes de implementar: número de preguntas por simulacro, si el temporizador es opcional, umbral de superación y si el resultado se guarda en `academia_progress_v1` (`labs` no debe mezclarse con simulacros).
- Sin notas punitivas, sin horas/fechas como progreso, accesible por teclado, con explicaciones y i18n CA/ES/EN.
- Archivos previsibles: nuevo núcleo puro de examen, ampliación de `academia-progress.js`, vista en `academia.js`, claves i18n, tests y documentación.
- Criterio de cierre: `pnpm test` y `pnpm audit:ui` en verde; smoke real en Chrome; documentación actualizada.

### Prioridad 2 — Contenido restante de la Academia
- **MF0492_3:** UF1844, UF1845 y UF1846 con **PHP 8.5** como lenguaje moderno; mismo esquema de lecciones, preguntas y laboratorio; actualizar `syllabus.json` a `disponible`.
- **MF0493_3 y MP0391:** contenido con el mismo esquema.
- Cada UF nueva debe incluir CA/ES/EN, referencias oficiales, 4 lecciones × 4 preguntas, retos de laboratorio de los 4 tipos y textos catalanes sin filtraciones.
- No convertir horas ni fechas del aula en progreso de juego.
- Al ampliar contenido, actualizar el harness de Academia y los recuentos de pruebas/claves.

### Prioridad 3 — Laboratorio, ampliación posterior
- Mantener el laboratorio determinista actual como base.
- **PHP-lite:** intérprete documentado de un subconjunto de PHP en JavaScript, sin `eval` ni `new Function`, con pruebas deterministas; orientado a las UF de PHP.
- **Ejecución aislada futura de HTML/JS:** si se aborda, hacerlo en iframe aislado; no ejecutar código del alumnado en el dominio público.
- Nunca ejecutar PHP enviado por estudiantes en el dominio público ni acoplar la Academia a Docker.

### Prioridad 4 — Backend PHP 8.5 + Docker (ADR-005)
- Solo para MF0492_3 y fases posteriores; no bloquea la Academia actual.
- Previsible: `infra/docker/`, `compose.yaml`, `src/backend/` con Composer PSR-4, PHPUnit/PHPStan y endpoint de salud.
- Mantener contrato OpenAPI, Zero-PII y frontend/Academia estáticos; actualizar ADR-001/README/guía si se aprueba ADR-005.

### Prioridad 5 — Validación docente
- Firma/validación de ADR-004 y ADR-005.
- Revisión pedagógica de textos, preguntas y explicaciones de UF1841–UF1843 (y de las nuevas UF cuando existan).
- No inventar resultados de evaluación.

### Prioridad 6 — Arnés UI versionado
- Ampliar `tests/harnesses/ui-audit.mjs` para cubrir también:
  - Academia (mapa, lección, test, ficha oficial),
  - tema arcade y ficha oficial,
  - laboratorio (los 4 tipos, claro y arcade, resultados y reintentos).
- Hoy esos recorridos están en scripts temporales en `%TEMP%\opencode\` y no versionados. Al ampliarlo, actualizar la documentación de auditoría y el resultado de referencia.

### Prioridad 7 — MVP 1.1: evals reales y backlog
- **Evals pendientes:** ejecutar y registrar E1–E5 + E2-MD/E3-EN con IA real según `docs/05-diseno-mvp1.1/resultados/evals/LEEME.md`; umbral 12/14, C3 y C6 ≠ 0; **no inventar resultados**; actualizar `PLANTILLA-RESULTADOS.md`.
- Firma final del docente sobre Fase 0 y resultados.
- Pasada manual opcional con lector de pantalla real.
- Kanban heredado a zoom de texto 200 % (backlog).
- Radar ATS sigue leyendo `wizard_state` v1 (deuda conocida).
- Detección explícita de JSON corrupto en `StorageRepository` (mejora opcional).
- No borrar claves i18n deprecadas sin comprobar referencias.
- No borrar los 3 PDFs de `docs/`.

---

## 4. Por dónde retomarlo exactamente

1. **Leer primero:** este archivo, `.ai/SESSION_STATE.md` (§8 y §9), `.ai/CONTEXTO_2026-12-29.md` (§2.6) y `docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md`.
2. **Comprobar estado:**
   ```powershell
   git status --short
   git log --oneline -5
   pnpm test
   ```
3. **Siguiente tarea recomendada:** diseñar e implementar el **simulacro de examen** de la Academia (Prioridad 1). Antes de editar, acordar con el usuario o dejar documentadas las decisiones de número de preguntas, temporizador opcional, umbral y persistencia.
4. **Alternativa si el usuario prefiere avanzar temario:** empezar **MF0492_3** (UF1844–UF1846 con PHP 8.5) manteniendo el mismo esquema JSON y los tests; el backend Docker puede quedar para después.
5. **No hacer push sin petición expresa** del usuario. El flujo de commits anterior fue autorizado expresamente en su momento; para nuevos cambios hay que respetar esa regla.

---

## 5. Entorno y comandos útiles

- **Sistema:** Windows / PowerShell.
- **Repositorio:** `D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench`
- **Node:** 24 LTS; **pnpm:** 10; **sin `node_modules`** en el repo.
- **Servidor estático:** `pnpm start` → `http://127.0.0.1:3000`.
- **Tests:** `pnpm test` (sin navegador).
- **Auditoría UI (manual):** `pnpm audit:ui`; requiere servidor, `axe.min.js` en `%TEMP%\axe.min.js` o `UI_AUDIT_AXE`, y Chrome headless con depuración remota (`UI_AUDIT_CDP`, por defecto `http://127.0.0.1:9222`).
  - Chrome en `C:\Program Files\Google\Chrome\Application\chrome.exe`.
  - En la sesión anterior se usó el puerto CDP `9333`; en un chat nuevo hay que arrancarlo de nuevo o reutilizar el que esté activo.
- **Scripts temporales existentes en `%TEMP%\opencode\`:** `smoke-academia.mjs`, `axe-academia.mjs`, `smoke-mf0491.mjs`, `smoke-arcade.mjs`, `print-arcade.mjs`, `smoke-lab.mjs`, `add-labs.mjs`, `add-lab-i18n.mjs`. No forman parte del repo y pueden perderse; el conocimiento importante está en los tests versionados.
- **Git:** configuración local usada anteriormente: `user.name = Jose Robles (IFCD0210)`, `user.email = joseroblesdesapptecweb@gmail.com`; remoto HTTPS con credenciales de `gh`; el alias SSH `github-cifo` no resuelve en esta máquina.

---

## 6. Reglas que no se pueden romper

1. **Zero-PII:** nada de datos personales reales en contenido, ejemplos, prompts ni `localStorage`; solo alias anónimos.
2. **CSP estricta:** `default-src 'self'`; cero `style="..."` inline en `.html`/`.js`, cero scripts inline; nada de `eval` ni `new Function`.
3. **WCAG 2.2 AAA:** contraste ≥ 7:1 (no bajar a AA), foco visible, operación completa por teclado, información no solo por color, `aria-live`/`role="status"`, `<progress>` etiquetado, `prefers-reduced-motion` si hay movimiento.
4. **i18n:** toda cadena visible en CA (por defecto)/ES/EN; los tres JSON con exactamente las mismas claves (ahora 444); sin HTML dentro de las claves; contenido de lecciones en JSON de datos; evitar filtraciones de castellano en CA.
5. **Sin horas ni fechas como progreso de juego:** el progreso es por misiones, tests, laboratorios o insignias.
6. **Tema clásico por defecto:** no romper la estética clara «Tactile Engineering Console»; arcade es opcional, sin fuentes externas, degradados neón ni sombras difusas; ficha oficial e impresión siempre en claro.
7. **Sin dependencias externas en runtime:** sin fuentes remotas ni librerías cargadas de CDN; `pnpm` sin `node_modules`.
8. **No romper `pnpm test` (76) ni `pnpm audit:ui` (66/66);** si se toca UI/CSS, ejecutar también la auditoría real de UI.
9. **PHP 8.5 + Docker (ADR-005)** es una decisión documentada para MF0492_3, no una dependencia de la Academia actual.
10. **Laboratorio:** sin ejecutar código del alumnado en el dominio público; el intérprete PHP-lite y el iframe aislado son fases posteriores.
11. **No push sin petición expresa** del usuario; no borrar los 3 PDFs ni claves i18n deprecadas sin comprobar referencias; no inventar resultados de evals.

---

## 7. Archivos clave y orden de lectura

1. `.ai/TRASPASO_SIGUIENTE_CHAT.md` (este archivo)
2. `.ai/SESSION_STATE.md` (§8 tema arcade y §9 laboratorio) y `.ai/CONTEXTO_2026-12-29.md` (§2.6 laboratorio)
3. `docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md` y `005-backend-php-8.5-docker.md`
4. `src/frontend/js/core/academia-lab.js`, `academia-progress.js`, `theme.js`
5. `src/frontend/js/modules/academia.js`
6. `src/frontend/data/academia/syllabus.json`, `uf1841.json`, `uf1842.json`, `uf1843.json`
7. `src/frontend/css/tokens.css`, `components.css`, `print.css`
8. `src/frontend/i18n/ca.json`, `es.json`, `en.json`
9. `tests/harnesses/test-academia.mjs`, `audit-frontend.mjs`, `test-core.mjs`, `ui-audit.mjs`
10. Si se retoma el MVP 1.1: `docs/05-diseno-mvp1.1/resultados/evals/LEEME.md` y `PLANTILLA-RESULTADOS.md`.

---

## 8. Plantilla de primer mensaje para el chat nuevo

```text
Vas a continuar el proyecto IFCD0210 Open Workbench en D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench.

Lee primero:
- .ai/TRASPASO_SIGUIENTE_CHAT.md
- .ai/SESSION_STATE.md (§8 y §9)
- .ai/CONTEXTO_2026-12-29.md (§2.6)
- docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md

Estado verificado: pnpm test 76/76 y pnpm audit:ui 66/66; Academia con UF1841–UF1843, tema arcade opcional y laboratorio determinista implementados; i18n con 444 claves; árbol limpio en main.

Reglas: Zero-PII, CSP estricta sin estilos/scripts inline ni eval, WCAG 2.2 AAA ≥7:1, i18n CA/ES/EN sincronizada, sin horas/fechas como progreso, sin dependencias externas en runtime, no romper pnpm test ni pnpm audit:ui, no hacer push sin petición expresa y no inventar resultados de evals.

Tarea prioritaria recomendada: [simulacro de examen / MF0492_3 / otra que indique el usuario].
Antes de editar, comprueba git status y pnpm test y propón un plan breve. Después implementa, actualiza tests y documentación, y verifica en Chrome real si tocas UI.
```
