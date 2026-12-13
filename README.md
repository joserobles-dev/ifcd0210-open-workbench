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

## 🧭 Metodología "Docs-as-Code" e Ingeniería Asistida por IA

Este repositorio está diseñado como un **curso práctico replicable**, incluso para perfiles no programadores:

- 📂 **`docs/00-vision-negocio/`**: Análisis funcional, *User Personas*, alcance por MVPs y gestión del cambio.
- 📂 **`docs/01-arquitectura-adr/`**: *Architecture Decision Records* (justificación técnica de cada decisión frente al temario clásico) y diagramas UML.
- 📂 **`docs/02-skills-guias/`**: Guías paso a paso replicables (ej. [Skill #01: Git Multi-Cuenta y Entorno Portátil](docs/02-skills-guias/01-git-multicuenta-portatil.md)).
- 📂 **`.ai/`**: Reglas de contexto (`CONTEXT_RULES.md`), roles de agentes y *skills* para desarrollo asistido por IA bajo control estricto.
- 📂 **`src/`**: Código fuente desacoplado aplicando principios **SOLID**, **DRY** y Arquitectura Limpia.
- 📂 **`tests/harnesses/`**: Arneses de validación automática de calidad, accesibilidad y seguridad.

---

## 🛡️ Seguridad y Privacidad por Diseño (OWASP + RGPD/LOPDGDD)

- **Anonimato Radical (Zero-PII):** No se solicitan ni almacenan datos personales identificativos (ni nombre real, DNI, teléfono o email personal). El sistema opera mediante alias y hashes únicos generados localmente.
- **Seguridad OWASP Top 10:** Prevención contra XSS, políticas CSP, control de acceso basado en roles (RBAC) y gestión estricta de secretos fuera del repositorio.
- **Aviso Legal (AS-IS):** Proyecto educativo de código abierto sin ánimo de lucro ni garantía comercial de disponibilidad (SLA 0%). Cada usuario es responsable de los enlaces externos que decida compartir voluntariamente.

---

## 🚀 Hoja de Ruta (Desarrollo Iterativo)

- [x] **Sprint 0:** Arquitectura del repositorio, privacidad Zero-PII, reglas de agentes IA y Skill #01 (Git portátil).
- [ ] **MVP 1 (MF0491_3 - Entorno Cliente):** Consola web estilo Cloud, generador de identidad anónima, tablero Kanban, checklist OWASP/WCAG y formulario de *Change Request*.
- [ ] **MVP 2 (MF0492_3 - Entorno Servidor):** Backend en Arquitectura Hexagonal, BBDD relacional con transacciones ACID, integración con API de GitHub y colas de eventos (RabbitMQ).
- [ ] **MVP 3 (MF0493_3 - Implantación):** Despliegue reproducible en 1 comando con Docker Compose, pipeline CI/CD en GitHub Actions y dossier ejecutivo de ROI.

---

## 🤝 Cómo participar

Este proyecto es libre (Licencia MIT). Si eres compañero de curso, docente o desarrollador y quieres aportar mejoras, guías o casos de prueba, revisa las etiquetas `good first issue` o abre un *Pull Request* siguiendo las reglas definidas en `.ai/agents/CONTEXT_RULES.md`.