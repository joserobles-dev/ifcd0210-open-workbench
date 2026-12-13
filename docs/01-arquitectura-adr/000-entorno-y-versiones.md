# ADR-000: Registro Vivo del Entorno de Desarrollo, Herramientas y Versiones

- **Estado:** Activo (Documento Vivo)
- **Última actualización:** 2026-12-13
- **Propósito:** Garantizar la reproducibilidad exacta del entorno (Developer Experience) y documentar la evolución tecnológica del proyecto.

---

## 1. Sistema Base y Herramientas CLI

| Herramienta | Versión / Estándar | Rol en el Proyecto |
| :--- | :--- | :--- |
| **Sistema Operativo** | Windows 10/11 (Entorno portátil en unidad externa) | Estación de trabajo local y compatible con aulas del CIFO. |
| **Git** | `>= 2.45` (Configuración multi-cuenta SSH + `includeIf`) | Control de versiones distribuido y flujo *Conventional Commits*. |
| **PowerShell / Git Bash** | `7.x` / `2.x` | Automatización de scripts y protocolo *Zero-Trace* en equipos compartidos. |
| **Node.js (LTS)** | `>= 20.x` *(Preparado para MVP 1.5 / MVP 2)* | Ejecución de *Test Harnesses*, linters y futuro backend/React. |
| **Docker & Compose** | `>= 26.x` *(Preparado para MVP 2 / MVP 3)* | Contenerización reproducible en 1 comando (App + PostgreSQL + RabbitMQ). |
|**npm install -g pnpm / pnpm -v**|registrando el uso de pnpm como gestor de paquetes seguro frente a ataques de cadena de suministro (OWASP A08).|
---

## 2. Editor y Extensiones Estandarizadas (`.vscode/extensions.json`)
Todas las extensiones utilizadas son gratuitas y se configuran automáticamente al abrir el proyecto en **Visual Studio Code**:

1. **Live Server (`ritwickdey.LiveServer`):** Servidor local de desarrollo con recarga en vivo para el MVP 1.
2. **Prettier (`esbenp.prettier-vscode`):** Formateo automático y consistente de HTML, CSS, JS, JSON y YAML.
3. **ESLint (`dbaeumer.vscode-eslint`):** Análisis estático de código JavaScript para evitar errores y malas prácticas.
4. **OpenAPI / Swagger Editor (`42Crunch.vscode-openapi`):** Validación sintáctica y previsualización interactiva de `docs/03-api-contract/openapi.yaml`.
5. **axe Accessibility Linter (`deque-systems.vscode-axe-linter`):** Auditoría en tiempo real de accesibilidad **WCAG 2.1 / 2.2** mientras escribimos HTML.
6. **Markdown Mermaid (`bierner.markdown-mermaid`):** Renderizado de diagramas UML y arquitectura directamente en la documentación.

---

## 3. Flujo de Ingeniería Asistida por IA (AI-Native SDLC)
- **Reglas de Contexto:** Definidas en `.ai/agents/CONTEXT_RULES.md` (SOLID, DRY, OWASP Top 10, WCAG AAA, Zero-PII).
- **Trazabilidad:** Ningún código generado por IA se integra sin superar los arneses de validación (`tests/harnesses/`) y la revisión humana del contrato OpenAPI.

---

## 4. Hoja de Ruta de Evolución Tecnológica (Post-Módulos)
- **v0.1.0 (MVP 1 – MF0491_3):** HTML5 Semántico + CSS3 + JavaScript ES6+ Modular (Vanilla).
- **v0.2.0 (V1.5 – Modernización Cliente):** Migración de la capa UI a **React.js + TypeScript** y empaquetado **PWA / Móvil** respetando el mismo contrato OpenAPI.
- **v0.3.0 (MVP 2 – MF0492_3):** Servidor con Arquitectura Hexagonal + PostgreSQL (ACID) + RabbitMQ + Swagger UI.
- **v0.4.0 (V2.5 – Framework Empresarial):** Implementación paralela/migración en **Laravel / Symfony** (PHP moderno) o **NestJS**.
