// Arma los paquetes para publicar en cPanel (Setup Node.js App), ya compilados.
//
//   node scripts/build-deploy.mjs                        → pruebas: https://nuevo.mpc.mx, oculto de Google
//   node scripts/build-deploy.mjs https://mpc.mx --index → producción: visible en buscadores
//
// Genera en deploy/:
//   mpc-deploy.zip        primera publicación: sitio + data/ (contenido actual) + .env.production
//   mpc-actualizacion.zip versiones nuevas: solo el sitio. NO trae data/ ni .env.production,
//                         así no se pisa lo que el cliente editó en el panel.
// No toca el servidor de desarrollo: compila en .next-build.
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { execSync } from 'child_process'

const ROOT = process.cwd()
const SITE_URL = (process.argv.find(a => /^https?:\/\//.test(a)) || 'https://nuevo.mpc.mx').replace(/\/$/, '')
const NOINDEX = !process.argv.includes('--index')
const DIST = '.next-build'
const OUT = path.join(ROOT, 'deploy', 'mpc')
const rm = (p) => fs.rmSync(p, { recursive: true, force: true })
const cp = (a, b) => fs.cpSync(a, b, { recursive: true })

console.log(`\n▸ Compilando para ${SITE_URL}${NOINDEX ? ' (oculto de Google)' : ''}…`)
rm(path.join(ROOT, DIST)); rm(OUT)
execSync('npx next build', { stdio: 'inherit', env: { ...process.env, NEXT_DIST_DIR: DIST, NEXT_STANDALONE: '1' } })

console.log('▸ Armando el paquete…')
cp(path.join(ROOT, DIST, 'standalone'), OUT)
cp(path.join(ROOT, DIST, 'static'), path.join(OUT, DIST, 'static'))
cp(path.join(ROOT, 'public'), path.join(OUT, 'public'))
// La compilación autónoma copia data/ tal cual; se rehace abajo con solo lo publicable
rm(path.join(OUT, 'data'))

// Arranque para cPanel: carga .env.production y levanta el servidor de Next.js
fs.writeFileSync(path.join(OUT, 'app.js'), `// Archivo de arranque para cPanel (Setup Node.js App → Application startup file: app.js)
// Carga las variables de .env.production y arranca el servidor de Next.js (modo standalone).
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '.env.production');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\\r?\\n/)) {
    const m = line.match(/^\\s*([A-Z_][A-Z0-9_]*)\\s*=\\s*(.*?)\\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

process.env.NODE_ENV = 'production';
process.chdir(__dirname);   // los datos del panel (carpeta data/) se leen desde aquí
require('./server.js');
`)

// package.json del servidor: versiones exactas (las mismas que se probaron), Node mínimo y arranque con app.js.
// Si el hosting pide "Run NPM Install", instala exactamente lo mismo que trae node_modules.
const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const exact = Object.fromEntries(Object.keys(rootPkg.dependencies).map(d => [d, JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', d, 'package.json'), 'utf8')).version]))
fs.writeFileSync(path.join(OUT, 'package.json'), JSON.stringify({
  name: 'mpc-mexico-sitio', version: '1.0.0', private: true,
  description: 'Sitio web y panel de administración de MPC México (Next.js, compilado en modo standalone).',
  main: 'app.js',
  scripts: { start: 'node app.js' },
  engines: { node: '>=22.23.4' },
  dependencies: exact,
}, null, 2) + '\n')

// Paquete de actualización: sin data/ ni .env.production
const UPD = path.join(ROOT, 'deploy', 'mpc-actualizacion')
rm(UPD); cp(OUT, UPD)

// data/: contenido actual del panel, sin pruebas ni datos personales
const D = path.join(OUT, 'data'); fs.mkdirSync(path.join(D, 'uploads', 'cv'), { recursive: true })
const jsons = fs.readdirSync(path.join(ROOT, 'data')).filter(f => f.endsWith('.json') && f !== 'auth.json')
let all = ''
for (const f of jsons) {
  const src = fs.readFileSync(path.join(ROOT, 'data', f), 'utf8')
  fs.writeFileSync(path.join(D, f), f === 'contacts.json' ? '[]\n' : src) // CRM vacío
  all += src
}
const ups = fs.readdirSync(path.join(ROOT, 'data', 'uploads')).filter(f => fs.statSync(path.join(ROOT, 'data', 'uploads', f)).isFile())
const used = ups.filter(f => all.includes(f))
used.forEach(f => fs.copyFileSync(path.join(ROOT, 'data', 'uploads', f), path.join(D, 'uploads', f)))

// .env.production: credenciales actuales del panel, secreto de sesión nuevo y dominio
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]))
fs.writeFileSync(path.join(OUT, '.env.production'), [
  '# Generado por scripts/build-deploy.mjs. No lo compartas.',
  `ADMIN_USER=${env.ADMIN_USER || 'admin'}`,
  `ADMIN_PASS=${env.ADMIN_PASS || crypto.randomBytes(9).toString('base64url')}`,
  `JWT_SECRET=${crypto.randomBytes(48).toString('hex')}`,
  `SITE_URL=${SITE_URL}`,
  NOINDEX ? 'SITE_NOINDEX=1' : '# SITE_NOINDEX=1  (quitado: el sitio es visible en buscadores)',
  '',
].join('\n'))

// Zips (tar de Windows / bsdtar: incluye archivos ocultos como .env.production y .next-build)
const zip = (dir, name) => { const z = path.join(ROOT, 'deploy', name); rm(z); execSync(`"${process.platform === 'win32' ? 'C:/Windows/System32/tar.exe' : 'tar'}" -a -c -f "${z}" -C "${dir}" .`); return (fs.statSync(z).size / 1048576).toFixed(1) + ' MB' }
const s1 = zip(OUT, 'mpc-deploy.zip'), s2 = zip(UPD, 'mpc-actualizacion.zip')
rm(path.join(ROOT, DIST))
console.log(`\n✓ deploy/mpc-deploy.zip (${s1}) — primera publicación (${jsons.length} archivos de datos, ${used.length} imágenes subidas, CRM vacío)`)
console.log(`✓ deploy/mpc-actualizacion.zip (${s2}) — versiones nuevas, sin data/ ni .env.production`)
console.log(`  Dominio: ${SITE_URL} · ${NOINDEX ? 'oculto de Google' : 'visible en Google'}\n`)
