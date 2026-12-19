# ESTADO MAESTRO DEL PROYECTO: IFCD0210 Open Workbench

- **Última actualización:** 2026-12-19 (Fase 0 commiteada + pasos 1–3 de Fase 1: núcleo `wizard_state_v2`, motor `prompt-contract-v1`, UI de pantallas 0–3, i18n 356 claves y CSS en verde; auditoría real de UI en Chrome headless + axe-core 66/66; paquete de evals preparado; README y guía de uso actualizados al MVP 1.1 con pantallazos nuevos; evals pendientes de IA real)
- **Repositorio Oficial:** `https://github.com` (Licencia MIT, Público)
- **Entorno Local Portátil (Windows):** `D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench` (Aislado por SSH `github-cifo` + protocolo *Zero-Trace* en `D:\.ssh_portable`)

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
  - `docs/05-diseno-mvp1.1/` (Fase 0 del MVP 1.1: índice y criterios de aceptación, contrato `prompt-contract-v1`, `wizard_state_v2`, claves i18n, wireframe 0–3 y arnés de evals)
  - `docs/05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md` (auditoría real de UI: método, 66/66, defectos corregidos y límites)
  - `docs/05-diseno-mvp1.1/resultados/evals/` (`LEEME.md`, `PLANTILLA-RESULTADOS.md` vacía y `prompts/E1.md`…`E3-EN.md` generados con `buildPrompt`; evals pendientes de ejecución real)
  - `docs/02-skills-guias/01-git-multicuenta-portatil.md`
  - `docs/02-skills-guias/02-arquitectura-frontend-explicada.md`
  - `docs/02-skills-guias/03-github-actions-ci-cd.md`
  - `docs/03-api-contract/openapi.yaml` (Contrato API 3.1 válido)
  - `docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md` (guía del MVP 1.1: arranque, briefing en 4 pantallas 0–3, migración v1→v2, privacidad, módulos heredados 02–04, `pnpm test` 41, `pnpm audit:ui` 66/66, bloqueo de PII/20 KB, solución de problemas y evals pendientes; pantallazos `01-wizard.png`, `07-briefing-entrega.png` y `08-briefing-registro.png`; `README.md` actualizado a MVP 1.1)
- **Servidor local de desarrollo (`/scripts`):**
  - `scripts/dev-server.mjs` (servidor estático nativo de Node.js, sin dependencias; `pnpm start` en `http://127.0.0.1:3000`; mensaje de arranque ya indica MVP 1.1).
- **Reglas y Skills de IA (`/.ai`):**
  - `.ai/agents/CONTEXT_RULES.md` (8 reglas estrictas de arquitectura, seguridad y pedagogía)
  - `.ai/skills/ui-design-system.md` (Estética *Tactile Engineering Console* WCAG AAA)
  - `.ai/CONTEXTO_2026-12-16.md` (traspaso de la sesión: decisiones D1–D10, estado, agenda y guardrails para continuar sin código)
  - `.ai/CONTEXTO_2026-12-19.md` (traspaso de la sesión: Fase 0 commiteada, pasos 1–3 implementados —núcleo, contrato, i18n 356 claves y UI 0–3—, auditoría real de UI 66/66 y paquete de evals preparado)
- **Aplicación Frontend Funcional (`src/frontend/` - MVP 1 Completo):**
  - `index.html`, `css/` (`tokens.css`, `layout.css`, `components.css`, `print.css`), `i18n/` (`ca.json`, `es.json`, `en.json`).
  - `js/core/` (`sanitizer.js`, `storage.js`, `i18n-engine.js`, `wizard-state.js` [`wizard_state_v2`], `prompt-contract-v1.js`) y `js/app.js`.
  - `js/modules/`: `identity.js` (Zero-PII), `cloud-wizard.js` (briefing MVP 1.1 con pantallas 0–3: stepper, modo persona/arquitecto, validación accesible, vista previa XML/Markdown, copiar/descargar/guardar dossier, registro IA y migración v1→v2), `scrum-kanban.js` (Tablero 4 columnas + Releases), `change-request.js` (Triángulo de hierro + exportación XML), `ats-radar.js` (Buscador facetado + Match Score en tiempo real).
- **Calidad y DevOps (`/tests` y `/.github`):**
  - `tests/harnesses/run-all.mjs` (ejecutor único de `pnpm test`), `tests/harnesses/audit-frontend.mjs` (auditoría i18n/CSP/semántica, 21 pruebas) y `tests/harnesses/test-core.mjs` (núcleo y contrato: A1–A14 + normalización/PII/migración, 20 pruebas). `pnpm test` en verde (41 pruebas). `tests/harnesses/ui-audit.mjs` (`pnpm audit:ui`, fuera de `pnpm test`): auditoría real de UI en Chrome headless + axe-core 4.14.1 vía CDP, **66/66** (axe 0 violaciones/0 incomplete, teclado, reflow 320–1280, zoom texto 200 %, impresión, CSP, portapapeles y descarga reales, consola limpia).
  - `.github/workflows/ci.yml` (Pipeline CI activo y en verde `✅` en cada push a `main`).

---

## 4. Continuidad y Prioridad P0 (Sesión 2026-12-19)

- **Documento de traspaso anterior:** `.ai/CONTEXTO_2026-12-16.md`; **traspaso de hoy:** `.ai/CONTEXTO_2026-12-19.md`.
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
