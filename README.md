# 🛠️ IFCD0210 Open Workbench

> **Ecosistema Open Source, Consola de Ingeniería Guiada por IA y Simulador de Entorno Empresarial para el Certificado Profesional IFCD0210 (*Desarrollo de Aplicaciones con Tecnologías Web*).**

[![License: MIT](https://shields.io)](LICENSE)
[![Security: OWASP Top 10](https://shields.io)](#seguridad-y-privacidad-por-diseño)
[![Privacy: Zero-PII / GDPR](https://shields.io)](#seguridad-y-privacidad-por-diseño)
[![CI Audit](https://github.com)](https://github.com)

---

## 🎯 ¿Qué problema resuelve este proyecto?

El currículo oficial del certificado **IFCD0210** (BOE, 2011) establece bases sólidas de ingeniería web, pero requiere una actualización metodológica hacia los estándares reales de la industria actual. 

**IFCD0210 Open Workbench** transforma el aula en un entorno operativo real donde:
1. **El Alumnado (Agencia Simulada):** Opera sus proyectos mediante una interfaz guiada estilo consola Cloud, aplicando ciclos de vida modernos (SDLC), control de versiones, *testing*, gestión de cambios de cliente y flujos asistidos por IA.
2. **El Profesorado (Cliente / Auditor):** Evalúa entregas con métricas objetivas, abre tickets de incidencias reales y solicita cambios de alcance (*Change Requests*).
3. **Empresas y Recruiters (CTOs):** Auditan competencias técnicas y *soft skills* mediante evidencias verificables (historial real de commits, resolución de errores, documentación y vídeo-pitch) sin procesos de selección tradicionales.

---

## 🚀 Cómo arrancar la aplicación (MVP 1.1)

> ⚠️ **No abras `src/frontend/index.html` con doble clic.** La aplicación usa módulos ES y `fetch()`, y el navegador los bloquea bajo `file://`. Hay que servirla por HTTP.

Requisitos: **Node.js >= 20** y **pnpm >= 10** (no hay dependencias que instalar).

```powershell
cd ifcd0210-open-workbench
pnpm start
# Abre http://127.0.0.1:3000 en el navegador
```

Si el puerto 3000 está ocupado: `$env:PORT=8080; pnpm start` (PowerShell).

![Pantalla inicial del briefing (MVP 1.1)](docs/04-guia-uso/img/01-wizard.png)

📖 **Guía completa con pantallazos, recorrido por el briefing guiado (pantallas 0–3) y los módulos heredados 02–04, diagnóstico de errores y alternativas de arranque:** [Cómo arrancar y usar la aplicación](docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md).

### Qué trae el MVP 1.1

- **Módulo 01 — Briefing profesional (pantallas 0–3):** perfil de partida, encargo (problema, usuarios, acciones clave, fuera de alcance y plazo), listón de calidad y entrega lista para pegar en la IA.
- **Contrato `prompt-contract-v1`:** 12 bloques y 4 fases (explorar, planificar, implementar, revisar) en XML o Markdown, generado en el idioma de la interfaz (CA / ES / EN) y con hash FNV-1a para detectar cambios.
- **Entrega sin backend:** vista previa, copiar al portapapeles, descargar `.md`, guardar en el dossier del navegador y registro de uso de la IA (resultado y nota, hasta 200 entradas).
- **Privacidad y estado:** `wizard_state_v2` con detección de PII al validar y al guardar, límite de 20 KB y migración automática desde `wizard_state` v1 **sin borrar ni modificar** la v1.
- **Módulo 05 — Academia (capa de estudio opcional, ADR-004):** mapa de campaña por regiones y zonas oficiales, **UF1841, UF1842 y UF1843 disponibles** (12 misiones y 48 preguntas en CA/ES/EN), misión con temario oficial explicado en llano y puente a código moderno, test autocorregible (umbral 75 %), **laboratorio autocorregible determinista** (12 retos: ordenar bloques, completar huecos, predecir salida y revisar código; corrección inmediata sin ejecutar código en servidor), insignias por UF, ficha oficial imprimible y progreso local Zero-PII (`ifcd0210_wb_academia_progress_v1`), sin horas ni fechas. Incluye **selector de tema Clásico/Arcade** (tema arcade opcional `data-theme="arcade"` con tokens oscuros de contraste AAA y `prefers-reduced-motion`; la ficha oficial conserva la superficie sobria `data-theme="ficha"`).
- **Verificación:** `pnpm test` (76 pruebas: 25 auditoría + 20 núcleo + 31 Academia) y `pnpm audit:ui` (66/66 en Chrome headless + axe-core 4.14.1; requiere Chrome y `axe.min.js`, ver [arnés de UI](docs/05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md)).
- **Pendiente honesto:** las evals con IA real (E1–E5 + variantes E2-MD / E3-EN) están preparadas pero **no ejecutadas**; ver [paquete de evals](docs/05-diseno-mvp1.1/resultados/evals/LEEME.md). En la Academia faltan MF0492_3, MF0493_3 y MP0391 y el simulacro de examen; el laboratorio determinista ya está disponible y un intérprete PHP-lite queda como ampliación posterior (ver [ADR-004](docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md)).

### Para entrevistadores y reclutadores

Dossier profesional con ficha ejecutiva, matriz de competencias y evidencias, guion de demo y preguntas técnicas: **[Dossier para entrevistadores](docs/06-empleabilidad/README.md)**.

---

## 🧭 Metodología "Docs-as-Code" e Ingeniería Asistida por IA

Este repositorio está diseñado como un **curso práctico replicable**, incluso para perfiles no programadores:

- 📂 **Guías Didácticas y Skills (`docs/02-skills-guias/`):**
  1. [Skill #01: Gestión Multi-Cuenta Git/GitHub y Entorno Portátil (Windows)](docs/02-skills-guias/01-git-multicuenta-portatil.md)
  2. [Skill #02: Arquitectura Frontend Explicada (De No-Programador a Ingeniero)](docs/02-skills-guias/02-arquitectura-frontend-explicada.md)
  3. [Skill #03: ¿Qué es GitHub Actions (CI/CD) y por qué salva proyectos?](docs/02-skills-guias/03-github-actions-ci-cd.md)
  4. [Guía Narrativa (Parte 1): De Cero Absoluto a tu Primer Proyecto Web Profesional](docs/02-skills-guias/04-guia-principiantes-parte-1-historia.md)
  5. [Guía Narrativa (Parte 2): Diccionario de Ingeniería Traducido a la Vida Real](docs/02-skills-guias/05-guia-principiantes-parte-2-diccionario-empresa.md)
- 📂 **Guía de Uso de la Aplicación (`docs/04-guia-uso/`):**
  - [Cómo arrancar y recorrer la app (MVP 1.1), con pantallazos y solución de problemas](docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md)
- 📂 **Visión y Análisis Funcional (`docs/00-vision-negocio/`):**
  - [Análisis Funcional, Alcance por MVPs y Privacidad Zero-PII](docs/00-vision-negocio/01-analisis-funcional-mvp.md)
- 📂 **Decisiones de Arquitectura (`docs/01-arquitectura-adr/`):**
  - [ADR-000: Registro Vivo del Entorno, Herramientas y Versiones](docs/01-arquitectura-adr/000-entorno-y-versiones.md)
  - [ADR-001: Modernización del Stack frente al BOE (RD 1531/2011)](docs/01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md)
  - [ADR-002: Adopción de OpenAPI 3.1 (Swagger) frente a WSDL/SOAP](docs/01-arquitectura-adr/002-contrato-api-openapi-vs-wsdl.md)
  - [ADR-003: Briefing de arquitectura con IA, publicación en GitHub y evidencia verificable](docs/01-arquitectura-adr/003-briefing-ia-github-evidencia.md)
  - [ADR-004: Capa Academia, contenido del temario oficial y modo Campaña gamificado](docs/01-arquitectura-adr/004-academia-y-campana-gamificada.md)
  - [ADR-005: Backend PHP 8.5 + Docker Compose para MF0492_3 (propuesto)](docs/01-arquitectura-adr/005-backend-php-8.5-docker.md)
- 📂 **Diseño del MVP 1.1 — Fase 0 (`docs/05-diseno-mvp1.1/`):**
  - [Índice, decisiones canónicas y criterios de aceptación](docs/05-diseno-mvp1.1/00-indice-y-decisiones.md)
  - [Contrato `prompt-contract-v1`](docs/05-diseno-mvp1.1/01-contrato-prompt-v1.md) · [`wizard_state_v2`](docs/05-diseno-mvp1.1/02-wizard-state-v2.md) · [claves i18n CA/ES/EN](docs/05-diseno-mvp1.1/03-claves-i18n.md) · [wireframe de pantallas 0–3](docs/05-diseno-mvp1.1/04-wireframe-pantallas.md) · [arnés de evals](docs/05-diseno-mvp1.1/05-arnes-evals.md)
- 📂 **Resultados y verificación del MVP 1.1 (`docs/05-diseno-mvp1.1/resultados/`):**
  - [Auditoría real de UI (2026-12-19)](docs/05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md): método, 66/66, defectos corregidos y límites.
  - [Paquete de ejecución de evals con IA](docs/05-diseno-mvp1.1/resultados/evals/LEEME.md): prompts E1–E5 + variantes y plantilla vacía (pendiente de ejecución real).
- 📂 **Contrato API (`docs/03-api-contract/`):**
  - [Especificación OpenAPI 3.1.0 (`openapi.yaml`)](docs/03-api-contract/openapi.yaml)
- 📂 **Dossier para entrevistadores y reclutadores (`docs/06-empleabilidad/`):**
  - [Índice del dossier](docs/06-empleabilidad/README.md) · [Ficha del proyecto](docs/06-empleabilidad/01-ficha-proyecto-entrevistadores.md) · [Evidencias y competencias](docs/06-empleabilidad/02-evidencias-competencias.md) · [Guion de demo](docs/06-empleabilidad/03-guion-demo-entrevista.md) · [Preguntas y respuestas técnicas](docs/06-empleabilidad/04-preguntas-entrevista-y-respuestas.md)
- 📂 **Reglas de IA y Calidad (`/.ai` y `/tests`):**
  - [Reglas de Contexto para Agentes IA](.ai/agents/CONTEXT_RULES.md) y [Sistema de Diseño WCAG AAA](.ai/skills/ui-design-system.md).
  - Arnés de auditoría automática en `tests/harnesses/run-all.mjs` (`pnpm test`): `audit-frontend.mjs` (25) + `test-core.mjs` (20, casos A1–A14 y núcleo) + `test-academia.mjs` (31, contenido UF1841–UF1843, progreso, laboratorio determinista, vista, i18n y tema arcade AAA). La auditoría real de UI es `tests/harnesses/ui-audit.mjs` (`pnpm audit:ui`, fuera de `pnpm test` porque necesita Chrome + axe-core).

---

## 🛡️ Seguridad y Privacidad por Diseño (OWASP + RGPD/LOPDGDD)

- **Anonimato Radical (Zero-PII):** No se solicitan ni almacenan datos personales identificativos (ni nombre real, DNI, teléfono o email personal). El sistema opera mediante alias y hashes únicos generados localmente. Desde el MVP 1.1, el briefing detecta PII en los campos del encargo y en las notas del registro de IA: bloquea el guardado y `buildPrompt` rechaza el texto con `PromptContractError('PII_DETECTED')`.
- **Seguridad OWASP Top 10:** Prevención contra XSS, CSP estricta (sin estilos ni scripts inline), control de acceso basado en roles (RBAC) y gestión estricta de secretos fuera del repositorio. La app **no pide ni guarda claves de API de IA ni tokens** en `localStorage`: el flujo del MVP 1.1 es copiar/pegar en la IA del alumno.
- **Límites de persistencia:** el estado v2 se guarda solo en el navegador, con tope duro de 20 KB y migración v1→v2 que no borra ni modifica `wizard_state` v1.
- **Aviso Legal (AS-IS):** Proyecto educativo de código abierto sin ánimo de lucro ni garantía comercial de disponibilidad (SLA 0%). Cada usuario es responsable de los enlaces externos que decida compartir voluntariamente.

---

## 🚀 Hoja de Ruta (Desarrollo Iterativo)

- [x] **Sprint 0:** Arquitectura del repositorio, privacidad Zero-PII, reglas de agentes IA y Skill #01 (Git portátil).
- [x] **MVP 1 (MF0491_3 - Entorno Cliente):** Consola web estilo Cloud, generador de identidad anónima, tablero Kanban, checklist OWASP/WCAG y formulario de *Change Request*.
- [x] **MVP 1.1 (Briefing guiado):** diseño de Fase 0 (`docs/05-diseno-mvp1.1/`), núcleo `wizard_state_v2` + motor `prompt-contract-v1`, UI de pantallas 0–3, i18n CA/ES/EN (356 claves), migración v1→v2 y auditoría real de UI (66/66). `pnpm test` en verde (41).
- [x] **Academia (corte MF0491_3):** capa de estudio opcional (ADR-004) con vista mapa/misión/test/ficha oficial, **laboratorio autocorregible determinista** (12 retos en 4 tipos sin ejecutar código del alumnado), progreso local Zero-PII, i18n CA/ES/EN (444 claves), contenido trilingüe de **UF1841, UF1842 y UF1843** (12 misiones, 48 preguntas) y **tema arcade opcional** (`data-theme="arcade"` / `ficha`, contraste AAA y `prefers-reduced-motion`). `pnpm test` en verde (76).
- [ ] **MVP 1.1 — cierre:** ejecutar y registrar las evals con IA real (E1–E5 + E2-MD / E3-EN, umbral 12/14) y obtener la firma final del docente sobre Fase 0 y resultados. Paquete listo en `docs/05-diseno-mvp1.1/resultados/evals/`.
- [ ] **Academia — resto del temario y ampliaciones:** MF0492_3 (UF1844–UF1846 con PHP 8.5), MF0493_3 y MP0391; simulacro de examen, intérprete PHP-lite documentado (fase posterior), validación docente y ampliación de `ui-audit.mjs` a Academia.
- [ ] **MVP 2 (MF0492_3 - Entorno Servidor):** Backend en Arquitectura Hexagonal, BBDD relacional con transacciones ACID, integración con API de GitHub y colas de eventos (RabbitMQ).
- [ ] **MVP 3 (MF0493_3 - Implantación):** Despliegue reproducible en 1 comando con Docker Compose, pipeline CI/CD en GitHub Actions y dossier ejecutivo de ROI.

---

## 🤝 Cómo participar

Este proyecto es libre (Licencia MIT). Si eres compañero de curso, docente o desarrollador y quieres aportar mejoras, guías o casos de prueba, revisa las etiquetas `good first issue` o abre un *Pull Request* siguiendo las reglas definidas en `.ai/agents/CONTEXT_RULES.md`.