# ADR-001: Modernización del Stack Tecnológico y Arquitectura frente al BOE (RD 1531/2011)

- **Estado:** Aceptado (backend Node.js parcialmente sustituido por propuesta en ADR-005)
- **Fecha:** 2026-12-11
- **Contexto Académico:** Certificado de Profesionalidad IFCD0210 (*Desarrollo de aplicaciones con tecnologías web*)
- **Nota (2026-12-28):** la parte de backend (Node.js + PostgreSQL + RabbitMQ) se propone sustituirla por **PHP 8.5 + Docker Compose** en [ADR-005](005-backend-php-8.5-docker.md). Mientras ADR-005 siga en estado propuesto, este ADR continúa vigente; el frontend, PostgreSQL, Docker y CI/CD de ADR-001 siguen siendo válidos.

---

## 1. Contexto y Problema
El anexo oficial del certificado **IFCD0210** (BOE núm. 300, de 14 de diciembre de 2011) define competencias técnicas esenciales (arquitectura en capas, programación orientada a objetos, acceso a datos relacionales, servicios distribuidos, verificación y seguridad). Sin embargo, incluye referencias tecnológicas obsoletas en la actualidad (como *applets* de Java en cliente, *Flash*, *frames* HTML o modelos puramente monolíticos sin automatización).

Además, este proyecto exige:
1. **Cero coste de infraestructura** (uso estricto de tecnologías *Open Source* y capas gratuitas).
2. **Replicabilidad didáctica** para alumnos y perfiles no programadores.
3. **Seguridad y Privacidad por Diseño** (OWASP Top 10 y RGPD/LOPDGDD bajo principio Zero-PII).

---

## 2. Decisión Arquitectónica y Mapeo Curricular

Se adopta una **Arquitectura Limpia / Hexagonal (Ports & Adapters)** dividida en tres fases iterativas alineadas con los módulos formativos del certificado:

| Módulo Oficial (BOE 2011) | Competencia Exigida | Tecnología / Estándar Moderno Elegido | Justificación Técnica y Empresarial |
| :--- | :--- | :--- | :--- |
| **MF0491_3**<br>Entorno Cliente | Lenguajes de marcas, guion, multimedia, usabilidad y accesibilidad. | **HTML5 Semántico, CSS3 (Grid/Flexbox, Custom Properties) y JavaScript ES6+ Modular (Vanilla).** | Evita la dependencia prematura de frameworks pesados en el MVP 1, garantizando dominio real del DOM, rendimiento óptimo y cumplimiento estricto de accesibilidad **WCAG 2.1 AA**. |
| **MF0492_3**<br>Entorno Servidor | POO, acceso a datos, transacciones, servicios web distribuidos y RBAC. | **Node.js (TypeScript/ES6) + PostgreSQL + RabbitMQ.** | Permite reutilizar el ecosistema JavaScript en todo el stack. **PostgreSQL** garantiza integridad transaccional (**ACID**) y consultas parametrizadas anti-SQLi. **RabbitMQ** (vía Docker o CloudAMQP Free Tier) materializa los servicios distribuidos y desacoplados exigidos en la UF1846. |
| **MF0493_3**<br>Implantación | Distribución, pruebas, documentación y control de versiones. | **Docker / Docker Compose + GitHub Actions (CI/CD) + Docs-as-Code (Markdown).** | Garantiza que cualquier alumno o profesor levante el entorno completo en 1 comando sin conflictos de sistema operativo, automatizando arneses de prueba (*Test Harnesses*) en cada *Pull Request*. |

---

## 3. Alternativas Descartadas

- **Uso de tecnologías heredadas del BOE (Applets, Flash, PHP monolítico sin capas):** Descartado por inseguridad crítica, falta de soporte en navegadores modernos y nula empleabilidad actual.
- **Uso de Frameworks Frontend complejos desde el día 1 (React/Angular):** Descartado para el MVP 1 porque ocultaría los fundamentos del navegador exigidos en `UF1841/UF1842` y aumentaría la barrera de entrada para compañeros que empiezan desde cero. Se deja abierta su adopción en futuras iteraciones gracias al desacoplamiento de la API REST.
- **Servicios Cloud propietarios de pago (AWS/Azure gestionados):** Descartado para garantizar independencia económica y replicabilidad total en local mediante contenedores Docker gratuitos.

---

## 4. Consecuencias (Positivas y Negativas)

### Positivas
- **Cumplimiento 100% del BOE + Empleabilidad:** El alumno supera todos los criterios de realización oficiales mientras construye un portafolio con estándares de empresa real (SOLID, DRY, OWASP, Docker, CI/CD).
- **Portabilidad Total:** Todo el entorno puede ejecutarse en Windows (aulas del CIFO) o Linux/macOS mediante Docker y Git portátil.

### Negativas / Riesgos Asumidos
- **Curva de aprendizaje inicial más exigente:** Combinar el temario oficial con disciplina de arquitectura, documentación ADR y tests automatizados requiere mayor rigor desde el Sprint 0. Se mitiga mediante guías paso a paso (`/docs/02-skills-guias`) y asistentes de IA controlados (`.ai/`).
