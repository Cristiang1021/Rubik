# Rubik — Ideas que encajan (v5, en desarrollo)

Web de Rubik, agencia de marketing y publicidad. Un cubo de Rubik 3D se resuelve con el scroll como metáfora del proceso creativo.

## Ejecutar

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # versión de producción en dist/
npm run preview   # sirve dist/ localmente
npm run images    # regenera public/img/ (AVIF, WebP, JPG) a partir de campaigns.png
```

Para comparar las dos variantes del final: `?final=light` (por defecto) o `?final=dark`.

## Estructura

- `index.html`: contenido, etapas del proceso, portafolio y formulario.
- `src/main.js`: punto de entrada (tipografía, estilos, inicialización).
- `src/journey.js`: escenas, progreso y capítulos vinculados al scroll.
- `src/cube/webgl-cube.js`: cubo WebGL (Three.js); `src/cube/canvas-cube.js` es la alternativa en Canvas 2D.
- `src/scroll-fx.js`: animaciones de campañas, equipo y contacto ligadas al scroll (reversibles).
- `src/team.js` y `src/data/team.js`: sección «Nuestro equipo». Los nombres, cargos, descripciones y fotos
  se editan solo en `src/data/team.js`; las fotos van en `public/img/team/` (retrato vertical, fondo neutro).
- `src/brand.js`: colores corporativos oficiales.
- `src/styles/main.css`: tokens de color, tipografía, composición y responsive.
- `public/brand/`: logotipos e isotipos oficiales, copiados sin modificar desde `logos web/`.

## Identidad

Los logotipos se usan siempre desde los SVG oficiales; no se reconstruyen con texto ni CSS.

| Archivo | Origen en `logos web/` | Uso |
|---|---|---|
| `rubik-logo-color.svg` | `texto completo/SVG/Mesa de trabajo 2.svg` | Cabecera sobre fondos claros |
| `rubik-logo-white.svg` | `texto completo/b&n/SVG B/Mesa de trabajo 2.svg` | Cabecera en el final oscuro y pie |
| `rubik-icon-color.svg` | `texto completo/SVG/Mesa de trabajo 4.svg` | Transformación final del cubo |
| `favicon.svg` | `texto completo/SVG/Mesa de trabajo 5.svg` | Favicon |
| `rubik-r-white.svg` | `variantes/R blanca/SVG/Mesa de trabajo 4.svg` | Sección de contacto (fondo morado) |
| `rubik-r-purple.svg` | `variantes/R morado/SVG/Mesa de trabajo 4.svg` | Reservado para fondos claros |

Inter es la única tipografía de interfaz. Los colores puros de la paleta se usan en superficies y en el cubo; para texto pequeño hay variantes `--*-ink` con contraste AA.

Las campañas FIZZ, MOVE y MODO son ejemplos ficticios.
