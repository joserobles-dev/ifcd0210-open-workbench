# Preguntas de entrevista y respuestas recomendadas

Respuestas basadas en decisiones reales del repositorio. Sirven para preparar una entrevista o para conducir una entrevista técnica. Las cifras y estados corresponden al 2026-12-29 (commit `d8bc497`).

## Producto y alcance

### 1. ¿Qué problema resuelve el proyecto y para quién?

**Respuesta:** Convierte el temario del certificado IFCD0210 en una aplicación operativa. El alumnado trabaja con un briefing profesional asistido por IA, un Kanban, gestión de cambios y una Academia con misiones, tests y laboratorio; el profesorado actúa como cliente o auditor; y las empresas pueden revisar evidencias técnicas sin depender de datos personales. Es un proyecto académico y de portafolio, no un SaaS en producción.

### 2. ¿Por qué no hay backend?

**Respuesta:** El MVP actual es deliberadamente estático: el briefing genera un contrato para copiar y pegar en la IA elegida, y el progreso es local y anónimo. Eso elimina claves de API, login obligatorio, datos personales y coste de infraestructura. El backend PHP 8.5 + Docker está documentado en el ADR-005 como fase posterior para MF0492_3; no se ha implementado todavía y no se presenta como si existiera.

### 3. ¿Por qué JavaScript vanilla y no React, Vue u otro framework?

**Respuesta:** En el contexto del certificado y de este MVP interesa demostrar fundamentos del navegador: DOM, módulos ES, estado, eventos, accesibilidad y CSS con tokens. Además, evita dependencias de runtime y mantiene el proyecto replicable sin instalar paquetes. La contrapartida es que la UI se gestiona con renderizado propio; la lógica de negocio se separó en núcleos puros para que sea testeable y no quede acoplada al DOM. Si el proyecto creciera, el siguiente paso sería evaluar un framework o una capa de componentes, no añadirlo por moda.

### 4. ¿Por qué la Academia está dentro de la misma aplicación?

**Respuesta:** Comparte idioma, tokens de diseño, almacenamiento y sistema de pruebas con el Workbench, y evita levantar otra aplicación para un producto pequeño. La separación se hace por capas: el Workbench mantiene sus módulos 01–04 y la Academia añade una vista y núcleos propios (`academia-progress.js`, `academia-lab.js`), sin reescribir lo anterior.

## Arquitectura y estado

### 5. ¿Cómo separas lógica de negocio y presentación?

**Respuesta:** Los núcleos de `src/frontend/js/core/` no tocan el DOM ni hacen red: reciben datos y devuelven nuevos datos. Por ejemplo, `academia-lab.js` evalúa ejercicios y `academia-progress.js` calcula progreso; `modules/academia.js` solo interpreta esos resultados y pinta HTML accesible. Esto permite probar la lógica en Node sin navegador y reduce el acoplamiento.

### 6. ¿Cómo manejas la persistencia y la evolución del estado?

**Respuesta:** Hay dos estados locales. `wizard_state_v2` se normaliza con límites, validación de PII y migración desde `wizard_state` v1 sin borrar el estado antiguo. El progreso de Academia tiene versión 1 y estructura `{ version, lessons, labs }`; la normalización tolera datos corruptos, entradas no booleanas y antiguos progresos sin `labs`, y el acierto de un laboratorio se conserva aunque después se falle. Las funciones devuelven nuevos objetos en lugar de mutar la entrada.

### 7. ¿Por qué el laboratorio es determinista y no ejecuta código?

**Respuesta:** Por seguridad y porque el dominio público puede ser hosting estático o compartido. Ejecutar PHP o código arbitrario del alumnado en el servidor abriría riesgo de ejecución remota, abuso de recursos y problemas con la CSP. La primera fase usa cuatro tipos de reto —ordenar bloques, completar huecos, predecir salida y revisar código— con un evaluador puro en el navegador. La permutación inicial de bloques se genera de forma determinista a partir del id, nunca resuelta de salida y sin `Math.random`. Un intérprete PHP-lite documentado en JS o una ejecución aislada futura en iframe son ampliaciones posteriores, no una capacidad actual.

## Testing y calidad

### 8. ¿Cómo está organizada la estrategia de pruebas?

**Respuesta:** `pnpm test` ejecuta tres arneses sin dependencias: `audit-frontend.mjs` (25 comprobaciones estáticas de i18n, CSP, semántica, ausencia de estilos inline, etc.), `test-core.mjs` (20 pruebas de contrato, estado, PII y migración) y `test-academia.mjs` (31 pruebas de contenido, evaluador, progreso, tema, i18n y seguridad). Total: 76/76. La auditoría real de UI con Chrome headless y axe-core va aparte (`pnpm audit:ui`, 66/66 en pantallas 0–3) porque necesita navegador y `axe.min.js`; no se mete en `pnpm test` para que el arnés básico siga siendo portable.

### 9. ¿Qué casos límite cubren las pruebas de la Academia?

**Respuesta:** Ejercicios mal formados, respuestas incompletas, duplicadas o fuera de rango, plantillas con huecos no consecutivos, determinismo de la permutación, inmutabilidad de las entradas, normalización de progreso corrupto o con claves peligrosas, compatibilidad con progreso antiguo sin `labs`, conservación del acierto tras un fallo posterior, agregación por UF y campaña, contenido trilingüe, cuatro tipos de laboratorio por UF y filtraciones de castellano en catalán.

### 10. ¿Los tests garantizan que la interfaz es accesible?

**Respuesta:** No por sí solos. Los tests estáticos y de núcleo verifican tokens y decisiones, y la auditoría de UI con axe-core comprueba violaciones automáticas, teclado, foco, reflow, zoom e impresión en las pantallas 0–3. Pero axe-core cubre solo una parte: no entiende todo el contexto ni sustituye una revisión manual con lector de pantalla. Por eso se documenta como objetivo WCAG 2.2 AAA y no como certificación.

## Accesibilidad

### 11. ¿Cómo aplicas WCAG 2.2 AAA en la práctica?

**Respuesta:** Con tokens de color calculados para contraste ≥ 7:1, foco visible, navegación completa por teclado, ausencia de información transmitida solo por color (hay iconos y texto de estado), regiones `aria-live` y `role="status"` para avisos, `<progress>` etiquetado, reflow sin scroll horizontal a 320 px, soporte de zoom de texto al 200 %, `prefers-reduced-motion` y controles táctiles de al menos 44 px en los formularios nuevos. En el tema arcade se recalcularon los contrastes y se prohíben grises apagados para texto normal.

### 12. ¿Qué diferencia hay entre el tema clásico, el arcade y la ficha oficial?

**Respuesta:** El tema clásico claro es el valor por defecto. El arcade es una capa visual oscura opcional que se guarda en `localStorage` y aplica `data-theme="arcade"`; la ficha oficial fuerza una superficie sobria y clara para imprimir o consultar sin capa de juego. La impresión resetea los tokens a claro. El cambio de tema está en la barra superior y se refleja en `dataset.theme`.

## Seguridad y privacidad

### 13. ¿Qué protege la CSP y qué no?

**Respuesta:** La CSP `default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:` bloquea scripts, estilos y recursos externos, reduce el impacto de XSS y evita fuentes o CDNs de terceros. No sustituye el saneamiento de texto ni la validación de datos: por eso hay una función de escape para HTML y pruebas que comprueban la ausencia de `eval`, `new Function` y estilos inline. La CSP no protege frente a una inyección en el servidor porque aquí no hay servidor.

### 14. ¿Qué significa Zero-PII en este proyecto?

**Respuesta:** La aplicación no pide nombres reales, email, teléfono, DNI ni tokens. La identidad es un alias anónimo local; el briefing detecta PII en los campos y bloquea el guardado; los enlaces externos son opcionales y los datos de demostración del Radar ATS son ficticios. El almacenamiento local tiene límites y no se envía nada a la red.

## Internacionalización, UI y evolución

### 15. ¿Cómo mantienes tres idiomas sincronizados?

**Respuesta:** Los textos de interfaz viven en `ca.json`, `es.json` y `en.json` con exactamente las mismas 444 claves; el catalán es el idioma por defecto. El contenido de lecciones no se mete en i18n: vive en JSON de datos con campos `{ ca, es, en }`. El arnés de auditoría comprueba paridad de claves, ausencia de HTML en claves y filtraciones conocidas de castellano en catalán.

### 16. ¿Qué harías a continuación si tuvieras más tiempo o recursos?

**Respuesta:** En orden razonable: (1) simulacro de examen y ampliar el arnés `ui-audit.mjs` a Academia, tema arcade y laboratorio; (2) completar MF0492_3 con PHP 8.5, MF0493_3 y MP0391; (3) ejecutar de verdad las evals con IA y registrar resultados; (4) backend PHP 8.5 + Docker según ADR-005, sin acoplar la Academia a Docker; (5) validación docente; (6) un intérprete PHP-lite documentado o ejecución aislada en iframe si el diseño de seguridad lo permite. No empezaría por añadir un framework o un backend antes de cerrar el contenido y las pruebas de lo que ya existe.

### 17. ¿Cuál ha sido el error o la decisión más difícil?

**Respuesta:** Un ejemplo real es el alcance del tema arcade y de la accesibilidad: la propuesta inicial bajaba el contraste a AA y usaba grises apagados; se corrigió a AAA ≥ 7:1, se prohibieron esos grises para texto y se separó la ficha oficial en claro. Otro ejemplo es el laboratorio: la tentación era ejecutar código, pero se priorizó un evaluador determinista sin `eval` y se dejó la ejecución real para una fase con aislamiento. La decisión difícil fue aceptar límites visibles en lugar de aparentar más funcionalidad.

### 18. ¿Cómo sabes que lo que dices del proyecto es cierto?

**Respuesta:** Porque cada afirmación importante tiene una evidencia verificable: un archivo, un comando, una prueba o un documento de auditoría. Las cifras principales se obtienen con `pnpm test` y `pnpm audit:ui`; los límites y pendientes están en el README, los ADRs y el traspaso interno. Cuando algo no se ha ejecutado —por ejemplo, las evals con IA— se dice explícitamente y no se rellena con resultados inventados.
