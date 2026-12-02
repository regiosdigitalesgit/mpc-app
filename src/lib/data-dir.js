import path from 'path'

// Carpeta donde se guarda todo lo que se edita en el panel: textos, menú, cursos, productos,
// prospectos, cotizaciones, usuarios, contraseña cambiada, imágenes subidas y CV.
//
// En un hosting que publica desde GitHub (cada push vuelve a clonar el proyecto), define DATA_DIR
// con una carpeta FUERA del proyecto, p. ej. /home/usuario/mpc-data: así publicar código nunca
// borra ni sobrescribe lo editado en el panel. En local, o con el ZIP de cPanel, se usa ./data
export const SEED_DIR = path.join(process.cwd(), 'data')
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : SEED_DIR
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads')
export const CV_DIR = path.join(UPLOADS_DIR, 'cv')

// Para leer: primero lo guardado en DATA_DIR; si ese archivo aún no existe, el contenido inicial
// que viene en el repositorio (./data). La primera vez que se guarda algo, se escribe en DATA_DIR
// y desde entonces esa copia manda.
export const dataPaths = (...parts) => [...new Set([path.join(DATA_DIR, ...parts), path.join(SEED_DIR, ...parts)])]
