# ADR-002: Adopción de OpenAPI 3.1 (Swagger) y REST frente a WSDL/SOAP

- **Estado:** Aceptado
- **Fecha:** 2026-12-13
- **Contexto Académico:** Certificado IFCD0210 – MF0492_3 / UF1846 (*Desarrollo de aplicaciones web distribuidas*)

---

## 1. Contexto y Problema
El currículo oficial del certificado **IFCD0210** (BOE, 2011) menciona expresamente en la unidad formativa UF1846 el uso de **WSDL** (*Web Services Description Language*) y **SOAP** como tecnologías de definición e intercambio para servicios web distribuidos.

Para **IFCD0210 Open Workbench**, necesitamos definir un contrato claro entre la capa cliente (`src/frontend/`, MVP 1) y la futura capa servidora (`src/backend/`, MVP 2) que permita:
1. Desarrollar el Frontend de forma desacoplada usando datos simulados que respeten exactamente la estructura real del servidor.
2. Servir como barrera de control (*Guardrail*) para agentes de IA, impidiendo que inventen rutas o estructuras de datos inconsistentes.
3. Ofrecer documentación interactiva gratuita para alumnos, profesores y *recruiters*.

---

## 2. Decisión
Se adopta el enfoque **API Contract-First** utilizando la especificación **OpenAPI 3.1.0 (Swagger)** sobre arquitectura **REST / JSON** (`docs/03-api-contract/openapi.yaml`), complementado con exportación opcional en **XML/XSD** para cubrir los criterios de marcado estructurado del BOE.

---

## 3. Comparativa Técnica y Justificación

| Criterio | WSDL / SOAP (BOE 2011) | OpenAPI 3.1 / REST (Decisión) |
| :--- | :--- | :--- |
| **Legibilidad y Mantenimiento** | XML altamente verboso y rígido, difícil de mantener manualmente. | YAML/JSON limpio, legible por humanos y fácilmente interpretable por LLMs/Agentes. |
| **Rendimiento en Cliente** | Sobrecarga elevada en red y parseo complejo en navegadores. | Ligero, nativo en JavaScript (`fetch` + `JSON`) y óptimo para dispositivos móviles. |
| **Documentación y Pruebas** | Requiere herramientas externas pesadas (ej. SoapUI). | Permite generar consolas interactivas en navegador mediante **Swagger UI** (Open Source). |
| **Empleabilidad Actual** | Restringido a sistemas heredados (*legacy*) en banca o administración antigua. | Estándar de facto en el desarrollo web moderno, microservicios e integraciones cloud. |

---

## 4. Consecuencias
- **Positivas:** El MVP 1 (Entorno Cliente) puede desarrollarse y validarse desde hoy mismo contra un contrato formal. En el MVP 2 (Entorno Servidor), Swagger UI se desplegará en `/api-docs` sin esfuerzo adicional.
- **Didácticas:** Se incluye en `/docs/02-skills-guias/` una comparativa visual entre XML/SOAP/WSDL y JSON/REST/OpenAPI para asegurar la comprensión completa del temario oficial.