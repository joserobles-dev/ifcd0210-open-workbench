# `wizard_state_v2` — esquema, validación y migración

- **Estado:** Congelado para MVP 1.1 (2026-12-19). Cambios de esquema → `schemaVersion: 3` + migración.
- **Clave de almacenamiento:** `wizard_state_v2` a través de `StorageRepository` (`localStorage` → prefijo `ifcd0210_wb_wizard_state_v2`).
- **Sustituye a:** `wizard_state` v1 (`projectName`, `projectGoal`, `checks`, `qualityScore`).
- **Relacionado:** [Contrato de prompt v1](01-contrato-prompt-v1.md), [Claves i18n](03-claves-i18n.md), [Wireframe](04-wireframe-pantallas.md).

---

## 1. Principios del esquema

1. **Sin datos personales por diseño.** No hay campos de nombre, email, teléfono ni centro. Solo contenido del proyecto.
2. **Todo opcional salvo una regla mínima:** para generar debe haber nombre **o** problema. El resto usa fallbacks del contrato.
3. **Enums para lo traducible.** Los valores se guardan como identificadores estables; el texto visible sale de i18n. El texto libre del alumno se guarda tal cual.
4. **Versionado explícito.** `schemaVersion` y `prompt.contractVersion` viajan con los datos.
5. **Sin puntuaciones.** Desaparece `qualityScore`: el perfil no se autodeclara (D6).
6. **Un único objeto persistido.** La UI mantiene estado transitorio fuera (tocado, error, foco) y no se guarda.

---

## 2. Forma canónica (ejemplo)

```json
{
  "schemaVersion": 2,
  "updatedAt": "2026-12-19T10:15:00.000Z",
  "step": 1,
  "mode": "persona",
  "profile": {
    "projectType": "catalog",
    "experience": "html_css"
  },
  "brief": {
    "name": "ExpoCIFO",
    "problem": "",
    "users": { "presets": ["students", "teachers"], "custom": "" },
    "actions": ["ver", "filtrar", "apuntarse"],
    "outOfScope": "Pagos y chat",
    "outOfScopeSkipped": false,
    "deadline": "2w"
  },
  "quality": {
    "stack": "",
    "preset": ["a11y", "security", "privacy", "performance", "responsive"],
    "extra": "",
    "acceptanceCriteria": ["", "", ""],
    "evidences": ["commit", "pr", "screenshot", "test", "audit"]
  },
  "prompt": {
    "tool": "claude",
    "phase": "explore",
    "format": "xml",
    "language": "ca",
    "contractVersion": "prompt-contract-v1",
    "generatedAt": null,
    "lastHash": null
  },
  "aiLog": [],
  "migration": null
}
```

---

## 3. Campos

### 3.1. Raíz

| Campo | Tipo | Default | Reglas |
| :--- | :--- | :--- | :--- |
| `schemaVersion` | entero | `2` | Debe ser `2`. Otro valor → tratar como desconocido. |
| `updatedAt` | ISO-8601 UTC | ahora | Se actualiza en cada guardado. |
| `step` | entero `0..3` | `0` | Última pantalla visitada. Fuera de rango → `0`. |
| `mode` | enum | `persona` | `persona` \| `architect`. Solo cambia profundidad de UI. |
| `profile` | objeto | ver §3.2 | — |
| `brief` | objeto | ver §3.3 | — |
| `quality` | objeto | ver §3.4 | — |
| `prompt` | objeto | ver §3.5 | Última configuración de la pantalla 3. |
| `aiLog` | array | `[]` | Máx. 200 entradas. Append-only salvo `outcome`. |
| `migration` | objeto o `null` | `null` | Metadatos de la migración v1 → v2. |

### 3.2. `profile`

| Campo | Enum | Default | Ui |
| :--- | :--- | :--- | :--- |
| `projectType` | `website`, `catalog`, `crud`, `api`, `game`, `other`, `unknown` | `unknown` | Pantalla 0 |
| `experience` | `none`, `html_css`, `js`, `backend`, `unknown` | `unknown` | Pantalla 0 |

`experience` **no se incluye en el prompt**: evita sesgar a la IA sobre el nivel del alumno. Solo adapta ejemplos y ayudas de la interfaz.

### 3.3. `brief`

| Campo | Tipo | Default | Límite | Reglas |
| :--- | :--- | :--- | :--- | :--- |
| `name` | string | `""` | 80 | Texto plano, sin HTML. |
| `problem` | string | `""` | 280 | Texto plano. |
| `users.presets` | array de enum | `[]` | — | `students`, `teachers`, `companies`, `public`. Se traduce al generar. |
| `users.custom` | string | `""` | 120 | Texto libre; se suma a los presets. |
| `actions` | array de 3 strings | `["","",""]` | 80 c/u | Verbos en imperativo; pueden quedar vacías. |
| `outOfScope` | string | `""` | 280 | **Obligatorio responder** en el flujo, pero `"no lo sé"` es respuesta válida y activa el fallback. |
| `outOfScopeSkipped` | boolean | `false` | — | `true` si el alumno pulsó el botón «No lo sé todavía». Cuenta como respondido; escribir texto lo vuelve a `false`. |
| `deadline` | enum | `unknown` | — | `1w`, `2w`, `1m`, `3m`, `flexible`, `unknown`. |

**Regla de avance de la pantalla 1:** no se bloquea por campos vacíos. Solo se muestra aviso y se ofrece el botón “No lo sé” que fija `unknown` (o deja el campo vacío) y explica que la IA preguntará. Se bloquea únicamente si `name` y `problem` están vacíos a la vez, o si algún campo dispara la heurística de PII (§5). Para `outOfScope`, el avance está permitido cuando `outOfScope` tiene texto **o** `outOfScopeSkipped` es `true`; si no, se muestra `brief_err_out_of_scope`.

### 3.4. `quality`

| Campo | Tipo | Default | Límite | Reglas |
| :--- | :--- | :--- | :--- | :--- |
| `stack` | string | `""` | 120 | Vacío → `prompt_fallback_stack` o derivación de `projectType`. |
| `preset` | array de enum | los 5 activos | — | `a11y`, `security`, `privacy`, `performance`, `responsive`. |
| `extra` | string | `""` | 280 | Requisitos no funcionales adicionales. |
| `acceptanceCriteria` | array de 3 strings | `["","",""]` | 160 c/u | Frases verificables. |
| `evidences` | array de enum | los 5 activos | — | `commit`, `pr`, `screenshot`, `test`, `audit`. |

**Reglas de `preset`:**

- Un elemento desconocido se elimina.
- `a11y`, `security`, `privacy` **no se pueden quitar** (obligatorios del curso). Si faltan al leer el estado, se reañaden.
- `performance` y `responsive` se pueden desactivar.
- Array vacío → se repone el set completo obligatorio (`a11y`, `security`, `privacy`).

**Derivación de `stack` cuando está vacío:**

| `projectType` | Valor efectivo |
| :--- | :--- |
| `website`, `catalog`, `game`, `other` | “HTML, CSS y JavaScript moderno sin dependencias” (clave `prompt_fallback_stack`) |
| `crud` | “HTML, CSS y JavaScript con datos simulados en el navegador” (clave `prompt_stack_crud`) |
| `api` | “Contrato OpenAPI 3.1 y datos simulados en el navegador” (clave `prompt_stack_api`) |
| `unknown` | `prompt_fallback_stack` |

### 3.5. `prompt`

| Campo | Enum / tipo | Default | Reglas |
| :--- | :--- | :--- | :--- |
| `tool` | `claude`, `chatgpt`, `gemini`, `copilot`, `other` | `claude` | Cambiar de herramienta reinicia `format` a su valor por defecto (tabla §6 del contrato) salvo que el alumno lo haya tocado a mano. |
| `phase` | `explore`, `plan`, `implement`, `review` | `explore` | — |
| `format` | `xml`, `markdown` | según `tool` | — |
| `language` | `ca`, `es`, `en` | idioma activo de la interfaz | Se actualiza al generar. Determina las claves del contrato. |
| `contractVersion` | string | `prompt-contract-v1` | Fijo en v2. |
| `generatedAt` | ISO o `null` | `null` | Última generación. |
| `lastHash` | string o `null` | `null` | Hash corto (p. ej. SHA-256 hex truncado a 16) del prompt generado. Detecta cambios respecto a lo copiado. |

### 3.6. `aiLog`

Cada vez que el alumno pulsa **Copiar**, **Descargar `.md`** o **Guardar en mi dossier**, se añade una entrada. Es un registro manual, no el Evidence Ledger (que es MVP 2).

```json
{
  "id": "log-1766139300000-a1b2",
  "ts": "2026-12-19T10:15:00.000Z",
  "tool": "claude",
  "phase": "explore",
  "format": "xml",
  "language": "ca",
  "contractVersion": "prompt-contract-v1",
  "event": "copied",
  "outcome": "pending",
  "note": ""
}
```

| Campo | Valores | Notas |
| :--- | :--- | :--- |
| `id` | `log-<epochMs>-<4 hex>` | Generado con `crypto.getRandomValues`. |
| `event` | `copied`, `downloaded`, `saved` | No guarda el texto del prompt (ahorra espacio y evita duplicar contenido). |
| `outcome` | `pending`, `accepted`, `changed`, `rejected` | Editable por el alumno en la entrada; por defecto `pending`. |
| `note` | string ≤ 200 | Opcional, texto plano. |

**Reglas:** append-only (no se borran entradas); al superar 200 se rechaza añadir y se avisa. `outcome` y `note` son la única mutación permitida. No se registra IP, alias ni nada que identifique a la persona.

### 3.7. `migration`

```json
{ "from": 1, "at": "2026-12-19T10:00:00.000Z", "legacyChecks": { "chk_wcag_contrast": true }, "legacyScore": 40 }
```

Se conserva solo como trazabilidad de la importación. No se muestra como puntuación ni se incluye en prompts.

---

## 4. Valores por defecto (objeto inicial)

```json
{
  "schemaVersion": 2,
  "updatedAt": null,
  "step": 0,
  "mode": "persona",
  "profile": { "projectType": "unknown", "experience": "unknown" },
  "brief": {
    "name": "", "problem": "",
    "users": { "presets": [], "custom": "" },
    "actions": ["", "", ""],
    "outOfScope": "",
    "outOfScopeSkipped": false,
    "deadline": "unknown"
  },
  "quality": {
    "stack": "",
    "preset": ["a11y", "security", "privacy", "performance", "responsive"],
    "extra": "",
    "acceptanceCriteria": ["", "", ""],
    "evidences": ["commit", "pr", "screenshot", "test", "audit"]
  },
  "prompt": {
    "tool": "claude", "phase": "explore", "format": "xml", "language": "ca",
    "contractVersion": "prompt-contract-v1", "generatedAt": null, "lastHash": null
  },
  "aiLog": [],
  "migration": null
}
```

El objeto inicial **no se escribe** hasta que el alumno interactúa (evita ensuciar `localStorage` al entrar).

---

## 5. Validación y guardrails

### 5.1. Reglas de normalización

1. `trim()` en todos los strings; colapsar espacios internos repetidos.
2. Longitudes máximas de §3; si se exceden al leer, se trunca y se marca `recovered`.
3. Arrays con longitud fija (`actions`, `acceptanceCriteria`) siempre de 3 elementos; rellenar con `""` o truncar.
4. Enums fuera de catálogo → default del campo.
5. `schemaVersion` ausente o ≠ 2 → intentar migración (§6) o empezar con defaults.
6. JSON corrupto → defaults + aviso no bloqueante (`brief_save_error`).
7. Tamaño serializado ≤ 20 KB (límite duro de seguridad).

### 5.2. Detección de datos personales (Zero-PII)

Heurística **antes de generar** y **al salir del campo** (no bloquea escribir, sí generar):

| Patrón | Ejemplo | Acción |
| :--- | :--- | :--- |
| Email | `alguien@dominio.com` | Aviso `brief_err_pii`, generación bloqueada hasta corregir. |
| Teléfono | 9+ dígitos con prefijo o separadores | Ídem. |
| DNI / NIE | `12345678Z`, `X1234567L` | Ídem. |
| Palabras clave | “mi dni”, “mi teléfono” | Ídem. |

El mensaje pide sustituirlo por un alias o un ejemplo inventado. No se registra nada de lo detectado. **Nunca** se muestra el valor detectado en el aviso.

### 5.3. `lastHash` y cambios

- Al generar se calcula el hash del prompt final y se guarda en `prompt.lastHash`.
- Si el alumno cambia cualquier campo del brief y vuelve a la pantalla 3, la vista previa se regenera; si difiere del hash guardado, se muestra `brief_s3_stale_note`.
- **No** se guarda el texto completo del prompt generado en el estado (se reconstruye de forma determinista).

### 5.4. Escritura

- Guardado con debounce de 300 ms en cambios de campo y guardado inmediato al cambiar de pantalla.
- Si `StorageRepository.set` devuelve `false` (cuota llena o modo privado), mostrar `brief_save_error` con `role="status"` y mantener el estado en memoria.
- No se escribe nada más en `localStorage` desde el wizard (ni prompts, ni claves, ni idioma: el idioma lo sigue gestionando `i18n-engine`).

---

## 6. Migración desde `wizard_state` v1

### 6.1. Disparo

Al renderizar el módulo:

1. Si existe `wizard_state_v2` válido → se usa y **no** se toca v1.
2. Si no existe v2 pero sí `wizard_state` v1 → se construye v2 y se persiste.
3. v1 **no se borra** en MVP 1.1 (permite rollback y auditoría). Se eliminará en una versión posterior con confirmación.

### 6.2. Mapeo

| v1 | v2 | Nota |
| :--- | :--- | :--- |
| `projectName` | `brief.name` | Truncar a 80. |
| `projectGoal` | `brief.problem` | Truncar a 280. |
| `checks.chk_wcag_contrast` | `migration.legacyChecks` | No activa nada por sí solo. |
| `checks.chk_wcag_aria` | `migration.legacyChecks` | Ídem. |
| `checks.chk_owasp_xss` | `migration.legacyChecks` | Ídem. |
| `checks.chk_owasp_secrets` | `migration.legacyChecks` | Ídem. |
| `checks.chk_gdpr_zeropii` | `migration.legacyChecks` | Ídem. |
| `qualityScore` | `migration.legacyScore` | **No se muestra ni se recalcula.** |
| — | `migration: { from: 1, at: ISO }` | Marca de importación. |
| — | resto de campos | Defaults de §4. |

### 6.3. Por qué no se migran los checks a `quality.preset`

Los checks v1 eran autodeclarativos y no generaban evidencia; importarlos como compromisos de calidad daría una falsa sensación de trabajo hecho. Los cinco compromisos de calidad empiezan activos por defecto de todos modos, así que no se pierde nada operativo.

### 6.4. Migración fallida

Si v1 no es JSON válido o lanza error, se registra en consola y se arranca con defaults sin escribir v2. No se bloquea la app.

---

## 7. Fixtures para el arnés de evals

Todos parten de los defaults de §4. Solo se listan los campos que cambian.

**F1 — Solo el nombre (eval E1):**

```json
{ "brief": { "name": "ExpoCIFO" } }
```

**F2 — Vago (eval E2):**

```json
{ "brief": { "problem": "Quiero una web chula para mi portfolio" } }
```

**F3 — Ambicioso (eval E3):**

```json
{
  "brief": {
    "name": "Marketplace",
    "problem": "Marketplace con pagos, chat e IA en dos semanas",
    "outOfScope": "",
    "deadline": "2w"
  },
  "quality": { "evidences": ["commit", "pr", "test"] }
}
```

**F4 — Contradictorio (eval E4):**

```json
{
  "brief": {
    "problem": "Público pero privado, sin login pero con perfiles",
    "users": { "presets": ["public"], "custom": "perfiles privados" }
  }
}
```

**F5 — No técnico (eval E5):**

```json
{
  "profile": { "projectType": "website", "experience": "none" },
  "brief": {
    "name": "Portfolio de ilustraciones",
    "problem": "Enseñar mis ilustraciones para que me contraten",
    "users": { "presets": ["companies"], "custom": "" },
    "actions": ["ver", "contactar", ""]
  }
}
```

> Las fixtures viven aquí como especificación. Al implementar el arnés en Fase 1 se copiarán a un módulo de datos de test; **no** se crean todavía.
