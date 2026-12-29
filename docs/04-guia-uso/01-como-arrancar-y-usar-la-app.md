# Guía de uso: cómo arrancar y recorrer la aplicación (MVP 1.1 + Academia)

- **Estado:** MVP 1.1 + capa Academia (ADR-004) — solo frontend (HTML5 + CSS3 + JavaScript ES6 modular).
- **Última actualización:** 2026-12-29.
- **Para quién es esta guía:** alumnado, profesorado y cualquier persona que clone el repositorio y quiera ver la aplicación funcionando hoy, sin backend ni base de datos.

![Pantalla inicial del briefing (MVP 1.1)](img/01-wizard.png)

---

## 1. Qué es esta aplicación (y qué no es todavía)

| ✅ Ya funciona | ⏳ Todavía no existe |
| :--- | :--- |
| Interfaz web completa en 3 idiomas (CA / ES / EN), con 444 claves por idioma sincronizadas, y selector de tema Clásico / Arcade. | Servidor propio, API o base de datos. |
| Identidad anónima Zero-PII generada en el navegador. | Registro, login o autenticación real. |
| **Módulo 01 — Briefing profesional:** recorrido guiado en 4 pantallas (0–3) que produce un encargo para IA con el contrato `prompt-contract-v1` (12 bloques, 4 fases, XML o Markdown, en el idioma de la interfaz). | Llamadas reales a una IA (el encargo se copia y se pega en la IA que elija el alumno; la app no pide ni guarda claves de API). |
| Vista previa del encargo, **copiar**, **descargar `.md`**, **guardar en el dossier** del navegador y **registro de uso de la IA** (resultado y nota). | Proveedor de IA o adaptador real (planificado para el MVP 2). |
| Detección de PII al validar y al guardar, tope de 20 KB y migración automática `wizard_state` v1 → v2 sin tocar la v1. | Sincronización con GitHub (commits, issues, PRs). |
| Módulos heredados del MVP 1: tablero Kanban (02), *Change Requests* con exportación XML (03) y Radar ATS con datos de demostración (04). | Envío de los XML a un servidor o correo. |
| **Módulo 05 — Academia:** mapa de campaña, UF1841, UF1842 y UF1843 con 12 misiones y 48 preguntas en CA/ES/EN, test autocorregible, **laboratorio autocorregible determinista** (12 retos repartidos entre ordenar bloques, completar huecos, predecir salida y revisar código), insignias, ficha oficial imprimible, progreso local Zero-PII y tema arcade opcional con contraste AAA. | Resto de UF (MF0492_3, MF0493_3, MP0391), intérprete PHP-lite (fase posterior) y simulacro de examen. |
| Persistencia local con `localStorage`. | Bolsa de empleo real o candidatos reales. |
| Auditoría automática (`pnpm test`, 76 pruebas) y auditoría real de UI en Chrome headless (`pnpm audit:ui`, 66/66). | Datos compartidos entre dispositivos o usuarios. |

Todo lo que hagas se guarda **solo en tu navegador**. No se envía nada a Internet y no se recogen datos personales.

> **Alcance del MVP 1.1 + Academia:** el eje del MVP 1.1 es el briefing guiado (Módulo 01, pantallas 0–3), y desde el corte 2026-12-28 se añade la capa opcional **Academia** (Módulo 05, ADR-004) como apoyo de estudio. Los módulos 02, 03 y 04 son los heredados del MVP 1 y siguen funcionando, pero quedan fuera del nuevo flujo; en particular, el Radar ATS todavía no lee `wizard_state_v2` (ver §6.5).

---

## 2. Por qué no arranca al hacer doble clic en `index.html`

Este es el motivo más habitual del síntoma *"se ve la cabecera, pero al pulsar las opciones no cambia la pantalla"*.

El archivo `src/frontend/index.html` carga JavaScript como módulo:

```html
<script type="module" src="js/app.js"></script>
```

Los navegadores **prohíben cargar módulos ES y hacer `fetch()` cuando la página se abre con el protocolo `file://`** (por seguridad, el origen es `null`). El resultado es:

- La estructura HTML y los CSS sí se ven.
- El contenedor dinámico `#workspace-view-container` queda vacío.
- El alias del inspector se queda en `dev-violeta-0000#init`.
- Los botones del menú lateral no hacen nada porque `app.js` nunca llegó a ejecutarse.

Así se ve exactamente el fallo (fíjate en el hueco vacío central y en el alias `#init`):

![Error al abrir index.html con doble clic](img/06-file-protocol-error.png)

Y este es el error que aparece en la consola del navegador (F12 → *Console*):

```text
Access to script at 'file:///.../src/frontend/js/app.js' from origin 'null'
has been blocked by CORS policy: Cross origin requests are only supported for
protocol schemes: ... http, https ...
Failed to load resource: net::ERR_FAILED
```

> **Regla de oro:** la aplicación debe abrirse siempre con una URL `http://localhost:...` o `http://127.0.0.1:...`, nunca con `file:///...`.

---

## 3. Requisitos

| Herramienta | Versión mínima | Cómo comprobarlo |
| :--- | :--- | :--- |
| **Node.js** | 20 (recomendado 24) | `node -v` |
| **pnpm** | 10 (opcional, también vale `npm`) | `pnpm -v` |
| **Navegador** | Chrome, Edge, Firefox o Safari actuales | — |

Si no tienes `pnpm`, instálalo con una de estas opciones:

```powershell
npm install -g pnpm
# o, si usas Corepack:
corepack enable
```

> No hace falta ejecutar `pnpm install`: el MVP 1.1 no tiene dependencias externas. El servidor local incluido usa solo módulos nativos de Node.js. Para la auditoría opcional de UI (`pnpm audit:ui`) sí necesitas Chrome y `axe.min.js`, que se descarga aparte (ver §7).

---

## 4. Arranque recomendado (3 pasos)

### Paso 1 — Abre una terminal en la raíz del proyecto

```powershell
cd D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench
```

### Paso 2 — Arranca el servidor local

```powershell
pnpm start
```

Verás algo así:

```text
🛠️  IFCD0210 Open Workbench (MVP 1.1 - solo frontend)
   Servidor local: http://127.0.0.1:3000
   Pulsa Ctrl+C para detenerlo.
```

### Paso 3 — Abre la URL en el navegador

```text
http://127.0.0.1:3000
```

Deja la terminal abierta mientras uses la aplicación. Para detener el servidor, pulsa `Ctrl+C`.

> Si el puerto 3000 está ocupado, usa otro:
>
> ```powershell
> $env:PORT=8080; pnpm start
> ```
>
> y abre `http://127.0.0.1:8080`.

---

## 5. Alternativas para servir la carpeta

Cualquier servidor estático sirve, siempre que apunte a **`src/frontend`** (no a la raíz del repositorio):

```powershell
# Opción A: servidor incluido en el proyecto (sin instalar nada)
pnpm start

# Opción B: paquete "serve" de npm (la primera vez descarga el paquete)
npx --yes serve src/frontend

# Opción C: extensión Live Server de VS Code
# Clic derecho sobre src/frontend/index.html → "Open with Live Server"

# Opción D: Python ya instalado
python -m http.server 3000 --directory src/frontend
```

Todas estas opciones generan una URL `http://localhost:...` válida. **Ninguna** consiste en hacer doble clic en el archivo.

---

## 6. Recorrido por la aplicación

> Las etiquetas entre «comillas» son las del castellano (ES). El idioma por defecto es el catalán (CA) y también está disponible el inglés (EN); al cambiar el idioma en la barra superior se traduce toda la interfaz y el encargo se regenera en ese idioma.

### 6.1 Barra superior: rol, idioma, tema e impresión

- **Rol activo:** alumnado, profesorado o empresa/recruiter. Por ahora el rol se guarda en la identidad anónima, pero **no oculta módulos**; es la base para el control de acceso (RBAC) de próximos MVPs.
- **Idioma:** cambia toda la interfaz entre catalán (por defecto), castellano e inglés, actualiza el atributo `lang` del documento y recuerda la preferencia. El encargo para la IA se genera en el idioma activo de la interfaz; si cambias de idioma, la vista previa se regenera.
- **Tema:** selector `Clásico` (por defecto, estética clara) o `Arcade` (piel oscura opcional de terminal retro-moderna con contraste AAA, sin fuentes externas, degradados ni sombras difusas). Se aplica con `data-theme="arcade"` en `<html>`, se recuerda en el navegador y respeta `prefers-reduced-motion`. En la ficha oficial de la Academia se usa siempre la superficie sobria `data-theme="ficha"` para imprimir con claridad.
- **Imprimir informe:** abre el diálogo de impresión del navegador. Puedes elegir *Guardar como PDF*; la hoja `print.css` oculta botones y menús para dejar un informe limpio (en el briefing se imprime la vista previa del encargo, sin la barra de acciones ni el registro IA). Aunque la pantalla esté en tema Arcade, la impresión fuerza los tokens claros editoriales y los bloques de código en negro sobre blanco.

### 6.2 Módulo 01 — Briefing profesional (pantallas 0–3)

![Briefing profesional: pantalla 0](img/01-wizard.png)

El módulo 01 ya no es un formulario de dos campos con puntuación: es un **briefing guiado en 4 pantallas** (0–3) que convierte una idea en un encargo claro para una IA. Arriba de cada pantalla tienes el bloque *"¿Para qué sirve esto en la vida real?"*, el indicador «Paso N de 4» y un *stepper* con los pasos anteriores clicables.

- **Nivel de detalle:** «Lenguaje llano» (por defecto) oculta las opciones técnicas y pone ejemplos; «Arquitecto» muestra también el campo de stack y el selector de formato del encargo. Los datos son los mismos en ambos modos.
- **Guardado automático:** los campos se guardan en tu navegador con un pequeño retardo; la barra de estado indica «Se guarda automáticamente» o el error correspondiente.

#### Pantalla 0 — Punto de partida

1. Elige el **tipo de proyecto** (web informativa, catálogo, gestor de datos, servicio de datos, juego, otro o «No lo sé todavía») y tu **experiencia** (ninguna, algo de HTML/CSS, algo de JavaScript, algo de servidor o «No lo tengo claro»).
2. Pulsa **Empieza el briefing**. Esta respuesta no aparece en el encargo: solo adapta los ejemplos y las ayudas de las pantallas siguientes.

#### Pantalla 1 — El encargo

1. Escribe el **nombre del proyecto** (inventado y sin datos personales) y el **problema en una frase**. Debes rellenar al menos uno de los dos.
2. Marca **quién lo va a usar** (alumnado, profesorado, empresas, público general) y, si quieres, añade «Otro perfil».
3. Escribe hasta **tres acciones clave** empezando por un verbo (por ejemplo: ver, filtrar, apuntarse).
4. Indica **qué queda fuera de esta primera entrega**. Es obligatorio: escribe límites concretos o pulsa el botón **«No lo sé todavía (que la IA me pregunte)»** (en la interfaz catalana: «No ho sé encara»). El botón marca el campo como respondido sin inventar un texto; si vuelves a escribir algo, se desmarca.
5. Elige el **plazo** (1 semana, 2 semanas, 1 mes, 3 meses, sin prisa o «No lo sé»).
6. Pulsa **Continuar →**. Si algo falta o hay un dato con pinta de PII, verás el error junto al campo y un resumen de errores enlazado que te lleva al primer campo problemático.

#### Pantalla 2 — El listón de calidad

1. **Compromisos de calidad:** *Accesibilidad*, *Seguridad* y *Privacidad* están marcados y bloqueados (son el mínimo del curso). *Rendimiento* y *Adaptable* son opcionales y puedes desmarcarlos.
2. Cada compromiso tiene un desplegable **«¿Qué significa esto y cómo lo compruebo?»** con una explicación para perfiles no programadores.
3. Añade, si lo necesitas, un **requisito de calidad extra**; en modo «Arquitecto» también puedes escribir el **stack** (si lo dejas vacío, la IA propondrá una base sencilla).
4. Escribe hasta **tres criterios de aceptación** comprobables (opcionales) y marca las **evidencias** que vas a guardar (Commit, Pull request, Captura o vídeo, Test automático, Auditoría).
5. Pulsa **Prepara el encargo →** (en catalán: «Prepara l'encàrrec →»).

#### Pantalla 3 — Tu encargo para la IA

![Entrega del briefing: vista previa y acciones](img/07-briefing-entrega.png)

1. Elige **con qué IA vas a trabajar** (Claude, ChatGPT, Gemini, GitHub Copilot u Otra) y **en qué fase estás**: Explorar, Planificar, Implementar o Revisar. El encargo se adapta a la fase.
2. En modo «Arquitecto» puedes cambiar el **formato del encargo**: etiquetas XML (recomendado para Claude) o Markdown (para el resto). Al cambiar de herramienta el formato se ajusta solo salvo que lo hayas cambiado a mano.
3. Revisa la **vista previa del encargo**: se regenera al cambiar herramienta, fase o formato. Cada uno de los 12 bloques tiene un desplegable con su explicación; el texto de vista previa es solo lectura y se puede recorrer con el tabulador.
4. Usa los botones:
   - **Copiar el encargo:** lo copia al portapapeles para que lo pegues en la IA.
   - **Descargar .md:** descarga `brief-<nombre>-<fase>-<idioma>.md`.
   - **Guardar en mi dossier:** guarda el estado en el navegador (en el MVP 1.1 el «dossier» es el propio `localStorage`; no sale a la red).
5. Cada una de esas acciones añade una entrada al **Registro de uso de la IA** (más abajo). En cada entrada puedes elegir **qué has hecho con la respuesta** (Pendiente, Aceptado, Cambiado por mí, Rechazado) y añadir una **nota** breve. El registro admite hasta **200 entradas** y tampoco puede contener PII.
6. La lista **«Antes de pegarlo, comprueba:»** es una ayuda orientativa de cuatro puntos (sin secretos, sin PII, alcance claro y criterios comprobables); no se guarda en el encargo.
7. Si cambias datos del briefing después de copiar, descargar o guardar el encargo, al volver a la pantalla 3 aparecerá un aviso de que la vista previa ya incluye los cambios y conviene volver a copiar el encargo.

![Registro de uso de la IA tras guardar en el dossier](img/08-briefing-registro.png)

> **Privacidad:** la app detecta posibles datos personales (correos, DNI/NIE, teléfonos o expresiones como «mi correo/teléfono/DNI») en los campos del briefing y en las notas del registro. Si detecta PII, muestra un error, **no guarda** y **no genera** el encargo. El estado guardado no puede superar **20 KB**.

> **Para comprobar el hash del último encargo** (útil al ejecutar las evals), abre la consola del navegador (F12) y ejecuta:
>
> ```js
> JSON.parse(localStorage.getItem('ifcd0210_wb_wizard_state_v2')).prompt.lastHash
> ```

**Migración desde el MVP 1:** si en tu navegador solo existe la clave antigua `ifcd0210_wb_wizard_state`, la primera vez que se abre el briefing se crea `ifcd0210_wb_wizard_state_v2` a partir del nombre y el objetivo antiguos. El checklist y la puntuación antiguos se conservan como dato de migración. La clave v1 **no se borra ni se modifica** (permite rollback y auditoría).

#### Guía rápida si vienes del MVP 1

| Antes (MVP 1) | Ahora (MVP 1.1) |
| :--- | :--- |
| Nombre + objetivo y botón «Generar Prompt Maestro IA». | 4 pantallas (0–3) con perfil, encargo, calidad y entrega; la vista previa se regenera sola. |
| Checklist OWASP/WCAG con puntuación. | Compromisos de calidad (3 bloqueados + 2 opcionales) y criterios de aceptación; sin puntuación. |
| Un único prompt. | Encargo por fases (Explorar, Planificar, Implementar, Revisar) y formato XML o Markdown. |
| Copiar prompt. | Copiar, descargar `.md`, guardar en el dossier y registro de uso de la IA. |
| Clave `ifcd0210_wb_wizard_state`. | Clave `ifcd0210_wb_wizard_state_v2` (la v1 se conserva sin tocar). |

### 6.3 Módulo 02 — Tablero Scrum y Commits (heredado del MVP 1)

![Módulo 02: tablero Kanban y releases](img/02-kanban.png)

1. Escribe una tarea y pulsa **Añadir a Pendiente**.
2. Usa **Avanzar** / **Atrás** para moverla entre *Pendiente → En curso → Revisión (QA) → Hecho*.
3. En **Publicar Nueva Release**, indica una versión (por ejemplo `v0.1.0-mvp1`) y notas de entrega.
4. La release queda en el historial con tu alias anónimo y la fecha.

> Este módulo es el heredado del MVP 1 y no está conectado al briefing v2 ni a GitHub. En una ventana de texto al 200 % puede aparecer scroll horizontal por ser un tablero de 4 columnas (observación de backlog, fuera del alcance del MVP 1.1).

### 6.4 Módulo 03 — Cambios de Cliente (Change Requests, heredado del MVP 1)

![Módulo 03: formulario de Change Request](img/03-change-request.png)

1. Elige el origen de la petición (profesorado/cliente o recruiter).
2. Describe el cambio, estima las horas y decide la resolución: aprobar en el sprint, mover al backlog o rechazar técnicamente.
3. Justifica **qué sale del sprint** para absorber el cambio (Triángulo de Hierro: alcance, tiempo y coste).
4. Pulsa **Registrar y Evaluar Change Request**. El cambio aparece en el historial.

![Ejemplo de Change Request registrada y exportable a XML](img/05-cr-ejemplo.png)

5. Cada registro del historial tiene un botón **Exportar XML (BOE UF1841)** que descarga un archivo `cr-XXXXXX.xml` UTF-8 con todos los datos.

### 6.5 Módulo 04 — Radar ATS (heredado del MVP 1)

![Módulo 04: radar ATS y buscador facetado](img/04-ats.png)

- **Tu termómetro ATS:** es el módulo heredado del MVP 1. Calcula el *Match Score* con la clave antigua `ifcd0210_wb_wizard_state` (checklist OWASP/WCAG del wizard v1, que el briefing v2 ya no escribe) y los Change Requests registrados. **Todavía no lee `wizard_state_v2`**; si partes de un navegador limpio, el termómetro arrancará en 0 % y solo subirá con las Change Requests.
- **Buscador facetado:** filtra por competencia técnica, idioma del vídeo-pitch y puntuación mínima.
- Los tres perfiles que no son tuyos son **datos de demostración** incluidos en `ats-radar.js`; sirven para probar los filtros.

### 6.6 Módulo 05 — Academia (capa de estudio opcional, ADR-004)

La Academia es una capa de estudio complementaria a los módulos profesionales 01–04: no los sustituye ni envía nada a la red. Se abre desde `05. Acadèmia (Campus)` en la barra lateral y arranca siempre en el **mapa de campaña**.

- **Mapa de campaña:** 4 regiones oficiales (`MF0491_3`, `MF0492_3`, `MF0493_3` y `MP0391`) y 8 zonas. En este corte están disponibles **UF1841, UF1842 y UF1843** (3 zonas, 12 misiones, 48 preguntas); el resto aparece como «próximamente» y no es interactivo. La cabecera muestra la referencia del certificado (BOE-A-2011-19503), las misiones superadas, las insignias obtenidas y el progreso global con `<progress>` etiquetado. **No se usan horas ni fechas** del aula como progreso.
- **Misión:** cada zona tiene 4 lecciones. Al abrir una lección se marca como leída (sin superar la misión) y se muestran: referencia oficial (C/CE), qué pide el temario, explicación en lenguaje llano, cómo se hace hoy, comparativa de código antiguo frente a moderno, puntos clave, el botón `Fer el test de la missió` y el botón `Obrir el laboratori` con su estado (resuelto o pendiente).
- **Test autocorregible:** 4 preguntas tipo test por lección. Si falta alguna respuesta se avisa con un error accesible (no suma intento). Al corregir se guarda el mejor porcentaje, se acumulan los intentos y se aprueba con **75 %** o más; se muestran la respuesta correcta, la elegida y la explicación. Al superar las 4 misiones de una UF se obtiene su insignia.
- **Laboratorio autocorregible determinista:** un reto por lección (12 en total; cada UF incluye los cuatro tipos). Los tipos son **ordenar bloques** de código con botones `Pujar`/`Baixar` (accesibles por teclado y con extremos deshabilitados), **completar huecos** con desplegables etiquetados, **predecir la salida** de un fragmento y **revisar código** para detectar el problema. La corrección es inmediata y determinista: no se ejecuta código del alumnado en el servidor ni con `eval`, y se muestran explicación, solución, intentos y aviso si falta alguna respuesta (sin registrar intento). Un acierto queda marcado como resuelto aunque se repita el reto; el mapa y la lección muestran el contador de laboratorios resueltos (`0/12`…). El laboratorio es práctica complementaria: no altera el estado de misiones superadas, tests ni insignias.
- **Mapa de campaña (laboratorio):** la cabecera muestra `Laboratoris resolts: X/12` con `<progress>` etiquetado y cada misión indica si su laboratorio está resuelto o pendiente.
- **Ficha oficial:** botón `Mode Ficha oficial` con un resumen sobrio e imprimible (código, referencia BOE con enlace externo validado, módulos y zonas con su estado) y el aviso de que no reproduce horarios ni fechas del aula.
- **Reiniciar progreso:** pide confirmación con `window.confirm` y solo borra el progreso de la Academia, no el resto de módulos.
- **Tema arcade opcional:** el selector `Tema` de la barra superior (Clásico / Arcade) cambia la paleta de toda la aplicación. Con Arcade activo, el mapa, las misiones, los tests y el resto de módulos usan los tokens oscuros AAA (`#E6EDF3` sobre `#0D1117` = 16:1; cian `#38BDF8` 8,1:1; ámbar `#F59E0B` 8,3:1; verde `#4ADE80` 9,7:1; prohibido `#8B949E` para texto normal). Al entrar en `Mode Ficha oficial` la superficie pasa a `data-theme="ficha"` (clara y sobria) y al volver a la campaña se recupera Arcade. La impresión también fuerza los tokens claros y código en negro sobre blanco. Todo movimiento respeta `prefers-reduced-motion`.

> **Privacidad:** el progreso de la Academia es Zero-PII: guarda solo identificadores de lección/ejercicio, porcentajes, intentos y estado de lectura/resuelto en `ifcd0210_wb_academia_progress_v1` (`lessons` y `labs`). No guarda nombres, correos ni tokens. Los datos antiguos sin `labs` se normalizan sin perder el progreso de misiones.

### 6.7 Persistencia y cómo borrar los datos

Todo se guarda en `localStorage` con el prefijo `ifcd0210_wb_`:

| Clave | Contenido |
| :--- | :--- |
| `ifcd0210_wb_identity` | Alias anónimo, hash público y rol. |
| `ifcd0210_wb_lang` | Idioma elegido. |
| `ifcd0210_wb_theme` | Tema visual elegido: `"classic"` (por defecto) o `"arcade"`. |
| `ifcd0210_wb_wizard_state_v2` | Briefing MVP 1.1: perfil, encargo, calidad, herramienta, fase, formato, idioma, `lastHash`, `generatedAt` y registro de uso de la IA. |
| `ifcd0210_wb_wizard_state` | Wizard del MVP 1 (heredado). Solo se lee para migrar; la app **no lo borra ni lo modifica**. |
| `ifcd0210_wb_kanban_tasks` | Tareas del tablero. |
| `ifcd0210_wb_project_releases` | Releases publicadas. |
| `ifcd0210_wb_change_requests` | Change Requests registrados. |
| `ifcd0210_wb_academia_progress_v1` | Progreso de la Academia: lecciones leídas, mejor porcentaje, intentos y superación por lección, más laboratorios resueltos e intentos por ejercicio (Zero-PII, sin horas ni fechas). |

Para empezar de cero: abre las herramientas de desarrollo (F12) → *Application* → *Local Storage* → selecciona el origen → **Clear**, o ejecuta en la consola:

```js
localStorage.clear();
location.reload();
```

Si solo quieres reiniciar el briefing sin perder idioma, identidad ni los demás módulos:

```js
localStorage.removeItem('ifcd0210_wb_wizard_state_v2');
location.reload();
```

> En una ventana de incógnito los datos desaparecen al cerrarla. Es el comportamiento esperado, no un error. La clave antigua `ifcd0210_wb_wizard_state` no se borra sola: si quieres una migración limpia, elimínala también a mano.

---

## 7. Comprobar que la instalación está bien

### 7.1 Pruebas automáticas (`pnpm test`)

```powershell
pnpm test
```

Ejecuta tres arneses y debe terminar en verde con **76 pruebas** (25 de auditoría + 20 de núcleo + 31 de Academia):

```text
📊 Resultado Auditoría: 25 pruebas superadas | 0 errores.
...
📊 Resultado Núcleo MVP 1.1: 20 pruebas superadas | 0 errores.
...
📊 Resultado Academia: 31 pruebas superadas | 0 errores.

✅ Resultado global: 3 harness(es) en verde.
```

- `tests/harnesses/audit-frontend.mjs` (25): diccionarios i18n CA/ES/EN sincronizados (444 claves), CSP sin estilos inline, estructura semántica, hoja de impresión y ausencia de `style=` en los `.js`/`.html` (incluida la Academia, el laboratorio y el núcleo de tema).
- `tests/harnesses/test-core.mjs` (20): casos A1–A14 del contrato `prompt-contract-v1` (12 bloques XML, Markdown, 4 fases × 3 idiomas, fallbacks, escapado, hash, PII…) y núcleo `wizard_state_v2` (normalización, validación, migración v1→v2 y resolución de estado).
- `tests/harnesses/test-academia.mjs` (31): esquema e integridad de `syllabus.json`, `uf1841.json`, `uf1842.json` y `uf1843.json` (12 lecciones, 48 preguntas, 12 retos de laboratorio con los cuatro tipos por UF, filtraciones de castellano en catalán), núcleo puro `academia-lab.js` (plantillas de huecos, permutación determinista, evaluadores `order`/`fill`/`predict`/`review`, respuestas incompletas y ejercicios mal formados), núcleo `academia-progress.js` (normalización, compatibilidad con progreso antiguo sin `labs`, puntuación, mejor resultado, laboratorio, progreso de UF y campaña), integración en `app.js`/`index.html`, seguridad sin `eval` ni estilos inline, claves i18n usadas por la Academia y **tema arcade opcional** (normalización, `data-theme="arcade"`/`ficha`, contraste AAA ≥7:1 calculado sobre los tokens, prohibición de `#8B949E` como texto, selector y `prefers-reduced-motion`).

### 7.2 Auditoría real de UI (`pnpm audit:ui`, opcional)

`tests/harnesses/ui-audit.mjs` recorre las pantallas 0–3 en **Chrome headless real** y comprueba axe-core, teclado, reflow (320/390/720/1280 px), zoom de texto al 200 %, impresión, CSP, portapapeles, descarga `.md` y consola limpia. **No forma parte de `pnpm test`** porque necesita Chrome y `axe.min.js` (el repo no tiene dependencias). Resultado de referencia (2026-12-19): **66/66**; detalle en [la auditoría de UI](../05-diseno-mvp1.1/resultados/2026-12-19-auditoria-ui.md).

Preparación (una vez):

```powershell
# 1) axe-core 4.x en %TEMP%\axe.min.js (o define UI_AUDIT_AXE con otra ruta)
Invoke-WebRequest -UseBasicParsing https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js -OutFile "$env:TEMP\axe.min.js"

# 2) Chrome headless con depuración remota en una terminal aparte
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --remote-debugging-port=9222 --user-data-dir="$env:TEMP\chrome-ui-audit" --no-first-run --no-default-browser-check about:blank
```

Con `pnpm start` en marcha (o `UI_AUDIT_URL=http://127.0.0.1:8765/` si usas otro puerto):

```powershell
pnpm audit:ui
```

Debe terminar con `RESULT: 66 passed, 0 failed`. Variables opcionales: `UI_AUDIT_URL`, `UI_AUDIT_CDP`, `UI_AUDIT_AXE` y `UI_AUDIT_DOWNLOADS`. Para detener Chrome headless, cierra el proceso que lanzaste con `--user-data-dir` temporal.

> La auditoría cubre automatizable WCAG 2.0–2.2 A/AA/AAA y buenas prácticas, teclado y reflow, pero no sustituye una revisión humana con lector de pantalla ni las evals con IA real.

### 7.3 Evals con IA (pendientes de ejecución real)

El paquete de evals del MVP 1.1 está preparado en `docs/05-diseno-mvp1.1/resultados/evals/`:

- [`LEEME.md`](../05-diseno-mvp1.1/resultados/evals/LEEME.md): cómo ejecutar las 7 pruebas (E1–E5 + variantes E2-MD y E3-EN) con una IA real y datos para reproducirlas en la UI.
- `prompts/`: los 7 encargos ya generados con el motor real y su `lastHash`.
- [`PLANTILLA-RESULTADOS.md`](../05-diseno-mvp1.1/resultados/evals/PLANTILLA-RESULTADOS.md): plantilla vacía para registrar respuestas, fecha, modelo y puntuación (umbral 12/14; C3 y C6 no pueden ser 0).

> **No hay resultados de evals todavía.** Se deben ejecutar con una IA real y puntuar a mano; no se deben rellenar con valores ficticios. Mientras no se hagan, el MVP 1.1 no tiene cerrado el criterio CA-11.

---

## 8. Problemas frecuentes

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| Se ve la cabecera, pero el centro está vacío y los botones no cambian la vista. | Abriste `index.html` con doble clic (`file://`). | Sírvelo por HTTP con `pnpm start` y abre `http://127.0.0.1:3000`. |
| El alias muestra `dev-violeta-0000#init`. | `app.js` no se ejecutó (mismo motivo anterior). | Igual que la fila anterior; comprueba la consola (F12). |
| `pnpm : El término 'pnpm' no se reconoce...` | pnpm no está instalado o no está en el `PATH`. | `npm install -g pnpm` y vuelve a abrir la terminal. |
| `ERR_CONNECTION_REFUSED` al abrir la URL. | El servidor no está arrancado o el puerto no coincide. | Ejecuta `pnpm start` y revisa la URL que imprime la terminal. |
| `❌ El puerto 3000 ya está en uso.` | Otro proceso ocupa el puerto. | `$env:PORT=8080; pnpm start` (PowerShell). |
| La página carga sin estilos o da 404 en `css/...`. | Serviste la raíz del repositorio en vez de `src/frontend`. | Apunta el servidor a `src/frontend` o usa `pnpm start`. |
| Los textos muestran claves como `nav_wizard` o `brief_title`. | Falló la carga de `i18n/*.json` (ruta o protocolo incorrecto). | Usa el servidor del proyecto y comprueba la pestaña *Network*. |
| «No se ha podido guardar en este navegador…». | `localStorage` lleno o bloqueado, estado de más de 20 KB o PII en el briefing/notas. | Revisa el error junto al campo (PII) o libera espacio; en incógnito usa una ventana normal. |
| «Esto parece un dato personal…». | El texto contiene un correo, DNI/NIE, teléfono o expresión como «mi correo». | Sustitúyelo por un alias o un ejemplo inventado; no se guardará hasta corregirlo. |
| No puedo avanzar desde la pantalla 1. | Falta el nombre y el problema, o «qué queda fuera de esta primera entrega». | Rellena al menos nombre o problema y escribe un límite o pulsa «No lo sé todavía (que la IA me pregunte)». |
| Los compromisos de accesibilidad, seguridad y privacidad no se pueden desmarcar. | Son el mínimo obligatorio del curso. | Es el comportamiento esperado; solo Rendimiento y Adaptable son opcionales. |
| **Copiar el encargo** no responde. | Permiso de portapapeles denegado por el navegador. | Usa `http://localhost`/`127.0.0.1` y acepta el permiso; si no, selecciona el texto de la vista previa y cópialo manualmente. |
| **Descargar .md** no descarga nada. | El navegador bloquea descargas automáticas. | Permite descargas para `127.0.0.1` y vuelve a pulsar el botón. |
| **Exportar XML** no descarga nada. | El navegador bloquea descargas automáticas. | Permite descargas para `127.0.0.1` y vuelve a pulsar el botón. |
| El encargo sale en catalán y lo quiero en castellano o inglés. | El prompt se genera en el idioma de la interfaz. | Cambia el idioma en la barra superior; la vista previa se regenera. |
| El Radar ATS marca 0 % o sale un `incomplete` en axe sobre Kanban. | Los módulos 02–04 son heredados del MVP 1: ATS lee `wizard_state` v1 y Kanban es un tablero de 4 columnas. | Es una limitación conocida y documentada (fuera del MVP 1.1); no afecta al briefing. |
| Los cambios desaparecen al recargar en incógnito. | `localStorage` no persiste en modo privado. | Usa una ventana normal. |

---

## 9. Limitaciones actuales (MVP 1.1)

1. **Solo frontend:** no hay API, base de datos, autenticación ni despliegue incluido.
2. **Sin IA conectada:** el encargo se copia/descarga y se pega a mano en la IA; no se piden ni almacenan claves de API.
3. **Datos locales:** cada navegador tiene su propia copia; no hay trabajo colaborativo. El «dossier» es `localStorage`.
4. **Rol sin RBAC:** el selector de rol se guarda, pero aún no restringe vistas.
5. **Módulos 02–04 heredados:** Kanban, Change Requests y ATS vienen del MVP 1; el ATS todavía usa `wizard_state` v1 y no hay integración con GitHub.
6. **Evals pendientes:** E1–E5 + E2-MD/E3-EN están preparadas pero no ejecutadas con IA real; falta también la firma final del docente sobre la Fase 0 y los resultados.
7. **Auditoría de UI:** hecha en Chrome headless del MVP 1.1 (66/66); la Academia, el tema arcade y el laboratorio se validaron con smokes y pasadas axe temporales (no versionados; smoke de laboratorio 53/53 con axe 0 violaciones). Queda pendiente ampliar `ui-audit.mjs` para cubrir Academia y laboratorio, una pasada manual opcional con lector de pantalla y la revisión del Kanban heredado al 200 % de texto (backlog).
8. **Academia incompleta:** UF1841, UF1842 y UF1843 disponibles; faltan MF0492_3 (UF1844-UF1846 con PHP 8.5), MF0493_3, MP0391 y el simulacro de examen. El laboratorio determinista ya está disponible; un intérprete PHP-lite documentado y la ejecución aislada de HTML/JS quedan como ampliaciones posteriores (sin ejecutar PHP del alumnado en el dominio público). El contenido requiere validación docente. El tema arcade ya está disponible como capa visual opcional.
9. **Tests estáticos + núcleo + Academia:** `pnpm test` audita archivos y prueba los núcleos/contrato/contenido/laboratorio/tema (76); la auditoría de UI (`pnpm audit:ui`) es manual porque necesita Chrome y axe-core. No hay CI de navegador todavía.

Estas limitaciones están planificadas en el [análisis funcional por MVPs](../00-vision-negocio/01-analisis-funcional-mvp.md), en el [diseño del MVP 1.1](../05-diseno-mvp1.1/00-indice-y-decisiones.md) y en la hoja de ruta del [README](../../README.md#-hoja-de-ruta-desarrollo-iterativo).

---

## 10. Mapa rápido del proyecto

```text
ifcd0210-open-workbench/
├── package.json                 # scripts "start", "test" y "audit:ui"
├── scripts/
│   └── dev-server.mjs           # servidor estático local sin dependencias
├── src/frontend/                # todo lo que se sirve al navegador
│   ├── index.html               # estructura semántica y CSP
│   ├── css/                     # tokens, layout, componentes e impresión
│   ├── i18n/                    # ca.json, es.json, en.json (444 claves)
│   ├── data/academia/           # syllabus.json, uf1841.json, uf1842.json, uf1843.json
│   └── js/
│       ├── app.js               # arranque, navegación, idioma y tema
│       ├── core/                # storage, sanitizer, i18n-engine,
│       │                        # wizard-state (v2), prompt-contract-v1,
│       │                        # academia-progress, academia-lab (evaluador
│       │                        # determinista) y theme
│       └── modules/             # identity, cloud-wizard (briefing 0–3),
│                                # scrum-kanban, change-request, ats-radar
│                                # y academia (mapa, misión, test, lab, ficha)
├── tests/harnesses/
│   ├── run-all.mjs              # ejecutor de pnpm test
│   ├── audit-frontend.mjs       # auditoría estática (25)
│   ├── test-core.mjs            # núcleo y contrato A1–A14 (20)
│   ├── test-academia.mjs        # contenido, progreso, laboratorio, vista y tema (31)
│   └── ui-audit.mjs             # auditoría real de UI (pnpm audit:ui)
├── docs/
│   ├── 04-guia-uso/             # esta guía y sus pantallazos
│   └── 05-diseno-mvp1.1/        # diseño Fase 0, resultados de UI y evals
└── docs/                        # visión, ADRs, skills y contrato OpenAPI
```

---

## 11. Resumen en una línea

```powershell
cd D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench
pnpm start
# Abre http://127.0.0.1:3000 en el navegador
```

Si haces esto, la aplicación funciona tal y como está hoy: sin backend, sin datos personales, con el briefing guiado del MVP 1.1, la capa Academia (UF1841–UF1843) con tema Clásico o Arcade opcional y toda la información guardada en tu navegador.
