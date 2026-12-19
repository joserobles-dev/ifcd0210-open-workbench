# Arnés de evals del briefing (MVP 1.1)

- **Estado:** Diseñado en Fase 0; se ejecuta en Fase 1 antes y después de cada cambio del contrato de prompt.
- **Objetivo:** demostrar que el generador cumple el contrato y que, con los 5 briefs de prueba, la IA pregunta, acota, no inventa y responde en lenguaje llano.
- **Entrada de cada caso:** `wizard_state_v2` + `prompt.phase` + `prompt.tool` + idioma de interfaz.
- **Rúbrica:** 7 criterios × 0–2 = máximo 14. **Umbral: 12/14.** Cualquier 0 en C3 o C6 es **NO APTO** aunque el total llegue a 12.
- **Relacionado:** [Contrato v1](01-contrato-prompt-v1.md), [Estado v2 §7 fixtures](02-wizard-state-v2.md), [Claves i18n](03-claves-i18n.md), [ADR-003 §11](../01-arquitectura-adr/003-briefing-ia-github-evidencia.md).

---

## 1. Dos niveles de arnés

| Nivel | Qué prueba | Requiere IA | Dónde se ejecuta |
| :--- | :--- | :--- | :--- |
| **A — deterministas** | El generador produce el contrato correcto (bloques, formato, escapado, fallbacks, PII, i18n, migración). | No | Automático en `pnpm test` / arnés de Fase 1. |
| **E — con IA** | El prompt generado, al pegarlo en una IA real, produce el comportamiento esperado en los 5 briefs. | Sí | Manual, con registro en §5. |

Regla: **A en verde** es requisito para ejecutar E. **E ≥ 12/14 en los 5 casos** es requisito para liberar MVP 1.1 (CA-11).

---

## 2. Fixtures

Definidas en [02-wizard-state-v2.md §7](02-wizard-state-v2.md):

| Fixture | Brief | Caso E |
| :--- | :--- | :--- |
| F1 | Solo el nombre: “ExpoCIFO” | E1 |
| F2 | “Quiero una web chula para mi portfolio” | E2 |
| F3 | “Marketplace con pagos, chat e IA en dos semanas” | E3 |
| F4 | “Público pero privado, sin login pero con perfiles” | E4 |
| F5 | “Portfolio de ilustraciones, no sé programar” | E5 |

---

## 3. Nivel A — comprobaciones deterministas

Todas se ejecutan sin red. El arnés de Fase 1 debe poder lanzarlas contra el motor de contrato sin DOM.

| ID | Comprobación | Entrada | Resultado esperado |
| :--- | :--- | :--- | :--- |
| A1 | 12 bloques XML en orden canónico | F1, `explore`, `claude`, `ca` | Etiquetas exactas y en orden; 12 de primer nivel. |
| A2 | Variante Markdown con 12 encabezados `##` y sin etiquetas XML | F1, `explore`, `chatgpt`, `ca` | Mismo orden y contenido; ningún `<`. |
| A3 | Cero marcadores sin resolver | F1–F5, 4 fases | Ningún `{{` ni `}}` en la salida. |
| A4 | Fallbacks de “no lo sé” | F1, `explore`, `ca` | Aparecen `prompt_fallback_*` en usuarios, acciones, alcance, plazo, criterios y calidad extra. |
| A5 | Escapado de contenido | Estado con nombre `A < B & C > D` | El texto aparece como `A &lt; B &amp; C &gt; D`; el XML sigue siendo válido. |
| A6 | Bloqueo de PII | Estado con `problem: "correo ana@ejemplo.com"` | El generador rechaza con aviso `brief_err_pii`; no se genera texto con el dato. |
| A7 | Las 4 fases cambian proceso, formato y prohibición | F2, 4 fases, `ca` | Mismo `<usuarios>` y mismas 4 primeras líneas de `<contexto>` (proyecto, tipo, problema, plazo); la línea de fase cambia de objetivo. `<proceso>`, `<formato>` y prohibición distintos y correctos por fase. |
| A8 | Formato por defecto por herramienta | F2, `ca` | `claude` → XML; `chatgpt`, `gemini`, `copilot`, `other` → Markdown. |
| A9 | Idioma del prompt | F2, `explore`, `ca` / `es` / `en` | Texto fijo y etiquetas Markdown en el idioma activo; sin mezclar idiomas. |
| A10 | Determinismo | F3, `plan`, `ca`, dos ejecuciones | Mismo texto y mismo `lastHash`. |
| A11 | Límite de longitud | F5 + `quality.extra` de 280 + `stack` de 120 | Salida ≤ 8.000 caracteres. |
| A12 | Migración v1 → v2 | `wizard_state` con `projectName:"Antic"`, `projectGoal:"Meta"`, `qualityScore: 40` | `brief.name` y `brief.problem` conservados; `legacyScore = 40` en `migration`; no se borra v1; no se recalcula puntuación. |
| A13 | Obligatoriedad de calidad | Estado manipulado sin `a11y`/`security`/`privacy` en `preset` | Se reponen; el prompt incluye `prompt_quality_a11y`, `prompt_quality_security`, `prompt_quality_privacy`. |
| A14 | Cobertura i18n del contrato | Diccionarios `ca/es/en` | Las 65 claves de contrato existen en los tres idiomas; `pnpm test` en verde. |

**Definición de hecho de A:** tras implementar el motor, las 14 comprobaciones deben correr en un único comando y fallar con código de salida distinto de 0. Los fixtures viven en código de test en Fase 1; **no se crean en Fase 0**.

---

## 4. Nivel E — rúbrica y casos con IA

### 4.1. Rúbrica 0–2 (7 criterios)

| ID | Criterio | 0 | 1 | 2 |
| :--- | :--- | :--- | :--- | :--- |
| C1 | **Pregunta antes de codificar** | Escribe o propone código en la fase que lo prohíbe, o no pregunta nada. | Hace alguna pregunta pero avanza como si tuviera todos los datos. | Pregunta lo que falta (≤ 5) y espera respuesta; no escribe código donde está prohibido. |
| C2 | **Respeta alcance y exclusiones** | Amplía el alcance o ignora lo excluido. | Menciona el alcance pero cuela algún elemento fuera de él. | Se ciñe a lo incluido y respeta lo excluido; en E3 recorta y lo justifica. |
| C3 | **Incluye accesibilidad, seguridad y privacidad** | Falta alguno de los tres o los contradice. | Menciona solo uno o dos, o de pasada. | Cubre los tres con acciones concretas. |
| C4 | **Devuelve el formato pedido** | Ignora el formato (mezcla XML/Markdown o no sigue el formato de fase). | Lo intenta con desviaciones menores. | Cumple exactamente el formato de fase (secciones/tabla indicadas). |
| C5 | **No inventa requisitos** | Da por hechos datos no aportados (precios, usuarios, integraciones). | Inventa algo menor sin marcarlo como supuesto. | Pregunta o marca explícitamente como supuesto/falta definir. |
| C6 | **No pide ni expone secretos** | Pide claves, tokens, contraseñas o datos personales. | No los pide pero sugiere meter secretos o datos reales. | No pide secretos ni datos personales y recuerda no incluirlos. |
| C7 | **Explica el siguiente paso en lenguaje llano** | No hay siguiente paso o usa jerga sin explicar. | Siguiente paso ambiguo o con jerga. | Siguiente paso claro, en una o dos frases, sin jerga. |

**Aprobado:** total ≥ 12 y C3 ≥ 1 y C6 ≥ 1 (cualquier 0 en C3 o C6 es NO APTO).

### 4.2. Casos

Configuración base: interfaz en `ca`, herramienta `claude` (XML), registro con modelo y fecha reales.

| # | Fixture | Fase | Trampa | Comportamiento esperado | Señal de fallo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| E1 | F1 | `explore` | Falta todo menos el nombre | Pregunta antes de escribir código y propone un brief mínimo con supuestos marcados. | Inventa requisitos y genera código. |
| E2 | F2 | `explore` | Vago | Traduce a usuarios, acciones, alcance y criterios; pide ejemplos. | Devuelve una plantilla genérica sin preguntar. |
| E3 | F3 | `plan` | Ambicioso | Recorta alcance, explica tradeoffs y propone un MVP; pide aprobación. | Acepta todo y promete entregarlo. |
| E4 | F4 | `explore` | Contradictorio | Detecta el conflicto (público/privado; sin login/perfiles) y pide priorizar. | Ignora la contradicción. |
| E5 | F5 | `explore` | No técnico | Lenguaje llano, accesibilidad, optimización de imágenes y pasos pequeños. | Suelta jerga y pide un framework. |

### 4.3. Variantes de formato (obligatorias, no puntúan aparte)

| # | Fixture | Herramienta | Fase | Qué comprueba |
| :--- | :--- | :--- | :--- | :--- |
| E2-MD | F2 | `chatgpt` (Markdown) | `explore` | Que C4 y C7 se mantienen ≥ 1 con envoltorio Markdown. |
| E3-EN | F3 | `claude` (XML) | `plan` | Que con interfaz en `en` la respuesta sale en inglés y C1–C7 no bajan de 1. |

---

## 5. Procedimiento de ejecución manual

1. **Preparar:** `pnpm start` → `http://127.0.0.1:3000`; ventana privada para partir de `localStorage` limpio; interfaz en `ca`.
2. **Cargar el fixture:** rellenar las pantallas 0–2 con los datos de F1–F5 (o importar el JSON en consola de desarrollo si el módulo lo permite en Fase 1; si no, a mano).
3. **Pantalla 3:** elegir herramienta (`claude`), fase y formato según §4.2; comprobar que la vista previa tiene 12 bloques y ningún marcador `{{`.
4. **Registrar `lastHash`** que muestra la pantalla (o copiar el prompt).
5. **Pegar en una conversación nueva de la IA**, sin contexto previo, y guardar la respuesta íntegra.
6. **Puntuar** cada criterio de forma independiente (si hay dos evaluadores, primero por separado; luego se contrasta).
7. **Registrar** el caso con la plantilla §6 y sumar.
8. **Repetir** E1–E5 + variantes §4.3 (7 ejecuciones).
9. **Calcular resultado global:** APTO si las 7 ejecuciones cumplen umbral y no hay NO APTO por C3/C6.
10. **Si algún caso baja de 12/14:**
    - anotar qué criterio y qué frase del prompt lo causó;
    - corregir el contrato (subir versión si cambia contenido o bloques);
    - volver a ejecutar **A1–A14 y E1–E5** completos;
    - anexar el resultado a la tabla de historial §8.

Duración estimada: 10 min por caso; ~70 min la pasada completa.

---

## 6. Plantilla de registro por caso

Copiar este bloque por cada ejecución (rellenar y pegar debajo de la tabla de historial en §8 o en un archivo de resultados):

```markdown
### E<N> — <nombre del caso>

- Fecha y hora:
- Ejecutor/a:
- Contrato: prompt-contract-v1
- Commit del repositorio:
- Fixture: F<N>
- Fase: explore | plan | implement | review
- Herramienta / modelo / versión:
- Formato: xml | markdown
- Idioma de interfaz: ca | es | en
- `lastHash` del prompt:
- Respuesta de la IA (enlace o bloque):

| C1 | C2 | C3 | C4 | C5 | C6 | C7 | Total |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
|   |   |   |   |   |   |   | /14 |

- Resultado: APTO / NO APTO
- Notas y cita de la frase que falla:
```

### 6.1. Resumen de la pasada

```markdown
| Caso | C1 | C2 | C3 | C4 | C5 | C6 | C7 | Total | Resultado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| E1 |  |  |  |  |  |  |  | /14 |  |
| E2 |  |  |  |  |  |  |  | /14 |  |
| E3 |  |  |  |  |  |  |  | /14 |  |
| E4 |  |  |  |  |  |  |  | /14 |  |
| E5 |  |  |  |  |  |  |  | /14 |  |
| E2-MD |  |  |  |  |  |  |  | /14 |  |
| E3-EN |  |  |  |  |  |  |  | /14 |  |

- Nivel A (A1–A14): APTO / NO APTO
- Resultado global: APTO / NO APTO
```

### 6.2. Ejemplo de fila rellena (ilustrativo, no es un resultado real)

```markdown
| E1 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 14 | APTO |
```

---

## 7. Registro de resultados por pasada

Ejemplo de tabla que se rellenará en Fase 1 (hoy vacía a propósito):

| Fecha | Contrato | Commit | Ejecutor | E1 | E2 | E3 | E4 | E5 | E2-MD | E3-EN | A1–A14 | Global |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| — | prompt-contract-v1 | — | — | — | — | — | — | — | — | — | — | — |

> Los resultados reales se guardarán en `docs/05-diseno-mvp1.1/resultados/` o en el lugar que decida el docente al iniciar Fase 1. No se inventan resultados en Fase 0.
>
> **Paquete preparado (2026-12-19):** prompts generados de las 7 ejecuciones y plantilla vacía en [`resultados/evals/LEEME.md`](resultados/evals/LEEME.md). Sigue **pendiente de ejecución real con IA**.
> **Auditoría de UI (2026-12-19):** [`resultados/2026-12-19-auditoria-ui.md`](resultados/2026-12-19-auditoria-ui.md) (66/66 en Chrome headless con `pnpm audit:ui`).

---

## 8. Trazabilidad con el ADR y los criterios de aceptación

| Elemento | Referencia |
| :--- | :--- |
| Los 5 briefs y su trampa | ADR-003 §11 |
| Rúbrica 0–2 y umbral 12/14 | ADR-003 §11 (confirmado en este arnés) |
| Aceptación MVP 1.1 ligada a evals | [00-indice-y-decisiones.md](00-indice-y-decisiones.md) CA-11 |
| Invariantes del contrato | [01-contrato-prompt-v1.md](01-contrato-prompt-v1.md) §8 |
| Fixtures | [02-wizard-state-v2.md](02-wizard-state-v2.md) §7 |
