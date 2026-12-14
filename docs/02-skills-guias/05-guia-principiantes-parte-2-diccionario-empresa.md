# Guía Narrativa (Parte 2): Diccionario de Ingeniería Traducido a la Vida Real

## ¿Por qué tantos nombres raros?
En informática se usan muchas siglas en inglés que intimidan al principio. Sin embargo, detrás de cada una hay una idea de puro sentido común. Aquí tienes la traducción de todo lo que aplica este proyecto por dentro:

---

### 1. DRY (*Don't Repeat Yourself* – No te repitas)
- **En lenguaje cotidiano:** Si tienes el teléfono de un cliente apuntado en 15 post-its distintos y cambia de número, tendrás que buscar y corregir los 15 papeles (y seguro que te olvidas alguno). Si lo apuntas en una única agenda central, solo lo cambias una vez.
- **Cómo lo usamos en nuestro proyecto:** En lugar de escribir el color verde esmeralda (`#0b4f3f`) cien veces en distintos archivos, lo guardamos una sola vez en `tokens.css` bajo el nombre `--accent-primary`. Si mañana queremos cambiar el color de toda la web, editamos una sola línea.

### 2. SOLID (Los 5 principios de orden en el código)
- **En lenguaje cotidiano:** En un restaurante, el cocinero cocina, el camarero sirve mesas y el contable lleva las facturas. Si el cocinero tuviera que salir a cobrar cada mesa, la cocina se quemaría.
- **Cómo lo usamos en nuestro proyecto:** Aplicamos especialmente la **"S" (*Single Responsibility* – Responsabilidad Única)**. Nuestro archivo `sanitizer.js` solo limpia textos peligrosos; `storage.js` solo guarda datos; `ats-radar.js` solo pinta el buscador. Si algo falla en el buscador, sabemos exactamente qué archivo abrir sin tocar el resto.

### 3. WCAG 2.2 Nivel AAA (Accesibilidad Web Máxima)
- **En lenguaje cotidiano:** Construir un edificio con rampas, ascensor con braille y carteles grandes y nítidos para que pueda entrar cualquier persona, vaya en silla de ruedas, tenga baja visión o lleve un carrito de bebé.
- **Cómo lo usamos en nuestro proyecto:** Usamos colores con contraste extremo (mínimo 7:1), botones grandes fáciles de pulsar (mínimo 44x44 píxeles), etiquetas HTML5 semánticas para lectores de pantalla de personas ciegas y navegación completa usando solo la tecla `Tab` del teclado.

### 4. OWASP Top 10 y CSP (Seguridad desde el Diseño)
- **En lenguaje cotidiano:** Poner cerraduras de seguridad en las puertas y no dejar las llaves debajo del felpudo.
- **Cómo lo usamos en nuestro proyecto:**
  - **Anti-XSS (`sanitizer.js`):** Si alguien escribe código malicioso dentro de un formulario, nuestro sistema lo neutraliza antes de mostrarlo.
  - **CSP (*Content Security Policy*):** Una regla en `index.html` que prohíbe al navegador ejecutar scripts o estilos intrusos que no vengan de nuestros propios archivos.
  - **Cero Secretos:** Nunca subimos contraseñas ni claves privadas a GitHub.

### 5. CI/CD y Test Harnesses (El Inspector Robot en la Nube)
- **En lenguaje cotidiano:** Antes de que un coche salga de la fábrica, pasa por un túnel de revisión automática que comprueba frenos, luces y emisiones. Si una luz falla, el coche no sale a la calle.
- **Cómo lo usamos en nuestro proyecto:**
  - **Test Harness (`audit-frontend.mjs`):** Es nuestro túnel de revisión. Un pequeño programa que revisa automáticamente si falta alguna traducción entre Catalán, Castellano e Inglés, o si alguien coló un estilo prohibido.
  - **CI (*Continuous Integration* con GitHub Actions):** Cada vez que subes cambios a GitHub (`git push`), un robot en la nube ejecuta ese túnel de revisión y te pone una marca verde (`✅`) si todo está sano o una cruz roja (`❌`) si rompiste algo.

### 6. Hojas de Estilo `@media print` (Diseño de Impresión)
- **En lenguaje cotidiano:** Cuando imprimes una receta de internet, no quieres gastar tinta imprimiendo los menús laterales, los anuncios ni los botones de "Compartir"; solo quieres los ingredientes y los pasos.
- **Cómo lo usamos en nuestro proyecto:** Nuestro archivo `print.css` detecta cuando pulsas **Imprimir Informe** (`Ctrl + P`), esconde automáticamente los botones y barras de navegación, y maqueta los datos en blanco y negro limpio listos para entregar en papel o guardar en PDF.
