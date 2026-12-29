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
- **Modo Arcade Opcional (Tema oscuro, `data-theme="arcade"`):**
  - `--bg-canvas`: `#0D1117` · `--bg-surface`: `#161B22` · `--bg-surface-alt`: `#21262D` · `--bg-code`: `#0B1220`
  - `--text-primary`: `#E6EDF3` (16.02:1 sobre canvas, 14.64:1 sobre superficie, 12.88:1 sobre surface-alt)
  - `--text-secondary`: `#CBD5E1` (11.65:1 sobre superficie, 10.25:1 sobre surface-alt) · `--text-muted`: `#B1BAC4` (7.75:1 mínimo sobre surface-alt) · `--text-inverse`: `#0D1117`
  - `--accent-primary`: `#38BDF8` (8.07:1 sobre superficie, 7.59:1 sobre `--accent-tint` `#0B2233`) · `--accent-hover`: `#7DD3FC` (11.35:1 con texto inverso) · `--accent-tint`: `#0B2233`
  - Estados: ok `#4ADE80` sobre `#0D2115` (9.68:1) · warn `#F59E0B` sobre `#1F1703` (8.27:1) · err `#FCA5A5` sobre `#2A1012` (9.37:1)
  - `--focus-ring`: `#FBBF24` (10.36:1 sobre superficie) · `--border-subtle`: `#6E7681` · `--border-strong`: `#C9D1D9`
  - **Prohibido `#8B949E` para texto normal** (contraste insuficiente). Sin fuentes externas, degradados neón ni sombras difusas.
  - Superficies sobrias (`data-theme="ficha"`) y la impresión (`print.css`) usan siempre los tokens claros editoriales; `prefers-reduced-motion` se respeta de forma global.

## 3. Tipografía y Jerarquía
- **Interfaz y Lectura:** Pila tipográfica nativa del sistema (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`) para carga instantánea (0ms) y legibilidad máxima.
- **Datos Técnicos, Hashes, Commits y Métricas:** Monoespaciada (`"Cascadia Code", "Fira Code", Consolas, monospace`) con `font-variant-numeric: tabular-nums` para alinear cifras y porcentajes.

## 4. Layout y Micro-interacciones
- **Estructura:** Rejilla asimétrica tipo *Workbench* (Barra superior fija de contexto + Navegación lateral izquierda compacta + Área principal de trabajo + Panel derecho de estado/métricas en vivo).
- **Estados:** Transiciones rápidas (`150ms ease-out`), indicadores de estado con icono + texto + color (nunca depender solo del color para cumplir WCAG AAA).
