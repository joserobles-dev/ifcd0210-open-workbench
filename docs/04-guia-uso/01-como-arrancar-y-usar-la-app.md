# Guía de uso: cómo arrancar y recorrer la aplicación (MVP 1)

- **Estado:** MVP 1 — solo frontend (HTML5 + CSS3 + JavaScript ES6 modular).
- **Última actualización:** 2026-12-16.
- **Para quién es esta guía:** alumnado, profesorado y cualquier persona que clone el repositorio y quiera ver la aplicación funcionando hoy, sin backend ni base de datos.

![Pantalla inicial de la aplicación](img/01-wizard.png)

---

## 1. Qué es esta aplicación (y qué no es todavía)

| ✅ Ya funciona | ⏳ Todavía no existe |
| :--- | :--- |
| Interfaz web completa en 3 idiomas (CA / ES / EN). | Servidor propio, API o base de datos. |
| Identidad anónima Zero-PII generada en el navegador. | Registro, login o autenticación real. |
| Módulo 01: generador de prompt IA + checklist OWASP/WCAG con puntuación. | Llamadas reales a una IA (el prompt se copia y se pega donde quieras). |
| Módulo 02: tablero Kanban de 4 columnas y publicación de *releases*. | Sincronización con GitHub (commits, issues, PRs). |
| Módulo 03: registro de *Change Requests* y exportación a XML. | Envío de los XML a un servidor o correo. |
| Módulo 04: radar ATS con buscador facetado y datos de demostración. | Bolsa de empleo real o candidatos reales. |
| Persistencia local con `localStorage`. | Datos compartidos entre dispositivos o usuarios. |

Todo lo que hagas se guarda **solo en tu navegador**. No se envía nada a Internet y no se recogen datos personales.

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

> **Regla de oro:** la aplicación debe abrirse siempre con una URL `http://localhost:...`, nunca con `file:///...`.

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

> No hace falta ejecutar `pnpm install`: el MVP 1 no tiene dependencias externas. El servidor local incluido usa solo módulos nativos de Node.js.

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
🛠️  IFCD0210 Open Workbench (MVP 1 - solo frontend)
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

### 6.1 Barra superior: rol, idioma e impresión

- **Rol activo:** alumnado, profesorado o empresa/recruiter. Por ahora el rol se guarda en la identidad anónima, pero **no oculta módulos**; es la base para el control de acceso (RBAC) de próximos MVPs.
- **Idioma:** cambia toda la interfaz entre catalán (por defecto), castellano e inglés, y actualiza el atributo `lang` del documento. La preferencia se recuerda.
- **Imprimir informe:** abre el diálogo de impresión del navegador. Puedes elegir *Guardar como PDF*; la hoja `print.css` oculta botones y menús para dejar un informe limpio.

### 6.2 Módulo 01 — Consola Guiada (Wizard)

![Módulo 01: consola guiada](img/01-wizard.png)

1. Escribe el **nombre del proyecto** y su **objetivo funcional**.
2. Pulsa **Generar Prompt Maestro IA**: se construye un prompt con reglas de arquitectura, WCAG AAA, OWASP y RGPD.
3. Pulsa **Copiar Prompt** y pégalo en la IA que uses (ChatGPT, Claude, Gemini…). El portapapeles funciona en `localhost` porque se considera contexto seguro.
4. Marca las casillas del **checklist OWASP/WCAG**. La puntuación de calidad se actualiza al instante y se guarda.
5. Cada casilla tiene un desplegable **"¿Qué significa esto y cómo lo compruebo?"** pensado para perfiles no programadores.

### 6.3 Módulo 02 — Tablero Scrum y Commits

![Módulo 02: tablero Kanban y releases](img/02-kanban.png)

1. Escribe una tarea y pulsa **Añadir a Pendiente**.
2. Usa **Avanzar** / **Atrás** para moverla entre *Pendiente → En curso → Revisión (QA) → Hecho*.
3. En **Publicar Nueva Release**, indica una versión (por ejemplo `v0.1.0-mvp1`) y notas de entrega.
4. La release queda en el historial con tu alias anónimo y la fecha.

### 6.4 Módulo 03 — Cambios de Cliente (Change Requests)

![Módulo 03: formulario de Change Request](img/03-change-request.png)

1. Elige el origen de la petición (profesorado/cliente o recruiter).
2. Describe el cambio, estima las horas y decide la resolución: aprobar en el sprint, mover al backlog o rechazar técnicamente.
3. Justifica **qué sale del sprint** para absorber el cambio (Triángulo de Hierro: alcance, tiempo y coste).
4. Pulsa **Registrar y Evaluar Change Request**. El cambio aparece en el historial.

![Ejemplo de Change Request registrada y exportable a XML](img/05-cr-ejemplo.png)

5. Cada registro del historial tiene un botón **Exportar XML (BOE UF1841)** que descarga un archivo `cr-XXXXXX.xml` UTF-8 con todos los datos.

### 6.5 Módulo 04 — Radar ATS (Evidencias)

![Módulo 04: radar ATS y buscador facetado](img/04-ats.png)

- **Tu termómetro ATS:** calcula tu *Match Score* combinando la puntuación del checklist del Módulo 01 (80 %) y los Change Requests registrados (hasta +20 puntos).
- **Buscador facetado:** filtra por competencia técnica, idioma del vídeo-pitch y puntuación mínima.
- Los tres perfiles que no son tuyos son **datos de demostración** incluidos en `ats-radar.js`; sirven para probar los filtros.

### 6.6 Persistencia y cómo borrar los datos

Todo se guarda en `localStorage` con el prefijo `ifcd0210_wb_`:

| Clave | Contenido |
| :--- | :--- |
| `ifcd0210_wb_identity` | Alias anónimo, hash público y rol. |
| `ifcd0210_wb_lang` | Idioma elegido. |
| `ifcd0210_wb_wizard_state` | Proyecto, objetivo, checklist y puntuación. |
| `ifcd0210_wb_kanban_tasks` | Tareas del tablero. |
| `ifcd0210_wb_project_releases` | Releases publicadas. |
| `ifcd0210_wb_change_requests` | Change Requests registrados. |

Para empezar de cero: abre las herramientas de desarrollo (F12) → *Application* → *Local Storage* → selecciona el origen → **Clear**, o ejecuta en la consola:

```js
localStorage.clear();
location.reload();
```

> En una ventana de incógnito los datos desaparecen al cerrarla. Es el comportamiento esperado, no un error.

---

## 7. Comprobar que la instalación está bien

Ejecuta el arnés de auditoría:

```powershell
pnpm test
```

Debe terminar con:

```text
📊 Resultado Auditoría: 19 pruebas superadas | 0 errores.
```

El arnés comprueba los diccionarios i18n, la CSP, la estructura semántica, la hoja de impresión y que no haya estilos inline prohibidos.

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
| Los textos muestran claves como `nav_wizard`. | Falló la carga de `i18n/*.json` (ruta o protocolo incorrecto). | Usa el servidor del proyecto y comprueba la pestaña *Network*. |
| **Copiar Prompt** no responde. | Permiso de portapapeles denegado por el navegador. | Usa `http://localhost`/`127.0.0.1` y acepta el permiso; si no, selecciona el texto y copia manualmente. |
| **Exportar XML** no descarga nada. | El navegador bloquea descargas automáticas. | Permite descargas para `127.0.0.1` y vuelve a pulsar el botón. |
| Los cambios desaparecen al recargar en incógnito. | `localStorage` no persiste en modo privado. | Usa una ventana normal. |

---

## 9. Limitaciones actuales (MVP 1)

1. **Solo frontend:** no hay API, base de datos, autenticación ni despliegue incluido.
2. **Datos locales:** cada navegador tiene su propia copia; no hay trabajo colaborativo.
3. **Rol sin RBAC:** el selector de rol se guarda, pero aún no restringe vistas.
4. **ATS simulado:** los candidatos de ejemplo están escritos en el código.
5. **Sin integración GitHub:** el módulo 02 no lee commits reales todavía.
6. **Tests estáticos:** `pnpm test` audita archivos; aún no hay tests de navegador automatizados en CI.

Estas limitaciones están planificadas en el [análisis funcional por MVPs](../00-vision-negocio/01-analisis-funcional-mvp.md) y en la hoja de ruta del [README](../../README.md#-hoja-de-ruta-desarrollo-iterativo).

---

## 10. Mapa rápido del proyecto

```text
ifcd0210-open-workbench/
├── package.json                 # scripts "start" y "test"
├── scripts/
│   └── dev-server.mjs           # servidor estático local sin dependencias
├── src/frontend/                # todo lo que se sirve al navegador
│   ├── index.html               # estructura semántica y CSP
│   ├── css/                     # tokens, layout, componentes e impresión
│   ├── i18n/                    # ca.json, es.json, en.json
│   └── js/
│       ├── app.js               # arranque, navegación y cambio de idioma
│       ├── core/                # storage, sanitizer e i18n-engine
│       └── modules/             # identity, wizard, kanban, CR y ATS
├── tests/harnesses/
│   └── audit-frontend.mjs       # auditoría automática (pnpm test)
└── docs/                        # visión, ADRs, guías y contrato OpenAPI
```

---

## 11. Resumen en una línea

```powershell
cd D:\CPN3_IFCD0210_des_app_tec_web\ifcd0210-open-workbench
pnpm start
# Abre http://127.0.0.1:3000 en el navegador
```

Si haces esto, la aplicación funciona tal y como está hoy: sin backend, sin datos personales y con toda la información guardada en tu navegador.
