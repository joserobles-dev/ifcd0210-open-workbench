# Análisis Funcional, Visión y Alcance (Sprint 0)

## 1. Propósito del Proyecto
**IFCD0210 Open Workbench** es un ecosistema web *Open Source* y simulador de entorno empresarial diseñado para acompañar el Certificado de Profesionalidad *Desarrollo de Aplicaciones con Tecnologías Web* (IFCD0210) en el CIFO Barcelona La Violeta.

Transforma el aprendizaje académico en una experiencia operativa real donde los alumnos actúan como agencias de desarrollo guiadas por asistentes estilo consola cloud, los profesores actúan como clientes/auditores y las empresas evalúan talento mediante evidencias técnicas verificables.

## 2. Actores del Sistema (User Personas)
1. **Alumno / Agencia Simulada:** Ejecuta el ciclo de vida completo (SDLC), documenta arquitectura, gestiona cambios de requisitos y mantiene su aplicación desplegada.
2. **Profesor / Cliente:** Evalúa entregas, reporta incidencias reales (tickets) y solicita cambios de alcance (*Change Requests*).
3. **Recruiter / CTO:** Publica microproyectos/retos técnicos y audita el desempeño real (commits, gestión de errores, vídeo-pitch de *soft skills*) sin procesos de selección tradicionales.

## 3. Marco Legal y Privacidad por Diseño (RGPD / LOPDGDD / APDCAT)
- **Anonimato Radical (Zero-PII):** No se solicitan ni almacenan datos personales identificativos (ni nombre real, DNI, teléfono o email personal). El sistema opera mediante alias y hashes únicos generados localmente.
- **Consentimiento Explícito:** Cualquier enlace externo opcional (LinkedIn, YouTube no listado, GitHub) se publica bajo responsabilidad exclusiva del usuario mediante consentimiento activo.
- **Exención de Garantías (AS-IS):** Plataforma educativa sin ánimo de lucro ni SLA comercial garantizado.

## 4. Gestión del Cambio ("El Cliente Cambia de Opinión")
Toda petición de cambio tras iniciar un Sprint pasa por un formulario de evaluación de impacto (tiempo, alcance, viabilidad técnica) antes de aprobarse, moverse al Backlog o rechazarse técnicamente.

## 5. Hoja de Ruta Iterativa
- **MVP 1 (MF0491_3 - Cliente):** Consola guiada estilo Cloud, identidad anónima local, tablero Kanban, checklist OWASP/Accesibilidad, formulario de *Change Request* y web didáctica Docs-as-Code.
- **MVP 2 (MF0492_3 - Servidor):** Arquitectura Hexagonal, BBDD relacional con transacciones ACID, RBAC, integración real con API de GitHub y colas de eventos (RabbitMQ).
- **MVP 3 (MF0493_3 - Implantación):** Auditoría OWASP Top 10 completa, despliegue reproducible en 1 comando con Docker Compose, CI/CD en GitHub Actions y dossier de ROI.
