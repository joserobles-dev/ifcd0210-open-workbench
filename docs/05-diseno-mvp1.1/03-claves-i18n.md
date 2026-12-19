# Claves i18n del MVP 1.1 y microcopy aprobado (CA / ES / EN)

- **Estado:** Propuesta cerrada para Fase 0; pendiente de validación docente.
- **Regla de oro:** ninguna cadena visible puede ir en el código. Toda clave nueva debe existir **exactamente** en `src/frontend/i18n/ca.json`, `es.json` y `en.json` (lo exige `tests/harnesses/audit-frontend.mjs`).
- **Idioma base:** CA (el arnés compara ES y EN contra CA).
- **Motor actual (`i18n-engine.js`):** `t(key)` no interpola. Los marcadores `{{...}}` los sustituye el módulo que pinta la pantalla antes de insertar (patrón ya usado con `.replace('{name}', …)` en el wizard actual). No se modifica el motor en esta fase.
- **Relacionado:** [Wireframe](04-wireframe-pantallas.md), [Contrato v1](01-contrato-prompt-v1.md), [Estado v2](02-wizard-state-v2.md).

---

## 1. Convenciones

| Prefijo | Uso |
| :--- | :--- |
| `brief_` | Interfaz del briefing (pantallas 0–3, estados, validación, registro de IA). |
| `prompt_` | Contenido del contrato de prompt y etiquetas que lo explican. |
| `help_*`, `wiz_*` | Claves heredadas; solo se reutilizan las indicadas en §7. |

- Sin HTML dentro de las cadenas (nada de `<strong>` ni `<br>`): el módulo construye el DOM.
- Texto plano, frases cortas, sin jerga sin explicar (siglas siempre con su bloque de ayuda).
- Comillas tipográficas `«…»` en CA/ES; `“…”` en EN, o comillas rectas si se prefiere. En las tablas se usan las del idioma.
- Prohibidas las concatenaciones gramaticales: cada forma tiene su clave.

---

## 2. Claves globales y navegación

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `nav_wizard` *(cambio de valor)* | 01. Briefing professional | 01. Briefing profesional | 01. Professional briefing |
| `brief_title` | Briefing professional | Briefing profesional | Professional briefing |
| `brief_subtitle` | Converteix la teva idea en un encàrrec clar per a la IA | Convierte tu idea en un encargo claro para la IA | Turn your idea into a clear brief for the AI |
| `brief_stepper_label` | Progrés del briefing | Progreso del briefing | Briefing progress |
| `brief_progress` | Pas {{n}} de 4 | Paso {{n}} de 4 | Step {{n}} of 4 |
| `brief_step_0` | Punt de partida | Punto de partida | Starting point |
| `brief_step_1` | L'encàrrec | El encargo | The brief |
| `brief_step_2` | El llistó de qualitat | El listón de calidad | The quality bar |
| `brief_step_3` | El teu encàrrec per a la IA | Tu encargo para la IA | Your brief for the AI |
| `brief_mode_label` | Nivell de detall: | Nivel de detalle: | Level of detail: |
| `brief_mode_persona` | Llenguatge planer | Lenguaje llano | Plain language |
| `brief_mode_architect` | Arquitecte | Arquitecto | Architect |
| `brief_mode_help` | «Llenguatge planer» amaga les opcions tècniques i posa exemples. «Arquitecte» les mostra totes. Els dades són les mateixes. | «Lenguaje llano» esconde las opciones técnicas y pone ejemplos. «Arquitecto» las muestra todas. Los datos son los mismos. | “Plain language” hides the technical options and shows examples. “Architect” reveals them all. The data is the same. |
| `brief_btn_back` | ← Enrere | ← Atrás | ← Back |
| `brief_btn_next` | Continuar → | Continuar → | Continue → |
| `brief_btn_start` | Comença el briefing | Empieza el briefing | Start the briefing |
| `brief_btn_to_deliver` | Prepara l'encàrrec → | Prepara el encargo → | Prepare the brief → |
| `brief_btn_review` | Repassa des de l'inici | Repasa desde el inicio | Review from the start |
| `brief_unknown_option` | No ho sé | No lo sé | I don't know |
| `brief_save_ok` | Es desa automàticament | Se guarda automáticamente | Saved automatically |
| `brief_save_error` | No s'ha pogut desar en aquest navegador. Comprova l'espai disponible. | No se ha podido guardar en este navegador. Comprueba el espacio disponible. | Could not save in this browser. Check available space. |
| `brief_err_summary` | Revisa els camps marcats abans de continuar. | Revisa los campos marcados antes de continuar. | Check the highlighted fields before continuing. |
| `brief_err_generic` | No s'ha pogut preparar l'encàrrec. Revisa les dades i torna-ho a provar. | No se ha podido preparar el encargo. Revisa los datos y vuelve a intentarlo. | Could not prepare the brief. Check your data and try again. |

---

## 3. Pantalla 0 — Punto de partida

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `brief_realworld_0_desc` | Abans de demanar codi a una IA, un professional decideix què vol construir. Amb dos clics surten exemples propers al teu projecte, sense haver de saber programar. | Antes de pedir código a una IA, un profesional decide qué quiere construir. Con dos clics salen ejemplos cercanos a tu proyecto, sin saber programar. | Before asking an AI for code, a professional decides what to build. Two clicks give you examples close to your project, no coding needed. |
| `brief_s0_title` | Des d'on parteixes? | ¿Desde dónde empiezas? | Where are you starting from? |
| `brief_s0_intro` | Tria el tipus de projecte i la teva experiència. Només canvia els exemples i les ajudes. | Elige el tipo de proyecto y tu experiencia. Solo cambia los ejemplos y las ayudas. | Choose the project type and your experience. Only the examples and tips change. |
| `brief_s0_q_type` | Quin tipus de projecte vols construir? | ¿Qué tipo de proyecto quieres construir? | What kind of project do you want to build? |
| `brief_type_website` | Web informativa | Web informativa | Information website |
| `brief_type_website_ex` | Ex: pàgina d'una associació amb notícies i contacte | Ej: página de una asociación con noticias y contacto | e.g. a club site with news and contact |
| `brief_type_catalog` | Catàleg | Catálogo | Catalogue |
| `brief_type_catalog_ex` | Ex: llistat de projectes amb fitxa i filtres | Ej: listado de proyectos con ficha y filtros | e.g. a list of projects with detail pages and filters |
| `brief_type_crud` | Gestor de dades (llistats i fitxes) | Gestor de datos (listados y fichas) | Data manager (lists and records) |
| `brief_type_crud_ex` | Ex: registre d'incidències o d'alumnat per als professors | Ej: registro de incidencias o de alumnado para el profesorado | e.g. a ticket or student register for teachers |
| `brief_type_api` | Servei de dades | Servicio de datos | Data service |
| `brief_type_api_ex` | Ex: consultes i altes de reserves des d'una altra aplicació | Ej: consultas y altas de reservas desde otra aplicación | e.g. read and book reservations from another app |
| `brief_type_game` | Joc | Juego | Game |
| `brief_type_game_ex` | Ex: joc de preguntes accessible amb teclat | Ej: juego de preguntas accesible con teclado | e.g. a keyboard-accessible quiz game |
| `brief_type_other` | Un altre | Otro | Other |
| `brief_type_other_ex` | Explica-ho en una frase al pas següent | Explícalo en una frase en el paso siguiente | Say it in one sentence in the next step |
| `brief_type_unknown` | No ho sé | No lo sé | I don't know |
| `brief_type_unknown_ex` | Cap problema: ho concretarem juntament amb la IA | Sin problema: lo concretaremos junto a la IA | No problem: we will pin it down together with the AI |
| `brief_s0_q_exp` | Quina experiència tens ja? | ¿Qué experiencia tienes ya? | What experience do you already have? |
| `brief_exp_none` | Cap, començo de zero | Ninguna, empiezo de cero | None, starting from scratch |
| `brief_exp_html_css` | Alguna cosa d'HTML i CSS | Algo de HTML y CSS | Some HTML and CSS |
| `brief_exp_js` | Alguna cosa de JavaScript | Algo de JavaScript | Some JavaScript |
| `brief_exp_backend` | Alguna cosa de servidor | Algo de servidor | Some server-side work |
| `brief_exp_unknown` | No ho tinc clar | No lo tengo claro | Not sure |
| `brief_s0_prefill_note` | Aquesta resposta no surt al prompt: només adapta els exemples i les ajudes. | Esta respuesta no aparece en el prompt: solo adapta los ejemplos y las ayudas. | This answer is not sent in the prompt: it only adapts examples and tips. |

---

## 4. Pantalla 1 — El encargo

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `brief_realworld_1_desc` | Un client mai dona un brief perfecte. Els professionals destaquen primer el problema, qui el pateix i què queda fora. Si no ho saps, es demana ajuda en lloc d'inventar-ho. | Un cliente nunca da un brief perfecto. Los profesionales destacan primero el problema, quién lo sufre y qué queda fuera. Si no lo sabes, se pide ayuda en lugar de inventarlo. | A client never hands over a perfect brief. Professionals first state the problem, who suffers it and what is out of scope. If you don't know, you ask for help instead of inventing it. |
| `brief_s1_title` | L'encàrrec: què vols resoldre? | El encargo: ¿qué quieres resolver? | The brief: what do you want to solve? |
| `brief_s1_intro` | Explica-ho amb les teves paraules. Si no ho saps, escriu «no ho sé»: la IA et farà preguntes en lloc d'inventar. | Explícalo con tus palabras. Si no lo sabes, escribe «no lo sé»: la IA te hará preguntas en lugar de inventar. | Put it in your own words. If you don't know, write “I don't know”: the AI will ask you instead of inventing. |
| `brief_field_name_label` | Nom del projecte | Nombre del proyecto | Project name |
| `brief_field_name_placeholder` | Ex: ExpoCIFO | Ej: ExpoCIFO | e.g. ExpoCIFO |
| `brief_field_name_help` | Un nom curt i inventat. No hi posis dades personals. | Un nombre corto e inventado. No pongas datos personales. | A short, invented name. Do not put personal data. |
| `brief_field_problem_label` | El problema en una frase: què resol? | El problema en una frase: ¿qué resuelve? | The problem in one sentence: what does it solve? |
| `brief_field_problem_placeholder` | Ex: Connectar alumnat per compartir cotxe | Ej: Conectar alumnado para compartir coche | e.g. Connect students to share car rides |
| `brief_field_problem_help` | Si no ho saps, escriu què t'agradaria aconseguir; la IA t'ajudarà a concretar-ho. | Si no lo sabes, escribe qué te gustaría conseguir; la IA te ayudará a concretarlo. | If you don't know, write what you would like to achieve; the AI will help you make it concrete. |
| `brief_field_users_label` | Qui el farà servir? | ¿Quién lo va a usar? | Who will use it? |
| `brief_users_students` | Alumnat | Alumnado | Students |
| `brief_users_teachers` | Professorat | Profesorado | Teachers |
| `brief_users_companies` | Empreses | Empresas | Companies |
| `brief_users_public` | Públic general | Público general | General public |
| `brief_users_custom_label` | Altre perfil (opcional) | Otro perfil (opcional) | Other audience (optional) |
| `brief_users_custom_placeholder` | Ex: visitants del barri | Ej: visitantes del barrio | e.g. local residents |
| `brief_field_actions_label` | Tres accions clau | Tres acciones clave | Three key actions |
| `brief_field_actions_help` | Comença cada acció per un verb: veure, filtrar, apuntar-se… | Empieza cada acción por un verbo: ver, filtrar, apuntarse… | Start each action with a verb: view, filter, sign up… |
| `brief_action_placeholder_1` | Ex: veure | Ej: ver | e.g. view |
| `brief_action_placeholder_2` | Ex: filtrar | Ej: filtrar | e.g. filter |
| `brief_action_placeholder_3` | Ex: apuntar-se | Ej: apuntarse | e.g. sign up |
| `brief_field_out_of_scope_label` | Què queda fora d'aquest primer lliurament? | ¿Qué queda fuera de esta primera entrega? | What is out of scope for this first delivery? |
| `brief_field_out_of_scope_placeholder` | Ex: pagaments, xat, app mòbil | Ej: pagos, chat, app móvil | e.g. payments, chat, mobile app |
| `brief_field_out_of_scope_help` | Obligatori: evita que el projecte creixi sense límit. | Obligatorio: evita que el proyecto crezca sin límite. | Required: it stops the project from growing without limit. |
| `brief_field_out_of_scope_unknown` | No ho sé encara (que la IA em pregunti) | No lo sé todavía (que la IA me pregunte) | I don't know yet (let the AI ask me) |
| `brief_field_deadline_label` | Quant temps tens? | ¿Cuánto tiempo tienes? | How much time do you have? |
| `brief_deadline_1w` | 1 setmana | 1 semana | 1 week |
| `brief_deadline_2w` | 2 setmanes | 2 semanas | 2 weeks |
| `brief_deadline_1m` | 1 mes | 1 mes | 1 month |
| `brief_deadline_3m` | 3 mesos | 3 meses | 3 months |
| `brief_deadline_flexible` | Sense pressa | Sin prisa | No rush |
| `brief_deadline_unknown` | No ho sé | No lo sé | I don't know |
| `brief_err_name_or_problem` | Afegeix com a mínim un nom o un problema per continuar. | Añade al menos un nombre o un problema para continuar. | Add at least a name or a problem to continue. |
| `brief_err_out_of_scope` | Digues què queda fora o marca «No ho sé encara». | Di qué queda fuera o marca «No lo sé todavía». | Say what is out of scope or pick “I don't know yet”. |
| `brief_err_pii` | Això sembla un dato personal. Canvia'l per un àlies o un exemple inventat. | Esto parece un dato personal. Cámbialo por un alias o un ejemplo inventado. | This looks like personal data. Replace it with an alias or an invented example. |
| `brief_err_too_long` | Màxim {{max}} caràcters. | Máximo {{max}} caracteres. | Maximum {{max}} characters. |
| `brief_warn_unknown` | Ho marcarem com «sense definir» i la IA et preguntarà. | Lo marcaremos como «sin definir» y la IA te preguntará. | We will mark it as “undefined” and the AI will ask you. |
| `brief_counter` | {{count}}/{{max}} | {{count}}/{{max}} | {{count}}/{{max}} |

---

## 5. Pantalla 2 — El listón de calidad

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `brief_realworld_2_desc` | Una web que es veu bé però no es pot fer servir amb teclat, o que deixa escapar dades, és un problema per al client. Aquests compromisos són el que un recruiter pot comprovar. | Una web que se ve bien pero no se puede usar con teclado, o que deja escapar datos, es un problema para el cliente. Estos compromisos son lo que un recruiter puede comprobar. | A site that looks fine but cannot be used with a keyboard, or that leaks data, is a problem for the client. These commitments are what a recruiter can verify. |
| `brief_s2_title` | El llistó de qualitat: com sabrem que està bé? | El listón de calidad: ¿cómo sabremos que está bien? | The quality bar: how will we know it is good? |
| `brief_s2_intro` | Els tres primers compromisos són innegociables. Els dos últims els pots desactivar si el projecte no els necessita. | Los tres primeros compromisos son innegociables. Los dos últimos puedes desactivarlos si el proyecto no los necesita. | The first three commitments are non-negotiable. You can turn off the last two if the project does not need them. |
| `brief_quality_a11y_label` | Accessibilitat: que es pugui fer servir amb teclat i lector de pantalla | Accesibilidad: que se pueda usar con teclado y lector de pantalla | Accessibility: usable with keyboard and screen reader |
| `brief_quality_security_label` | Seguretat: que no es pugui injectar codi ni robar dades | Seguridad: que no se pueda inyectar código ni robar datos | Security: code cannot be injected and data cannot be stolen |
| `brief_quality_privacy_label` | Privadesa: sense dades personals reals | Privacidad: sin datos personales reales | Privacy: no real personal data |
| `brief_quality_performance_label` | Rendiment: que carregui ràpid al mòbil | Rendimiento: que cargue rápido en móvil | Performance: fast loading on mobile |
| `brief_quality_responsive_label` | Adaptable: que es vegi bé al mòbil i a l'escriptori | Adaptable: que se vea bien en móvil y escritorio | Responsive: looks right on mobile and desktop |
| `brief_quality_locked` | No es pot desactivar | No se puede desactivar | Cannot be turned off |
| `brief_quality_locked_hint` | És un mínim del curs. Qualsevol empresa el comprovarà. | Es un mínimo del curso. Cualquier empresa lo comprobará. | It is a course minimum. Any company will check it. |
| `brief_stack_label` | Amb què es construeix? (opcional) | ¿Con qué se construye? (opcional) | What will it be built with? (optional) |
| `brief_stack_placeholder` | Ex: HTML, CSS i JavaScript | Ej: HTML, CSS y JavaScript | e.g. HTML, CSS and JavaScript |
| `brief_stack_help` | Si ho deixes buit, proposarem una base senzilla segons el tipus de projecte. | Si lo dejas vacío, propondremos una base sencilla según el tipo de proyecto. | Leave it empty and we will propose a simple base for this project type. |
| `brief_criteria_label` | Criteris d'acceptació: com sabrem que està bé? | Criterios de aceptación: ¿cómo sabremos que está bien? | Acceptance criteria: how will we know it is good? |
| `brief_criteria_help` | Tres frases que es puguin comprovar mirant o provant. Si no ho saps, deixa-ho buit i la IA et proposarà criteris. | Tres frases que se puedan comprobar mirando o probando. Si no lo sabes, déjalo vacío y la IA te propondrá criterios. | Three sentences that can be checked by looking or testing. If you don't know, leave them empty and the AI will propose some. |
| `brief_criteria_placeholder_1` | Ex: es pot apuntar amb el teclat sense ratolí | Ej: se puede apuntar con el teclado sin ratón | e.g. can sign up with the keyboard, no mouse |
| `brief_criteria_placeholder_2` | Ex: les dades no es perden en recarregar | Ej: los datos no se pierden al recargar | e.g. data survives a page reload |
| `brief_criteria_placeholder_3` | Ex: és usable en un mòbil petit | Ej: es usable en un móvil pequeño | e.g. usable on a small phone |
| `brief_evidences_label` | Quines evidències guardaràs? | ¿Qué evidencias vas a guardar? | Which evidence will you keep? |
| `brief_evidences_help` | Les evidències són el que un recruiter pot obrir i comprovar. | Las evidencias son lo que un recruiter puede abrir y comprobar. | Evidence is what a recruiter can open and verify. |
| `brief_evidence_commit` | Commit (canvi desat al repositori) | Commit (cambio guardado en el repositorio) | Commit (saved change in the repository) |
| `brief_evidence_pr` | Pull request (canvi proposat i revisat) | Pull request (cambio propuesto y revisado) | Pull request (proposed and reviewed change) |
| `brief_evidence_screenshot` | Captura o vídeo | Captura o vídeo | Screenshot or video |
| `brief_evidence_test` | Test automàtic | Test automático | Automated test |
| `brief_evidence_audit` | Auditoria (Lighthouse, axe) | Auditoría (Lighthouse, axe) | Audit (Lighthouse, axe) |
| `brief_quality_extra_label` | Altre requisit de qualitat (opcional) | Otro requisito de calidad (opcional) | Other quality requirement (optional) |
| `brief_quality_extra_placeholder` | Ex: ha de funcionar sense connexió | Ej: tiene que funcionar sin conexión | e.g. it must work offline |
| `brief_quality_extra_help` | Només si tens algun requisit extra. | Solo si tienes algún requisito extra. | Only if you have an extra requirement. |

Ayudas desplegables reutilizadas (ya existen en los tres idiomas): `help_wcag_contrast` y `help_wcag_aria` (accesibilidad), `help_owasp_xss` y `help_owasp_secrets` (seguridad), `help_gdpr_zeropii` (privacidad), y el botón `wiz_help_toggle`.

Ayudas nuevas:

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `help_quality_perf` | Una web que triga 8 segons a obrir-se al mòbil fa que la gent marxi. Comprovar-ho: Lighthouse en mode mòbil i optimitza les imatges. | Una web que tarda 8 segundos en abrirse en el móvil hace que la gente se vaya. Comprobarlo: Lighthouse en modo móvil y optimiza las imágenes. | A site that takes 8 seconds to open on a phone makes people leave. How to check: Lighthouse in mobile mode and optimise images. |
| `help_quality_responsive` | Pantalles de mòbil, tauleta i ordinador tenen amplades molt diferents. Comprovar-ho: estreta la finestra i navega amb el mòbil; res no ha de quedar tallat ni sortir de la pantalla. | Pantallas de móvil, tableta y ordenador tienen anchos muy distintos. Comprobarlo: estrecha la ventana y navega con el móvil; nada debe quedar cortado ni salirse de la pantalla. | Phone, tablet and desktop screens are very different widths. How to check: narrow the window and browse on a phone; nothing should be cut off or overflow. |

---

## 6. Pantalla 3 — El encargo para la IA

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `brief_realworld_3_desc` | Demanar «fes-me una web» produeix respostes genèriques. Un encàrrec per fases, amb límit i criteris, és com treballa un equip: primer es pregunta, després es planifica, s'implementa una mica i es revisa. | Pedir «hazme una web» produce respuestas genéricas. Un encargo por fases, con límite y criterios, es como trabaja un equipo: primero se pregunta, después se planifica, se implementa un poco y se revisa. | Asking for “make me a website” gets generic answers. A phased brief with scope and criteria is how a team works: first ask, then plan, implement a bit and review. |
| `brief_s3_title` | El teu encàrrec per a la IA | Tu encargo para la IA | Your brief for the AI |
| `brief_s3_intro` | Tria amb quina IA treballes i en quina fase ets. L'encàrrec s'adapta sol. | Elige con qué IA trabajas y en qué fase estás. El encargo se adapta solo. | Pick the AI you work with and your current phase. The brief adapts by itself. |
| `brief_s3_tool_label` | Amb quina IA treballaràs? | ¿Con qué IA vas a trabajar? | Which AI will you work with? |
| `brief_tool_claude` | Claude | Claude | Claude |
| `brief_tool_chatgpt` | ChatGPT | ChatGPT | ChatGPT |
| `brief_tool_gemini` | Gemini | Gemini | Gemini |
| `brief_tool_copilot` | GitHub Copilot | GitHub Copilot | GitHub Copilot |
| `brief_tool_other` | Una altra | Otra | Another one |
| `brief_s3_phase_label` | En quina fase estàs? | ¿En qué fase estás? | Which phase are you in? |
| `brief_phase_explore` | Explorar | Explorar | Explore |
| `brief_phase_explore_hint` | Entendre el problema i fer-me preguntes | Entender el problema y hacerme preguntas | Understand the problem and ask me questions |
| `brief_phase_plan` | Planificar | Planificar | Plan |
| `brief_phase_plan_hint` | Dissenyar arquitectura, fitxers i tasques | Diseñar arquitectura, archivos y tareas | Design architecture, files and tasks |
| `brief_phase_implement` | Implementar | Implementar | Implement |
| `brief_phase_implement_hint` | Fer una tasca petita amb les seves proves | Hacer una tarea pequeña con sus pruebas | Do one small task with its tests |
| `brief_phase_review` | Revisar | Revisar | Review |
| `brief_phase_review_hint` | Auditar contra el brief, seguretat i accessibilitat | Auditar contra el brief, seguridad y accesibilidad | Audit against the brief, security and accessibility |
| `brief_s3_format_label` | Format de l'encàrrec | Formato del encargo | Brief format |
| `brief_format_xml` | Etiquetes XML (recomanat per a Claude) | Etiquetas XML (recomendado para Claude) | XML tags (recommended for Claude) |
| `brief_format_markdown` | Markdown (per a la resta d'eines) | Markdown (para el resto de herramientas) | Markdown (for the other tools) |
| `brief_format_hint` | S'ha triat sol segons l'eina. El pots canviar; el contingut és el mateix. | Se ha elegido solo según la herramienta. Puedes cambiarlo; el contenido es el mismo. | Chosen automatically for this tool. You can change it; the content is the same. |
| `brief_s3_preview_title` | Vista prèvia de l'encàrrec | Vista previa del encargo | Brief preview |
| `brief_s3_preview_help` | Cada bloc té una explicació. Passeja-hi amb el tabulador per llegir-les. | Cada bloque tiene una explicación. Recórrelos con el tabulador para leerlas. | Every block has an explanation. Tab through them to read it. |
| `brief_s3_preview_updated` | Vista prèvia actualitzada | Vista previa actualizada | Preview updated |
| `brief_s3_stale_note` | Has canviat dades del briefing. Aquesta vista prèvia ja les inclou: torna a copiar l'encàrrec. | Has cambiado datos del briefing. Esta vista previa ya los incluye: vuelve a copiar el encargo. | You changed briefing data. This preview already includes it: copy the brief again. |
| `brief_s3_btn_copy` | Copiar l'encàrrec | Copiar el encargo | Copy the brief |
| `brief_s3_btn_download` | Descarregar .md | Descargar .md | Download .md |
| `brief_s3_btn_save` | Desar al meu dossier | Guardar en mi dossier | Save to my dossier |
| `brief_s3_copied` | Encàrrec copiat al porta-retalls. | Encargo copiado al portapapeles. | Brief copied to the clipboard. |
| `brief_s3_copy_error` | No s'ha pogut copiar. Selecciona el text i copia'l manualment. | No se ha podido copiar. Selecciona el texto y cópialo manualmente. | Could not copy. Select the text and copy it manually. |
| `brief_s3_downloaded` | Descàrrega iniciada: {{filename}} | Descarga iniciada: {{filename}} | Download started: {{filename}} |
| `brief_s3_saved` | Encàrrec desat al dossier del navegador. | Encargo guardado en el dossier del navegador. | Brief saved to the browser dossier. |
| `brief_s3_checklist_title` | Abans d'enganxar-lo, comprova: | Antes de pegarlo, comprueba: | Before pasting it, check: |
| `brief_s3_chk_secrets` | No hi ha contrasenyes, claus ni tokens. | No hay contraseñas, claves ni tokens. | No passwords, keys or tokens. |
| `brief_s3_chk_pii` | No hi ha noms reals, correus, telèfons ni DNI. | No hay nombres reales, correos, teléfonos ni DNI. | No real names, emails, phone numbers or ID numbers. |
| `brief_s3_chk_scope` | L'abast i què queda fora estan clars. | El alcance y lo que queda fuera están claros. | Scope and exclusions are clear. |
| `brief_s3_chk_criteria` | Els criteris d'acceptació es poden comprovar. | Los criterios de aceptación se pueden comprobar. | Acceptance criteria can be checked. |
| `brief_s3_next_title` | I després, què? | ¿Y después, qué? | What next? |
| `brief_s3_next_desc` | Enganxa l'encàrrec a la teva IA, desa la resposta i anota què acceptes, canvies o rebutges. | Pega el encargo en tu IA, guarda la respuesta y anota qué aceptas, cambias o rechazas. | Paste the brief into your AI, keep the answer and note what you accept, change or reject. |
| `brief_empty_title` | Encara no hi ha res a ensenyar | Todavía no hay nada que enseñar | Nothing to show yet |
| `brief_empty_desc` | Posa un nom o explica el problema a la pantalla 1 i aquí apareixerà el teu encàrrec. | Pon un nombre o explica el problema en la pantalla 1 y aquí aparecerá tu encargo. | Add a name or explain the problem on screen 1 and your brief will appear here. |
| `brief_empty_cta` | Anar a l'encàrrec | Ir al encargo | Go to the brief |

### 6.1. Registro de IA

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `brief_log_title` | Registre d'ús de la IA | Registro de uso de la IA | AI usage log |
| `brief_log_desc` | Es guarda només en aquest navegador. No surt a internet. | Se guarda solo en este navegador. No sale a internet. | Stored only in this browser. It never goes online. |
| `brief_log_empty` | Encara no has generat cap encàrrec. | Todavía no has generado ningún encargo. | You have not generated any brief yet. |
| `brief_log_outcome_label` | Què has fet amb la resposta? | ¿Qué has hecho con la respuesta? | What did you do with the answer? |
| `brief_log_outcome_pending` | Pendent | Pendiente | Pending |
| `brief_log_outcome_accepted` | Acceptat | Aceptado | Accepted |
| `brief_log_outcome_changed` | Canviat per mi | Cambiado por mí | Changed by me |
| `brief_log_outcome_rejected` | Rebutjat | Rechazado | Rejected |
| `brief_log_event_copied` | Copiat | Copiado | Copied |
| `brief_log_event_downloaded` | Descarregat | Descargado | Downloaded |
| `brief_log_event_saved` | Desat al dossier | Guardado en el dossier | Saved to dossier |
| `brief_log_note_label` | Nota (opcional) | Nota (opcional) | Note (optional) |
| `brief_log_note_placeholder` | Ex: vaig canviar les taules per llistes | Ej: cambié las tablas por listas | e.g. I replaced tables with lists |
| `brief_log_full` | Registre ple (200 entrades). No s'hi poden afegir més. | Registro lleno (200 entradas). No se pueden añadir más. | Log full (200 entries). No more can be added. |

---

## 7. Claves del contrato de prompt

Etiquetas de bloque y sus explicaciones (pantalla 3). Los **textos** de bloques, fases, calidades y fallbacks están en [01-contrato-prompt-v1.md](01-contrato-prompt-v1.md) §§5–7.

### 7.1. Etiquetas y explicaciones de bloque

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `prompt_blk_rol` | Rol | Rol | Role |
| `prompt_blk_rol_hint` | Li diu a la IA quin paper ha de fer: assistir-te, no decidir per tu. | Le dice a la IA qué papel debe hacer: asistirte, no decidir por ti. | Tells the AI its role: assist you, not decide for you. |
| `prompt_blk_contexto` | Contexto | Contexto | Context |
| `prompt_blk_contexto_hint` | El problema, el tipus de projecte, el termini i la fase. | El problema, el tipo de proyecto, el plazo y la fase. | The problem, project type, deadline and phase. |
| `prompt_blk_usuarios` | Usuarios | Usuarios | Users |
| `prompt_blk_usuarios_hint` | Per a qui construïm. | Para quién construimos. | Who we are building for. |
| `prompt_blk_alcance` | Alcance | Alcance | Scope |
| `prompt_blk_alcance_hint` | Què sí i què no entra en aquest lliurament. | Qué sí y qué no entra en esta entrega. | What is in and what is out of this delivery. |
| `prompt_blk_requisitos` | Requisitos | Requisitos | Requirements |
| `prompt_blk_requisitos_hint` | Les accions clau que ha de poder fer. | Las acciones clave que debe poder hacer. | The key actions it must support. |
| `prompt_blk_calidad` | Calidad | Calidad | Quality |
| `prompt_blk_calidad_hint` | Accessibilitat, seguretat, privadesa i rendiment. | Accesibilidad, seguridad, privacidad y rendimiento. | Accessibility, security, privacy and performance. |
| `prompt_blk_restricciones` | Restricciones | Restricciones | Constraints |
| `prompt_blk_restricciones_hint` | Amb què es construeix i què no es pot fer. | Con qué se construye y qué no se puede hacer. | What it is built with and what must not be done. |
| `prompt_blk_proceso` | Proceso | Proceso | Process |
| `prompt_blk_proceso_hint` | Els passos que ha de seguir la IA en aquesta fase. | Los pasos que debe seguir la IA en esta fase. | The steps the AI must follow in this phase. |
| `prompt_blk_formato` | Formato | Formato | Format |
| `prompt_blk_formato_hint` | Com volem la resposta. | Cómo queremos la respuesta. | How we want the answer. |
| `prompt_blk_criterios` | Criterios | Criterios | Criteria |
| `prompt_blk_criterios_hint` | Com comprovarem que està bé. | Cómo comprobaremos que está bien. | How we will check it is good. |
| `prompt_blk_verificacion` | Verificación | Verificación | Verification |
| `prompt_blk_verificacion_hint` | Amb quines eines o evidències es revisa. | Con qué herramientas o evidencias se revisa. | Which tools or evidence are used to review it. |
| `prompt_blk_registro_ia` | Registro de IA | Registro de IA | AI log |
| `prompt_blk_registro_ia_hint` | Què ha proposat la IA i què has decidit tu. | Qué ha propuesto la IA y qué has decidido tú. | What the AI proposed and what you decided. |

### 7.2. Nombres de fase, plazos y stacks

| Clave | CA | ES | EN |
| :--- | :--- | :--- | :--- |
| `prompt_phase_explore_name` | Explorar | Explorar | Explore |
| `prompt_phase_plan_name` | Planificar | Planificar | Plan |
| `prompt_phase_implement_name` | Implementar | Implementar | Implement |
| `prompt_phase_review_name` | Revisar | Revisar | Review |
| `prompt_plazo_1w` | 1 setmana | 1 semana | 1 week |
| `prompt_plazo_2w` | 2 setmanes | 2 semanas | 2 weeks |
| `prompt_plazo_1m` | 1 mes | 1 mes | 1 month |
| `prompt_plazo_3m` | 3 mesos | 3 meses | 3 months |
| `prompt_plazo_flexible` | Sense pressa (flexible) | Sin prisa (flexible) | No rush (flexible) |
| `prompt_stack_crud` | HTML, CSS i JavaScript amb dades simulades al navegador | HTML, CSS y JavaScript con datos simulados en el navegador | HTML, CSS and JavaScript with simulated data in the browser |
| `prompt_stack_api` | Contracte OpenAPI 3.1 i dades simulades al navegador | Contrato OpenAPI 3.1 y datos simulados en el navegador | OpenAPI 3.1 contract and simulated data in the browser |

### 7.3. Claves del contrato definidas en 01

Para no duplicar textos, estas claves están definidas con su valor CA/ES/EN en [01-contrato-prompt-v1.md](01-contrato-prompt-v1.md):

- Bloques fijos y etiquetas de contexto: `prompt_rol_body`, `prompt_restricciones_reglas`, `prompt_verificacion_base`, `prompt_registro_ia_body`, `prompt_ctx_*`, `prompt_alcance_*`.
- Calidad: `prompt_quality_{a11y|security|privacy|performance|responsive}`.
- Fases: `prompt_phase_{explore|plan|implement|review}_{objetivo|proceso|formato|prohibicion}`.
- Fallbacks: `prompt_fallback_*`.

Recuento total del contrato: **65 claves × 3 idiomas = 195**.

---

## 8. Claves reutilizadas y deprecadas

### 8.1. Se reutilizan tal cual (no cambian)

`wiz_realworld_title`, `wiz_help_toggle`, `help_wcag_contrast`, `help_wcag_aria`, `help_owasp_xss`, `help_owasp_secrets`, `help_gdpr_zeropii`, `app_title`, `skip_to_main`, `role_*`, `lang_label`, `btn_print`, `inspector_title`, `wcag_badge`, `owasp_badge`, `legal_notice`, y todas las claves de `cr_*`, `ats_*`, `kb_*`.

### 8.2. Se deprecan al implementar el nuevo wizard

`view_wizard_title`, `view_wizard_desc`, `wiz_step0_badge`, `wiz_step0_title`, `wiz_proj_name`, `wiz_proj_placeholder`, `wiz_proj_goal`, `wiz_goal_placeholder`, `wiz_btn_generate`, `wiz_btn_copy`, `wiz_copied_msg`, `wiz_step1_badge`, `wiz_step1_title`, `chk_wcag_contrast`, `chk_wcag_aria`, `chk_owasp_xss`, `chk_owasp_secrets`, `chk_gdpr_zeropii`, `wiz_score_label`, `wiz_prompt_template`, `wiz_realworld_desc`.

Regla: una clave solo se borra cuando ya no la referencia ningún `.js` ni `.html` y los tres JSON siguen sincronizados. Hasta entonces se deja tal cual para no romper el arnés.

### 8.3. Claves existentes solo con cambio de valor

- `nav_wizard` → “01. Briefing professional” / “01. Briefing profesional” / “01. Professional briefing”.

---

## 9. Comprobaciones de la fase de implementación

1. Las mismas claves en `ca.json`, `es.json`, `en.json` (`pnpm test`).
2. Cero cadenas visibles fuera de i18n (revisión manual de `cloud-wizard.js` y sus futuros módulos).
3. Todo marcador `{{...}}` tiene su sustitución en el módulo.
4. Sin siglas sueltas (OWASP, WCAG, XSS, CRUD, XML) sin ayuda desplegable o sin su versión en lenguaje llano.
5. Sin HTML dentro de cadenas i18n.
