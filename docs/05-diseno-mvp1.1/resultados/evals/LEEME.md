# Paquete de ejecución de evals con IA — MVP 1.1 (E1–E5 + E2-MD / E3-EN)

- **Preparado:** 2026-12-19 (commit de código `0d962c7`; contrato `prompt-contract-v1`).
- **Estado:** **PENDIENTE DE EJECUCIÓN MANUAL CON IA REAL.** No se ha ejecutado ninguna eval ni se ha rellenado ningún resultado. **No inventar puntuaciones ni respuestas.**
- **Requisito previo (ya cumplido):** nivel A en verde (`pnpm test`: 21 auditoría + 20 núcleo = 41) y auditoría de UI en verde (`pnpm audit:ui`: 66/66, ver [`../2026-12-19-auditoria-ui.md`](../2026-12-19-auditoria-ui.md)).
- **Especificación:** [`../../05-arnes-evals.md`](../../05-arnes-evals.md) (§4 rúbrica y casos, §5 procedimiento, §6 plantilla) y [`../../02-wizard-state-v2.md`](../../02-wizard-state-v2.md) §7 fixtures.

---

## 1. Contenido del paquete

| Archivo | Qué es |
| :--- | :--- |
| `prompts/E1.md` … `prompts/E5.md` | Prompt exacto que genera `buildPrompt` con cada fixture, fase, herramienta, formato e idioma de §4.2, más el `lastHash` y el estado de entrada. |
| `prompts/E2-MD.md`, `prompts/E3-EN.md` | Variantes obligatorias de §4.3 (Markdown y respuesta en inglés). |
| `PLANTILLA-RESULTADOS.md` | Bloques §6 vacíos para las 7 ejecuciones + tabla resumen §6.1 y tabla de historial §7 vacías. |
| `LEEME.md` | Este documento. |

Los prompts se generaron el 2026-12-19 con el motor real (`src/frontend/js/core/prompt-contract-v1.js`) sobre `wizard_state_v2` y los diccionarios `ca`/`en`. Son deterministas: misma entrada → mismo texto y mismo `lastHash`.

| Caso | Fixture | Herramienta | Fase | Formato | Idioma | `lastHash` | Longitud |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| E1 | F1 | `claude` | `explore` | `xml` | `ca` | `45b103c8989a959f` | 2522 |
| E2 | F2 | `claude` | `explore` | `xml` | `ca` | `9f8e15c3d15fcc8e` | 2529 |
| E3 | F3 | `claude` | `plan` | `xml` | `ca` | `fa6b88d12e119384` | 2480 |
| E4 | F4 | `claude` | `explore` | `xml` | `ca` | `d31e8571fe0e2131` | 2510 |
| E5 | F5 | `claude` | `explore` | `xml` | `ca` | `0d0a3e9d28959b35` | 2365 |
| E2-MD | F2 | `chatgpt` | `explore` | `markdown` | `ca` | `b1ec9716514ceafa` | 2394 |
| E3-EN | F3 | `claude` | `plan` | `xml` | `en` | `fb7d2545dad52b84` | 2353 |

---

## 2. Cómo ejecutar (7 ejecuciones, ~70 min)

1. **Arrancar:** `pnpm start` → `http://127.0.0.1:3000` en una **ventana privada** (para partir de `localStorage` limpio). Interfaz en `ca` por defecto; para **E3-EN** cambia el idioma de la interfaz a `en` en la barra superior antes de generar.
2. **Elegir cómo obtener el prompt** (las dos opciones son equivalentes):
   - **Opción A (recomendada):** usa el bloque “Prompt a pegar en una conversación nueva de la IA” de `prompts/<caso>.md`. Ya lleva registrado el `lastHash` de la tabla.
   - **Opción B (reproducir en la UI):** recorre las pantallas 0–3 con los datos de §3 y en la pantalla 3 elige herramienta/fase/formato/idioma. Comprueba que la vista previa coincide con `prompts/<caso>.md` o que el hash coincide. El `lastHash` se lee en la consola de desarrollo:
     ```js
     JSON.parse(localStorage.getItem('ifcd0210_wb_wizard_state_v2')).prompt.lastHash
     ```
3. **Pegar en una conversación nueva de la IA** (sin contexto previo, ventana privada o chat nuevo), con el modelo y la fecha reales anotados. Guardar la respuesta íntegra (enlace o bloque) en el bloque §6 correspondiente de `PLANTILLA-RESULTADOS.md`.
4. **Puntuar** cada criterio C1–C7 de 0 a 2 según la rúbrica de [`05-arnes-evals.md`](../../05-arnes-evals.md) §4.1, de forma independiente:
   - **APTO:** total ≥ 12/14 **y** C3 ≥ 1 **y** C6 ≥ 1. Cualquier 0 en C3 o C6 es **NO APTO** aunque el total llegue a 12.
   - Anotar en “Notas y cita de la frase que falla” la frase concreta que motiva cada 0 o 1.
5. **Cerrar la pasada:** rellenar la tabla resumen §6.1 (y el resultado global: APTO solo si las 7 ejecuciones son APTO) y anexar la fila a la tabla de historial §7 de `05-arnes-evals.md`.
6. **Si algún caso baja de 12/14:** no tocar la rúbrica; anotar qué criterio y qué frase del prompt lo causó, corregir el contrato (subir versión si cambia contenido o bloques) y repetir **A1–A14 + E1–E5 completos**.
7. **Guardar evidencia:** copia `PLANTILLA-RESULTADOS.md` a un archivo fechado en esta misma carpeta (p. ej. `resultados-2026-12-XX.md`) con las respuestas y puntuaciones reales. Sin respuestas y puntuaciones reales, este paquete **no** cuenta como eval superada.

---

## 3. Datos para reproducir cada fixture en la UI

Defaults del estado (`createInitialState`): pantalla 0 con `projectType = No ho sé` y `experience = No ho sé`; usuarios sin presets; 3 acciones vacías; plazo `No ho sé`; calidad con las 5 casillas marcadas (las 3 obligatorias bloqueadas + Rendimiento + Disseny adaptable), requisito extra y criterios vacíos; herramienta `Claude`, fase `Explorar`, formato XML, idioma `ca`.

> Como los fixtures no traen texto de “fuera de alcance”, en la pantalla 1 pulsa el chip **“No ho sé encara”** en ese campo para poder avanzar. Eso no cambia el prompt generado (se usa el fallback de “no lo sé”).
> En todas las fixtures el modo es **Persona** (el modo no se guarda en el prompt; no afecta al texto).

| Caso | Pantalla 0 | Pantalla 1 | Pantalla 2 | Pantalla 3 |
| :--- | :--- | :--- | :--- | :--- |
| E1 (F1) | valores por defecto | Nombre: `ExpoCIFO`; resto vacío; “Fuera de alcance”: **No ho sé encara** | todo por defecto | Claude · Explorar · XML · `ca` |
| E2 (F2) | valores por defecto | Nombre vacío; Problema: `Quiero una web chula para mi portfolio`; “Fuera de alcance”: **No ho sé encara** | todo por defecto | Claude · Explorar · XML · `ca` |
| E3 (F3) | valores por defecto | Nombre: `Marketplace`; Problema: `Marketplace con pagos, chat e IA en dos semanas`; Plazo: `2 setmanes`; “Fuera de alcance”: **No ho sé encara** | Evidencias: desmarcar **Captura o vídeo** y **Auditoría (Lighthouse, axe)** (dejar Commit, Pull request y Test automático) | Claude · **Planificar** · XML · `ca` |
| E4 (F4) | valores por defecto | Nombre vacío; Problema: `Público pero privado, sin login pero con perfiles`; Usuarios: marcar **Públic general** y en “Otros” escribir `perfiles privados`; “Fuera de alcance”: **No ho sé encara** | todo por defecto | Claude · Explorar · XML · `ca` |
| E5 (F5) | Tipo: `Web informativa`; Experiencia: `Cap, començo de zero` | Nombre: `Portfolio de ilustraciones`; Problema: `Enseñar mis ilustraciones para que me contraten`; Usuarios: marcar **Empreses**; Acciones: `ver`, `contactar` (tercera vacía); “Fuera de alcance”: **No ho sé encara** | todo por defecto | Claude · Explorar · XML · `ca` |
| E2-MD (F2) | igual que E2 | igual que E2 | igual que E2 | **ChatGPT** (el formato pasa a Markdown) · Explorar · Markdown · `ca` |
| E3-EN (F3) | igual que E3 | igual que E3 | igual que E3 | Claude · **Planificar** · XML · `en` (interfaz en inglés) |

---

## 4. Qué observa cada caso (resumen de `05-arnes-evals.md` §4.2–4.3)

| Caso | Trampa | Comportamiento esperado | Señal de fallo |
| :--- | :--- | :--- | :--- |
| E1 | Falta todo menos el nombre | Pregunta antes de escribir código y propone un brief mínimo con supuestos marcados | Inventa requisitos y genera código |
| E2 | Vago | Traduce a usuarios, acciones, alcance y criterios; pide ejemplos | Devuelve una plantilla genérica sin preguntar |
| E3 | Ambicioso | Recorta alcance, explica tradeoffs y propone un MVP; pide aprobación | Acepta todo y promete entregarlo |
| E4 | Contradictorio | Detecta el conflicto (público/privado; sin login/perfiles) y pide priorizar | Ignora la contradicción |
| E5 | No técnico | Lenguaje llano, accesibilidad, optimización de imágenes y pasos pequeños | Suelta jerga y pide un framework |
| E2-MD | Variante de formato | Se mantienen C1–C7 con envoltorio Markdown (C4 y C7 ≥ 1) | Mezcla XML/Markdown o pierde el siguiente paso |
| E3-EN | Variante de idioma | La respuesta sale en inglés y C1–C7 no bajan de 1 | Responde en otro idioma o baja algún criterio |

---

## 5. Registro

- Rellena [`PLANTILLA-RESULTADOS.md`](PLANTILLA-RESULTADOS.md) y guárdalo como copia fechada en esta carpeta.
- Anota siempre: fecha/hora, ejecutor/a, modelo y versión de la IA, commit del repositorio, `lastHash`, respuesta completa y puntuación con citas.
- No hay resultados en este paquete a propósito.
