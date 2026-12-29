# Evidencias técnicas y competencias

Cada fila relaciona una competencia con una evidencia concreta del repositorio y la forma de comprobarla. No se incluyen afirmaciones que no puedan verificarse en el código o en la documentación.

## Matriz de competencias

| Competencia | Evidencia en el repositorio | Cómo verificarla |
| :--- | :--- | :--- |
| **JavaScript ES6 modular sin frameworks** | Módulos en `src/frontend/js/core/` y `src/frontend/js/modules/`; imports nativos y responsabilidades separadas. | Leer `src/frontend/js/app.js` y los módulos; ejecutar la app con `pnpm start`. |
| **Diseño de núcleos puros y testeables** | `academia-lab.js`, `academia-progress.js`, `theme.js`, `prompt-contract-v1.js`, `wizard-state.js`: funciones sin DOM ni red, con salida determinista. | Revisar exports y pruebas en `tests/harnesses/test-core.mjs` y `test-academia.mjs`. |
| **Testing automatizado** | Tres arneses propios sin dependencias: auditoría estática, núcleo/contrato y Academia. | `pnpm test` → 76/76 (25 + 20 + 31). |
| **QA en navegador real** | `tests/harnesses/ui-audit.mjs` usa Chrome headless por CDP y axe-core; comprueba teclado, reflow 320–1280 px, zoom 200 %, impresión, CSP, portapapeles, descarga y consola. | Leer `ui-audit.mjs` y [la auditoría de UI](../05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md); ejecutar `pnpm audit:ui` con Chrome y `axe.min.js`. |
| **Accesibilidad WCAG 2.2 AAA (objetivo)** | Tokens de contraste en `css/tokens.css`; foco visible, `aria-live`, `role="status"`, `<progress>` etiquetado, reflow, `prefers-reduced-motion`; pruebas de contraste en `test-academia.mjs`. | Revisar `tokens.css` y `components.css`; ejecutar las pruebas y la auditoría de UI. |
| **Seguridad web y privacidad** | CSP `default-src 'self'` en `index.html`; sin `eval` ni `new Function`; saneamiento en `sanitizer.js`; detección de PII en `wizard-state.js`; almacenamiento con límites. | `audit-frontend.mjs` comprueba CSP, ausencia de estilos inline y ausencia de `eval`; `test-core.mjs` cubre PII y validación. |
| **Internacionalización CA/ES/EN** | `ca.json`, `es.json`, `en.json` con 444 claves sincronizadas; contenido de lecciones en JSON con campos por idioma; catalán por defecto. | `pnpm test` comprueba paridad de claves y filtraciones de castellano en catalán. |
| **Arquitectura y toma de decisiones** | ADR-001 a ADR-005 en `docs/01-arquitectura-adr/`; separación Workbench/Academia, núcleo/vista, tema clásico/arcade/ficha. | Leer ADR-004 y ADR-005; contrastar con la implementación. |
| **Persistencia y evolución de datos** | `wizard_state_v2` con migración desde v1; progreso de Academia versionado y compatible con datos antiguos sin `labs`; normalización de entradas corruptas. | Revisar `wizard-state.js`, `academia-progress.js` y sus pruebas de normalización. |
| **Diseño UI y sistema visual** | Tema claro «Tactile Engineering Console» por defecto; tema arcade opcional con tokens oscuros AAA; ficha oficial e impresión en claro. | Abrir la app, cambiar tema en la barra superior y revisar `tokens.css`, `print.css` y `theme.js`. |
| **Documentación técnica** | README, guía de uso, ADRs, guías didácticas, handoffs internos y dossier de empleabilidad. | Navegar por `README.md` y `docs/`. |
| **Git, CI y trazabilidad** | Historial con commits temáticos y convencionales; workflow `.github/workflows/ci.yml` que ejecuta `pnpm test` en push y pull request. | `git log --oneline`; revisar el workflow en GitHub. |
| **IA aplicada con criterio** | El briefing genera un contrato estructurado (`prompt-contract-v1`) para copiar/pegar en una IA, con fases, formato, hash y registro de uso; no se piden ni almacenan claves. | Revisar `prompt-contract-v1.js`, `cloud-wizard.js` y el ADR-003. |

## Ruta de lectura del código (15–20 minutos)

1. **`README.md`** — propósito, funcionalidades y límites.
2. **`src/frontend/index.html`** — CSP, estructura semántica y puntos de entrada.
3. **`src/frontend/js/core/prompt-contract-v1.js`** — generador determinista del contrato y hash.
4. **`src/frontend/js/core/wizard-state.js`** — estado normalizado, validación de PII y migración v1→v2.
5. **`src/frontend/js/core/academia-progress.js`** — progreso local inmutable, compatibilidad y agregación por UF/campaña.
6. **`src/frontend/js/core/academia-lab.js`** — evaluador determinista de los cuatro tipos de laboratorio.
7. **`src/frontend/js/modules/academia.js`** — rutas, vista accesible y conexión entre datos, progreso y UI.
8. **`src/frontend/js/modules/cloud-wizard.js`** — recorrido de 4 pantallas, accesibilidad y acciones de entrega.
9. **`tests/harnesses/test-academia.mjs`** — cómo se traducen los requisitos en pruebas.
10. **`docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md`** — decisiones y límites de la capa Academia.

## Evidencias que todavía no existen

Para evitar malentendidos en una entrevista, estas capacidades **no** están implementadas actualmente:

- Backend, API, base de datos, autenticación o despliegue en producción.
- Ejecución real de PHP o de código del alumnado en el servidor o en el dominio público.
- Simulacro de examen y contenido de MF0492_3, MF0493_3 y MP0391.
- Evaluaciones con IA real (E1–E5 y variantes): el paquete está preparado, pero no ejecutado.
- Auditoría `pnpm audit:ui` versionada para Academia, tema arcade y laboratorio (se usaron smokes temporales).
- Certificación formal WCAG o revisión manual con lector de pantalla real.

Estas ausencias están documentadas en el README, el ADR-004, el ADR-005 y el traspaso interno; se prefieren límites explícitos a afirmaciones no verificables.

## Cómo verificar las cifras

```powershell
pnpm test          # 25 auditoría + 20 núcleo + 31 Academia = 76/76
pnpm start         # http://127.0.0.1:3000
```

La auditoría real de UI (`pnpm audit:ui`) es un paso manual porque necesita Chrome headless con CDP y `axe.min.js`; su resultado de referencia es 66/66 para las pantallas 0–3 del MVP 1.1. Las cifras de Academia y laboratorio (29/29 y 53/53) provienen de scripts temporales no versionados y deben presentarse como evidencia complementaria, no como parte del arnés estable.
