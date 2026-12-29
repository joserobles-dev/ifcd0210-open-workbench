# Guion de demo para entrevista

Este guion sirve tanto para que la persona candidata ensaye una demostración como para que una persona entrevistadora sepa qué pedir y qué observar. La demo debe ser honesta: mostrar lo implementado y nombrar los límites sin adornos.

## Preparación (2 minutos)

Requisitos: Node.js ≥ 20 y pnpm ≥ 10. No hay dependencias que instalar.

```powershell
git clone https://github.com/joserobles-dev/ifcd0210-open-workbench.git
cd ifcd0210-open-workbench
pnpm test
pnpm start
# Abrir http://127.0.0.1:3000
```

Comprobaciones previas:

- Usar una ventana privada o limpiar `localStorage` si se quiere partir de cero.
- Tener el navegador a zoom 100 % y, si es posible, una ventana de al menos 1280 px.
- Tener abiertos el repositorio y, opcionalmente, la carpeta `docs/06-empleabilidad/`.
- No enseñar scripts temporales de `%TEMP%` como si fueran parte del producto.

## Demo corta (5 minutos)

| Minuto | Qué mostrar | Qué destacar |
| :--- | :--- | :--- |
| 0:00–0:40 | README y portada de la app | Problema, alcance solo frontend, Zero-PII, sin dependencias de runtime. |
| 0:40–1:50 | Módulo 01: briefing guiado, pantallas 0–3 | Estado normalizado, migración v1→v2, contrato `prompt-contract-v1`, vista previa XML/Markdown, copiar/descargar. |
| 1:50–2:50 | Vista Academia: mapa de campaña y una misión | 4 regiones, UF1841–UF1843 disponibles, referencia oficial, explicación llana y puente a código moderno. |
| 2:50–4:10 | Un test y un reto de laboratorio | Corrección inmediata, explicación, respuesta incompleta sin sumar intento; laboratorio sin `eval` ni ejecución de código. |
| 4:10–4:40 | Selector de tema y ficha oficial | Tema clásico por defecto, arcade opcional con contraste AAA, ficha oficial sobria e impresión en claro. |
| 4:40–5:00 | `pnpm test` o cierre con límites | 76/76; sin backend, sin ejecutar PHP del alumnado, evals con IA pendientes. |

## Demo extendida (10–15 minutos)

1. **Contexto y decisión de producto (1 min):** por qué el proyecto es estático y por qué la Academia no ejecuta código en el servidor.
2. **Briefing guiado (3 min):** recorrer el flujo completo con un ejemplo sin datos personales; enseñar la detección de PII al intentar guardar un email o teléfono; mostrar el XML/Markdown y el registro de uso.
3. **Academia (3 min):** mapa, lección, test y laboratorio; enseñar un fallo y un reintento; mostrar que un acierto previo se conserva.
4. **Accesibilidad (2 min):** navegar con Tab, comprobar foco visible, abrir el `<progress>` con teclado o inspeccionar su etiqueta, reducir el ancho a 320 px y activar `prefers-reduced-motion` en DevTools.
5. **Calidad y seguridad (3 min):** abrir `tests/harnesses/test-academia.mjs`, ejecutar `pnpm test`, enseñar la CSP en `index.html` y explicar por qué no hay `eval`.
6. **Límites y siguiente paso (1 min):** backend PHP 8.5 + Docker propuesto, simulacro de examen, contenido restante y ampliación del arnés UI.

## Demo técnica profunda (20–30 minutos)

Opcionalmente, para una entrevista de desarrollo:

- **Núcleo puro:** `academia-lab.js` (permutación determinista, plantillas de huecos, evaluación inmutable) y `academia-progress.js` (normalización, compatibilidad, agregación).
- **Estado y migración:** `wizard-state.js` (v1→v2, límites, PII) y `prompt-contract-v1.js` (12 bloques, 4 fases, hash).
- **UI y accesibilidad:** `academia.js`, `cloud-wizard.js`, `tokens.css`, `components.css` y `print.css`.
- **Testing:** cómo se diseñan pruebas para datos corruptos, respuestas incompletas y proto-pollution; por qué `ui-audit.mjs` va separado de `pnpm test`.
- **Evolución:** qué haría falta para backend real, autenticación, sincronización y ejecución aislada de código.

## Qué observar como entrevistador

- **Claridad al explicar decisiones:** no solo “qué hace”, sino por qué está así y qué alternativa se descartó.
- **Honestidad sobre límites:** ¿distingue lo implementado de lo propuesto? ¿Evita afirmar certificaciones o resultados no obtenidos?
- **Criterio de accesibilidad:** ¿entiende que AAA no es solo contraste? ¿Conoce límites de axe-core y la necesidad de prueba manual?
- **Criterio de seguridad:** ¿por qué no se ejecuta código del alumnado en el dominio público? ¿Qué riesgo mitiga la CSP?
- **Calidad de pruebas:** ¿las pruebas verifican comportamiento y casos límite, no solo el camino feliz?
- **Mantenibilidad:** ¿el código está separado en núcleos puros, datos, UI y documentación?

## Plan de respaldo

Si falla el navegador, el proyector o el entorno local:

1. Mostrar el historial público del repositorio y los archivos clave directamente en GitHub.
2. Ejecutar `pnpm test` (solo requiere Node y pnpm) y comentar la salida 76/76.
3. Usar los pantallazos versionados en `docs/04-guia-uso/img/` (`01-wizard.png` a `08-briefing-registro.png`).
4. Abrir [la auditoría real de UI](../05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md) y [el ADR-004](../01-arquitectura-adr/004-academia-y-campana-gamificada.md).
5. Si no hay red, tener el repositorio clonado y una copia local de este dossier.

## Cuidados de comunicación

- No afirmar que existe backend, login, base de datos o despliegue en producción.
- No afirmar que las evaluaciones con IA están ejecutadas ni dar puntuaciones no registradas.
- No presentar los smokes temporales como arnés versionado ni afirmar que `pnpm audit:ui` cubre ya Academia.
- No decir que el proyecto está “certificado WCAG AAA”; decir que trabaja con objetivo AAA y que las comprobaciones automáticas dan 0 violaciones en lo auditado, sin sustituir una auditoría formal.
- No prometer que el laboratorio ejecuta PHP o JavaScript del alumnado: la fase actual es determinista.
