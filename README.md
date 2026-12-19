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

## 🚀 Cómo arrancar la aplicación (MVP 1)

> ⚠️ **No abras `src/frontend/index.html` con doble clic.** La aplicación usa módulos ES y `fetch()`, y el navegador los bloquea bajo `file://`. Hay que servirla por HTTP.

Requisitos: **Node.js >= 20** y **pnpm >= 10** (no hay dependencias que instalar).

```powershell
cd ifcd0210-open-workbench
pnpm start
# Abre http://127.0.0.1:3000 en el navegador
```

Si el puerto 3000 está ocupado: `$env:PORT=8080; pnpm start` (PowerShell).

![Pantalla inicial del MVP 1](docs/04-guia-uso/img/01-wizard.png)

📖 **Guía completa con pantallazos, recorrido por los 4 módulos, diagnóstico de errores y alternativas de arranque:** [Cómo arrancar y usar la aplicación](docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md).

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
  - [Cómo arrancar y recorrer la app (MVP 1), con pantallazos y solución de problemas](docs/04-guia-uso/01-como-arrancar-y-usar-la-app.md)
- 📂 **Visión y Análisis Funcional (`docs/00-vision-negocio/`):**
  - [Análisis Funcional, Alcance por MVPs y Privacidad Zero-PII](docs/00-vision-negocio/01-analisis-funcional-mvp.md)
- 📂 **Decisiones de Arquitectura (`docs/01-arquitectura-adr/`):**
  - [ADR-000: Registro Vivo del Entorno, Herramientas y Versiones](docs/01-arquitectura-adr/000-entorno-y-versiones.md)
  - [ADR-001: Modernización del Stack frente al BOE (RD 1531/2011)](docs/01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md)
  - [ADR-002: Adopción de OpenAPI 3.1 (Swagger) frente a WSDL/SOAP](docs/01-arquitectura-adr/002-contrato-api-openapi-vs-wsdl.md)
  - [ADR-003: Briefing de arquitectura con IA, publicación en GitHub y evidencia verificable](docs/01-arquitectura-adr/003-briefing-ia-github-evidencia.md)
- 📂 **Diseño del MVP 1.1 — Fase 0 (`docs/05-diseno-mvp1.1/`):**
  - [Índice, decisiones canónicas y criterios de aceptación](docs/05-diseno-mvp1.1/00-indice-y-decisiones.md)
  - [Contrato `prompt-contract-v1`](docs/05-diseno-mvp1.1/01-contrato-prompt-v1.md) · [`wizard_state_v2`](docs/05-diseno-mvp1.1/02-wizard-state-v2.md) · [claves i18n CA/ES/EN](docs/05-diseno-mvp1.1/03-claves-i18n.md) · [wireframe de pantallas 0–3](docs/05-diseno-mvp1.1/04-wireframe-pantallas.md) · [arnés de evals](docs/05-diseno-mvp1.1/05-arnes-evals.md)
- 📂 **Contrato API (`docs/03-api-contract/`):**
  - [Especificación OpenAPI 3.1.0 (`openapi.yaml`)](docs/03-api-contract/openapi.yaml)
- 📂 **Reglas de IA y Calidad (`/.ai` y `/tests`):**
  - [Reglas de Contexto para Agentes IA](.ai/agents/CONTEXT_RULES.md) y [Sistema de Diseño WCAG AAA](.ai/skills/ui-design-system.md).
  - Arnés de auditoría automática en `tests/harnesses/audit-frontend.mjs` (`pnpm test`).

---

## 🛡️ Seguridad y Privacidad por Diseño (OWASP + RGPD/LOPDGDD)

- **Anonimato Radical (Zero-PII):** No se solicitan ni almacenan datos personales identificativos (ni nombre real, DNI, teléfono o email personal). El sistema opera mediante alias y hashes únicos generados localmente.
- **Seguridad OWASP Top 10:** Prevención contra XSS, políticas CSP, control de acceso basado en roles (RBAC) y gestión estricta de secretos fuera del repositorio.
- **Aviso Legal (AS-IS):** Proyecto educativo de código abierto sin ánimo de lucro ni garantía comercial de disponibilidad (SLA 0%). Cada usuario es responsable de los enlaces externos que decida compartir voluntariamente.

---

## 🚀 Hoja de Ruta (Desarrollo Iterativo)

- [x] **Sprint 0:** Arquitectura del repositorio, privacidad Zero-PII, reglas de agentes IA y Skill #01 (Git portátil).
- [x] **MVP 1 (MF0491_3 - Entorno Cliente):** Consola web estilo Cloud, generador de identidad anónima, tablero Kanban, checklist OWASP/WCAG y formulario de *Change Request*.
- [ ] **MVP 2 (MF0492_3 - Entorno Servidor):** Backend en Arquitectura Hexagonal, BBDD relacional con transacciones ACID, integración con API de GitHub y colas de eventos (RabbitMQ).
- [ ] **MVP 3 (MF0493_3 - Implantación):** Despliegue reproducible en 1 comando con Docker Compose, pipeline CI/CD en GitHub Actions y dossier ejecutivo de ROI.

---

## 🤝 Cómo participar

Este proyecto es libre (Licencia MIT). Si eres compañero de curso, docente o desarrollador y quieres aportar mejoras, guías o casos de prueba, revisa las etiquetas `good first issue` o abre un *Pull Request* siguiendo las reglas definidas en `.ai/agents/CONTEXT_RULES.md`.