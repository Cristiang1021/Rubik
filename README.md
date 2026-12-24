# Rubik Studio — Ideas que encajan (v4)

Código fuente de la versión 4 publicada. El sitio es estático: HTML, CSS y JavaScript sin frameworks, dependencias de Node.js ni compilación.

## Ejecutar en VS Code

1. Extrae el archivo ZIP.
2. Abre la carpeta rubik-studio en VS Code (Archivo > Abrir carpeta).
3. Instala la extensión Live Server, si aún no la tienes.
4. Haz clic derecho sobre index.html y elige Open with Live Server.

Alternativa, si tienes Python instalado: desde la carpeta del proyecto, ejecuta
`python -m http.server 8000` y abre http://localhost:8000.

## Estructura

- index.html: contenido, etapas de la agencia, portafolio y formulario.
- style.css: diseño editorial, colores, tipografía, transiciones y adaptación responsive.
- app.js: renderizado del cubo 3D en Canvas, secuencia de movimientos reversible, animación vinculada al scroll y generación del brief.
- campaigns.png: composición de imágenes de las tres campañas ilustrativas.
- fonts/: tipografías locales y licencias correspondientes.

## Personalización

- Modifica las etiquetas de los artículos de clase scene y sus atributos data-color en index.html.
- En style.css ajusta --brand, los fondos de las etapas y las reglas responsive.
- La cara final violeta está definida en el arreglo faces en app.js.
- Reemplaza campaigns.png con tus propios recursos manteniendo la proporción o ajustando los estilos de recorte.
- El formulario prepara un brief local que se puede copiar. No envía datos a un servidor.

Las campañas FIZZ, MOVE y MODO son ejemplos ficticios. Sustituye los conceptos, logotipo y colores provisionales por la identidad y las campañas reales de la agencia.

## Publicación

Sube el contenido de esta carpeta a cualquier hosting estático. No se incluye la configuración privada del sitio alojado ni su historial Git.
