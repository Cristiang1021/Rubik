# Rubik — Ideas que encajan

Web de Rubik, agencia de marketing y publicidad. Un cubo de Rubik 3D se resuelve con el scroll como metáfora del proceso creativo.

Es un sitio estático: en local se desarrolla con Vite y, en el servidor, Nginx sirve la carpeta `dist/` ya construida. Node.js hace falta para construir, no para atender visitas.

## Qué subir a GitHub

Sube el repositorio completo **excepto** `node_modules/` y `dist/`. Git ya los ignora.

Hacen falta:

- `index.html`, `src/`, `public/`
- `package.json`, `package-lock.json`, `vite.config.js`
- `scripts/`, `campaigns.png`, `src/team/` (originales para regenerar imágenes)
- `logos web/` (archivos oficiales de marca)
- `deploy/`, `README.md`, `.gitignore`

No subas:

- `node_modules/` (se instala con `npm ci`)
- `dist/` (se genera con `npm run build`)

En GitHub: crea un repositorio vacío y, en esta carpeta:

```bash
git remote add origin https://github.com/TU-USUARIO/rubik-studio.git
git add .
git commit -m "Prepara Rubik Studio para GitHub y Debian"
git branch -M main
git push -u origin main
```

Si el remoto ya existe, omite `git remote add`.

## Ejecutar en local

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ en local
npm run images    # regenera public/img/ a partir de campaigns.png y src/team/
```

Para comparar las dos variantes del final: `?final=light` (por defecto) o `?final=dark`.

## Publicar en Debian con dominio

En el servidor solo hace falta el contenido de `dist/`. Nginx lo sirve; no hace falta dejar Node corriendo.

### 1. DNS

En el panel del dominio crea:

| Tipo | Nombre | Valor |
|---|---|---|
| A | `@` | IP pública del servidor |
| A | `www` | IP pública del servidor |

Espera a que resuelva antes de pedir el certificado HTTPS.

### 2. Clonar y construir

```bash
sudo apt-get update
sudo apt-get install -y git curl ca-certificates
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

git clone https://github.com/TU-USUARIO/rubik-studio.git
cd rubik-studio
sudo bash deploy/install-debian.sh tu-dominio.com
```

El script instala Nginx, ejecuta `npm ci` y `npm run build`, copia `dist/` a `/var/www/rubik-studio` y activa el sitio.

Sin dominio todavía:

```bash
sudo bash deploy/install-debian.sh
```

Luego abre `http://IP-DEL-SERVIDOR`.

### 3. HTTPS

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
```

### 4. Actualizar más adelante

```bash
cd rubik-studio
git pull
sudo bash deploy/update.sh
```

### Alternativa: subir solo `dist/`

Si no quieres Node en el servidor, construye en tu PC y sube únicamente la carpeta generada:

```bash
npm ci
npm run build
scp -r dist/* usuario@IP-DEL-SERVIDOR:/var/www/rubik-studio/
```

En Debian, Nginx debe apuntar a `/var/www/rubik-studio` (el archivo de ejemplo está en `deploy/nginx.conf`).

## Qué no hace falta en el servidor

Una vez publicado, el servidor **no** necesita:

- `node_modules/`
- `src/`, `src/team/`, `campaigns.png`
- `logos web/`, `scripts/`, `deploy/`
- el código fuente de Vite

Esos archivos sí se quedan en GitHub para poder reconstruir el sitio.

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
- `deploy/`: Nginx y scripts para Debian.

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
