# Publicar MPC México desde GitHub (Hostinger u otro hosting Node.js)

Cada `git push` a `main` vuelve a publicar el sitio solo. Lo editado en el panel vive en `DATA_DIR`,
fuera del proyecto, y no se toca al publicar.

## 1. Conectar el repositorio
En el hosting: **Deploy your web app → Import your Git repository** → `regiosdigitalesgit/mpc-app`, rama `main`.
GitHub pedirá autorizar al hosting para la organización `regiosdigitalesgit`.

| Ajuste | Valor |
|---|---|
| Framework | Next.js |
| Versión de Node | **24** (mínimo 22.23.4) |
| Comando de instalación | `npm install` |
| Comando de compilación | `npm run build` |
| Comando de arranque | `npm start` |
| Puerto | el que asigne el hosting (la app usa la variable `PORT`) |

## 2. Variables de entorno (obligatorias)
Se agregan en el panel del hosting, **nunca** en GitHub.

| Variable | Valor |
|---|---|
| `ADMIN_USER` | `admin` (o el usuario que quieras) |
| `ADMIN_PASS` | una contraseña segura (mínimo 8 caracteres) |
| `JWT_SECRET` | una cadena larga y aleatoria (64 caracteres o más) |
| `SITE_URL` | `https://nuevo.mpc.mx` (al lanzar: `https://mpc.mx`) |
| `SITE_NOINDEX` | `1` mientras sea la versión de pruebas (oculta el sitio de Google); quítala al lanzar en mpc.mx |
| `DATA_DIR` | una carpeta **fuera** del proyecto, con ruta completa, p. ej. `/home/u123456789/mpc-data` |

**Por qué `DATA_DIR`:** ahí se guarda todo lo que se edita en el panel: textos, menú, cursos, productos,
vacantes, prospectos, cotizaciones, usuarios, la contraseña cambiada, las imágenes subidas y los CV.
Si quedara dentro del proyecto, cada publicación podría borrarlo.

**La primera vez** la carpeta puede estar vacía (o ni existir): el sitio usa el contenido inicial que viene en
`data/` del repositorio. En cuanto alguien guarda algo en el panel, ese archivo se escribe en `DATA_DIR` y desde
entonces esa copia manda. Los archivos que nadie ha editado siguen tomando lo que venga en el repositorio.

Para saber la ruta completa de tu carpeta personal: en el administrador de archivos del hosting aparece al
inicio (por ejemplo `/home/u123456789`). Usa una carpeta dentro de ella.

## 3. Dominio
Apunta `nuevo.mpc.mx` a la app (registro A o CNAME según indique el hosting) y activa el certificado SSL.

## 4. Después de publicar
1. Entra a `https://nuevo.mpc.mx/admin/` con `ADMIN_USER` / `ADMIN_PASS`.
2. **Mi cuenta** → cambia la contraseña.
3. **Correo electrónico** → datos del servidor SMTP del correo del dominio.
4. **Integraciones** → ID de Google Analytics (y Clarity, si se usa).
5. Envía un formulario de prueba desde `/contacto/` y una postulación con CV desde `/carreras/`:
   deben aparecer en **Prospectos** y el CV debe abrir desde el panel.
6. Revisa `https://nuevo.mpc.mx/robots.txt`: mientras esté `SITE_NOINDEX=1` debe decir `Disallow: /`.

## Lanzar en mpc.mx
Cambia `SITE_URL` a `https://mpc.mx`, **borra** `SITE_NOINDEX`, apunta el dominio y vuelve a publicar.
Envía `https://mpc.mx/sitemap.xml` en Google Search Console. Las URLs del WordPress anterior ya redirigen solas.

## Respaldo
Respalda periódicamente la carpeta `DATA_DIR` completa (incluye `uploads/` con imágenes y CV).

## Si no se pueden guardar cambios o subir imágenes
Revisa que `DATA_DIR` sea una ruta completa dentro de tu carpeta personal y que el sitio pueda escribir en ella.
Si cambias la variable, vuelve a publicar.

## Alternativa: ZIP para cPanel
`node scripts/build-deploy.mjs` genera `deploy/mpc-deploy.zip` (paquete autónomo, ver `deploy/INSTRUCCIONES-cPanel.md`).
En ese caso los datos viven en la carpeta `data/` del paquete y no hace falta `DATA_DIR`.
