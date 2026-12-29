# ESTADO MAESTRO DEL PROYECTO: IFCD0210 Open Workbench

- **Última actualización:** 2026-12-29 (**laboratorio autocorregible determinista** implementado en la Academia tras MF0491_3 completo y tema arcade opcional: UF1841, UF1842 y UF1843 con 12 misiones, 48 preguntas y 12 retos de laboratorio en CA/ES/EN; ordenar bloques, completar huecos, predecir salida y revisar código sin ejecutar código del alumnado; progreso `labs` compatible con datos antiguos; i18n 444 claves, `pnpm test` 76/76 y `pnpm audit:ui` 66/66. El MVP 1.1 del 2026-12-19 sigue vigente con evals pendientes de IA real; ver §8, §9 y `.ai/CONTEXTO_2026-12-29.md`)
- **Repositorio Oficial:** `https://github.com/joserobles-dev/ifcd0210-open-workbench` (Licencia MIT, Público; remoto `origin` HTTPS con credenciales de `gh`)
- **Entorno Local Portátil (Windows):** `D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench` (protocolo *Zero-Trace* en `D:\.ssh_portable`; el alias SSH `github-cifo` no resuelve en esta máquina, el push se hace por HTTPS)

---

## 1. Contexto Académico y Visión Estratégica ("Doble Curso")
Estamos desarrollando un "doble curso" en paralelo al **Certificado de Profesionalidad Nivel 3 IFCD0210** (*Desarrollo de aplicaciones con tecnologías web*) en el **CIFO Barcelona La Violeta** (15/12/2026 – 24/05/2027):
- **MF0491_3 (Cliente):** 15/12/2026 – 15/02/2027 (UF1841 Marcas, UF1842 Guion/Componentes, UF1843 Usabilidad/Accesibilidad).
- **MF0492_3 (Servidor):** 15/02/2027 – 29/04/2027 (UF1844 Servidor, UF1845 Datos, UF1846 Distribuidas).
- **MF0493_3 (Implantación):** 29/04/2027 – 24/05/2027.

**Objetivo:** Superar el currículo oficial (actualizando el BOE de 2011 a estándares modernos de industria) construyendo un ecosistema Open Source replicable que funciona como simulador de empresa real:
- **Alumnado (Agencia Simulada):** Opera proyectos mediante una consola guiada estilo Cloud.
- **Profesorado (Cliente / Auditor):** Evalúa evidencias, abre incidencias y solicita cambios de alcance (*Change Requests*).
- **Empresas / Recruiters:** Auditan talento mediante evidencias técnicas verificables y vídeo-pitch en YouTube no listado (*Radar ATS*).

---

## 2. Guardrails e Innegociables de Ingeniería
1. **Filosofía Pedagógica ("De No-Programador a Ingeniero"):** Toda pantalla incluye un bloque *"¿Para qué sirve esto en la vida real?"* y desplegables nativos (`<details>`) explicando conceptos técnicos a perfiles no programadores (ej. diseñadores gráficos).
2. **Accesibilidad Máxima (WCAG 2.2 Nivel AAA):** Contraste >= 7:1, foco de teclado visible, HTML5 semántico, ARIA riguroso.
3. **Seguridad por Diseño (OWASP Top 10):** Sanitización anti-XSS (`sanitizer.js`), política CSP estricta sin estilos ni scripts inline, `pnpm` contra ataques de cadena de suministro, mínimo privilegio en GitHub Actions y cero secretos en el repositorio.
4. **Privacidad Radical (RGPD / LOPDGDD / APDCAT - Zero-PII):** Cero datos personales reales; identidad anónima generada con `crypto.getRandomValues` (`dev-violeta-XXXX#hash`) y aviso legal educativo *AS-IS* (SLA 0%).
5. **Internacionalización Nativa (i18n):** Trilingüe con **Catalán (`ca`)** por defecto, **Castellano (`es`)** e **Inglés (`en`)**, actualizando dinámicamente `<html lang="">`.
6. **Cobertura Integral del BOE (IFCD0210):** Incluye exportación **XML UTF-8**, hoja de impresión **`@media print`**, validación W3C y contrato **OpenAPI 3.1** (*Contract-First*).
7. **Coste Cero:** 100% software libre y capas gratuitas.

---

## 3. Arquitectura Construida y Verificada (Estado Actual)
- **Documentación y Contratos (`/docs`):**
  - `docs/00-vision-negocio/01-analisis-funcional-mvp.md`
  - `docs/01-arquitectura-adr/000-entorno-y-versiones.md` (Node v24.12.0, Docker 29.10.1, Git 2.39.2, pnpm 10)
  - `docs/01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md` (Modernización frente al BOE 2011)
  - `docs/01-arquitectura-adr/002-contrato-api-openapi-vs-wsdl.md`
  - `docs/01-arquitectura-adr/003-briefing-ia-github-evidencia.md` (ADR-003 aceptado con cambios: briefing guiado, encargos por fase, GitHub App y Evidence Ledger; prioridad P0)
  - `docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md` (ADR-004 propuesto: capa Academia, contenido estructurado por UF, progreso por misiones, modo Ficha oficial; MF0491_3 completo con UF1841, UF1842 y UF1843 implementadas, tema arcade opcional `data-theme="arcade"`/`ficha` y laboratorio autocorregible determinista)
  - `docs/01-arquitectura-adr/005-backend-php-8.5-docker.md` (ADR-005 propuesto: backend PHP 8.5 + PDO/PostgreSQL + Docker Compose para MF0492_3; sustituye la parte Node.js de ADR-001; frontend/Academia siguen estáticos)
  - `docs/01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md` (nota de sustitución parcial por ADR-005 mientras siga propuesto)
  - `docs/05-diseno-mvp1.1/` (Fase 0 del MVP 1.1: índice y criterios de aceptación, contrato `prompt-contract-v1`, `wizard_state_v2`, claves i18n, wireframe 0–3 y arnés de evals)
  - `docs/05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md` (auditoría real de UI: método, 66/66, defectos corregidos y límites)
  - `docs/05-diseno-mvp1.1/resultados/evals/` (`LEEME.md`, `PLANTILLA-RESULTADOS.md` vacía y `prompts/E1.md`…`E3-EN.md` generados con `buildPrompt`; evals pendientes de ejecución real)
  - `docs/02-skills-guias/01-git-multicuenta-portatil.md`
  - `docs/02-skills-guias/02-arquitectura-frontend-explicada.md`
  - `docs/02-skills-guias/03-github-actions-ci-cd.md`
  - `docs/03-api-contract/openapi.yaml` (Contrato API 3.1 válido)
  - `docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md` (guía de uso: arranque, briefing en 4 pantallas 0-3, módulos 02-04, módulo 05 Academia con UF1841-UF1843 y laboratorio determinista, tema Clásico/Arcade, persistencia Zero-PII, `pnpm test` 76, `pnpm audit:ui` 66/66, solución de problemas y evals pendientes; pantallazos `01-wizard.png`, `07-briefing-entrega.png` y `08-briefing-registro.png`)
- **Servidor local de desarrollo (`/scripts`):**
  - `scripts/dev-server.mjs` (servidor estático nativo de Node.js, sin dependencias; `pnpm start` en `http://127.0.0.1:3000`; mensaje de arranque ya indica MVP 1.1).
- **Reglas y Skills de IA (`/.ai`):**
  - `.ai/agents/CONTEXT_RULES.md` (8 reglas estrictas de arquitectura, seguridad y pedagogía)
  - `.ai/skills/ui-design-system.md` (Estética *Tactile Engineering Console* WCAG AAA y paleta opcional Arcade)
  - `.ai/CONTEXTO_2026-12-16.md` (traspaso de la sesión: decisiones D1–D10, estado, agenda y guardrails para continuar sin código)
  - `.ai/CONTEXTO_2026-12-19.md` (traspaso de la sesión: Fase 0 commiteada, pasos 1-3 implementados -núcleo, contrato, i18n 356 claves y UI 0-3-, auditoría real de UI 66/66 y paquete de evals preparado)
  - `.ai/CONTEXTO_2026-12-28.md` (traspaso de la sesión: ADR-004/005, primera rebanada Academia UF1841, núcleo de progreso, vista Academia, i18n 414, `pnpm test` 63/63 y smoke 29/29)
  - `.ai/CONTEXTO_2026-12-29.md` (traspaso de la sesión: cierre de MF0491_3 con UF1842/UF1843, tema arcade opcional, laboratorio autocorregible determinista, `pnpm test` 76/76, `pnpm audit:ui` 66/66, smoke arcade 26/26 y smoke laboratorio 53/53)
- **Aplicación Frontend Funcional (`src/frontend/` - MVP 1 Completo):**
  - `index.html`, `css/` (`tokens.css`, `layout.css`, `components.css`, `print.css`), `i18n/` (`ca.json`, `es.json`, `en.json`, **444 claves** cada uno sincronizadas). Selector de tema Clásico/Arcade en la barra superior; `tokens.css` define `:root[data-theme="arcade"]` con contraste AAA e impresión en tokens claros.
  - `data/academia/` (`syllabus.json` con 4 regiones / 8 zonas; `uf1841.json`, `uf1842.json` y `uf1843.json` disponibles con 4 lecciones × 4 preguntas + 1 reto de laboratorio cada uno —12 lecciones, 48 preguntas, 12 retos— en CA/ES/EN; sin horas ni fechas).
  - `js/core/` (`sanitizer.js`, `storage.js`, `i18n-engine.js`, `wizard-state.js` [`wizard_state_v2`], `prompt-contract-v1.js`, `academia-progress.js` [progreso local puro e inmutable con `labs`], `academia-lab.js` [evaluador determinista puro: order/fill/predict/review], `theme.js` [tema clásico/arcade/ficha, persistencia `ifcd0210_wb_theme`]) y `js/app.js` (despacho de vistas + `container.dataset.view` + inicialización y cambio de tema).
  - `js/modules/`: `identity.js` (Zero-PII), `cloud-wizard.js` (briefing MVP 1.1 con pantallas 0–3: stepper, modo persona/arquitecto, validación accesible, vista previa XML/Markdown, copiar/descargar/guardar dossier, registro IA y migración v1→v2), `scrum-kanban.js` (Tablero 4 columnas + Releases), `change-request.js` (Triángulo de hierro + exportación XML), `ats-radar.js` (Buscador facetado + Match Score en tiempo real), `academia.js` (vista Academia: mapa de campaña, misión, test autocorregible, laboratorio determinista, resultado, ficha oficial y reset de progreso local `academia_progress_v1`).
- **Calidad y DevOps (`/tests` y `/.github`):**
  - `tests/harnesses/run-all.mjs` (ejecutor único de `pnpm test`), `tests/harnesses/audit-frontend.mjs` (auditoría i18n/CSP/semántica, **25 pruebas**), `tests/harnesses/test-core.mjs` (núcleo y contrato: A1–A14 + normalización/PII/migración, **20 pruebas**) y `tests/harnesses/test-academia.mjs` (contenido, progreso, laboratorio determinista, vista, i18n y tema arcade AAA de Academia, **31 pruebas**). `pnpm test` en verde (**76 pruebas**). `tests/harnesses/ui-audit.mjs` (`pnpm audit:ui`, fuera de `pnpm test`): auditoría real de UI en Chrome headless + axe-core 4.14.1 vía CDP, **66/66** (axe 0 violaciones/0 incomplete, teclado, reflow 320–1280, zoom texto 200 %, impresión, CSP, portapapeles y descarga reales, consola limpia). Smokes temporales en Chrome headless: Academia 29/29; arcade 26/26; laboratorio 53/53 con axe 0 violaciones en mapa, todos los tipos de laboratorio (claro/arcade) y ficha oficial (no versionados aún).
  - `.github/workflows/ci.yml` (Pipeline CI activo y en verde `✅` en cada push a `main`).

---

## 4. Continuidad y Prioridad P0 (Sesión 2026-12-19)

> **Nota:** esta sección conserva el cierre histórico del MVP 1.1 (2026-12-19). El estado vigente tras la sesión del 2026-12-29 está en **§6–§8** y en `.ai/CONTEXTO_2026-12-29.md` (Academia MF0491_3 completa con UF1841–UF1843, tema arcade opcional, ADR-004/005, `pnpm test` 67, i18n 417).

- **Documento de traspaso anterior:** `.ai/CONTEXTO_2026-12-16.md`; **traspaso del MVP 1.1:** `.ai/CONTEXTO_2026-12-19.md`; **traspaso Academia inicial:** `.ai/CONTEXTO_2026-12-28.md`; **traspaso vigente:** `.ai/CONTEXTO_2026-12-29.md`.
- **Decisión P0:** convertir el wizard en un briefing guiado y orientar toda la app a la evidencia profesional verificable y a la publicación en GitHub.
- **Commits locales (sin push):**
  - `1d65c4b` — `docs(adr): fase 0 mvp 1.1 - diseno, contrato prompt y evals` (paquete documental de Fase 0 + ADR-003 aceptado con cambios + README + SESSION_STATE).
  - `078e8da` — `feat(core): wizard_state_v2 y prompt-contract-v1 con arnes de tests` (núcleo puro, motor de contrato, 65 claves de contrato + 16 auxiliares en CA/ES/EN = 188 claves/idioma, `run-all.mjs` + `test-core.mjs`, `package.json` con `"type":"module"`, corrección A7 en `05-arnes-evals.md`).
  - `8403d01` — `docs(ai): traspaso de sesion 2026-12-19 y estado actualizado`.
  - `6ada59b` — `feat(ui): briefing guiado mvp 1.1 con pantallas 0-3 e i18n completo` (i18n a 356 claves/idioma, `cloud-wizard.js` reescrito, estilos `s-*`/`sr-only` en `components.css`, corrección del `</strong>` huérfano en `index.html`).
  - `0d962c7` — `fix(ui): evitar desbordes al 200% de texto y declarar region en la vista previa` (`.mono-data` con `max-width:100%` + `overflow-wrap:break-word` y `.main-workspace` con `min-width:0` en `layout.css`; `role="region"` en `#brief-prompt-preview` de `cloud-wizard.js`; hallazgos de la auditoría real de UI).
  - `8cc4c4d` — `docs(evals): auditoria ui 2026-12-19 y paquete de ejecucion e1-e5` (resultados de auditoría, arnés `ui-audit.mjs`, script `audit:ui`, paquete de evals preparado, `05-arnes-evals.md` §7, traspaso y `SESSION_STATE.md`).
  - `9117396` — `docs(guia): actualizar readme y guia de uso al mvp 1.1` (README y guía de uso del MVP 1.1; `01-wizard.png` actualizado + `07-briefing-entrega.png` y `08-briefing-registro.png` nuevos, capturados con Chrome headless 159).
  - `1d74098` — `chore(start): actualizar mensaje del servidor local a mvp 1.1`.
  - Commit documental posterior — `docs(ai): registrar cierre de documentacion mvp 1.1` (este traspaso y `SESSION_STATE.md`).
- **Estado:** Fase 0 commiteada, **pasos 1–3 de Fase 1 hechos**, **auditoría real de UI en verde** (`pnpm test` 21 + 20 = 41; `pnpm audit:ui` 66/66 en Chrome headless 159 + axe-core 4.14.1; documentado en `docs/05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md`) y **documentación de usuario actualizada al MVP 1.1** (README + guía + pantallazos). **Paquete de evals preparado** en `docs/05-diseno-mvp1.1/resultados/evals/` (7 prompts generados con `lastHash` + plantilla vacía; **sin resultados**). Pendientes: ejecutar y registrar las evals manuales E1–E5 (+ E2-MD/E3-EN) con IA real, pasada manual opcional en navegador con interfaz/lector de pantalla, Kanban heredado a 200 % (backlog fuera de MVP 1.1) y firma final del docente.
- **Decisiones de validación:** proveedor por defecto del aula en MVP 1.1 = ninguno (copiar/pegar); prompt en el idioma de la interfaz; flujo de 4 pantallas (0–3); contrato parametrizado por bloques; calidad `a11y/security/privacy` bloqueadas; `outOfScopeSkipped` evita texto centinela; Zero-PII también bloquea el guardado; límite duro 20 KB; registro IA máx. 200. Auditoría UI: 0 violaciones axe (tags WCAG 2.0–2.2 A/AA/AAA + best-practice) y 0 `incomplete`; zoom 200 % emulado con `font-size` 32 px de raíz por CSSOM (Chrome headless deja un `html[style=""]` vacío del propio arnés que se ignora solo en las comprobaciones posteriores al arranque); portapapeles real verificado con centinela + clic de ratón (Windows devuelve CRLF en `readText()`, se normaliza); descarga real `.md` verificada.
- **Pendiente siguiente sesión:** según `.ai/CONTEXTO_2026-12-19.md` §5: (1) ejecutar y registrar evals E1–E5 + E2-MD/E3-EN con IA real siguiendo `resultados/evals/LEEME.md` y `PLANTILLA-RESULTADOS.md` (umbral 12/14; C3 y C6 ≠ 0; no inventar resultados), (2) opcional: pasada manual en navegador con interfaz/lector de pantalla y revisión del Kanban heredado a 200 %, (3) opcional: harness DOM adicional / detección explícita de JSON corrupto en `StorageRepository`, (4) no borrar claves i18n deprecadas hasta confirmar que no se referencian. **No hacer push salvo petición del usuario.**
- **Guardrails:** no claves/tokens en `localStorage`; Zero-PII; CSP sin inline; WCAG 2.2 AAA; sincronía i18n CA/ES/EN; pendiente firma final del docente sobre el paquete de Fase 0 (el usuario ya autorizó avanzar con el núcleo).

---

## 5. Próximos Pasos (A partir del inicio de curso el 15/12/2026)
1. **Conectar contenido oficial del aula (MF0491_3):** Mapear los ejercicios y prácticas que pida el docente de UF1841, UF1842 y UF1843 dentro de nuestro flujo profesional (ramas Git, PRs, documentación y mejoras al MVP 1).
2. **Ampliar Test Harnesses:** Añadir validación de esquema XSD para los XML exportados y pruebas unitarias de lógica de negocio (`sanitizer.js`, cálculo de *Match Score*).
3. **Evolución Post-Módulo (Febrero 2027):** Migrar la capa visual a **React.js + TypeScript + PWA** (V1.5) manteniendo intacto el contrato OpenAPI, antes de arrancar el Backend en el MF0492_3.

---

## 6. Corte 2026-12-28 — Academia IFCD0210 (ADR-004) y propuesta backend PHP 8.5 + Docker (ADR-005)

- **Traspaso completo:** `.ai/CONTEXTO_2026-12-28.md`.
- **Documentación:** ADR-004 (capa Academia/Campaña opcional, contenido JSON por UF, progreso por misiones/UF sin horas ni fechas, insignia con umbral 75 %, modos Campaña/Ficha oficial, Zero-PII) y ADR-005 (futuro backend PHP 8.5 + PDO/PostgreSQL + Docker Compose para MF0492_3, que sustituirá la parte Node.js de ADR-001). ADR-001 lleva nota de sustitución parcial mientras ADR-005 siga propuesto.
- **Contenido estructurado:** `src/frontend/data/academia/syllabus.json` (certificado IFCD0210, BOE-A-2011-19503, 4 regiones / 8 zonas: MF0491_3, MF0492_3, MF0493_3, MP0391; solo UF1841 disponible) y `uf1841.json` (4 lecciones × 4 preguntas, `oficial`/`explicacion`/`moderno`/`comparativa`/`puntosClave`/`preguntas` en CA/ES/EN, sin horas ni fechas; textos catalanes revisados).
- **Núcleo puro:** `src/frontend/js/core/academia-progress.js` (sin DOM ni red; `PROGRESS_VERSION=1`, `PASS_THRESHOLD=75`, `ACADEMIA_STORAGE_KEY='academia_progress_v1'`, normalización de datos corruptos/proto-pollution, inmutabilidad, `scoreQuiz`, `recordLessonRead`, `recordQuizResult`, `computeUfProgress`, `computeCampaignProgress`).
- **Vista Academia:** `src/frontend/js/modules/academia.js` con fetch cacheado y guarda anti-carrera (`renderToken` + `container.dataset.view`), mapa de campaña con regiones/zonas/misiones y `<progress>`, lección (bloque oficial, explicación llana, puente moderno, comparativa `<pre><code>` escapada, puntos clave), test accesible (campo incompleto con `role="alert"` sin sumar intento, corrección con explicaciones, nota e insignia al completar la UF), ficha oficial imprimible con BOE validado por `isValidSafeUrl`, y reinicio de progreso con confirmación. Todo texto dinámico pasa por `sanitizeText`; sin `style=` inline ni `eval`.
- **Navegación y estilos:** `index.html` añade `05. Acadèmia (Campus)` (`data-view="academia"`, `data-i18n="nav_academia"`); `app.js` fija `container.dataset.view = safeView` y despacha la vista; la vista inicial sigue siendo `wizard`. `components.css` añade bloque `ac-*` (~468 líneas) solo con tokens existentes, contraste AAA, foco visible, `no-print`, responsive hasta 320 px. Sin cambios en `currentView` inicial.
- **i18n:** +58 claves `nav_academia`/`academia_*` en `ca.json`, `es.json`, `en.json` → **414 claves** sincronizadas por idioma; CA por defecto.
- **Pruebas:** nuevo `tests/harnesses/test-academia.mjs` (20 pruebas) integrado en `tests/harnesses/run-all.mjs` (`HARNESSES = audit-frontend, test-core, test-academia`). **`pnpm test` = 63/63 en verde** (audit-frontend 23 + test-core 20 + test-academia 20).
- **Auditoría UI:** `pnpm audit:ui` en Chrome headless + axe-core 4.14.1 → **66/66** sin regresiones. Smoke temporal de Academia vía CDP → **29/29** (mapa, lección, test incompleto/correcto, persistencia, mapa 1/4, ficha oficial, cambio CA→ES→CA, reset, carrera Academia→Wizard, 0 violaciones CSP, consola limpia). axe-core 4.14.1 sobre Academia → **0 violaciones** (1 `incomplete` de contraste en `<pre><code>`, sin serious/critical). Los scripts de smoke/axe de Academia son temporales en `%TEMP%\opencode\` y no están versionados; ampliar `ui-audit.mjs` queda como mejora.
- **Pendiente inmediato:** ampliar contenido a MF0492_3 (UF1844–UF1846 con PHP 8.5), MF0493_3 y MP0391, tema arcade opcional `data-theme`, laboratorio de código determinista y simulacro de examen, validación/firma docente de ADR-004/005 y del contenido, evals manuales del MVP 1.1 (sin inventar resultados) y ampliación de `ui-audit.mjs` a Academia. **Commits y push a `origin/main` realizados** a petición expresa del usuario al cierre de la sesión; los 3 PDFs de `docs/` quedan trackeados.

---

## 7. Corte 2026-12-29 — MF0491_3 completo (UF1842 y UF1843)

- **Traspaso completo:** `.ai/CONTEXTO_2026-12-29.md`.
- **Contenido nuevo:** `src/frontend/data/academia/uf1842.json` (4 lecciones, 16 preguntas: arquitectura web y capa cliente, lenguajes de guion, DOM/eventos/asincronía, multimedia y componentes interactivos) y `uf1843.json` (4 lecciones, 16 preguntas: marco y conformidad WCAG, pautas prácticas, usabilidad y diseño centrado en usuario, evaluación y mejora continua), trilingües CA/ES/EN, mismo esquema que `uf1841.json` y sin horas ni fechas.
- **Syllabus:** UF1841, UF1842 y UF1843 pasan a `disponible` con `uf1841.json`, `uf1842.json` y `uf1843.json`; MF0492_3, MF0493_3 y MP0391 siguen `proximamente` con `archivo: null`. La vista Academia los carga dinámicamente sin cambios de código.
- **Harness:** `tests/harnesses/test-academia.mjs` parametrizado para las 3 UF (12 lecciones, 48 preguntas, 3 zonas/insignias, campaña 12 misiones al 100 % y lista ampliada de filtraciones de castellano en CA). Se mantiene el total de **20 pruebas** y **`pnpm test` = 63/63 en verde**.
- **Documentación:** README, guía de uso (nueva §6.6 Academia, persistencia, pruebas y limitaciones), ADR-004 y este estado actualizados.
- **No re-ejecutado en este corte:** `pnpm audit:ui` (solo cambian datos JSON y tests; el harness oficial de UI aún no cubre Academia). Pendiente recomendado tras este corte: tema arcade opcional `data-theme`, ampliación de `ui-audit.mjs` a Academia, laboratorio y simulacro de examen.

---

## 8. Corte 2026-12-29 (segunda parte) — Tema arcade opcional (`data-theme`)

- **Traspaso completo:** `.ai/CONTEXTO_2026-12-29.md`.
- **Núcleo de tema:** `src/frontend/js/core/theme.js` (constantes `classic`/`arcade`/`ficha`, `normalizeTheme`, `resolveTheme`, `getThemePreference`, `saveThemePreference`, `applyDocumentTheme`), persistencia Zero-PII en `ifcd0210_wb_theme` mediante `StorageRepository`; cualquier valor inválido cae a `classic`.
- **Tokens oscuros AAA:** `:root[data-theme="arcade"]` en `tokens.css` con `--bg-canvas: #0d1117`, `--bg-surface: #161b22`, `--bg-surface-alt: #21262d`, `--text-primary: #e6edf3`, `--accent-primary: #38bdf8`, foco `#fbbf24`, estados ok/warn/err y `color-scheme: dark`; prohibido `#8B949E` para texto normal. La superficie `data-theme="ficha"` y la ficha oficial usan los tokens claros; `prefers-reduced-motion` global.
- **Selector e integración:** `index.html` añade `<label for="theme-selector">` + `<select id="theme-selector">` (Clásico/Arcade) en la barra superior; `app.js` aplica el tema al arrancar, guarda el cambio y re-renderiza; `academia.js` sincroniza `ficha`/`app` según la ruta y recupera el tema al volver a la campaña.
- **Impresión:** `print.css` resetea los tokens a la paleta clara editorial en `@media print` y fuerza `.prompt-output-box` a negro sobre blanco, de modo que imprimir desde arcade o ficha es legible aunque el navegador no imprima fondos.
- **i18n:** +3 claves (`theme_label`, `theme_classic`, `theme_arcade`) en CA/ES/EN → **417 claves** sincronizadas.
- **Pruebas:** `test-academia.mjs` añade 3 pruebas (normalización/superficie, contraste AAA ≥7:1 calculado sobre tokens, selector/persistencia/impresión/reduced-motion/i18n) y pasa a **23**; `audit-frontend.mjs` pasa a **24** al auditar el nuevo `theme.js`. **`pnpm test` = 67/67 en verde** (audit-frontend 24 + test-core 20 + test-academia 23).
- **Auditoría real:** `pnpm audit:ui` **66/66** sin regresiones; smoke temporal `smoke-arcade.mjs` **26/26** con axe-core 4.14.1 (0 violaciones en wizard, mapa, lección y ficha oficial; persistencia, cambio de idioma, CSP y consola limpias). Comprobación temporal de impresión desde arcade: tokens claros, código negro sobre blanco y controles ocultos.
- **Documentación:** README, guía de uso (§6.1/§6.6/§6.7/§7), ADR-004, `.ai/skills/ui-design-system.md`, este estado y `.ai/CONTEXTO_2026-12-29.md` actualizados.
- **Pendiente siguiente:** simulacro de examen, MF0492_3 (UF1844–UF1846 con PHP 8.5), MF0493_3 y MP0391, backend PHP 8.5 + Docker (ADR-005), validación docente, intérprete PHP-lite (fase posterior) y ampliación versionada de `ui-audit.mjs` a Academia, laboratorio y tema arcade.

---

## 9. Corte 2026-12-29 (tercera parte) - Laboratorio autocorregible determinista

- **Traspaso completo:** `.ai/CONTEXTO_2026-12-29.md` (§2.6).
- **Núcleo puro (`src/frontend/js/core/academia-lab.js`):** sin DOM, red, `eval`, `new Function`, `Math.random` ni ejecución de código del alumnado. Exporta `LAB_TYPES`, `isSupportedLabType`, `isValidLabId`, `listLessonLabs`, `parseFillTemplate`, `createOrderedLab` (permutación determinista por `id`, nunca resuelta de salida) y `evaluateLabExercise` (`{valid, answered, correct}`; tolera respuestas incompletas/duplicadas/fuera de rango y ejercicios mal formados).
- **Tipos:** `order` (índices de bloques), `fill` (plantilla `{{1}}`… con banco y solución), `predict` y `review` (opciones con índice `correcta`). Respuesta incompleta = `answered: false` y no registra intento; acierto se conserva aunque se falle después.
- **Progreso (`academia-progress.js`):** estado normalizado `{version:1, lessons:{}, labs:{}}`; `labs[id] = {completed, attempts}`; APIs `getLabProgress`, `recordLabResult`, `computeUfLabProgress`, `computeCampaignLabProgress`; normalización de datos corruptos/proto-pollution y compatibilidad con progreso antiguo sin `labs`; los laboratorios no alteran misiones superadas, tests ni insignias.
- **Contenido:** 12 ejercicios `laboratorio` (uno por lección) en `uf1841.json`, `uf1842.json` y `uf1843.json`, CA/ES/EN, con los 4 tipos en cada UF; ids `ufXXXX-lN-lab1`.
- **Vista y estilos:** ruta `lab` en `academia.js`; mapa con `Laboratoris resolts: X/12` y estado por misión; lección con estado y botón `Obrir el laboratori`; formularios accesibles (botones `Pujar`/`Baixar` con foco gestionado, `<select>` etiquetados, radios, error `role="alert"`, resultado con solución/explicación/reintento); estilos `ac-lab-*` en `components.css` solo con tokens; arcade y ficha oficial respetados; sin estilos inline.
- **i18n:** +27 claves (`academia_lesson_lab` y `academia_lab_*`) en CA/ES/EN → **444 claves** sincronizadas.
- **Pruebas:** `test-academia.mjs` 23 → **31** (contenido de laboratorio, evaluador, determinismo, progreso/inmutabilidad, seguridad e i18n); `audit-frontend.mjs` 24 → **25** al auditar `academia-lab.js`. **`pnpm test` = 76/76 en verde** (audit-frontend 25 + test-core 20 + test-academia 31).
- **Auditoría real:** `pnpm audit:ui` **66/66** sin regresiones; smoke temporal `%TEMP%\opencode\smoke-lab.mjs` **53/53** con axe-core 4.14.1 (0 violaciones en mapa, fill/order/review/predict en claro y arcade, resultados y ficha oficial), reflow 320 px, persistencia tras recarga, CSP y consola limpias. Script temporal no versionado.
- **Documentación:** README, guía de uso, ADR-004 (§2 A6/A11/A12, §3.3, §4, §5, checklist y verificación), este estado y `.ai/CONTEXTO_2026-12-29.md` actualizados.
- **Commit de este bloque:** `feat(academia): laboratorio autocorregible determinista` (código, datos, tests y documentación).
