# Fase 0 — Diseño del MVP 1.1: índice, decisiones y criterios de aceptación

- **Estado:** Fase 0 cerrada técnicamente; pendiente de validación final del docente.
- **Fecha:** 2026-12-19.
- **Ámbito:** diseño documental. **No se ha escrito ni modificado código de producción.**
- **Documento paraguas:** [ADR-003](../01-arquitectura-adr/003-briefing-ia-github-evidencia.md).
- **Traspaso anterior:** [`.ai/CONTEXTO_2026-12-16.md`](../../.ai/CONTEXTO_2026-12-16.md).

---

## 1. Entregables de esta fase

| # | Documento | Qué cierra |
| :--- | :--- | :--- |
| 00 | Este documento | Decisiones canónicas, criterios de aceptación y checklist. |
| 01 | [Contrato `prompt-contract-v1`](01-contrato-prompt-v1.md) | 12 bloques, 4 fases, XML/Markdown, fallbacks e invariantes. |
| 02 | [`wizard_state_v2`](02-wizard-state-v2.md) | Esquema, validación, defaults y migración desde v1. |
| 03 | [Claves i18n CA/ES/EN](03-claves-i18n.md) | Lista completa de claves y microcopy aprobado. |
| 04 | [Wireframe de pantallas 0–3](04-wireframe-pantallas.md) | Jerarquía, foco, estados y accesibilidad. |
| 05 | [Arnés de evals](05-arnes-evals.md) | Casos ejecutables, rúbrica 0–2 y plantilla de registro. |

---

## 2. Decisiones canónicas

A partir de hoy la **numeración canónica es la de la tabla §3 del ADR-003**. El documento de traspaso del 16/12 usaba otra numeración para las mismas decisiones; la tabla siguiente evita ambigüedades.

| Canónica (ADR-003 §3) | Decisión | Equivalente en `CONTEXTO_2026-12-16` |
| :--- | :--- | :--- |
| D1 | Cuatro encargos por fase: explorar, planificar, implementar, revisar. | D2 |
| D2 | Copiar, descargar `.md` y guardar en el dossier. | D3 |
| D3 | Sin APIs de IA por defecto en MVP 1: copiar/pegar y registro manual. | D3 + D9 |
| D4 | Idioma del prompt = idioma de la interfaz; términos técnicos en inglés. | D4 |
| D5 | GitHub automático en MVP 2 (backend + GitHub App); MVP 1.5 = ZIP guiado. | D5 |
| D6 | Evidencia verificable enlazada a artefacto, sin badges autodeclarados. | D6 |
| D7 | Resumen de IA con citas, confianza y lagunas. | D7 |
| D8 | Integración futura por SSO + API + webhooks + consentimiento. | D8 |
| D9 | Claves de IA nunca en `localStorage`. | D9 |
| D10 | Repositorio privado por defecto. | D10 |
| P1 | Briefing guiado, no formulario de dos campos. | D1 |
| P2 | La app es sistema de registro, no chatbot. | Decisión de producto |
| P3 | Evidence Ledger append-only; toda afirmación enlaza a artefacto. | Decisión de producto |
| P4 | Perfil mid-senior por rúbrica de 10 dimensiones, sin puntuación única. | Decisión de producto |
| P5 | Competency Passport con la plataforma externa (tests + evidencias). | Decisión de producto |

### Decisiones cerradas en la sesión del 2026-12-19

| ID | Decisión | Consecuencia |
| :--- | :--- | :--- |
| V1 | ADR-003 pasa a **Aceptado con cambios**. | Se corrige numeración, pantallas y checklist de Fase 0. |
| V2 | **Sin proveedor por defecto en MVP 1.1.** El camino es copiar/pegar en la IA que use el alumno. | La pantalla 3 pide herramienta y fase, no clave ni modelo. El adaptador real es MVP 2. |
| V3 | Idioma del prompt = idioma de la interfaz, **sin selector extra**. | 4 fases × 3 idiomas; el contrato se compone de bloques traducidos. |
| V4 | El flujo tiene **cuatro pantallas (0–3)**. Las “tres pantallas de briefing” son 0–2; la 3 es la entrega. | Se elimina la ambigüedad “tres pantallas / pantalla 3”. |
| V5 | Contrato **parametrizado por bloques**, no 48 textos completos. | Una sola fuente por texto; XML y Markdown se derivan del mismo contenido. |
| V6 | Entregables en `docs/05-diseno-mvp1.1/`. | Un documento por artefacto, enlazado desde ADR y README. |

### Decisiones todavía abiertas

| ID | Decisión | Cuándo se cierra | Recomendación |
| :--- | :--- | :--- | :--- |
| O1 | Verificación docente: muestreo, oral aleatoria o ambas. | Antes de MVP 2 (Evidence Ledger). | Ambas. |
| O2 | Contrato OpenAPI y modelo de consentimiento de la plataforma externa. | Fase 4. | No diseñar hasta tener su contrato. |
| O3 | Umbral exacto de evidencias para mostrar el perfil a un recruiter. | Fase 3. | Mínimo 10 evidencias verificadas. |

> **Nota sobre O1–O3:** no bloquean el MVP 1.1. Ninguna pantalla del briefing depende de ellas.

---

## 3. Reglas de la fase (guardrails)

1. **No se escribe código de producción** hasta que el docente valide este paquete.
2. **No se guardan claves** de IA ni tokens de GitHub en `localStorage`.
3. **No se incluyen datos personales** en briefs, prompts, ejemplos ni evidencias.
4. **No se promete** “IA gratis para siempre”.
5. **No se convierte** la app en un chatbot.
6. **No se rompe** la CSP, WCAG 2.2 AAA ni la sincronía i18n CA/ES/EN.
7. **No se duplica** la identidad del alumno entre plataformas.

---

## 4. Criterios de aceptación del MVP 1.1

Se consideran vinculantes y verificables:

| # | Criterio | Cómo se comprueba |
| :--- | :--- | :--- |
| CA-1 | Una persona sin experiencia completa el brief en **< 10 minutos**, sin ayuda. | Prueba con 3–4 alumnos y cronómetro. |
| CA-2 | **Cero jerga sin explicar**: toda sigla tiene bloque “¿Para qué sirve esto?” o `<details>`. | Revisión manual + auditoría de claves. |
| CA-3 | El prompt generado tiene **12 bloques y 4 fases**. | Invariantes I1–I12 del contrato v1. |
| CA-4 | El prompt se genera en **CA/ES/EN** según la interfaz. | Cambio de idioma y regeneración. |
| CA-5 | **i18n completo**: las tres lenguas tienen exactamente las mismas claves. | `pnpm test` (arnés de auditoría). |
| CA-6 | **Sin claves ni secretos** en frontend ni en el prompt. | Revisión + evals C6. |
| CA-7 | Copiar, descargar `.md` y guardar en dossier funcionan **sin backend**. | Prueba manual en navegador. |
| CA-8 | Migración desde `wizard_state` v1 **sin pérdida** de nombre y objetivo. | Caso de migración en el arnés. |
| CA-9 | **WCAG 2.2 AAA**: teclado, foco visible, `aria-live`, contraste ≥ 7:1. | axe + navegación solo con teclado. |
| CA-10 | **CSP intacta**: cero estilos y scripts inline. | `pnpm test`. |
| CA-11 | El arnés de evals alcanza **≥ 12/14** en los 5 casos. | [05-arnes-evals.md](05-arnes-evals.md). |
| CA-12 | El alumno puede explicar **qué aceptó, cambió o rechazó** de la IA. | Registro de IA con al menos 1 entrada por fase. |

---

## 5. Checklist de cierre de Fase 0

- [x] ADR-003 validado y marcado “Aceptado con cambios”.
- [x] Numeración de decisiones unificada.
- [x] Flujo de cuatro pantallas aclarado.
- [x] Contrato `prompt-contract-v1` congelado.
- [x] `wizard_state_v2` documentado con migración.
- [x] Claves i18n CA/ES/EN listadas.
- [x] Wireframe de pantallas 0–3 aprobado.
- [x] Arnés de evals y plantilla de resultados.
- [x] Criterios de aceptación del MVP 1.1.
- [ ] Validación final del docente (firma).
- [x] Cero código de producción modificado.

---

## 6. Qué **no** entra en esta fase

- Implementar el wizard, el generador de prompts o la migración.
- Crear el backend, el adaptador de IA o la GitHub App.
- Modificar `openapi.yaml`, los JSON de i18n o los arneses existentes.
- Diseñar el panel de recruiter o el Evidence Ledger (Fase 3).
- Publicar el ZIP del MVP 1.5.

---

## 7. Orden de implementación recomendado (Fase 1)

1. `wizard_state_v2` + migración + validación (sin UI).
2. Motor de contrato de prompt v1 + invariantes (testeable sin DOM).
3. Pantallas 0–2 con i18n y guardado.
4. Pantalla 3: vista previa, copiar, descargar, registro de IA.
5. Arnés de evals A (deterministas) en CI.
6. Ejecución manual de E1–E5 y ajuste del contrato si baja de 12/14.
7. Auditoría WCAG, CSP y `pnpm test`.

> Cada paso debe dejar `pnpm test` en verde y no puede introducir cadenas sin clave i18n.
