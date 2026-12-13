# Skill de Diseño UI/UX: Estética "Tactile Engineering Console" (WCAG AAA)

## Objetivo
Evitar el diseño genérico típico generado por IA (degradados violetas/azules repetitivos, sombras difusas excesivas o tarjetas sin jerarquía) y establecer una identidad visual propia, técnica, editorial y de máxima legibilidad.

## 1. Concepto Visual: Consola de Ingeniería Táctil (Inspiración Suiza + Cloud Console)
- **Personalidad:** Precisión técnica, claridad documental y estructura modular inspirada en consolas cloud (AWS/Vercel/Linear) combinada con diseño tipográfico suizo de alto contraste.
- **Prohibiciones Estrictas:**
  - PROHIBIDO usar degradados morados/azul neón genéricos.
  - PROHIBIDO usar sombras difusas pesadas (`box-shadow` borrosos). En su lugar, usar **bordes nítidos de 1px o 2px** y elevación por cambio sutil de superficie.
  - PROHIBIDO usar colores de texto gris claro sobre fondo blanco que incumplan contraste AAA.

## 2. Sistema de Color (Contraste Certificado WCAG AAA >= 7:1)
- **Modo Claro Editorial (Por defecto):**
  - `--bg-canvas`: `#F8FAFC` (Papel técnico suave, evita fatiga ocular)
  - `--bg-surface`: `#FFFFFF` (Superficie de paneles y formularios)
  - `--bg-surface-alt`: `#F1F5F9` (Cabeceras de tabla y barras laterales)
  - `--text-primary`: `#0F172A` (Contraste > 15:1 sobre blanco — AAA)
  - `--text-secondary`: `#334155` (Contraste > 9:1 sobre blanco — AAA)
  - `--accent-primary`: `#0B4F3F` (Verde Esmeralda Profundo "La Violeta / Ingenieria" — Contraste 9.3:1 con texto blanco)
  - `--accent-hover`: `#06372C`
  - `--border-subtle`: `#CBD5E1`
  - `--border-strong`: `#0F172A` (Para estados activos y foco)
  - `--focus-ring`: `#B45309` (Ámbar oscuro de alto contraste para foco de teclado visible)

## 3. Tipografía y Jerarquía
- **Interfaz y Lectura:** Pila tipográfica nativa del sistema (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`) para carga instantánea (0ms) y legibilidad máxima.
- **Datos Técnicos, Hashes, Commits y Métricas:** Monoespaciada (`"Cascadia Code", "Fira Code", Consolas, monospace`) con `font-variant-numeric: tabular-nums` para alinear cifras y porcentajes.

## 4. Layout y Micro-interacciones
- **Estructura:** Rejilla asimétrica tipo *Workbench* (Barra superior fija de contexto + Navegación lateral izquierda compacta + Área principal de trabajo + Panel derecho de estado/métricas en vivo).
- **Estados:** Transiciones rápidas (`150ms ease-out`), indicadores de estado con icono + texto + color (nunca depender solo del color para cumplir WCAG AAA).
