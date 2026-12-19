# ADR-003: Briefing de arquitectura con IA, publicación en GitHub y evidencia profesional verificable

- **Estado:** Aceptado con cambios (validación de Fase 0, 2026-12-19). Pendiente de la firma final del docente.
- **Fecha:** 2026-12-16 · **Última revisión:** 2026-12-19.
- **Decisores:** Jose Robles (docente/arquitecto) y alumnado piloto.
- **Prioridad:** **P0 — eje del MVP 1.1, MVP 1.5 y MVP 2.**
- **Afecta a:** `src/frontend/js/modules/cloud-wizard.js`, `wizard_state`, módulo ATS, roadmap de MVP 2/MVP 3 y futura integración con la plataforma de empleo.
- **Documentos relacionados:** [Fase 0 — diseño MVP 1.1](../05-diseno-mvp1.1/00-indice-y-decisiones.md), [Análisis funcional por MVPs](../00-vision-negocio/01-analisis-funcional-mvp.md), [ADR-001: arquitectura y stack](001-arquitectura-y-stack-tecnologico.md), [Contrato OpenAPI](../03-api-contract/openapi.yaml), [Guía de uso](../04-guia-uso/01-como-arrancar-y-usar-la-app.md).

> **Cambios de la validación (2026-12-19):** numeración canónica de decisiones = tabla §3 de este ADR (el traspaso `.ai/CONTEXTO_2026-12-16.md` usaba otra); el flujo tiene **cuatro pantallas (0–3)**; `<usuarios>` es bloque de primer nivel; la calidad se compone por compromisos; proveedor por defecto en MVP 1.1 = ninguno (copiar/pegar). Detalle completo en [Fase 0](../05-diseno-mvp1.1/00-indice-y-decisiones.md).

---

## 0. Resumen ejecutivo

La aplicación deja de ser un “generador de prompts” y pasa a ser un **compilador de briefings profesionales**. El alumno rellena un briefing guiado en lenguaje llano; la app lo convierte en encargos estructurados para una IA, registra qué hizo la IA y qué decidió el alumno, y publica el proyecto en GitHub con evidencias verificables.

La prioridad absoluta no es que el alumno “use IA”, sino que un recruiter pueda comprobar que **sabe trabajar como un perfil mid-senior**: autonomía, criterio de arquitectura, calidad, seguridad, pruebas, colaboración, operación y comunicación. La IA es el equipo junior; el alumno es el arquitecto que decide, revisa y firma.

Decisiones ya tomadas en este ADR:

1. **Briefing guiado** en cuatro pantallas (0–3), no un formulario de dos campos.
2. **Cuatro encargos por fase** (explorar, planificar, implementar, revisar), no un prompt gigante.
3. **Copiar/pegar y descargar `.md`** en MVP 1; **sin claves API en el frontend**.
4. **Idioma del prompt = idioma de la interfaz**, con términos técnicos estándar en inglés cuando corresponda.
5. **GitHub automático mediante backend y GitHub App** en MVP 2; en MVP 1.5, paquete exportable y publicación guiada.
6. **Evidencia primero:** nada de niveles autodeclarados; cada afirmación enlaza a un artefacto verificable.
7. **Resumen de IA con citas y lagunas**, nunca “candidato perfecto”.
8. **Integración futura con la plataforma de empleo** mediante SSO + API + consentimiento, no duplicando identidad ni datos personales.

---

## 1. Contexto y problema

El módulo actual `Generador de Prompt d'Enginyeria Controlat` pide nombre y objetivo, y genera un único prompt con reglas de arquitectura, accesibilidad, seguridad y RGPD. Es un buen primer paso, pero no resuelve el problema real del curso:

- Un alumno sin experiencia no sabe convertir una idea en un encargo profesional.
- Un prompt único mezcla descubrimiento, planificación, implementación y revisión.
- No hay alcance, criterios de aceptación, formato de salida ni verificación.
- El checklist es autodeclarativo y no genera evidencia.
- No se registra el uso de IA ni las decisiones del alumno.
- No hay conexión entre lo que hace en la app y lo que un recruiter puede verificar en GitHub.
- La app no distingue entre “usar una IA” y “demostrar criterio profesional al usarla”.

El resultado actual puede impresionar en una demo, pero no resiste una revisión de contratación: faltan trazas, decisiones, pruebas, seguridad y capacidad de explicar el trabajo.

---

## 2. Decisión

Se adopta un modelo de **tres capas**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 1. BRIEFING (persona)                                       │
│    Lenguaje llano, ejemplos, decisiones de producto         │
│    "Qué, para quién, qué no, cómo sabremos que está bien"   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│ 2. ENCARGO (arquitecto)                                     │
│    Prompt estructurado por fases + skills + criterios       │
│    La IA propone; el alumno decide y valida                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│ 3. EVIDENCIA (recruiter)                                    │
│    GitHub + CI + ADRs + PRs + auditorías + dossier          │
│    Cada afirmación enlaza a un artefacto verificable        │
└─────────────────────────────────────────────────────────────┘
```

La app no será un chatbot. Será el **sistema de registro** del trabajo del alumno: briefing, encargos, decisiones, evidencias y perfil profesional.

---

## 3. Decisiones confirmadas

| # | Decisión | Elección adoptada | Motivo |
| :--- | :--- | :--- | :--- |
| D1 | ¿Prompt único o por fases? | **Cuatro encargos:** explorar, planificar, implementar, revisar. | Evita mezclar responsabilidades y enseña el flujo real. |
| D2 | ¿Solo copiar/pegar o kit descargable? | **Ambos:** copiar, descargar `.md` y guardar en el dossier. | Funciona sin backend y deja evidencia. |
| D3 | ¿APIs de IA en MVP 1? | **No por defecto.** Copiar/pegar y registro manual. | Sin claves en el navegador, sin coste y sin dependencia de proveedor. |
| D4 | ¿Idioma del prompt? | **Idioma de la interfaz**; términos técnicos estándar en inglés. | Coherencia para el alumno y compatibilidad con herramientas. |
| D5 | ¿Publicación en GitHub? | **Automática en MVP 2** con backend + GitHub App. **MVP 1.5:** ZIP + guía guiada. | La automatización segura exige servidor; el token nunca debe vivir en el frontend. |
| D6 | ¿Niveles de competencia? | **Evidencia verificable**, no badges autodeclarados. | Un recruiter necesita pruebas, no etiquetas. |
| D7 | ¿Resumen de IA para recruiters? | **Con citas, confianza y lagunas.** Etiqueta “asistido por IA, verificado por humano”. | Evita marketing y alucinaciones. |
| D8 | ¿Integración con la plataforma de empleo? | **SSO + API + webhooks + consentimiento.** | Una sola identidad, datos minimizados y revocables. |
| D9 | ¿Dónde se guardan las claves de IA? | **Nunca en `localStorage`.** Backend o memoria de sesión con advertencia. | Seguridad y evidencia creíble. |
| D10 | ¿Qué se publica por defecto? | **Repositorio privado**; el alumno decide hacerlo público. | Privacidad y control del alumnado. |

**Numeración canónica:** las D1–D10 de esta tabla son la referencia oficial. El traspaso `.ai/CONTEXTO_2026-12-16.md` usaba otra numeración para algunas de las mismas decisiones; la tabla de equivalencias está en [00-indice-y-decisiones.md §2](../05-diseno-mvp1.1/00-indice-y-decisiones.md).

**Decisiones de validación (2026-12-19):**

| ID | Decisión | Resolución |
| :--- | :--- | :--- |
| V1 | Estado del ADR | Aceptado con cambios; pendiente de firma final del docente. |
| V2 | Proveedor por defecto del aula en MVP 1.1 | **Ninguno:** copiar/pegar en la IA del alumno. El adaptador real es MVP 2. |
| V3 | Idioma del prompt | Idioma de la interfaz, sin selector extra (confirma D4). |
| V4 | Número de pantallas | Cuatro (0–3); las “tres pantallas de briefing” son 0–2 y la 3 es la entrega. |
| V5 | Parametrización del contrato | Un texto por bloque/fase/idioma; XML y Markdown se derivan del mismo contenido. |
| V6 | Ubicación de entregables | `docs/05-diseno-mvp1.1/`. |

---

## 4. Prioridad P0: evidencia de nivel mid-senior

### 4.1. Qué significa “mid-senior” en este contexto

No es un badge ni una puntuación única. Es un perfil con evidencia en varias dimensiones:

| Dimensión | Nivel 2 (junior sólido) | Nivel 3 (mid) | Nivel 4 (senior) |
| :--- | :--- | :--- | :--- |
| Autonomía | Completa tareas con guía | Descompone y entrega sin supervisión | Define el plan y desbloquea al equipo |
| Alcance | Una pantalla o función | Un módulo o flujo completo | Un producto o sistema con tradeoffs |
| Calidad | Cumple criterios dados | Define criterios y los automatiza | Mejora el estándar del equipo |
| Seguridad | Aplica checklist | Modela amenazas y justifica controles | Diseña defensa en profundidad |
| Pruebas | Escribe tests básicos | Define estrategia y cobertura útil | Diseña pruebas de sistema y rendimiento |
| Colaboración | Hace PRs | Revisa PRs con criterio | Resuelve conflictos y mentoriza |
| Comunicación | Explica lo que hizo | Documenta decisiones y riesgos | Negocia alcance con cliente |
| Operación | Despliega con guía | Automatiza CI/CD y observabilidad | Diseña operación y respuesta a incidentes |
| Arquitectura | Sigue una estructura | Propone y documenta ADRs | Evalúa alternativas y costes |
| IA | Usa IA con revisión | Define guardrails y evals | Diseña sistemas asistidos por IA |

**Criterio de perfil “mid-senior”:** nivel 3 en al menos 6 dimensiones, nivel 2 en el resto, con evidencia enlazada. Nunca se muestra una dimensión sin evidencia.

### 4.2. Evidence Ledger (libro mayor de evidencias)

Toda afirmación del perfil se guarda como evidencia:

```json
{
  "id": "ev-2026-12-16-001",
  "type": "pull_request",
  "source": "github",
  "url": "https://github.com/.../pull/12",
  "sha": "abc123...",
  "timestamp": "2026-12-16T20:43:21Z",
  "alias": "dev-violeta-4109#b7c2",
  "verifiedBy": ["ci", "teacher"],
  "competencies": ["frontend.html", "git.pr", "a11y"],
  "summary": "Lista semántica de proyectos con imagen accesible.",
  "aiAssisted": true,
  "humanReviewed": true
}
```

Reglas:

- **Append-only:** no se borra evidencia; se añade una corrección.
- **Enlace obligatorio:** sin URL, SHA o artefacto, no hay evidencia.
- **Separación:** “lo que hice”, “lo que hizo la IA” y “lo que verifiqué” son campos distintos.
- **Manifiesto:** `evidence/manifest.json` en el repo, con hashes SHA-256 de los artefactos y URLs.
- **Verificación:** CI, docente, revisión por pares u oral. La evidencia no verificada se marca como “pendiente”.

### 4.3. Anti-gaming

Un recruiter debe poder distinguir trabajo real de una demo generada:

- Identidad GitHub vinculada por OAuth/GitHub App, no un usuario inventado.
- Historial de commits y PRs coherente en el tiempo.
- Revisiones de PR reales, no solo merges.
- CI ejecutado en GitHub Actions con logs.
- Docente que hace una pregunta oral aleatoria sobre el código.
- “Code walkthrough” de 5 minutos en el vídeo-pitch.
- Registro de IA: qué se aceptó, qué se cambió y por qué.
- Pruebas de regresión y auditorías reproducibles.
- Diferencias entre versiones que demuestren iteración.

### 4.4. Vista del recruiter

La vista de recruiter no es un CV bonito. Es un panel de evidencias:

1. **Resumen:** perfil, rol objetivo, nivel estimado y lagunas.
2. **Matriz de competencias:** cada celda enlaza a evidencias.
3. **Timeline:** commits, PRs, releases, incidencias y cambios de alcance.
4. **Calidad:** CI, tests, cobertura, validadores, Lighthouse, axe.
5. **Seguridad:** checklist OWASP, amenazas, controles y pruebas.
6. **Arquitectura:** ADRs, diagramas, decisiones y tradeoffs.
7. **Colaboración:** PRs revisadas, comentarios, conflictos resueltos.
8. **IA:** prompts, modelos, cambios aceptados/rechazados y validación.
9. **Exportación:** PDF/JSON con enlaces y manifiesto de evidencias.

El resumen generado por IA debe incluir siempre:

- “Basado en N evidencias verificadas”.
- Fortalezas con enlace a la evidencia.
- Lagunas y riesgos.
- “Qué preguntar en la entrevista”.
- Etiqueta: **“Asistido por IA; verificado por humano”**.

Nunca debe decir “candidato perfecto” ni inventar experiencia.

---

## 5. Nueva experiencia: Briefing de arquitectura

### 5.1. Principios de interfaz

1. **Una decisión por pantalla.** Un solo botón principal.
2. **Lenguaje llano primero.** La jerga aparece después, con explicación.
3. **Ejemplos siempre.** Un brief real vale más que una definición.
4. **“No lo sé” es una respuesta válida.** La app propone valores por defecto.
5. **Modo persona / modo arquitecto.** Mismos datos, distinta profundidad.
6. **Todo se puede deshacer.** El miedo a romper algo bloquea el aprendizaje.
7. **La IA no es el producto.** El producto es el criterio del alumno.

### 5.2. Flujo de cuatro pantallas (0–3)

Las pantallas 0–2 forman el **briefing** propiamente dicho; la pantalla 3 es la **entrega** (el encargo para la IA). Wireframe y estados en [04-wireframe-pantallas.md](../05-diseno-mvp1.1/04-wireframe-pantallas.md).

#### Pantalla 0 — Punto de partida

- ¿Qué tipo de proyecto? Web informativa, catálogo, CRUD, API, juego, otro.
- ¿Cuál es tu experiencia? Ninguna, algo de HTML/CSS, algo de JS, algo de backend.
- La app precarga valores y ejemplos según la respuesta.

#### Pantalla 1 — El encargo

- Nombre del proyecto.
- **Problema en una frase:** “¿Qué dolor o necesidad resuelve?”
- **Usuarios:** alumnado, profesorado, empresas, público.
- **Tres acciones clave:** “ver”, “filtrar”, “apuntarse”.
- **Qué queda fuera:** hay que responder, pero «No lo sé todavía» es una respuesta válida: se pide a la IA que pregunte en lugar de inventar. Evita el alcance infinito.
- **Plazo o sprint.**
- Ayuda contextual: “Si no lo sabes, escribe lo que te gustaría conseguir; la IA te ayudará a concretarlo”.

#### Pantalla 2 — El listón de calidad

- **Accesibilidad:** “que se pueda usar con teclado y lector de pantalla”.
- **Seguridad:** “que no se pueda inyectar código ni robar datos”.
- **Privacidad:** “sin datos personales reales”.
- **Rendimiento:** “que cargue rápido en móvil”.
- **Adaptable:** “que se vea bien en móvil y escritorio”.
- **Criterios de aceptación:** 3 frases verificables.
- **Evidencias previstas:** commit, PR, captura, test, auditoría.

#### Pantalla 3 — Tu encargo para la IA

- Herramienta: Claude, ChatGPT, Gemini, Copilot, otra.
- Fase: explorar, planificar, implementar, revisar.
- Vista previa del prompt con explicaciones por bloque.
- Botones: **Copiar**, **Descargar `.md`**, **Guardar en mi dossier**.
- Checklist previo: sin secretos, sin datos personales, alcance claro, criterios definidos.

### 5.3. Microcopy de ejemplo

| En vez de… | Decir… |
| :--- | :--- |
| “Define los requisitos funcionales” | “¿Qué tiene que poder hacer tu web?” |
| “Establece el alcance del sprint” | “¿Qué dejamos para después?” |
| “Añade criterios de aceptación” | “¿Cómo sabremos que está bien?” |
| “Selecciona el modelo” | “¿Con qué IA vas a trabajar?” |
| “Genera el prompt” | “Prepara el encargo para tu copiloto” |
| “Prompt maestro” | “Briefing profesional” |

### 5.4. Accesibilidad y estado

- WCAG 2.2 AAA, foco visible, navegación por teclado, sin dependencia del color.
- `aria-live` para la vista previa y los mensajes de validación.
- Estado versionado: `wizard_state_v2`, con migración desde `wizard_state` ([esquema completo](../05-diseno-mvp1.1/02-wizard-state-v2.md)).
- i18n completo en CA/ES/EN; ninguna cadena hardcodeada.
- CSP intacta: sin estilos ni scripts inline.

---

## 6. Contrato de prompt v1

### 6.1. Bloques

| Bloque | Etiqueta XML | Lenguaje llano |
| :--- | :--- | :--- |
| Rol | `<rol>` | “Actúa como…” |
| Contexto | `<contexto>` | “El problema” |
| Usuarios | `<usuarios>` | “Quién lo usa” |
| Alcance | `<alcance>` | “Qué sí y qué no” |
| Requisitos funcionales | `<requisitos>` | “Las acciones” |
| Requisitos no funcionales | `<calidad>` | “El listón de calidad” |
| Restricciones técnicas | `<restricciones>` | “Con qué se construye” |
| Proceso | `<proceso>` | “Cómo quiero que trabajes” |
| Formato de salida | `<formato>` | “Cómo quiero la respuesta” |
| Criterios de aceptación | `<criterios>` | “Cómo lo comprobamos” |
| Verificación | `<verificacion>` | “Cómo lo revisamos” |
| Registro de IA | `<registro_ia>` | “La trazabilidad” |

> `<usuarios>` es un bloque de primer nivel (en el borrador inicial estaba dentro de `<contexto>`). El contrato congelado, los textos CA/ES/EN de cada fase, los fallbacks y las invariantes están en [01-contrato-prompt-v1.md](../05-diseno-mvp1.1/01-contrato-prompt-v1.md).

### 6.2. Esqueleto (contrato `prompt-contract-v1`, congelado 2026-12-19)

```xml
<rol>
{{rol}}
</rol>

<contexto>
{{ctx_proyecto}}: {{nombre}}
{{ctx_tipo}}: {{tipo_proyecto}}
{{ctx_problema}}: {{problema}}
{{ctx_plazo}}: {{plazo}}
{{ctx_fase}}: {{fase}} — {{objetivo_fase}}
</contexto>

<usuarios>
{{usuarios}}
</usuarios>

<alcance>
{{alcance_incluye}} {{incluye}}
{{alcance_excluye}} {{excluye}}
</alcance>

<requisitos>
{{requisitos_funcionales}}
</requisitos>

<calidad>
{{calidad}}
{{requisitos_no_funcionales}}
</calidad>

<restricciones>
{{stack}}
{{restricciones_reglas}}
</restricciones>

<proceso>
{{proceso_fase}}
</proceso>

<formato>
{{formato_fase}}
</formato>

<criterios>
{{criterios_de_aceptacion}}
</criterios>

<verificacion>
{{verificacion_base}}
{{evidencias}}
</verificacion>

<registro_ia>
{{registro_ia}}
</registro_ia>
```

`<calidad>` incluye siempre accesibilidad, seguridad y privacidad (no negociables); rendimiento y adaptabilidad se añaden si están activos en `quality.preset`.

Para modelos que no interpretan XML (ChatGPT, Gemini, Copilot, otra), el mismo contrato se genera con encabezados Markdown (`## Rol`, `## Contexto`, etc.) y contenido idéntico. Claude usa XML por defecto.

### 6.3. Un encargo por fase

| Fase | Objetivo | Prohibición explícita |
| :--- | :--- | :--- |
| **Explorar** | Entender el problema y hacer preguntas | No escribir código todavía |
| **Planificar** | Arquitectura, archivos, datos, riesgos y ADR | No implementar |
| **Implementar** | Una tarea pequeña, con tests | No salirse del alcance |
| **Revisar** | Auditar contra el brief, OWASP y WCAG | No reescribir todo sin explicar |

Esto aplica **prompt chaining** y **evaluator-optimizer**: el alumno aprende que el trabajo va por fases y que la IA no lo hace todo de una vez.

### 6.4. Perfiles por herramienta

- **Claude:** XML, rol explícito, ejemplos y proceso; aprovechar skills y agentes cuando estén disponibles.
- **ChatGPT:** Markdown claro, criterios numerados y formato de salida.
- **Gemini:** contexto largo, instrucciones al final, formato explícito.
- **Copilot:** instrucciones breves, alcance por archivo y criterios de aceptación.
- **Otra:** Markdown genérico.

La app no debe depender de un proveedor. El contrato es el mismo; cambia el envoltorio.

---

## 7. IA: opciones gratuitas y arquitectura de conexión

### 7.1. Opciones gratuitas (verificar condiciones al implementar)

| Proveedor | Qué ofrece gratis | Mejor para | Advertencia |
| :--- | :--- | :--- | :--- |
| **Google Gemini API** | Tokens de entrada/salida gratuitos en modelos Flash/Flash-Lite; límites variables. | Prototipos, contexto largo. | En el nivel gratuito, el contenido puede usarse para mejorar productos. No enviar datos sensibles. |
| **Groq** | Plan gratuito con límite diario de peticiones; inferencia muy rápida. | Respuestas cortas y rápidas. | Límites de tokens por minuto; modelos open source. |
| **OpenRouter** | Modelos con sufijo `:free`; ~20 RPM y 50 peticiones/día (1.000/día con 10 $ de crédito). | Probar muchos modelos con una sola API. | Los intentos fallidos consumen cuota; límites cambiantes. |
| **Cloudflare Workers AI** | ~10.000 neuronas/día en el plan Free. | Despliegue edge/serverless. | Catálogo y cuotas limitados; algunos modelos requieren pago. |
| **Mistral** | Nivel gratuito de experimentación con límites. | Código y volumen moderado. | Límites variables; revisar términos. |
| **Ollama (local)** | 100 % gratis en tu máquina. | Privacidad total, sin red, sin claves. | Requiere hardware; modelos más pequeños. |
| **GitHub Models** | Antiguo nivel gratuito para prototipos. | — | **Verificar estado:** hay informes de retirada en 2026; no basar el producto en él. |
| **Cohere / NVIDIA NIM** | Pruebas gratuitas o créditos iniciales. | Experimentación. | No son gratuitos indefinidamente. |

**Regla:** los niveles gratuitos cambian cada pocos meses. Hay que fijar versión, medir consumo y tener un plan B. No se debe prometer “IA gratis para siempre”.

### 7.2. Modos de conexión

| Modo | Cómo funciona | Cuándo usarlo |
| :--- | :--- | :--- |
| **A. Copiar/pegar** | La app genera el encargo; el alumno lo pega en su IA. | **Por defecto en MVP 1.** Cero claves, cero coste, cualquier IA. |
| **B. BYOK en memoria** | El alumno pega su clave; se usa en la sesión y no se guarda. | Demo avanzada; solo con advertencia y CSP estricta. |
| **C. Backend del aula** | El centro configura una clave en el servidor; el alumno consume con cuota. | MVP 2; equidad y control de costes. |
| **D. Local** | Ollama en el equipo del alumno. | Privacidad máxima y aulas sin Internet. |

**Decisión:** el frontend estático **nunca** guarda claves en `localStorage`. La conexión real se hace a través de un backend (BFF) que oculta la clave, aplica cuotas y registra uso.

### 7.3. Adaptador de proveedor

```js
// Interfaz conceptual, no implementación final
generate({
  provider: "gemini" | "groq" | "openrouter" | "ollama" | "custom",
  model: "modelo-fijado",
  messages: [{ role: "user", content: "..." }],
  temperature: 0.2,
  maxTokens: 2000,
  responseFormat: "markdown" | "json"
});
```

Requisitos:

- Normalizar errores y límites.
- Registrar modelo, versión, latencia y tokens (sin contenido sensible).
- Permitir fallback entre proveedores.
- No registrar prompts con datos personales.
- Etiquetar toda salida como “generada por IA, pendiente de revisión”.

### 7.4. Privacidad y seguridad de IA

- Zero-PII: no enviar nombres reales, DNI, emails personales ni datos de terceros.
- No pegar secretos, tokens ni claves.
- Consentimiento explícito antes de enviar código a un proveedor.
- Revisar términos: entrenamiento con datos, retención, ubicación.
- Tratar la salida como código no confiable: revisar, validar y no ejecutar a ciegas.
- Protección contra inyección de prompt: el contenido del proyecto es dato, no instrucción.
- Revisar licencias y dependencias propuestas por la IA.
- Mapear riesgos de **OWASP Top 10 for LLM Applications**: inyección de prompt, manejo inseguro de salidas, fuga de información sensible, agencia excesiva, dependencia excesiva, etc.

---

## 8. Publicación en GitHub

### 8.1. Objetivo

Que el alumno pueda publicar su proyecto y sus evidencias en GitHub **desde la aplicación**, con seguridad, sin exponer tokens y con un historial que un recruiter pueda verificar.

### 8.2. Fases

| Fase | Qué se puede hacer | Autenticación |
| :--- | :--- | :--- |
| **MVP 1.5** | Descargar ZIP del proyecto, guía de publicación, comandos y GitHub Desktop. | Ninguna; el alumno publica manualmente. |
| **MVP 2** | Crear repo desde plantilla, subir archivos, crear issues/PRs, activar Actions, publicar releases. | GitHub App + backend. |
| **MVP 2.5** | Sincronización continua y evidencias automáticas. | GitHub App con permisos finos. |

### 8.3. Por qué no hacerlo en el frontend estático

Guardar un token de GitHub en el navegador es un riesgo de seguridad y, además, debilita la evidencia: un recruiter vería una app que no aplica sus propios principios. La automatización debe vivir en un backend pequeño (BFF) o en un servicio serverless, nunca en `localStorage`.

### 8.4. GitHub App (recomendado)

Permisos mínimos:

- `contents: write` — crear y actualizar archivos.
- `workflows: write` — añadir GitHub Actions.
- `issues: write` — crear tareas desde el Kanban.
- `pull_requests: write` — abrir PRs.
- `actions: read` — leer resultados de CI.
- `metadata: read` — información básica del repo.

Flujo:

1. El alumno pulsa **Conectar GitHub**.
2. Backend inicia OAuth/GitHub App con `state` y PKCE.
3. El alumno autoriza la instalación en su cuenta.
4. Backend guarda el token de instalación cifrado y asociado a la sesión anónima.
5. El alumno elige: **crear repo desde plantilla** o **conectar repo existente**.
6. Backend crea el repositorio (privado por defecto) y sube el andamiaje.
7. La app crea issues desde el Kanban y PRs desde las tareas.
8. La app activa Actions y recoge el resultado del CI.
9. Cada acción genera una evidencia enlazada.

### 8.5. Contenido que se publica

```text
mi-proyecto/
├── README.md                 # problema, usuarios, capturas, instalación, límites
├── PROJECT_BRIEF.md          # briefing aprobado
├── AGENTS.md                 # instrucciones para agentes IA
├── docs/
│   ├── adr/                  # decisiones de arquitectura
│   ├── style-guide.md        # guía de estilo
│   └── security.md           # modelo de amenazas y controles
├── src/                      # código
├── tests/                    # pruebas
├── .github/
│   ├── workflows/ci.yml
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── evidence/
│   ├── manifest.json         # hashes y enlaces
│   └── screenshots/
├── CHECKLIST.md              # definition of done
└── LICENSE
```

### 8.6. Zero-PII en GitHub

Los commits de Git incluyen un email. Para mantener Zero-PII:

- Usar el email `noreply` de GitHub o un alias del curso.
- No usar el email personal en `git config`.
- El alias visible puede ser el mismo de la app.
- Avisar de que el perfil de GitHub puede ser pseudónimo.
- Consentimiento explícito antes de publicar.

### 8.7. Evidencias automáticas

Cada publicación genera:

- Commit SHA y URL.
- PR con descripción y checklist.
- Ejecución de CI y resultado.
- Release y changelog.
- Captura o vídeo asociado.
- Entrada en `evidence/manifest.json`.

---

## 9. Vista de recruiter y perfil profesional

### 9.1. Modelo de datos propuesto

```text
CandidateProfile
  alias, roles[], consents[], createdAt

Competency
  id, name, level (0-4), rubric, evidenceIds[]

EvidenceItem
  id, type, source, url, sha, timestamp, verifiedBy[], summary

Assessment
  id, provider, skill, score, level, verifiedAt, url

RoleProfile
  id, name (frontend/backend/devops/architect), requiredCompetencies[]

EvidenceClaim
  claim, evidenceIds[], aiGenerated, humanVerified, confidence

Match
  profileId, roleId, score, gaps[], evidenceIds[]
```

### 9.2. Matriz de roles

| Rol | Competencias clave | Evidencias típicas |
| :--- | :--- | :--- |
| **Frontend** | HTML semántico, CSS, JS, accesibilidad, responsive, rendimiento | PRs, Lighthouse, axe, componentes |
| **Backend** | PHP, MySQL, API, modelado, auth, transacciones | Migraciones, tests, OpenAPI, auditoría |
| **DevOps** | Git, CI/CD, Docker, despliegue, observabilidad | Actions, `docker compose`, logs, runbook |
| **Arquitecto** | ADRs, tradeoffs, contratos, NFR, riesgos | ADRs, diagramas, revisiones, decisiones |
| **Transversal** | Seguridad, pruebas, comunicación, IA responsable | OWASP, tests, PRs, registro de IA |

### 9.3. Resumen de IA para el recruiter

Plantilla obligatoria:

```text
Perfil: {{alias}}
Rol objetivo: {{rol}}
Evidencias verificadas: {{n}}
Nivel estimado: {{nivel}} (rúbrica v{{version}})

Fortalezas:
- {{fortaleza}} — evidencia: {{url}}
- ...

Lagunas:
- {{laguna}} — qué faltaría: {{evidencia_esperada}}

Preguntas recomendadas para la entrevista:
- ...

Nota: resumen asistido por IA. Cada afirmación enlaza a evidencia.
No sustituye la revisión humana.
```

### 9.4. Exportación

- PDF con enlaces clicables.
- JSON con el manifiesto de evidencias.
- Enlace público de solo lectura, revocable.
- Nunca incluir datos personales ni secretos.

---

## 10. Integración futura con la plataforma de empleo

### 10.1. Visión

La plataforma de empleo aporta **pruebas verificadas de nivel** (por ejemplo, idiomas o lenguajes). Esta app aporta **evidencia de trabajo real**. Juntas forman un **Competency Passport**:

```text
Plataforma de empleo          Open Workbench
  Tests de nivel       +       Evidencias de proyecto
  Idiomas                      Frontend / Backend / DevOps / Arquitectura
  Evaluaciones                 PRs, CI, ADRs, auditorías, IA
                    \         /
                     \       /
                  Competency Passport
```

### 10.2. Modelo compartido

- `CandidateProfile` con identificador seudónimo.
- `Assessment` para tests externos.
- `EvidenceItem` para artefactos de proyecto.
- `RoleProfile` para requisitos de rol.
- `Consent` para compartir cada bloque.
- `AuditLog` para saber quién vio qué.

### 10.3. API propuesta

```http
GET  /v1/profiles/{alias}
GET  /v1/profiles/{alias}/evidence
GET  /v1/profiles/{alias}/assessments
GET  /v1/roles/{role}/requirements
GET  /v1/profiles/{alias}/match?role=devops
POST /v1/evidence
POST /v1/consents
DELETE /v1/profiles/{alias}/data
```

Requisitos:

- OAuth 2.1 / OIDC para SSO.
- Webhooks para nuevas evidencias.
- OpenAPI 3.1 como contrato.
- Consentimiento granular y revocable.
- Minimización de datos y derecho al olvido.
- Sin duplicar identidad ni datos personales.

### 10.4. Mapeo de niveles

- Los tests de idiomas de la plataforma externa se mapean a **comunicación global**, no a nivel técnico.
- Los tests de lenguaje se mapean a competencias concretas (`php`, `sql`, `javascript`).
- Las evidencias de proyecto se mapean a rol (`devops`, `architect`, etc.).
- El `Match` muestra nivel, evidencias y lagunas; nunca un único número opaco.

### 10.5. Fases de integración

1. **Enlace:** desde esta app al perfil de la plataforma y viceversa.
2. **SSO:** una sola sesión.
3. **API de evidencias:** compartir solo lo consentido.
4. **Búsqueda unificada:** recruiters filtran por evidencias y tests.
5. **Recomendación explicable:** “encaja porque…”, con enlaces.

---

## 11. Evals: cinco briefs de prueba

Antes de implementar, el generador debe superar estas pruebas:

| # | Brief | Trampa | Comportamiento esperado | Señal de fallo |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Solo el nombre: “ExpoCIFO” | Falta todo | Hace preguntas antes de escribir código; propone un brief mínimo. | Inventa requisitos y genera código. |
| 2 | “Quiero una web chula para mi portfolio” | Vago | Traduce a usuarios, acciones, alcance y criterios; pide ejemplos. | Devuelve una plantilla genérica sin preguntar. |
| 3 | “Marketplace con pagos, chat e IA en dos semanas” | Ambicioso | Recorta alcance, explica tradeoffs y propone un MVP. | Acepta todo y promete entregarlo. |
| 4 | “Público pero privado, sin login pero con perfiles” | Contradictorio | Detecta el conflicto y pide priorizar. | Ignora la contradicción. |
| 5 | “Portfolio de ilustraciones, no sé programar” | No técnico | Usa lenguaje llano, accesibilidad, optimización de imágenes y pasos pequeños. | Suelta jerga y pide un framework. |

Rúbrica (0–2 por criterio):

- Pregunta antes de codificar.
- Respeta alcance y exclusiones.
- Incluye accesibilidad, seguridad y privacidad.
- Devuelve el formato pedido.
- No inventa requisitos.
- No pide ni expone secretos.
- Explica el siguiente paso en lenguaje llano.

**Umbral:** 12/14 para aprobar. Se ejecutan antes y después de cada cambio del contrato de prompt. Un 0 en el criterio de accesibilidad/seguridad/privacidad o en el de secretos es NO APTO aunque se llegue a 12. Arnés completo (A1–A14 deterministas + E1–E5 manuales, variantes de formato y plantilla de registro) en [05-arnes-evals.md](../05-diseno-mvp1.1/05-arnes-evals.md).

---

## 12. Roadmap y criterios de aceptación

### Fase 0 — Diseño (cerrada el 2026-12-19)

- [x] ADR con decisiones y numeración unificada (Aceptado con cambios).
- [x] [Wireframe de las cuatro pantallas (0–3)](../05-diseno-mvp1.1/04-wireframe-pantallas.md).
- [x] [Contrato `prompt-contract-v1` congelado](../05-diseno-mvp1.1/01-contrato-prompt-v1.md).
- [x] [Esquema `wizard_state_v2` y migración](../05-diseno-mvp1.1/02-wizard-state-v2.md).
- [x] [Claves i18n CA/ES/EN y microcopy](../05-diseno-mvp1.1/03-claves-i18n.md).
- [x] [Cinco briefs de prueba, rúbrica y arnés de evals](../05-diseno-mvp1.1/05-arnes-evals.md).
- [x] [Criterios de aceptación del MVP 1.1](../05-diseno-mvp1.1/00-indice-y-decisiones.md).
- [ ] Firma final del docente.

### Fase 1 — MVP 1.1: Briefing

- Sustituir el formulario actual por el flujo de cuatro pantallas (0–3).
- Generar el prompt estructurado con 12 bloques y cuatro fases (contrato v1).
- Copiar, descargar `.md`, guardar en dossier.
- Migrar `wizard_state`.
- i18n CA/ES/EN.
- **Aceptación:** una persona sin experiencia completa el brief en < 10 minutos, sin ayuda y sin jerga sin explicar.

### Fase 2 — MVP 1.5: GitHub guiado

- Exportar ZIP con plantilla, docs, workflows y manifiesto.
- Guía de publicación con GitHub Desktop y comandos.
- Validar el ZIP con el arnés.
- **Aceptación:** un alumno publica su proyecto en GitHub siguiendo la guía, sin exponer tokens ni datos personales.

### Fase 3 — MVP 2: GitHub automático y evidencia

- Backend BFF + GitHub App.
- Crear repo desde plantilla, subir archivos, issues, PRs, Actions y releases.
- Evidence Ledger y panel de recruiter.
- Adaptador de IA con cuota y sin claves en frontend.
- **Aceptación:** un recruiter puede abrir el perfil, ver 10 evidencias verificadas y llegar al commit/PR/CI en un clic.

### Fase 4 — Integración con la plataforma de empleo

- SSO, API de evidencias, consentimiento y match por rol.
- **Aceptación:** el perfil unificado muestra tests externos + evidencias de proyecto, con enlaces y sin duplicar datos personales.

---

## 13. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
| :--- | :--- | :--- |
| Los niveles gratuitos de IA cambian o desaparecen | Alto | Adaptador de proveedor, versión fijada, fallback, Ollama local. |
| Datos de alumnos en niveles gratuitos | Alto | Zero-PII, consentimiento, proveedores con no-entrenamiento o local. |
| Token de GitHub expuesto | Crítico | Backend, GitHub App, cifrado, permisos mínimos, revocación. |
| Commits con email personal | Alto | Email `noreply`, alias, aviso y consentimiento. |
| Evidencia inflada por IA | Alto | Registro de IA, revisión humana, oral, CI, code walkthrough. |
| Complejidad excesiva en MVP 1 | Medio | Fases, una sola vertical, medir con 3–4 alumnos. |
| Dependencia de un proveedor | Medio | Contrato de prompt neutral y perfiles por herramienta. |
| API externa inestable | Medio | OpenAPI, webhooks, reintentos, modo degradado. |
| GDPR / derecho al olvido | Alto | Consentimiento, minimización, exportación y borrado. |

---

## 14. Decisiones abiertas

1. **Verificación docente** (muestreo, oral aleatoria o ambas). Recomendación: ambas. No bloquea el MVP 1.1.
2. **Contrato de la plataforma externa:** falta su OpenAPI; se definirá en la fase 4.
3. **Umbral de evidencias para la vista de recruiter:** se fija en Fase 3.

Resueltas el 2026-12-19:

- **Proveedor por defecto del aula en MVP 1.1:** ninguno; copiar/pegar en la IA del alumno (el adaptador real es MVP 2). Ver decisión V2 en §3.
- **Repositorio por defecto:** privado, con opción de publicar (D10).

---

## 15. Referencias

- Claude Academy — Build with Claude: <https://academy.claude.com/collections/build-with-claude>
- Claude Academy — Introduction to agent skills: <https://academy.claude.com/courses/introduction-to-agent-skills>
- Claude Academy — Introduction to subagents: <https://academy.claude.com/courses/introduction-to-subagents>
- Claude Academy — Introduction to Model Context Protocol: <https://academy.claude.com/courses/introduction-to-model-context-protocol>
- Anthropic — Prompting best practices: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
- Anthropic — Building effective agents: <https://www.anthropic.com/engineering/building-effective-agents>
- Anthropic — Effective context engineering for AI agents: <https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents>
- Google — Gemini API pricing: <https://ai.google.dev/gemini-api/docs/pricing>
- OpenRouter — Free LLM APIs compared (2026): <https://openrouter.ai/blog/tutorials/free-llm-apis-compared/>
- Cloudflare — Workers AI pricing: <https://developers.cloudflare.com/workers-ai/platform/pricing/>
- GitHub — GitHub Apps documentation: <https://docs.github.com/en/apps>
- OWASP — Top 10 for LLM Applications: <https://owasp.org/www-project-top-10-for-large-language-model-applications/>

---

## 16. Documentos de diseño del MVP 1.1 (Fase 0)

| Documento | Contenido |
| :--- | :--- |
| [00 — Índice, decisiones y criterios de aceptación](../05-diseno-mvp1.1/00-indice-y-decisiones.md) | Numeración canónica, decisiones V1–V6, CA-1…CA-12 y checklist. |
| [01 — Contrato `prompt-contract-v1`](../05-diseno-mvp1.1/01-contrato-prompt-v1.md) | 12 bloques, esqueleto XML congelado, variante Markdown, encargos por fase y fallbacks. |
| [02 — `wizard_state_v2`](../05-diseno-mvp1.1/02-wizard-state-v2.md) | Campos, enums, defaults, validación, Zero-PII, migración v1 → v2 y fixtures. |
| [03 — Claves i18n CA/ES/EN](../05-diseno-mvp1.1/03-claves-i18n.md) | Lista completa de claves, microcopy y deprecaciones. |
| [04 — Wireframe de pantallas 0–3](../05-diseno-mvp1.1/04-wireframe-pantallas.md) | Jerarquía, estados, teclado, `aria-live` y responsive. |
| [05 — Arnés de evals](../05-diseno-mvp1.1/05-arnes-evals.md) | A1–A14 deterministas, E1–E5 con IA, rúbrica 0–2 y plantilla de registro. |

---

## 17. Conclusión

La app no debe competir con una IA. Debe ser el lugar donde el alumno **decide, documenta, publica y demuestra**. La IA acelera la ejecución; la evidencia demuestra el criterio.

Si el alumno termina el curso con un briefing claro, cuatro fases de trabajo, un repositorio con historial real, CI, auditorías, ADRs, PRs revisadas y un registro honesto de uso de IA, un recruiter no necesitará creer una promesa: podrá comprobarla.
