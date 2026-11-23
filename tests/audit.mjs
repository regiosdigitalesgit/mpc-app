// Auditoría completa: todas las páginas públicas, sus enlaces, imágenes y archivos; textos sospechosos;
// pantallas y APIs de lectura del panel. Uso (con el servidor encendido): node tests/audit.mjs
import fs from 'fs'
const A = process.env.LOCAL || 'http://localhost:3006'
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=') && !l.startsWith('#')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]))
const issues = []
const add = (m) => { issues.push(m); console.log('✗ ' + m) }
const get = (p, h = {}) => fetch(A + p, { headers: h, redirect: 'manual' })

// 1) Páginas públicas
const pages = (await (await get('/sitemap.xml')).text()).match(/<loc>[^<]+<\/loc>/g).map(l => new URL(l.slice(5, -6)).pathname)
const extra = ['/contacto/', '/aviso-de-privacidad/', '/gracias/', '/robots.txt', '/llms.txt', '/sitemap.xml']
const refs = new Map()
for (const p of [...new Set([...pages, ...extra])]) {
  const r = await get(p)
  if (r.status !== 200) { if (!(p === '/gracias/' && r.status === 404)) add(`${p} responde ${r.status}`); continue }
  if (!/\.(txt|xml)$/.test(p)) {
    const html = await r.text()
    const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    const txt = body.replace(/<[^>]+>/g, ' ')
    for (const bad of ['undefined', 'NaN', '[object Object]', ' null ', 'Lorem', 'TODO', '{{', '${']) if (txt.includes(bad)) add(`${p}: texto sospechoso «${bad.trim()}»`)
    for (const m of body.matchAll(/(?:href|src)="([^"]*)"/g)) {
      const u = m[1]; if (!u || u.startsWith('#') || /^(mailto|tel|javascript|data):/.test(u)) { if (u === '' ) add(`${p}: enlace vacío`); continue }
      if (/^https?:/.test(u) && !u.startsWith(A)) continue
      const path = u.replace(A, '').split('#')[0]; if (!path) continue
      if (!refs.has(path)) refs.set(path, p)
    }
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i)
    if (dup.length) add(`${p}: ids repetidos ${[...new Set(dup)].join(', ')}`)
    const noAlt = [...body.matchAll(/<img(?![^>]*\balt=)[^>]*>/g)].length; if (noAlt) add(`${p}: ${noAlt} imagen(es) sin alt`)
    if ((body.match(/<h1[\s>]/g) || []).length !== 1) add(`${p}: ${(body.match(/<h1[\s>]/g) || []).length} h1`)
    if (!/<title>[^<]{5,}<\/title>/.test(html)) add(`${p}: sin title`)
    if (!/name="description" content="[^"]{20,}"/.test(html)) add(`${p}: sin meta description`)
  }
}
console.log(`Páginas revisadas: ${pages.length + extra.length}. Enlaces y recursos internos únicos: ${refs.size}`)
for (const [u, from] of refs) {
  let r = await get(u)
  if ([301, 302, 307, 308].includes(r.status)) { const loc = r.headers.get('location'); r = await fetch(new URL(loc, A + u)) }
  if (r.status >= 400) add(`Roto (${r.status}): ${u}  ← en ${from}`)
}

// 2) Panel
const login = await fetch(A + '/api/admin/auth/login/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: env.ADMIN_USER, password: env.ADMIN_PASS }) })
const cookie = (login.headers.get('set-cookie') || '').split(';')[0]
if (login.status !== 200) add('No se pudo iniciar sesión en el panel')
const H = { cookie }
const adminPages = ['/admin/', '/admin/texts/', '/admin/menu/', '/admin/footer/', '/admin/seo/', '/admin/articles/', '/admin/cases/', '/admin/courses/', '/admin/vacancies/', '/admin/products/', '/admin/downloads/', '/admin/contacts/', '/admin/quotes/', '/admin/forms/', '/admin/newsletter/', '/admin/chatbot/', '/admin/media/', '/admin/integrations/', '/admin/email-config/', '/admin/users/', '/admin/account/', '/admin/login-screen/']
for (const p of adminPages) { const r = await get(p, H); if (r.status !== 200) add(`Panel ${p} responde ${r.status}`); else { const h = await r.text(); if (/Application error|Internal Server Error|Unhandled Runtime Error/.test(h)) add(`Panel ${p} con error`) } }
const r0 = await get('/admin/login/'); if (r0.status !== 200) add(`/admin/login/ responde ${r0.status}`)
const apis = ['/api/admin/me/', '/api/admin/menu/', '/api/admin/footer/', '/api/admin/seo/', '/api/admin/texts/', '/api/admin/contacts/', '/api/admin/quotes/', '/api/admin/forms/', '/api/admin/newsletter/', '/api/admin/chatbot/', '/api/admin/integrations/', '/api/admin/email-config/', '/api/admin/users/', '/api/admin/login-screen/', '/api/admin/sellers/', '/api/admin/upload/',
  '/api/admin/articles/', ...['cases', 'courses', 'vacancies', 'products', 'downloads'].map(c => `/api/admin/collections/${c}/`)]
for (const p of apis) { const r = await get(p, H); if (r.status >= 400 && r.status !== 405) add(`API ${p} responde ${r.status}`) }
for (const p of ['/api/admin/menu/', '/api/admin/contacts/', '/api/admin/quotes/', '/api/admin/upload/', '/api/admin/quotes/x/send/']) { const r = await get(p); if (r.status !== 401) add(`Seguridad: ${p} sin sesión responde ${r.status}`) }
console.log(issues.length ? `\n${issues.length} hallazgos` : '\nSin hallazgos')
