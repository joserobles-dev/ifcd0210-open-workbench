# Dossier profesional para entrevistadores y reclutadores

- **Proyecto:** IFCD0210 Open Workbench
- **Repositorio público:** <https://github.com/joserobles-dev/ifcd0210-open-workbench>
- **Autor:** perfil público de GitHub [`joserobles-dev`](https://github.com/joserobles-dev). El contacto se realiza por el canal de la candidatura o por GitHub; el repositorio no incluye datos de contacto personales por diseño Zero-PII.
- **Licencia:** MIT.
- **Estado de referencia:** 2026-12-29 (commit `d8bc497`, rama `main`).
- **Naturaleza del proyecto:** proyecto académico y profesional de código abierto, no un producto comercial en producción ni un SaaS con SLA.

## Para qué sirve este dossier

Este directorio permite evaluar en pocos minutos qué problema aborda el proyecto, qué competencias técnicas demuestra, cómo comprobarlas con comandos y qué límites tiene de forma honesta. Está pensado para entrevistas técnicas, pruebas de selección y revisión de portafolio.

## Lectura recomendada

| Tiempo | Documento | Qué encontrarás |
| :--- | :--- | :--- |
| 5 min | [Ficha del proyecto para entrevistadores](01-ficha-proyecto-entrevistadores.md) | Resumen ejecutivo, stack, estado verificado, métricas y límites. |
| 10 min | [Evidencias técnicas y competencias](02-evidencias-competencias.md) | Matriz de competencias con archivos y comandos para verificarlas, y ruta de lectura del código. |
| 5 min | [Guion de demo para entrevista](03-guion-demo-entrevista.md) | Recorrido de 5, 10 y 20 minutos, preparación del entorno y plan de respaldo. |
| 15 min | [Preguntas de entrevista y respuestas](04-preguntas-entrevista-y-respuestas.md) | Decisiones de arquitectura, accesibilidad, seguridad, testing y evolución explicadas con criterio. |

## Qué se puede evaluar aquí

- **Desarrollo frontend:** HTML5 semántico, CSS3 con tokens de diseño y JavaScript ES6 modular sin frameworks ni dependencias de runtime.
- **Calidad:** tres arneses de prueba, 76 pruebas en verde, auditoría real de UI con Chrome headless y axe-core, CI con GitHub Actions.
- **Accesibilidad:** objetivo WCAG 2.2 AAA (contraste ≥ 7:1), foco visible, teclado completo, reflow a 320 px, zoom de texto al 200 % y `prefers-reduced-motion`.
- **Seguridad y privacidad:** CSP estricta `default-src 'self'`, cero estilos o scripts inline, sin `eval` ni `new Function`, Zero-PII y persistencia solo local.
- **Producto y arquitectura:** ADRs, separación entre núcleo puro y vista, internacionalización CA/ES/EN, progreso local versionado y compatible con datos antiguos.
- **Documentación y comunicación:** guía de uso, ADRs, handoffs y este dossier orientado a evidencia verificable.

## Regla de honestidad

Este dossier separa explícitamente lo **implementado y verificado** de lo **pendiente**. No incluye resultados inventados de evaluaciones con IA, métricas de producción ficticias ni tecnologías que aún no estén en el repositorio. Las cifras corresponden al estado del commit indicado y deben reverificarse ejecutando `pnpm test` y, si procede, `pnpm audit:ui`.
