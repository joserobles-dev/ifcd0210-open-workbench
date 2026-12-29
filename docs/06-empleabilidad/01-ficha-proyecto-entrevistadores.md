# Ficha del proyecto para entrevistadores

- **Proyecto:** IFCD0210 Open Workbench
- **Repositorio:** <https://github.com/joserobles-dev/ifcd0210-open-workbench>
- **Licencia:** MIT
- **Estado de referencia:** 2026-12-29 (commit `d8bc497`, rama `main`)
- **Contacto:** perfil público [`joserobles-dev`](https://github.com/joserobles-dev) o el canal de la candidatura

## Resumen ejecutivo

IFCD0210 Open Workbench es una aplicación web estática y una capa de estudio interactiva construida para el Certificado Profesional IFCD0210 (*Desarrollo de Aplicaciones con Tecnologías Web*). Convierte el temario en un entorno operativo: briefing guiado para trabajar con IA, identidad anónima, tablero Kanban, gestión de cambios, radar ATS de demostración y una Academia con misiones, tests autocorregibles y laboratorio determinista.

Es un proyecto **solo frontend**, sin backend, sin login y sin dependencias externas en runtime. El valor para una empresa no está en una hipotética escala de producción, sino en la evidencia de criterio técnico: arquitectura modular, accesibilidad, seguridad, pruebas, documentación y capacidad de convertir requisitos ambiguos en un producto mantenible.

## Problema y propuesta de valor

El programa oficial del certificado tiene una base sólida, pero mezcla tecnologías obsoletas con prácticas actuales. El proyecto separa dos capas:

1. **Workbench profesional:** briefing asistido por IA con contrato estructurado, estado local versionado, Kanban, *Change Requests* y Radar ATS.
2. **Academia:** mapa de campaña por módulos y unidades formativas, lecciones con referencia oficial, test autocorregibles, laboratorio determinista y ficha oficial imprimible.

La decisión clave es que la aplicación **no ejecuta código del alumnado en el dominio público** y no pide claves de API ni datos personales. Todo el progreso es local y anónimo.

## Stack y enfoque

| Área | Tecnología o enfoque |
| :--- | :--- |
| Interfaz | HTML5 semántico, CSS3 con custom properties, JavaScript ES6 modular (vanilla) |
| Runtime | Navegador; sin frameworks, sin fuentes remotas, sin librerías por CDN |
| Persistencia | `localStorage` mediante un repositorio de almacenamiento propio, con datos Zero-PII |
| Pruebas | Node.js 24, arneses propios sin dependencias; Chrome headless + axe-core para UI |
| Servidor local | Servidor estático propio en `scripts/dev-server.mjs` |
| CI | GitHub Actions ejecuta `pnpm test` en `push` y `pull_request` |
| Documentación | Docs-as-Code, ADRs, guía de uso, traspasos internos y este dossier |

## Qué demuestra técnicamente

- **JavaScript moderno sin atajos:** módulos ES, funciones puras para la lógica de negocio, separación entre núcleo y vista, normalización de estado y evaluación de datos mal formados.
- **Accesibilidad como requisito de diseño:** tokens con contraste AAA, foco visible, teclado completo, regiones `aria-live`, `<progress>` etiquetado, reflow y respeto por `prefers-reduced-motion`.
- **Seguridad por diseño:** CSP estricta, ausencia de `eval` y de estilos/scripts inline, saneamiento de texto, validación de PII y límites de tamaño en almacenamiento.
- **Testing en dos niveles:** pruebas estáticas y de núcleo en `pnpm test`; auditoría real de navegador con CDP y axe-core en `pnpm audit:ui`.
- **Internacionalización mantenible:** 444 claves sincronizadas en catalán, español e inglés; contenido de lecciones separado en JSON de datos.
- **Criterio de producto:** decisiones documentadas en ADRs, alcance por MVPs, límites explícitos y foco en que el estudiante no tenga que instalar nada para practicar.

## Estado verificado (2026-12-29)

| Elemento | Estado | Evidencia |
| :--- | :--- | :--- |
| MVP 1.1: briefing guiado (pantallas 0–3) | Implementado | `src/frontend/js/core/wizard-state.js`, `prompt-contract-v1.js`, `modules/cloud-wizard.js` |
| Academia MF0491_3: UF1841, UF1842 y UF1843 | Implementado | 12 lecciones, 48 preguntas y 12 retos de laboratorio en CA/ES/EN |
| Laboratorio determinista | Implementado | `academia-lab.js`: `order`, `fill`, `predict`, `review`; sin ejecución de código del alumnado |
| Tema arcade opcional y ficha oficial | Implementado | `theme.js`, tokens AAA, impresión en claro |
| i18n CA/ES/EN | 444 claves por idioma | `src/frontend/i18n/*.json`; comprobación en `audit-frontend.mjs` |
| Pruebas automáticas | **76/76** | `pnpm test`: 25 auditoría + 20 núcleo + 31 Academia |
| Auditoría real de UI del MVP 1.1 | **66/66** | `pnpm audit:ui` con Chrome headless + axe-core; 0 violaciones en pantallas 0–3 |
| Smoke temporal de Academia y laboratorio | 29/29 y 53/53 | Scripts no versionados; incluidos como evidencia complementaria, no como parte del arnés estable |
| Dependencias de runtime | 0 | Sin `node_modules`; el repositorio se sirve con Node y `pnpm` |

> **Alcance de la accesibilidad:** el proyecto declara y trabaja con un objetivo WCAG 2.2 AAA (contraste ≥ 7:1). Las auditorías automáticas y los recorridos de teclado no constituyen una certificación formal de accesibilidad ni sustituyen una revisión manual con lectores de pantalla.

## Límites honestos

- **Sin backend todavía:** no hay API, base de datos, autenticación ni despliegue en producción. El backend PHP 8.5 + Docker está documentado en el ADR-005 como propuesta para una fase posterior.
- **Academia incompleta:** están disponibles MF0491_3 (UF1841–UF1843); faltan MF0492_3 (UF1844–UF1846), MF0493_3 y MP0391, además del simulacro de examen.
- **Laboratorio sin ejecución real de código:** la fase actual corrige ejercicios deterministas; un intérprete PHP-lite documentado y la ejecución aislada de HTML/JS quedan como ampliaciones posteriores. No se ejecutará PHP del alumnado en el dominio público.
- **Evals con IA real pendientes:** el paquete E1–E5 y las variantes E2-MD/E3-EN está preparado, pero no ejecutado. No hay puntuaciones inventadas.
- **Auditoría UI de Academia no versionada:** el arnés `ui-audit.mjs` cubre el MVP 1.1; Academia, tema arcade y laboratorio se validaron con scripts temporales. Ampliarlo es una tarea pendiente.
- **Validación docente pendiente:** el contenido y las decisiones pedagógicas requieren revisión y firma docente.
- **Datos de demostración:** el Radar ATS incluye perfiles ficticios para probar filtros; no son candidatos reales.

## Verificación rápida

Requisitos: Node.js ≥ 20 y pnpm ≥ 10. No hay dependencias que instalar.

```powershell
git clone https://github.com/joserobles-dev/ifcd0210-open-workbench.git
cd ifcd0210-open-workbench
pnpm test
pnpm start
# Abrir http://127.0.0.1:3000
```

`pnpm test` debe terminar con **76 pruebas superadas y 0 errores**. La auditoría real de UI (`pnpm audit:ui`) requiere Chrome headless con depuración remota y `axe.min.js`; el procedimiento está en [la auditoría de UI del MVP 1.1](../05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md).

## Enlaces útiles

- [Guía de uso de la aplicación](../04-guia-uso/01-como-arrancar-y-usar-la-app.md)
- [ADR-001: arquitectura y stack](../01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md)
- [ADR-004: Academia y campaña](../01-arquitectura-adr/004-academia-y-campana-gamificada.md)
- [ADR-005: backend PHP 8.5 + Docker (propuesto)](../01-arquitectura-adr/005-backend-php-8.5-docker.md)
- [Matriz de evidencias y competencias](02-evidencias-competencias.md)
- [Guion de demo](03-guion-demo-entrevista.md)
- [Preguntas y respuestas técnicas](04-preguntas-entrevista-y-respuestas.md)
