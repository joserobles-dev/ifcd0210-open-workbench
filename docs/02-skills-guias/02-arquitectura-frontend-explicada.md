# Skill #02: Arquitectura Frontend Explicada (De No-Programador a Ingeniero)

## ¿Para qué sirve esto en la vida real?
Cuando alguien empieza a hacer páginas web, suele meter todo el código (estructura, colores y lógica) dentro de un único archivo gigante. Eso funciona el primer día, pero cuando el cliente pide cambios o entra otra persona a ayudar, tocar una línea rompe tres cosas distintas.

En **IFCD0210 Open Workbench** dividimos el código en departamentos independientes (**Separación de Responsabilidades / Principio SOLID**) para que cualquier diseñador gráfico o principiante entienda dónde está cada pieza sin miedo a romper el resto.

---

## 1. La Analogía de la Oficina Técnica (`src/frontend/`)

1. **`index.html` (Los Cimientos y Paredes):**
   - Define la estructura semántica (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`) para que tanto navegadores como lectores de pantalla para personas ciegas (**WCAG 2.2 AAA**) entiendan el contenido.
   - Incluye la cabecera de seguridad **CSP** (*Content Security Policy*) que bloquea código malicioso externo.

2. **`css/` (Diseño Visual e Impresión):**
   - `tokens.css`: La paleta de colores y tamaños. Todos los colores están calculados para tener un contraste mínimo de **7:1 (WCAG AAA)** y foco de teclado visible.
   - `layout.css`: Coloca las zonas en pantalla usando **CSS Grid** y **Flexbox** (*Responsive Mobile-First*).
   - `components.css`: Da forma a tarjetas, formularios, desplegables de ayuda (`<details>`) y al tablero Kanban.
   - `print.css`: Hoja de estilos **`@media print`** (requisito del BOE UF1841). Al pulsar imprimir (`Ctrl + P`), oculta menús y botones para generar un informe limpio en papel o PDF.

3. **`i18n/` (Departamento de Traducción):**
   - Archivos `ca.json` (Català por defecto), `es.json` (Castellano) y `en.json` (English). Al separar los textos del código, la web cambia de idioma al instante sin recargar y actualiza `<html lang="...">`.

---

## 2. El Cerebro en JavaScript (`src/frontend/js/`)

### A. Servicios Centrales (`core/`)
- **`sanitizer.js` (Guardia de Seguridad OWASP):** Limpia cualquier texto que escriba el usuario antes de mostrarlo en pantalla, evitando ataques de inyección de código (**XSS**).
- **`storage.js` (Archivador Universal):** Guarda y lee datos en el navegador (`localStorage`). Está diseñado como un enchufe modular: en el **MVP 2** conectaremos aquí la base de datos real sin tener que reescribir las pantallas.
- **`i18n-engine.js` (Motor de Idiomas):** Lee los diccionarios JSON y traduce toda la interfaz dinámicamente.

### B. Módulos de Trabajo (`modules/`)
- **`identity.js` (Identidad Zero-PII):** Crea tu alias anónimo (`dev-violeta-XXXX#hash`) sin pedirte ningún dato personal, cumpliendo el **RGPD/LOPDGDD**.
- **`cloud-wizard.js` (Módulo 01):** Genera el *Prompt* estructurado para la IA y calcula en vivo tu nota de calidad **OWASP + WCAG AAA**.
- **`scrum-kanban.js` (Módulo 02):** Tablero visual de 4 columnas (*Pendiente, En curso, Revisión, Hecho*) y registro de *Releases* oficiales.
- **`change-request.js` (Módulo 03):** Simulador del *Triángulo de Hierro* para negociar cambios de alcance con el cliente y exportar el acuerdo en **XML UTF-8**.
- **`ats-radar.js` (Módulo 04):** Buscador facetado de talento anónimo y termómetro en tiempo real de tu *Match Score* frente a empresas.
