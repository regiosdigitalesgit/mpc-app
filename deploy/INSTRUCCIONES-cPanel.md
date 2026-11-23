# Publicar MPC México en cPanel (versión de pruebas: nuevo.mpc.mx)

Archivo: `mpc-deploy.zip` (~51 MB). Es el sitio ya compilado: no hay que compilar nada en el servidor.
Está configurado para **https://nuevo.mpc.mx** y **oculto de Google** (robots.txt bloquea todo y cada página lleva `noindex`).

> El zip trae `.env.production` con el usuario y la contraseña del panel. No lo compartas ni lo subas a un lugar público.

## Qué trae el zip
| Archivo o carpeta | Para qué sirve |
|---|---|
| `app.js` | Archivo de arranque que cPanel ejecuta |
| `server.js`, `.next-build/`, `node_modules/`, `src/` | El sitio compilado y lo mínimo para correrlo |
| `public/` | Imágenes, fuentes, estilos y scripts |
| `data/` | Todo lo que se edita desde el panel: textos, menú, cursos, vacantes, artículos, casos, productos, formularios, SEO. El CRM va vacío |
| `.env.production` | Usuario y contraseña del panel, secreto de sesión (generado solo para este servidor), dominio y modo oculto |

## Requisitos
- cPanel con **Setup Node.js App** (CloudLinux / Passenger).
- **Node.js 26** (recomendado, la más reciente). Probado también en 24.22.2 y 22.23.4: las tres pasan todas las pruebas.
- Si el hosting solo ofrece la 22, debe ser **22.23.4 o posterior** (actualización de seguridad del 20 oct 2026). No uses versiones anteriores a 22.23.4.
- El paquete es JavaScript puro (sin binarios), así que cambiar de versión de Node más adelante no requiere volver a compilar: basta con elegirla en Setup Node.js App y presionar Restart.

## Pasos

0. **Crea el subdominio** (si no existe)
   - cPanel → **Domains** → **Create A New Domain** → `nuevo.mpc.mx`. Desmarca "Share document root".
   - Si el DNS de `mpc.mx` **no** está en este cPanel (por ejemplo, en Cloudflare o en otro proveedor), crea allá un registro **A** `nuevo` que apunte a la IP de este hosting. La IP aparece en cPanel → General Information → Shared IP Address.

1. **Crea la aplicación**
   - cPanel → **Setup Node.js App** → **Create Application**.
   - Node.js version: **26.x** (o la más reciente disponible; si es 22, que sea 22.23.4 o posterior). En la pantalla de la app se ve el número exacto.
   - Application mode: **Production**.
   - Application root: `mpc` (se crea en tu home: `/home/TU_USUARIO/mpc`).
   - Application URL: `nuevo.mpc.mx`, sin subcarpeta.
   - Application startup file: `app.js`.
   - Clic en **Create**. **No** presiones "Run NPM Install".

2. **Detén la app.** En la misma pantalla, presiona **Stop App**.

3. **Sube el zip**
   - cPanel → **File Manager** → entra a la carpeta `mpc`.
   - Borra lo que cPanel haya creado ahí (normalmente un `app.js` de ejemplo y `public`). Si ves un acceso directo llamado `node_modules`, déjalo para el paso 4.
   - **Upload** → `mpc-deploy.zip`.
   - Clic derecho en el zip → **Extract** → extrae en la misma carpeta `mpc`.
   - Activa **Settings → Show Hidden Files** para confirmar que existen `.env.production` y `.next-build`.
   - Borra el zip de la carpeta cuando termine de extraerse.

4. **Sobre `node_modules`** (solo si cPanel marca un error)
   - Si al arrancar ves *"application should not contain folder node_modules"*, borra la carpeta `node_modules` que venía en el zip.
   - Luego presiona **Run NPM Install** en Setup Node.js App. Instala lo mismo desde `package.json`.

5. **Arranca.** Setup Node.js App → **Start App** (o **Restart**). Abre `nuevo.mpc.mx`: debe cargar el inicio.

6. **SSL.** cPanel → **SSL/TLS Status** → **Run AutoSSL**, para que abra con `https://`.

## Después de publicar (importante)
1. **Cambia la contraseña del panel.** Entra a `https://nuevo.mpc.mx/admin/` → **Acceso y contraseña** y pon una nueva.
2. **Configura el correo.**
   - Panel → **Correo electrónico**: servidor SMTP, usuario, contraseña y el correo que recibirá los avisos.
   - Con una cuenta del mismo cPanel, el servidor es `mail.mpc.mx`, puerto 465.
   - Sin esto los formularios sí se guardan en **Contactos (CRM)**, pero no llega aviso por correo.
3. **Prueba los formularios.** Envía uno desde `/contacto/`, una inscripción desde un curso y una postulación con CV desde `/carreras/`. Revisa que aparezcan en **Contactos** y que el CV se abra desde el panel.
4. **Revisa que esté oculto.** `https://nuevo.mpc.mx/robots.txt` debe decir `Disallow: /`.

## Subir una versión nueva (mientras sigue en pruebas)
- En la computadora: `node scripts/build-deploy.mjs` → genera `deploy/mpc-actualizacion.zip`.
- En el servidor: **Stop App** → sube `mpc-actualizacion.zip` a `mpc/` → **Extract** (reemplazar archivos) → **Restart**.
- Ese zip **no trae `data/` ni `.env.production`**: no pisa lo que el cliente editó en el panel ni su contraseña.

## Lanzar en mpc.mx (producción)
Cuando el sitio pase de pruebas a definitivo:
1. En `mpc/.env.production` cambia `SITE_URL=https://nuevo.mpc.mx` por `SITE_URL=https://mpc.mx` y **borra la línea `SITE_NOINDEX=1`**.
2. En Setup Node.js App cambia el Application URL a `mpc.mx` (o crea la app ahí con la misma carpeta) y presiona **Restart**.
3. Corre AutoSSL para `mpc.mx`, revisa que `https://mpc.mx/robots.txt` ya permita el acceso y envía `https://mpc.mx/sitemap.xml` a Google Search Console.
4. Las URLs del WordPress anterior (blog por fecha, `/producto/…`, `/tienda`, etc.) ya redirigen solas a las nuevas.

## Respaldo
Respalda la carpeta `mpc/data/` con regularidad (File Manager → Compress). Es lo único que cambia con el uso del sitio: textos, CRM, CV recibidos e imágenes subidas.

## Si algo falla
- **Página en blanco o error 503:** revisa en Setup Node.js App que la versión de Node sea 26 (o 22.23.4 como mínimo) y presiona Restart. El detalle del error está en `mpc/stderr.log`.
- **El panel no guarda cambios:** la carpeta `data/` y sus archivos deben tener permiso de escritura (755 en carpetas, 644 en archivos).
- **No carga en https:** espera a que AutoSSL termine (puede tardar unos minutos) y que el DNS de `nuevo` ya apunte al hosting.
