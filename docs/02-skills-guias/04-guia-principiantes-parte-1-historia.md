# Guía Narrativa (Parte 1): De Cero Absoluto a tu Primer Proyecto Web Profesional

## Prólogo: El miedo a la pantalla en blanco
Imagina que eres diseñador gráfico, administrativo o simplemente alguien con curiosidad que quiere aprender a crear aplicaciones web profesionales. Te apuntas a un curso oficial (el certificado **IFCD0210**), abres el ordenador y te enfrentas a una montaña de siglas incomprensibles: *Git, SSH, SOLID, OWASP, OpenAPI, CI/CD...*

La mayoría de tutoriales empiezan diciéndote: *"Escribe `<html>` y haz un botón"*. **Ese es el primer error.** En una empresa real, nadie empieza poniendo ladrillos sin planos, sin casco de seguridad y sin saber quién va a vivir en la casa.

Esta es la historia paso a paso de cómo construimos **IFCD0210 Open Workbench** desde cero, y cómo puedes usar esta misma aplicación como tu mapa de aprendizaje.

---

## Acto I: Preparar el Taller antes de Tocar Madera (Sprint 0)
Antes de escribir una sola línea de código web, hicimos tres cosas que separan a un aficionado de un profesional:

1. **Aislar nuestra identidad profesional (Git y SSH):**
   - Creamos una cuenta de trabajo limpia y configuramos llaves criptográficas (**SSH**) en un disco duro portátil. Así podemos trabajar en casa o en los ordenadores compartidos del aula del CIFO sin dejar contraseñas guardadas ni mezclar proyectos personales.
2. **Definir las reglas del juego (Análisis Funcional y Privacidad Zero-PII):**
   - Decidimos que nuestra aplicación conectaría a **Alumnos** (que simulan ser agencias de desarrollo), **Profesores** (que actúan como clientes exigentes) y **Empresas** (que buscan talento real).
   - Para cumplir las leyes europeas de protección de datos (**RGPD / LOPDGDD**) sin complicarnos con trámites legales, aplicamos el **Anonimato Radical (Zero-PII)**: la web no pide nombres reales, ni DNI, ni correos personales. Te asigna un alias aleatorio (ej. `dev-violeta-6050`) nada más entrar.
3. **Firmar los planos antes de construir (Contract-First con OpenAPI):**
   - Escribimos un archivo (`openapi.yaml`) que define exactamente qué datos viajarán por la aplicación. Así, la parte visual (Frontend) y el futuro servidor (Backend) sabrán exactamente cómo hablarse sin malentendidos.

---

## Acto II: Tu Primer Paseo por la Aplicación (Manual de Uso Paso a Paso)
Si abres `src/frontend/index.html` (usando *Live Server* en VS Code), entrarás en la **Consola de Ingeniería**. No necesitas saber programar para usarla; está diseñada para guiarte de la mano:

### 1. La Barra Superior y el Panel Derecho (Tu Cabina de Control)
- **Selector de Rol:** Puedes cambiar tu sombrero entre *Alumnado*, *Profesorado* o *Recruiter* para ver cómo piensa cada actor.
- **Selector de Idioma (`Català` / `Castellano` / `English`):** Al cambiarlo, toda la interfaz y los textos generados cambian al instante sin recargar la página.
- **Panel Derecho (Telemetría):** Aquí ves tu **Alias Anónimo** generado automáticamente y dos medidores que garantizan que la web es accesible (**WCAG 2.2 AAA**) y segura (**OWASP**).

### 2. Pantalla 01: La Consola Guiada (Wizard)
- **¿Qué haces aquí?** Escribes el nombre de tu proyecto y qué problema resuelve en lenguaje normal. Al pulsar **Generar Prompt Mestre IA**, la app redacta por ti una orden técnica perfecta para dársela a una Inteligencia Artificial sin que haga chapuzas.
- **El Checklist en Vivo:** Debajo tienes 5 casillas de control. Si no sabes qué significa alguna, pulsas en **"¿Qué significa esto y cómo lo compruebo?"** y se abre una explicación sencilla. Al ir marcándolas, verás subir tu porcentaje de calidad en tiempo real.

### 3. Pantalla 02: El Tablero Scrum Kanban y Releases
- **¿Qué haces aquí?** En lugar de intentar hacerlo todo el último día, divides tu trabajo en tarjetas pequeñas y las mueves con botones accesibles desde *Pendiente* $\rightarrow$ *En curso* $\rightarrow$ *Revisión* $\rightarrow$ *Hecho*.
- **Publicar Releases:** Cuando terminas un bloque importante, rellenas el formulario inferior para publicar una versión oficial (ej. `v0.1.0-mvp1`), dejando rastro de tu constancia.

### 4. Pantalla 03: El Escudo contra Cambios de Cliente (Change Requests)
- **¿Qué haces aquí?** Cuando un profesor o cliente te pide un cambio a mitad de semana, lo registras aquí, calculas cuántas horas cuesta y decides qué tarea sacas del Sprint actual para no trabajar gratis. Además, puedes pulsar **Exportar XML** para descargar un documento formal con el acuerdo.

### 5. Pantalla 04: El Radar ATS (Tu Escaparate sin Humo)
- **¿Qué haces aquí?** Ves tu **ATS Match Score**, una nota automática que suma tu checklist de seguridad del Módulo 01 y tu gestión de cambios del Módulo 03. Debajo tienes el buscador que usan las empresas para filtrar candidatos anónimos por hechos demostrados y ver sus vídeo-presentaciones.
