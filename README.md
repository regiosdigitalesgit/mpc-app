# MPC México — sitio + panel de administración

Réplica de https://mpcmx.regiosdigitales.com (WordPress + Elementor + WooCommerce) sobre la base
estándar de `fletrack-app`: Next.js 15, contenido en `data/*.json` y panel en `/admin`.

## Arrancar
```
npm install
npm run dev        # http://localhost:3006
```
Acceso al panel: usuario y contraseña en `.env.local` (`ADMIN_USER` / `ADMIN_PASS`).
Al cambiarla desde **/admin → Acceso y contraseña** se guarda cifrada en `data/auth.json` y esa tiene prioridad.

## Qué se administra desde /admin
- **Artículos** (`/blog/<slug>/`), **Casos de estudio** (`/casos-de-estudio/<slug>/`), **Productos** (`/productos/<slug>/`, con cotización, sin carrito) y **Vacantes** (se listan en `/carreras/`).
- **Contactos (CRM)**: mensajes del formulario y del chatbot, con su origen (producto o vacante desde la que escribieron).
- **Editar páginas**: editor visual o HTML de cada página (solo el `<main data-page-content>`), sus imágenes y su SEO.
- **Imágenes**, **Menú** (barra ordenable, mega menús Soluciones e Industrias, desplegable Recursos), **Footer**, **SEO**, **Chatbot** (apagado por defecto), **Formularios**, **Correo (SMTP)** y **Acceso**.

## Dónde está cada cosa
- `src/site.config.js` — marca, módulos activos y lista de páginas (`PAGE_GROUPS`).
- `src/site/site.mjs` — header, footer y componentes. `src/site/pages.mjs` — plantillas y rutas.
- `src/site/content/*.json` — textos de las plantillas, migrados del original. Los 4 servicios comparten una plantilla.
- `public/styles.css` (sistema de diseño) y `public/pages.css` (páginas internas). Fuentes propias en `public/fonts`.
- `data/*.json` — contenido administrable. `data/uploads/` — imágenes subidas desde el panel.

## Scripts
- `node scripts/migrate-wp.mjs` — vuelve a traer artículos, casos y productos del WordPress original (reescribe esos tres JSON).
- `node scripts/seed-data.mjs` — regenera menú, footer, formularios, SEO, correo (no toca contenido ni contactos).

## Pruebas (con el servidor encendido)
- `node tests/e2e.mjs` — entra al panel, cambia cada módulo, verifica el sitio y restaura todo.
- `node tests/content-compare.mjs [--detalle]` — % de coincidencia de texto contra el original por URL.
- `node tests/overflow.mjs` — desbordes horizontales en 7 anchos (necesita `puppeteer-core`).
- `qa/capturas/` — comparaciones lado a lado original | nuevo.

## Medidas del original (para ajustes futuros)
Contenedor fluido: 150 px por lado sin ancho máximo (≥1201 px); 60 px en tablet y 25 px en móvil (reglas propias:
el original mantiene 150 px hasta 768 px). Secciones con 150 px de margen vertical. Tipografía Switzer (títulos 48/64/80 px,
texto 19.2 px) y Zalando Sans Expanded en etiquetas. Azul #0057FF, lima #C8FF00, tinta #050E2B.

## Publicar
- **Desde GitHub (Hostinger u otro hosting Node.js):** cada push publica solo. Variables y pasos en `DEPLOY.md`;
  lo editado en el panel se guarda en `DATA_DIR`, fuera del proyecto.

### ZIP para cPanel (Setup Node.js App)
- `node scripts/build-deploy.mjs` — compila y arma `deploy/mpc-deploy.zip` (primera publicación, con `data/` y `.env.production`)
  y `deploy/mpc-actualizacion.zip` (versiones nuevas, sin `data/` ni `.env.production`). Por defecto: `https://nuevo.mpc.mx`, oculto de Google.
- Producción: `node scripts/build-deploy.mjs https://mpc.mx --index`, o en el servidor cambiar `SITE_URL` y quitar `SITE_NOINDEX=1` en `.env.production`.
- Paso a paso para el hosting: `deploy/INSTRUCCIONES-cPanel.md`.
