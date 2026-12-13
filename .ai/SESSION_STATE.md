# ESTADO MAESTRO DEL PROYECTO: IFCD0210 Open Workbench

## 1. Identidad del Proyecto y Contexto Académico
- **Nombre del Repositorio:** `ifcd0210-open-workbench` (Licencia MIT, Público).
- **URL GitHub:** `https://github.com`
- **Entorno Local Portátil (Windows):** `D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench`
- **Contexto:** "Doble Curso" en paralelo al Certificado de Profesionalidad Nivel 3 **IFCD0210** (*Desarrollo de aplicaciones con tecnologías web*) en el **CIFO Barcelona La Violeta** (Plaça del Comte de Sert, Barcelona).
  - **MF0491_3 (Programación web entorno cliente):** 15/12/2026 – 15/02/2027 (UF1841 Marcas, UF1842 Guion/Componentes, UF1843 Usabilidad/Accesibilidad).
  - **MF0492_3 (Programación web entorno servidor):** 15/02/2027 – 29/04/2027 (UF1844 Servidor, UF1845 Datos, UF1846 Distribuidas).
  - **MF0493_3 (Implantación aplicaciones web):** 29/04/2027 – 24/05/2027.
- **Objetivo Estratégico:** Superar el currículo oficial (actualizando el BOE de 2011 a estándares modernos de industria) construyendo un producto real con estándares empresariales (SOLID, DRY, Arquitectura Hexagonal, OWASP, WCAG AAA, Docker, CI/CD, ROI) que demuestre empleabilidad real ante profesores con empresa propia, *recruiters* y la dirección del CIFO.

---

## 2. Ecosistema Funcional Completo (Visión del Producto)

### A. Portal del Alumno ("Consola de Ingeniería Estilo AWS" / Agencia Simulada)
Interfaz guiada paso a paso mediante formularios estructurados y *checklists* (accesible incluso para perfiles no programadores) que obliga y enseña a trabajar como una empresa proveedora real:
1. **Fase 0 – Producto, Análisis e IA:** Asistente guiado para estructurar *prompts* de IA, definir Historias de Usuario, casos de uso, diagramas UML/Mermaid y análisis funcional antes de escribir código.
2. **Fase 1 – Desarrollo, Scrum y Equipo:** Tablero Kanban/Scrum integrado. Conexión con API de GitHub para auditar *commits* reales, ramas y evolución del equipo (demostrando autoría real y evolución de versiones *releases*).
3. **Fase 2 – Calidad, Testing y Seguridad:** *Checklists* interactivos obligatorios (OWASP Top 10, WCAG AAA, Responsive) y registro de *Test Harnesses* superados.
4. **Fase 3 – Producción, Monitorización y Soporte:** Panel de estado (*Health Checks* de URLs desplegadas), visor de logs/errores (código y BBDD) y sistema de *releases* ("ya tenemos la última versión, descárgatela").
5. **Gestión del Cambio ("El Cliente Cambia de Opinión"):** Formulario de *Change Request* donde el alumno evalúa peticiones de cambio de profesores/clientes aplicando el triángulo de hierro (impacto en tiempo, alcance y viabilidad técnica) para decidir si entra en el MVP actual, va al *Backlog* o se rechaza técnicamente.

### B. Portal del Profesorado ("Cliente y Auditor")
- Evalúa proyectos mediante métricas objetivas y rúbricas técnicas.
- Actúa como "cliente real" abriendo tickets de incidencias/bugs o solicitando cambios de requisitos a mitad de Sprint.
- Puede recomendar perfiles destacados a empresas colaboradoras.

### C. Portal de Empresas y Recruiters ("Contratación sin Entrevista Tradicional")
- **Retos y Microproyectos:** Empresas o CTOs publican problemas reales para evaluar cómo trabajan los alumnos en un entorno simulado, ahorrándose procesos de selección largos y periodos de prueba a ciegas.
- **Evaluación de Soft Skills:** Integración de vídeo-presentaciones (enlaces a YouTube no listado) donde el alumno explica su perfil, defiende su arquitectura y relata cómo resolvió problemas técnicos o de equipo.
- **Auditoría de Veracidad:** Acceso a métricas verificables (historial real de commits, tiempos de respuesta a tickets, calidad de documentación).

### D. Ecosistema Didáctico Replicable ("El Proyecto que Enseña")
- **Docs-as-Code:** Toda decisión técnica, error resuelto (*Post-Mortem*), principio de ingeniería (SOLID, DRY, Arquitectura Hexagonal, colas RabbitMQ, transacciones ACID) y guía de herramientas se documenta paso a paso en `/docs` para que cualquiera pueda replicar el proyecto y aprender cómo se construyó.

---

## 3. Requisitos Innegociables (Guardrails Técnicos y Legales)
1. **Accesibilidad Máxima (WCAG 2.1 / 2.2 Nivel AAA):** Contraste de color AAA (mínimo 7:1 en texto normal), navegación completa por teclado, foco visible de alto contraste, etiquetas semánticas HTML5 + atributos ARIA rigurosos y lenguaje claro.
2. **Seguridad por Diseño (OWASP Top 10):** Sanitización estricta contra XSS, Content Security Policy (CSP), consultas parametrizadas anti-SQLi, RBAC (Alumno / Profesor / Recruiter), *Rate Limiting* y prohibición absoluta de subir secretos/claves al repositorio.
3. **Privacidad Radical (RGPD / LOPDGDD / APDCAT - Zero-PII):** Cero recogida de datos personales (ni nombre real, DNI, teléfono o email personal). Identidad basada en alias y hashes aleatorios generados localmente. Enlaces externos opcionales (YouTube, LinkedIn, GitHub) bajo responsabilidad exclusiva del usuario mediante consentimiento explícito no premarcado.
4. **Marco Legal Educativo (AS-IS):** Aviso legal claro indicando entorno de aprendizaje sin ánimo de lucro, sin garantía comercial de disponibilidad (SLA 0%) y exención de responsabilidad sobre contenidos de terceros.
5. **Coste Cero:** 100% software libre / Open Source y capas gratuitas.

---

## 4. Hoja de Ruta Iterativa (Control de Alcance)
- **Sprint 0 (Completado):** Estructura de carpetas empresarial, cuenta GitHub aislada por SSH (`github-cifo`), entorno portátil en disco `D:` con protocolo *Zero-Trace* (`D:\.ssh_portable`), `README.md`, `01-analisis-funcional-mvp.md`, `ADR-001`, `Skill #01` y `CONTEXT_RULES.md`.
- **MVP 1 (MF0491_3 – Cliente):** Interfaz completa de Consola estilo Cloud en HTML5/CSS3/JS Vanilla modular (WCAG AAA + anti-XSS), generador de identidad anónima (`LocalStorage`), *Wizard* paso a paso, tablero Kanban, checklist OWASP/WCAG y formulario de *Change Request*.
- **MVP 2 (MF0492_3 – Servidor):** Backend en Arquitectura Hexagonal (Node.js/TS), PostgreSQL con transacciones ACID, RBAC, integración real con API de GitHub y colas de eventos gratuitas (RabbitMQ).
- **MVP 3 (MF0493_3 – Implantación):** Auditoría OWASP Top 10, despliegue reproducible en 1 comando con `docker-compose`, CI/CD con GitHub Actions (*Test Harnesses*) y dossier ejecutivo de ROI y viabilidad para presentar al CIFO.

---

## 5. Instrucción para Reanudar la Próxima Sesión
Al iniciar la nueva conversación, pega este documento completo y dime:
1. Actualiza `.ai/agents/CONTEXT_RULES.md` y `docs/01-arquitectura-adr/001-arquitectura-y-stack-tecnologico.md` para incluir explícitamente el estándar **WCAG 2.1/2.2 Nivel AAA**.
2. Genera la arquitectura de archivos y el primer código funcional del **MVP 1 en `src/frontend/`**.

---

6. **Cobertura Integral del Currículo BOE (IFCD0210):** Todos los contenidos oficiales (incluyendo XML/XSD, hojas de estilo `@media print`, validación W3C, POO, transacciones ACID, servicios distribuidos y juegos de pruebas) deben estar presentes en el código o en la documentación didáctica `/docs`.
7. **Internacionalización Nativa (i18n):** Interfaz y documentación trilingüe con **Catalán (`ca`) como idioma principal por defecto**, más **Castellano (`es`)** e **Inglés (`en`)**, actualizando dinámicamente el atributo `lang` del DOM para lectores de pantalla.

---

### E. Motor de Filtrado y Búsqueda ATS Basado en Evidencias (Bidireccional)
- **Para Recruiters/CTOs:** Buscador facetado sobre perfiles anónimos (`Zero-PII`) filtrando por *hard skills* verificadas en GitHub, métricas de ingeniería (tests, ADRs, resolución de *Change Requests*), idioma del vídeo-pitch (`ca`/`es`/`en`) y exportación estándar XML/JSON.
- **Para Alumnos:** Simulador de *ATS Match Score* frente a retos/ofertas que indica qué evidencias técnicas le faltan al alumno para maximizar su visibilidad ante empleadores.
