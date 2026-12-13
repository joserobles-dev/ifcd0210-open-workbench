# Skill #03: ¿Qué es GitHub Actions (CI/CD) y por qué salva proyectos?

## ¿Para qué sirve esto en la vida real? (Para neófitos y no-programadores)
Imagina que trabajas en un estudio de diseño o desarrollo web con más compañeros (o con ayuda de Inteligencias Artificiales). A veces, alguien sube un cambio un viernes por la tarde y, sin darse cuenta, borra una traducción en catalán, rompe la seguridad de un formulario o deja un enlace roto. Si nadie lo revisa, el lunes el cliente ve la web rota.

**GitHub Actions** es como contratar a un **inspector de calidad automático (un robot)** que vive en los servidores de GitHub. Cada vez que alguien sube código (`git push`), este robot se despierta solo, descarga el proyecto en un ordenador limpio en la nube y pasa todas las pruebas que le hayas programado. Si algo falla, enciende una **cruz roja (❌)** y avisa al equipo antes de que el error llegue al cliente.

---

## ¿Qué buscamos concretamente en IFCD0210 Open Workbench?
En nuestro archivo `.github/workflows/ci.yml`, hemos programado nuestro robot para que, de forma 100% gratuita, ejecute nuestro **Test Harness #01 (`pnpm test`)** en cada subida y certifique 4 cosas innegociables:
1. **Traducción completa (`i18n`):** Que no falte ni sobre ninguna frase entre Catalán (`ca`), Castellano (`es`) e Inglés (`en`).
2. **Seguridad CSP (`OWASP`):** Que nadie haya colado estilos en línea (`style="..."`) que rompan nuestra política de seguridad.
3. **Accesibilidad (`WCAG AAA`):** Que el idioma principal (`lang="ca"`) y las etiquetas semánticas sigan intactas.
4. **Impresión (`@media print`):** Que la hoja de estilos de impresión siga enlazada para exportar informes limpios.

---

## Lección Aprendida en Vivo (Post-Mortem #01)
Al configurar nuestro primer *workflow*, el robot falló a los **9 segundos** con una cruz roja porque especificamos la versión de `pnpm` en dos sitios a la vez (`package.json` y `ci.yml`). 
- **Por qué fue útil:** Nos enseñó que la configuración debe tener una **única fuente de verdad** (*Single Source of Truth*). Al dejar la versión únicamente en `package.json`, el robot pasó todas las pruebas en verde (`✅`).
