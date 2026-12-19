# ESTADO MAESTRO DEL PROYECTO: IFCD0210 Open Workbench

- **Última actualización:** 2026-12-19 (Fase 0 commiteada + pasos 1–3 de Fase 1: núcleo `wizard_state_v2`, motor `prompt-contract-v1`, UI de pantallas 0–3, i18n 356 claves y CSS en verde)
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
  - `docs/02-skills-guias/01-git-multicuenta-portatil.md`
  - `docs/02-skills-guias/02-arquitectura-frontend-explicada.md`
  - `docs/02-skills-guias/03-github-actions-ci-cd.md`
  - `docs/03-api-contract/openapi.yaml` (Contrato API 3.1 válido)
  - `docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md` (arranque local, recorrido de los 4 módulos y solución de problemas, con pantallazos)
- **Servidor local de desarrollo (`/scripts`):**
  - `scripts/dev-server.mjs` (servidor estático nativo de Node.js, sin dependencias; `pnpm start` en `http://127.0.0.1:3000`).
- **Reglas y Skills de IA (`/.ai`):**
  - `.ai/agents/CONTEXT_RULES.md` (8 reglas estrictas de arquitectura, seguridad y pedagogía)
  - `.ai/skills/ui-design-system.md` (Estética *Tactile Engineering Console* WCAG AAA)
  - `.ai/CONTEXTO_2026-12-16.md` (traspaso de la sesión: decisiones D1–D10, estado, agenda y guardrails para continuar sin código)
  - `.ai/CONTEXTO_2026-12-19.md` (traspaso de la sesión: Fase 0 commiteada, pasos 1–3 implementados —núcleo, contrato, i18n 356 claves y UI 0–3— y pendientes de revisión manual/evals)
- **Aplicación Frontend Funcional (`src/frontend/` - MVP 1 Completo):**
  - `index.html`, `css/` (`tokens.css`, `layout.css`, `components.css`, `print.css`), `i18n/` (`ca.json`, `es.json`, `en.json`).
  - `js/core/` (`sanitizer.js`, `storage.js`, `i18n-engine.js`, `wizard-state.js` [`wizard_state_v2`], `prompt-contract-v1.js`) y `js/app.js`.
  - `js/modules/`: `identity.js` (Zero-PII), `cloud-wizard.js` (briefing MVP 1.1 con pantallas 0–3: stepper, modo persona/arquitecto, validación accesible, vista previa XML/Markdown, copiar/descargar/guardar dossier, registro IA y migración v1→v2), `scrum-kanban.js` (Tablero 4 columnas + Releases), `change-request.js` (Triángulo de hierro + exportación XML), `ats-radar.js` (Buscador facetado + Match Score en tiempo real).
- **Calidad y DevOps (`/tests` y `/.github`):**
  - `tests/harnesses/run-all.mjs` (ejecutor único de `pnpm test`), `tests/harnesses/audit-frontend.mjs` (auditoría i18n/CSP/semántica, 21 pruebas) y `tests/harnesses/test-core.mjs` (núcleo y contrato: A1–A14 + normalización/PII/migración, 20 pruebas). `pnpm test` en verde (41 pruebas); smoke UI externo en Chrome headless 96/96 (script temporal fuera del repo).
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
- **Estado:** Fase 0 commiteada y **pasos 1–3 de Fase 1 hechos** (`pnpm test` en verde: 21 auditoría + 20 núcleo; A1–A14 pasan; smoke UI headless 96/96 fuera del repo). Pendientes: revisión manual de WCAG/teclado/CSP/impresión, evals manuales E1–E5 (+ E2-MD/E3-EN) y firma final del docente.
- **Decisiones de validación:** proveedor por defecto del aula en MVP 1.1 = ninguno (copiar/pegar); prompt en el idioma de la interfaz; flujo de 4 pantallas (0–3); contrato parametrizado por bloques; calidad `a11y/security/privacy` bloqueadas; `outOfScopeSkipped` evita texto centinela; Zero-PII también bloquea el guardado; límite duro 20 KB; registro IA máx. 200.
- **Pendiente siguiente sesión:** según `.ai/CONTEXTO_2026-12-19.md` §5: (1) revisión manual en navegador real (teclado, foco, contraste, zoom, print, CSP) y flujo real de portapapeles/descarga, (2) ejecutar y registrar evals manuales E1–E5 + E2-MD/E3-EN con umbral 12/14 (C3/C6 ≠ 0), (3) opcional: harness DOM/estático adicional y detección explícita de JSON corrupto en `StorageRepository`, (4) no borrar claves i18n deprecadas hasta confirmar que no se referencian. **No hacer push salvo petición del usuario.**
- **Guardrails:** no claves/tokens en `localStorage`; Zero-PII; CSP sin inline; WCAG 2.2 AAA; sincronía i18n CA/ES/EN; pendiente firma final del docente sobre el paquete de Fase 0 (el usuario ya autorizó avanzar con el núcleo).

---

## 5. Próximos Pasos (A partir del inicio de curso el 15/12/2026)
1. **Conectar contenido oficial del aula (MF0491_3):** Mapear los ejercicios y prácticas que pida el docente de UF1841, UF1842 y UF1843 dentro de nuestro flujo profesional (ramas Git, PRs, documentación y mejoras al MVP 1).
2. **Ampliar Test Harnesses:** Añadir validación de esquema XSD para los XML exportados y pruebas unitarias de lógica de negocio (`sanitizer.js`, cálculo de *Match Score*).
3. **Evolución Post-Módulo (Febrero 2027):** Migrar la capa visual a **React.js + TypeScript + PWA** (V1.5) manteniendo intacto el contrato OpenAPI, antes de arrancar el Backend en el MF0492_3.
