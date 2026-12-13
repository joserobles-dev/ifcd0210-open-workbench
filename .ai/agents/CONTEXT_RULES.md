# Reglas de Ingeniería y Contexto para Agentes de IA

Todo agente o asistente de IA que genere código o documentación en **ifcd0210-open-workbench** debe cumplir estrictamente estas directrices:

1. **Estándares de Código:** Aplicar principios **SOLID**, **DRY** y separación estricta de responsabilidades (Arquitectura Limpia / Hexagonal). Prohibido mezclar lógica de negocio con manipulación del DOM o consultas de base de datos.
2. **Diseño Visual y Sistema UI:** Seguir obligatoriamente las directrices estéticas de `.ai/skills/ui-design-system.md`. Prohibido generar interfaces genéricas con degradados estándar.
3. **Accesibilidad Máxima (WCAG 2.2 Nivel AAA):** Contraste mínimo de **7:1** en texto normal, navegación 100% operable por teclado, foco visible de alto contraste, semántica HTML5 estricta y atributos ARIA rigurosos.
4. **Internacionalización Nativa (i18n):** Soportar **Catalán (`ca`)** como idioma principal por defecto, **Castellano (`es`)** e **Inglés (`en`)**, actualizando dinámicamente `<html lang="">`.
5. **Seguridad por Diseño (OWASP Top 10):** Sanitizar siempre entradas de usuario (anti-XSS), aplicar CSP, usar consultas parametrizadas (anti-SQLi) y nunca hardcodear secretos.
6. **Privacidad Radical (Zero-PII):** Nunca diseñar formularios ni tablas de base de datos que recojan datos personales reales.
7. **Cobertura Curricular BOE (IFCD0210):** Asegurar la presencia de estándares exigidos (XML/XSD, `@media print`, validación W3C, POO, transacciones ACID, servicios distribuidos y juegos de pruebas).
8. **Filosofía Pedagógica ("De No-Programador a Ingeniero"):** Toda pantalla y componente debe ser autoexplicativo para perfiles no técnicos (ej. diseñadores gráficos). Queda prohibido mostrar siglas técnicas aisladas (OWASP, WCAG, XSS, ACID) sin un bloque introductorio *"¿Para qué sirve esto en la vida real?"* y desplegables nativos (`<details>`) que expliquen qué riesgo evita y cómo verificarlo paso a paso.
