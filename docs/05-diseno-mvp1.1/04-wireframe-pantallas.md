# Wireframe de las pantallas 0–3 del briefing (MVP 1.1)

- **Estado:** Propuesta cerrada para Fase 0; pendiente de validación docente.
- **Base visual:** clases existentes de `css/layout.css` y `css/components.css` (`panel-card`, `wizard-step-header`, `step-pill`, `form-grid`, `form-group`, `form-label`, `form-input`, `form-textarea`, `btn`, `btn-primary`, `checklist-group`, `checklist-item`, `checklist-item-stacked`, `checklist-row-main`, `help-details`, `help-summary`, `help-content`, `realworld-callout`, `prompt-output-box`, `mono-data`).
- **Regla CSP:** cero `style="…"` inline y cero `<script>` inline. Los nuevos estilos (stepper, tarjetas de opción, chips, barra de acciones, tabla de registro) se añaden en Fase 1 a `components.css`, **no ahora**.
- **Regla de idioma:** todo texto visible sale de [03-claves-i18n.md](03-claves-i18n.md).
- **Nota de bug preexistente (no tocar en Fase 0):** `index.html` línea 93 tiene un `</strong>` huérfano antes de “Àlies Anònim Actiu:”. Corregir en Fase 1 junto con la renombrada del menú.

---

## 0. Marco común (shell)

```text
+------------------------------------------------------------------------------+
| topbar: [IFCD0210] [rol v] [idioma v] [Imprimir Informe]                     |
+---------------------+--------------------------------------------------------+
| sidebar             | main#main-content                                      |
| 01. Briefing prof.  |   +--------------------------------------------------+ |
| 02. Tauler Scrum    |   | panel-card: Hero (título + subtítulo)            | |
| 03. Canvis Client   |   +--------------------------------------------------+ |
| 04. Radar ATS       |   +--------------------------------------------------+ |
|                     |   | panel-card: Briefing                             | |
| inspector (aside)   |   |  - aside realworld-callout                       | |
|  alias anònim       |   |  - stepper (aria-label=brief_stepper_label)      | |
|  WCAG AAA / OWASP   |   |  - h2 brief_sN_title + p brief_sN_intro          | |
|                     |   |  - cuerpo de la pantalla N                       | |
|                     |   |  - status-bar (guardado)                         | |
|                     |   |  - action-bar (Atrás / Siguiente)                | |
|                     |   +--------------------------------------------------+ |
+---------------------+--------------------------------------------------------+
| footer legal                                                                 |
+------------------------------------------------------------------------------+
```

- La navegación `01.` mantiene el mismo módulo (`data-view="wizard"`); solo cambia el contenido y el valor de `nav_wizard`.
- El inspector lateral se conserva sin cambios.
- El `stepper` es una lista ordenada `ol` con 4 pasos:

```text
[1. Punt de partida] > [2. L'encàrrec] > [3. El llistó de qualitat] > [4. El teu encàrrec per a la IA]
  aria-current="step" en el paso activo; pasos anteriores = enlaces/buttons para volver
```

- **Modo:** interruptor `brief_mode_persona` / `brief_mode_architect` en la cabecera del panel. Solo cambia la visibilidad de opciones técnicas (formato, stack, detalles avanzados), nunca los datos.
- **Barra de estado** (`role="status" aria-live="polite"`): muestra `brief_save_ok` tras guardar o `brief_save_error` si falla. Solo un mensaje a la vez.
- **Comportamiento del idioma:** al cambiar idioma en la topbar, `app.js` vuelve a renderizar; el módulo debe leer `prompt.language` del estado pero **recalcular** la vista previa con el idioma activo de la interfaz.

---

## 1. Pantalla 0 — Punto de partida

```text
+------------------------------------------------------------------------------+
| aside.realworld-callout: "Per a què serveix això a la vida real?" + desc    |
+------------------------------------------------------------------------------+
| ostepper: [1●] 2 3 4                                                         |
| h2: Des d'on parteixes?                                                      |
| p : brief_s0_intro                                                           |
|                                                                              |
| fieldset  legend: Quin tipus de projecte vols construir?                    |
| +-----------------+ +-----------------+ +-----------------+                  |
| | (o) Web         | | ( ) Catàleg     | | ( ) Gestor de   |                  |
| | informativa     | |                 | | dades           |                  |
| | ex: pàgina...   | | ex: llistat...  | | ex: registre... |                  |
| +-----------------+ +-----------------+ +-----------------+                  |
| | ( ) Servei de   | | ( ) Joc         | | ( ) Un altre    |                  |
| | dades (API)     | |                 | |                 |                  |
| | ex: ...         | | ex: ...         | | ex: ...         |                  |
| +-----------------+ +-----------------+ +-----------------+                  |
| | ( ) No ho sé    |                                                            |
| | ex: ho concretarem amb la IA                                              |
| +-----------------+                                                            |
|                                                                              |
| fieldset  legend: Quina experiència tens ja?                                |
| [ ( ) Cap, començo de zero ] [ ( ) Alguna cosa d'HTML i CSS ]              |
| [ ( ) Alguna cosa de JavaScript ] [ ( ) Alguna cosa de servidor ]           |
| [ ( ) No ho tinc clar ]                                                      |
|                                                                              |
| p.help: brief_s0_prefill_note                                                |
|                                                                              |
| status: brief_save_ok                                                         |
| action-bar: [ Comença el briefing (btn-primary) ]                          |
+------------------------------------------------------------------------------+
```

- **Componente:** `fieldset` + `legend` + `label` visible con `<input type="radio">`. Tarjetas de opción con foco visible; **no** se usan `div` clicables.
- **Default:** `projectType = unknown`, `experience = unknown` (opción “No ho sé” preseleccionada).
- **Precarga:** al elegir tipo/experiencia se actualizan los ejemplos y ayudas de las pantallas siguientes (los textos de ayuda de la pantalla 1 no cambian; sí los ejemplos de stack y validación).
- **Teclado:** flechas arriba/abajo cambian de opción dentro de cada `fieldset`; `Tab` pasa al siguiente grupo.
- **Estados:**
  - Vacío: “No ho sé” seleccionado. Se puede avanzar igualmente.
  - Error: no hay error bloqueante en esta pantalla.
  - Guardado: `brief_save_ok` tras el primer clic.

---

## 2. Pantalla 1 — El encargo

```text
+------------------------------------------------------------------------------+
| aside.realworld-callout (brief_realworld_1_desc)                             |
+------------------------------------------------------------------------------+
| ostepper: 1 [2●] 3 4                                                         |
| h2: L'encàrrec: què vols resoldre?                                           |
| p : brief_s1_intro                                                           |
|                                                                              |
| form-grid (1 columna en móvil, 2 en escritorio)                              |
|                                                                              |
|  Nom del projecte                                    contador 0/80           |
|  [ input maxlength=80 placeholder=Ex: ExpoCIFO ]                             |
|  (help) Un nom curt i inventat. No hi posis dades personals.                 |
|                                                                              |
|  El problema en una frase: què resol?                contador 0/280          |
|  [ textarea maxlength=280 placeholder=... ]                                  |
|  (help) Si no ho saps, escriu què t'agradaria aconseguir...                  |
|                                                                              |
|  Qui el farà servir?                                                         |
|  [x] Alumnat  [x] Professorat  [ ] Empreses  [ ] Públic general             |
|  Altre perfil (opcional) [ input ]                                           |
|  (warning si todo vacío) Ho marcarem com «sense definir» i la IA preguntarà. |
|                                                                              |
|  Tres accions clau                                                           |
|  1 [ input placeholder=Ex: veure ]    2 [ input Ex: filtrar ]                 |
|  3 [ input placeholder=Ex: apuntar-se ]                                      |
|  (help) Comença cada acció per un verb...                                    |
|                                                                              |
|  Què queda fora d'aquest primer lliurament? (obligatorio)  0/280            |
|  [ textarea placeholder=Ex: pagaments, xat, app mòbil ]                      |
|  (help) Obligatori: evita que el projecte creixi sense límit.                |
|  [ botó tipus xip: No ho sé encara (que la IA em pregunti) ]                 |
|                                                                              |
|  Quant temps tens?   [ 1 setmana v ] (select)                                |
|                                                                              |
|  [aria-live assertive] error summary si n'hi ha                              |
|                                                                              |
| status: brief_save_ok                                                        |
| action-bar: [ ← Enrere ]  [ Continuar → ]                                   |
+------------------------------------------------------------------------------+
```

- **Campos y límites:** los de [02-wizard-state-v2.md](02-wizard-state-v2.md) §3.3. Contadores con formato `brief_counter` (`{{count}}/{{max}}`), `aria-hidden="true"` si el mismo límite se anuncia en el error.
- **Chip “No ho sé encara”:** pone `outOfScopeSkipped = true`, deja `outOfScope` vacío y muestra `brief_warn_unknown`. Escribir en el campo lo devuelve a `false`. El contador y el aviso se actualizan.
- **Presets de usuarios:** `checkbox` con `label`; “Altre perfil” es un input de texto.
- **Validación al pulsar Continuar / al salir del campo (`blur`):**
  - `name` y `problem` vacíos a la vez → `brief_err_name_or_problem` (bloquea avance y generación).
  - `outOfScope` vacío y `outOfScopeSkipped = false` → `brief_err_out_of_scope`.
  - Heurística PII → `brief_err_pii` (bloquea avance hasta corregir). El mensaje **no** repite el valor detectado.
  - Longitud: `maxlength` en HTML + truncado en normalización + `brief_err_too_long` si se pega texto más largo.
- **Errores accesibles:** cada error se asocia con `aria-describedby`/`aria-invalid="true"`; resumen al principio del formulario con `role="alert"` y foco gestionado al primer campo con error.
- **Guardado:** debounce 300 ms; `brief_save_ok` en la barra de estado.
- **Estados:** vacío (todos los campos vacíos, sin errores hasta intentar avanzar), error (arriba), guardado, “no lo sé” (chip activo), PII (bloqueo).

---

## 3. Pantalla 2 — El listón de calidad

```text
+------------------------------------------------------------------------------+
| aside.realworld-callout (brief_realworld_2_desc)                             |
+------------------------------------------------------------------------------+
| ostepper: 1 2 [3●] 4                                                         |
| h2: El llistó de qualitat: com sabrem que està bé?                          |
| p : brief_s2_intro                                                           |
|                                                                              |
|  Compromisos de qualitat                                  [bloqueado]        |
|  [x] (locked) Accessibilitat: ...           (detall) Què significa això...   |
|  [x] (locked) Seguretat: ...                (detall) ...                     |
|  [x] (locked) Privadesa: ...                 (detall) ...                    |
|       · No es pot desactivar                                               |
|  [x] Rendiment: ...                          (detall) ...                    |
|  [x] Adaptable: ...                          (detall) ...                    |
|                                                                              |
|  Altre requisit de qualitat (opcional)                                      |
|  [ input placeholder=Ex: ha de funcionar sense connexió ]                   |
|                                                                              |
|  Amb què es construeix? (opcional)                                           |
|  [ input placeholder=Ex: HTML, CSS i JavaScript ] (visible en modo arquitecto)|
|  (help) Si ho deixes buit, proposarem una base senzilla...                   |
|                                                                              |
|  Criteris d'acceptació: com sabrem que està bé?                              |
|  1 [ input placeholder=Ex: es pot apuntar amb el teclat... ]  0/160         |
|  2 [ input placeholder=Ex: les dades no es perden... ]        0/160         |
|  3 [ input placeholder=Ex: és usable en un mòbil petit ]      0/160         |
|  (help) Tres frases que es puguin comprovar...                               |
|                                                                              |
|  Quines evidències guardaràs?                                                |
|  [x] Commit  [x] Pull request  [x] Captura o vídeo                           |
|  [x] Test automàtic  [x] Auditoria (Lighthouse, axe)                        |
|  (help) Les evidències són el que un recruiter pot obrir i comprovar.        |
|                                                                              |
| status: brief_save_ok                                                        |
| action-bar: [ ← Enrere ]  [ Prepara l'encàrrec → ]                           |
+------------------------------------------------------------------------------+
```

- **Compromisos bloqueados:** `a11y`, `security`, `privacy` se muestran como `input type="checkbox" checked disabled` con `aria-describedby` apuntando a `brief_quality_locked_hint`; el texto `brief_quality_locked` visible junto al grupo. **No** se usa solo color ni icono para indicar “bloqueado”.
- **Detalles de ayuda:** `<details class="help-details"><summary class="help-summary" data-i18n="wiz_help_toggle">…` con el contenido de `help_quality_*`/`help_wcag_*`. En modo arquitecto se abren además notas técnicas breves (p. ej. “WCAG 2.2 AAA = contraste ≥ 7:1 y foco visible”).
- **Criterios y evidencias:** todos opcionales; vacío → fallbacks del contrato. Los criterios no validan formato, solo longitud.
- **Guardado:** debounce 300 ms; los checkboxes se persisten al instante.
- **Estados:** vacío (solo compromisos activos), guardado, error de guardado (`brief_save_error`); sin error bloqueante.

---

## 4. Pantalla 3 — El encargo para la IA

```text
+------------------------------------------------------------------------------+
| aside.realworld-callout (brief_realworld_3_desc)                             |
+------------------------------------------------------------------------------+
| ostepper: 1 2 3 [4●]                                                         |
| h2: El teu encàrrec per a la IA                                              |
| p : brief_s3_intro                                                           |
|                                                                              |
|  Amb quina IA treballaràs?  [ Claude v ]   (select brief_tool_*)           |
|                                                                              |
|  En quina fase estàs?                                                        |
|  (o) Explorar    ( ) Planificar    ( ) Implementar    ( ) Revisar            |
|       Entendre el problema...        ...                                     |
|                                                                              |
|  Format de l'encàrrec  [ Etiquetes XML (recomanat per a Claude) v ]          |
|  (help) S'ha triat sol segons l'eina...                                      |
|                                                                              |
|  ------------------------------------------------------------------------    |
|  Vista prèvia de l'encàrrec   (aria-live="polite" para el aviso de cambio)   |
|  +----------------------------------------------------------------------+    |
|  | pre#brief-prompt-preview (tabindex=0, aria-labelledby)                |    |
|  |   <rol>                                                               |    |
|  |   Actua com a arquitecte web sènior...                                |    |
|  |   </rol>                                                              |    |
|  |   ...                                                                 |    |
|  +----------------------------------------------------------------------+    |
|  | Blocs (details per bloc o lista de notas al lado):                    |    |
|  |  · Rol — Li diu a la IA quin paper ha de fer...                      |    |
|  |  · Contexto — El problema, el tipus de projecte...                   |    |
|  |  · ... (12)                                                          |    |
|  +----------------------------------------------------------------------+    |
|                                                                              |
|  [ Copiar l'encàrrec ]  [ Descarregar .md ]  [ Desar al meu dossier ]        |
|  aria-live="polite": brief_s3_copied / _copy_error / _downloaded / _saved    |
|  (si cambió el brief) brief_s3_stale_note                                    |
|                                                                              |
|  Abans d'enganxar-lo, comprova:                                              |
|  [ ] No hi ha contrasenyes, claus ni tokens.                                 |
|  [ ] No hi ha noms reals, correus, telèfons ni DNI.                          |
|  [ ] L'abast i què queda fora estan clars.                                   |
|  [ ] Els criteris d'acceptació es poden comprovar.                           |
|  (checklist orientativa: no bloquea los botones)                             |
|                                                                              |
|  Registre d'ús de la IA                                                      |
|  (desc) Es guarda només en aquest navegador. No surt a internet.             |
|  +----------------------------------------------------------------------+    |
|  | 2026-12-19 10:15 · Copiat · Claude · Explorar                        |    |
|  |   Què has fet amb la resposta?  [ Pendent v ]  Nota [ input ]        |    |
|  +----------------------------------------------------------------------+    |
|  | (empty) Encara no has generat cap encàrrec.                          |    |
|  +----------------------------------------------------------------------+    |
|                                                                              |
|  I després, què?   (brief_s3_next_desc)                                      |
|                                                                              |
| action-bar: [ ← Enrere ]  [ Repassa des de l'inici ]                        |
+------------------------------------------------------------------------------+
```

- **Selector de herramienta:** `select` con las 5 opciones. Al cambiar de herramienta, `prompt.format` toma su valor por defecto (Claude → XML; resto → Markdown) **salvo** que el alumno haya cambiado el formato a mano después (se guarda una marca en memoria, no en el estado).
- **Fase:** radios visibles con el nombre y la pista (`brief_phase_*_hint`). Al cambiar de fase se regenera la vista previa al instante.
- **Vista previa:** se reconstruye de forma determinista desde el estado; se renderiza con `textContent` (nunca `innerHTML` con contenido del usuario), respetando el escapado. Anuncio de cambio con `aria-live="polite"` (`brief_s3_preview_updated`).
- **Explicación por bloque:** las 12 etiquetas `prompt_blk_*` con su `_hint` se muestran en una lista `<details>` o `<dl>` **fuera** del `<pre>` para no contaminar el texto copiable. Alternativa aprobada: un bloque de notas plegable con las 12 entradas.
- **Copiar:** `navigator.clipboard.writeText(previewText)`; éxito `brief_s3_copied`; fallo `brief_s3_copy_error` (el `<pre>` es seleccionable para copia manual). Añade entrada `aiLog` con `event: "copied"`.
- **Descargar `.md`:** genera un `Blob` con el texto y lo descarga como `brief-<slug>-<phase>-<lang>.md` (slug seguro `[a-z0-9-]`); añade entrada `aiLog` con `event: "downloaded"`.
- **Guardar en mi dossier:** añade entrada `aiLog` con `event: "saved"` y guarda `prompt.generatedAt`/`lastHash`. En MVP 1.1 el “dossier” es el propio `localStorage` del navegador; no sale a la red. No guarda el texto del prompt (§3.6 de `wizard_state_v2`).
- **Registro de IA:** lista de entradas (máximo 200); cada una con salida `select` (`outcome`) y nota opcional. Cambiar `outcome`/`nota` actualiza la entrada. Si se llega a 200 → `brief_log_full`.
- **Checklist previo:** checkboxes no persistentes (estado de UI), orientativos; **no** bloquean copiar/descargar.
- **Estados:**
  - Vacío: sin nombre ni problema → `brief_empty_title` + `brief_empty_desc` + CTA `brief_empty_cta` (volver a pantalla 1); no se renderiza el `<pre>`.
  - Error de generación: `brief_err_generic`.
  - Guardado: `brief_s3_saved`.
  - “No lo sé”: los fragmentos sin definir aparecen con el texto de fallback dentro del prompt; la vista previa lo muestra tal cual.

---

## 5. Matriz de estados por pantalla

| Pantalla | Vacío | Error | Guardado | “No lo sé” |
| :--- | :--- | :--- | :--- | :--- |
| 0 | `unknown`/`unknown` preseleccionados | — | `brief_save_ok` al primer clic | opción “No ho sé” |
| 1 | campos vacíos, sin errores hasta avanzar | `brief_err_name_or_problem`, `brief_err_out_of_scope`, `brief_err_pii`, `brief_err_too_long` | `brief_save_ok` | chip fuera de alcance, plazo `unknown`, aviso `brief_warn_unknown` |
| 2 | compromisos obligatorios activos, resto por defecto | solo `brief_save_error` | `brief_save_ok` | N/A (todo opcional) |
| 3 | `brief_empty_*` + CTA | `brief_err_generic`, `brief_s3_copy_error` | `brief_s3_saved`, `brief_log_event_saved` | fallbacks visibles en la vista previa |

---

## 6. Accesibilidad (WCAG 2.2 AAA) y teclado

| Requisito | Cómo se cumple |
| :--- | :--- |
| Contraste ≥ 7:1 | Solo tokens de `tokens.css`; nada de colores nuevos sin token. |
| Foco visible | Estados `:focus-visible` existentes; no se elimina el outline. |
| Navegación por teclado | Todo control es `button`, `input`, `select` o `textarea`; los pasos del stepper son botones. |
| Orden lógico | Cabecera → stepper → contenido → barra de acciones; `Tab` sigue el DOM. |
| `aria-live` | `polite` para guardado, copiado y vista previa; `assertive` solo para el resumen de errores. |
| Sin dependencia del color | Errores con texto + icono/`aria-invalid`; estados con texto. |
| Encabezados | `h1` de la vista lo sigue el `h2` del panel; cada `fieldset` con `legend`. |
| Movimiento | Sin animaciones automáticas ni parpadeos. |
| Impresión | `no-print` en barra de acciones, stepper y registro; `print.css` sigue aplicando. |

---

## 7. Responsive y notas de composición

- `< 720px`: una columna; las tarjetas de opción de la pantalla 0 pasan a lista vertical; la barra de acciones se queda al final del flujo (no fija) para no tapar contenido.
- `>= 720px`: dos columnas para el formulario de la pantalla 1; la vista previa de la pantalla 3 ocupa todo el ancho.
- La vista previa usa `white-space: pre-wrap` (clase existente `prompt-output-box`) y `tabindex="0"` para poder desplazarla con teclado.
- El panel de notas de bloques no debe envolver al `<pre>` dentro de un `label`.

---

## 8. Clases CSS propuestas para Fase 1 (no implementar ahora)

`s-brief-stepper`, `s-brief-step`, `s-brief-step-current`, `s-option-grid`, `s-option-card`, `s-chip`, `s-field-meta`, `s-field-help`, `s-field-error`, `s-action-bar`, `s-status-bar`, `s-preview-notes`, `s-log-table`, `s-empty-state`. Todas sin estilos inline y con contraste verificado contra tokens.
