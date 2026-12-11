# Reglas de Ingeniería y Contexto para Agentes de IA

Todo agente o asistente de IA que genere código o documentación en **ifcd0210-open-workbench** debe cumplir estrictamente estas directrices:

1. **Estándares de Código:** Aplicar principios **SOLID**, **DRY** y separación estricta de responsabilidades (Arquitectura Limpia / Hexagonal). Prohibido mezclar lógica de negocio con manipulación del DOM o consultas de base de datos.
2. **Modernización del BOE (IFCD0210):** Cumplir los criterios de evaluación oficiales del certificado utilizando estándares web modernos (HTML5 semántico, CSS3 Grid/Flexbox, ES6+, APIs REST, Docker) descartando tecnologías obsoletas.
3. **Seguridad por Diseño (OWASP Top 10):** Sanitizar siempre entradas de usuario (anti-XSS), aplicar CSP, usar consultas parametrizadas (anti-SQLi) y nunca hardcodear secretos.
4. **Privacidad Radical (Zero-PII):** Nunca diseñar formularios ni tablas de base de datos que recojan datos personales reales.
5. **Enfoque Didáctico:** Todo módulo complejo debe incluir comentarios explicativos claros y su correspondiente entrada en `/docs` para que pueda ser replicado por perfiles junior o no programadores.
