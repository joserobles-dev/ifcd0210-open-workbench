# Auditoría real de la UI del MVP 1.1 (pantallas 0–3)

- **Fecha:** 2026-12-19.
- **Estado:** **66/66 comprobaciones en verde** en Chrome headless (axe-core, teclado, reflow, zoom de texto 200 %, impresión, CSP, portapapeles real, descarga real y consola).
- **Código auditado:** `0d962c7` (`fix(ui): evitar desbordes al 200% de texto y declarar region en la vista previa`) sobre `5ce2d20`.
- **Arnés versionado:** [`tests/harnesses/ui-audit.mjs`](../../../tests/harnesses/ui-audit.mjs) · `pnpm audit:ui` (no forma parte de `pnpm test`; requiere Chrome y axe-core).
- **Relacionado:** [Wireframe 0–3](../04-wireframe-pantallas.md), [Arnés de evals §3 (nivel A)](../05-arnes-evals.md), [Criterios de aceptación](../00-indice-y-decisiones.md).

> Esta auditoría cubre la UI (nivel A y verificación de navegador). **No sustituye a las evals con IA (E1–E5)**, que siguen pendientes de ejecución real; ver [`evals/LEEME.md`](evals/LEEME.md).

---

## 1. Método

| Elemento | Valor real usado |
| :--- | :--- |
| Navegador | Google Chrome **159.0.8154.58**, `--headless=new --disable-gpu --remote-debugging-port=9222`, perfil temporal aislado y vacío |
| Servidor | Servidor estático local del repo sobre `http://127.0.0.1:8765` (mismo `pnpm start` en `:3000`) |
| Motor de accesibilidad | **axe-core 4.14.1**, inyectado con `Page.addScriptToEvaluateOnNewDocument`; tags `wcag2a, wcag2aa, wcag2aaa, wcag21a, wcag21aa, wcag21aaa, wcag22aa, wcag22aaa, best-practice` |
| Automatización | CDP directo con `fetch` + `WebSocket` nativos de Node 24 (sin dependencias) |
| Recorrido | Limpiar `localStorage` → pantalla 0 → 1 (vacía) → rellenar nombre/problema/fuera de alcance → 2 → 3, como una persona usuaria |
| Portapapeles | `Browser.grantPermissions` (`clipboardReadWrite`, `clipboardSanitizedWrite`), centinela `__SENTINEL__` y **clic de ratón real** (`Input.dispatchMouseEvent`); lectura con `navigator.clipboard.readText()` |
| Descarga | `Browser.setDownloadBehavior` + clic en `#brief-download`; se compara el archivo descargado con la vista previa |
| Consola/CSP | `Runtime.exceptionThrown` + `Log.entryAdded` + `Runtime.consoleAPICalled` y listener de `securitypolicyviolation` desde la pantalla 0 |

Reproducir:

```powershell
pnpm start   # o servir src/frontend en http://127.0.0.1:3000
# En otra terminal: Chrome headless con puerto 9222 y perfil temporal (ver cabecera de ui-audit.mjs)
pnpm audit:ui
```

`ui-audit.mjs` admite `UI_AUDIT_URL`, `UI_AUDIT_CDP`, `UI_AUDIT_AXE` y `UI_AUDIT_DOWNLOADS`; si no existe `axe.min.js` en `%TEMP%` el script sale con código 2 y explica cómo descargarlo (el repo no tiene dependencias).

---

## 2. Resultado global

```text
RESULT: 66 passed, 0 failed
```

- **axe-core:** 0 violaciones (de ningún impacto) y **0 `incomplete`** en las 4 pantallas.
- **Teclado:** 100 % de controles alcanzables con Tab, sin `tabindex` positivos, sin trampa de foco y con foco visible (`outline` ≥ 2 px) en cada control.
- **Reflow:** sin scroll horizontal a 320, 390, 720 y 1280 px; zoom de texto 200 % sin scroll horizontal en las 4 pantallas.
- **Impresión:** ocultos barra de acciones, stepper, registro IA, checklist, acciones de pantalla 3 y selector de modo; vista previa visible con texto.
- **CSP:** 0 scripts inline, 0 atributos `style` de la app (comprobado al arrancar y en cada pantalla) y 0 `securitypolicyviolation`.
- **Portapapeles real:** el portapapeles contiene el prompt completo tras el clic (2500 caracteres; `readText()` en Windows devuelve 2568 por CRLF, normalizado coincide carácter a carácter con la vista previa).
- **Descarga real:** `brief-expocifo-plan-ca.md` (2533 bytes UTF-8, 2500 caracteres) idéntico a la vista previa.
- **Consola:** limpia durante todo el recorrido (sin errores ni excepciones).

---

## 3. Detalle por pantalla

| Pantalla | axe (reglas OK / violaciones / incomplete) | Teclado (controles alcanzables / incidencias) | Reflow 320·390·720·1280 | Zoom texto 200 % | CSP (style inline · scripts inline · violaciones) | Extra |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 0 — Perfil | 42 / 0 / 0 | 6 / 0 | OK en 4 | Sin scroll horizontal | 0 · 0 · 0 | Flechas cambian el radio de tipo de proyecto |
| 1 — Problema (vacía) | 47 / 0 / 0 | 16 / 0 | OK en 4 | Sin scroll horizontal | 0 · 0 · 0 | — |
| 2 — Calidad y alcance | 43 / 0 / 0 | 14 / 0 | OK en 4 | Sin scroll horizontal | 0 · 0 · 0 | — |
| 3 — Entrega | 46 / 0 / 0 | 30 / 0 | OK en 4 | Sin scroll horizontal | 0 · 0 · 0 | Impresión (6 bloques `no-print` ocultos, vista previa visible), flechas cambian la fase, portapapeles y descarga reales |

Además, en cada pantalla se comprobaron: ausencia de `tabindex` positivos, ausencia de trampa de foco (el Tab sale del contenedor `.s-brief`), foco visible en todos los controles y cero `securitypolicyviolation`.

---

## 4. Defectos reales detectados y corregidos (`0d962c7`)

| # | Defecto detectado | Causa | Corrección | Evidencia antes → después |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Desborde horizontal de la página con texto al 200 % en escritorio (1280 px) | `.mono-data` (badges del inspector: alias, WCAG, OWASP) es `inline-block` sin límite de ancho ni corte de palabras; a 32 px de raíz superaba la columna fija de 300 px | `src/frontend/css/layout.css`: `.mono-data { max-width: 100%; overflow-wrap: break-word; }` | Pantalla 0: `scrollWidth` 1292 → **1265** (= `clientWidth`); pantalla 3: 1292 → **1265** |
| 2 | El inspector empujaba la rejilla y la página se desbordaba con texto al 200 % en la pantalla 2 | `.main-workspace` es ítem de rejilla con `min-width: auto`; su ancho mínimo de contenido hacía crecer la columna `1fr` y desplazaba el inspector (300 px fijos) fuera del viewport | `src/frontend/css/layout.css`: `.main-workspace { min-width: 0; }` | Pantalla 2: `scrollWidth` 1306 → **1265** (y 1334 en una pasada previa → 1265) |
| 3 | `aria-prohibited-attr` (incomplete, impacto `serious`) en `#brief-prompt-preview` | `<pre aria-labelledby="…" aria-describedby="…">` sin rol: `aria-labelledby` no está permitido en un elemento genérico (`pre` sin role) | `src/frontend/js/modules/cloud-wizard.js`: añadido `role="region"` al `<pre id="brief-prompt-preview">` | axe pantalla 3: `incomplete=aria-prohibited-attr` → **`incomplete=none`**, 0 violaciones |

Después de las correcciones: `pnpm test` en verde (21 auditoría + 20 núcleo = **41**) y `pnpm audit:ui` **66/66**.

---

## 5. Límites y observaciones (honestidad de la evidencia)

1. **Chrome headless, no navegador con interfaz:** no se ha probado con lector de pantalla real (NVDA/VoiceOver) ni con zoom de navegador real; axe-core cubre reglas automatizables WCAG 2.0–2.2 A/AA/AAA y buenas prácticas, pero no sustituye una revisión humana de contraste, comprensión y lectores de pantalla.
2. **Zoom de texto 200 %:** se emuló fijando `html { font-size: 32px }` por CSSOM. En Chrome headless, tras retirar ese estilo, `<html>` puede conservar un atributo `style=""` vacío del propio arnés; por eso `ui-audit.mjs` verifica **cero `[style]` al arrancar** (antes de tocar nada) y, en las comprobaciones posteriores, ignora únicamente ese `html[style=""]` vacío. La app no escribe ningún atributo `style` (no hay ninguna referencia a `style` en `src/frontend/js`).
3. **Portapapeles en Windows:** `navigator.clipboard.readText()` devuelve saltos `\r\n`; la comparación normaliza a `\n`. Se usó un centinela previo y un clic de ratón real para descartar falsos positivos por contenido residual del portapapeles.
4. **Fuera del alcance del MVP 1.1 (observación para backlog):** en la vista **Kanban** (módulo heredado del MVP 1) el documento presenta scroll horizontal a 200 % de texto (1740 px > 1280 px), coherente con un tablero 2D de 4 columnas. No afecta a las pantallas 0–3 ni bloquea esta auditoría. Las vistas Radar ATS y Change Requests no presentan desbordes en la misma prueba; axe no reporta violaciones en ninguna de las tres (solo `incomplete` de revisión manual en Kanban).
5. **No cubierto aquí:** evals con IA real (E1–E5, E2-MD, E3-EN), firma final del docente y prueba en navegadores distintos de Chrome (Firefox/Safari/Edge).
