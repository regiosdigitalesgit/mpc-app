// Prueba de punta a punta del panel → sitio para MPC México. Restaura todo al final.
// Uso (con el servidor encendido): node tests/e2e.mjs
// Las credenciales se leen de .env.local (no se imprimen).
import fs from 'fs'

const A = process.env.LOCAL || 'http://localhost:3006'
const J = { 'Content-Type': 'application/json' }
let fails = 0
const check = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fails++ }
const get = (p, h = {}) => fetch(A + p, { headers: h, redirect: 'manual' })
const text = async (p, h) => (await get(p, h)).text()
// Solo lo que ve el visitante (sin los datos internos de React)
const visible = async (p) => (await text(p)).replace(/<script[\s\S]*?<\/script>/g, '')
const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split('\n').filter(l => l.includes('=') && !l.startsWith('#')).map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]))

// 0) Sesión
check((await get('/api/admin/menu/')).status === 401, 'Seguridad: sin sesión la API del panel responde 401')
const login = await fetch(A + '/api/admin/auth/login/', { method: 'POST', headers: J, body: JSON.stringify({ username: env.ADMIN_USER, password: env.ADMIN_PASS }) })
const cookie = (login.headers.get('set-cookie') || '').split(';')[0]
const H = { ...J, cookie }
check(login.status === 200 && cookie.startsWith('mpc-admin-token='), 'Login con la contraseña de .env.local')
const put = (p, body) => fetch(A + p, { method: 'PUT', headers: H, body: JSON.stringify(body) })
const post = (p, body) => fetch(A + p, { method: 'POST', headers: H, body: JSON.stringify(body) })
const del = (p, body) => fetch(A + p, { method: 'DELETE', headers: H, body: body ? JSON.stringify(body) : undefined })

// 1) Páginas públicas (todas las del sitemap)
const urls = (await text('/sitemap.xml')).match(/<loc>[^<]+<\/loc>/g).map(l => new URL(l.slice(5, -6)).pathname)
const badPages = []
for (const p of urls) { const r = await get(p); const h = await r.text(); if (r.status !== 200 || !h.includes('data-page-content="true"')) badPages.push(`${p} ${r.status}`) }
check(urls.length >= 28 && !badPages.length, `${urls.length} páginas públicas responden y marcan el contenido editable${badPages.length ? ': ' + badPages.join(', ') : ''}`)

// 2) Redirecciones de las URLs viejas
const REDIRECTS = [
  ['/2026/09/29/monitoreo-de-condicion-detectar-antes-de-intervenir/', '/blog/monitoreo-de-condicion-detectar-antes-de-intervenir/'],
  ['/producto/trea331-acelerometro-triaxial-industrial/', '/productos/trea331-acelerometro-triaxial-industrial/'],
  ['/caso-de-estudio/reduccion-del-68-en-fallas-de-motores-en-linea-de-estampado/', '/casos-de-estudio/reduccion-del-68-en-fallas-de-motores-en-linea-de-estampado/'],
  ['/tienda/', '/productos/'], ['/carrito/', '/productos/'], ['/category/confiabilidad/', '/blog/'], ['/sector/automotriz/', '/casos-de-estudio/'],
]
const badRed = []
for (const [from, to] of REDIRECTS) { const r = await get(from); if (r.status !== 308 || !(r.headers.get('location') || '').endsWith(to)) badRed.push(`${from} → ${r.headers.get('location')}`) }
check(!badRed.length, `${REDIRECTS.length} URLs viejas redirigen a la nueva${badRed.length ? ': ' + badRed.join(', ') : ''}`)

// 3) Pantallas del panel
const screens = ['/admin/', '/admin/articles/', '/admin/articles/nuevo/', '/admin/cases/', '/admin/cases/nuevo/', '/admin/products/', '/admin/vacancies/', '/admin/contacts/', '/admin/texts/', '/admin/texts/home/', '/admin/media/', '/admin/menu/', '/admin/footer/', '/admin/seo/', '/admin/chatbot/', '/admin/forms/', '/admin/email-config/', '/admin/account/', '/admin/quotes/', '/admin/quotes/new/', '/admin/users/', '/admin/integrations/', '/admin/login-screen/', '/admin/newsletter/', '/admin/courses/', '/admin/downloads/']
const badScreens = []
for (const s of screens) { const r = await get(s, { cookie }); if (r.status !== 200) badScreens.push(`${s} ${r.status}`) }
check(!badScreens.length, `${screens.length} pantallas del panel cargan${badScreens.length ? ': ' + badScreens.join(', ') : ''}`)

// 4) Espacios de imagen
const homeSlots = await (await get('/api/admin/slots/?page=home', H)).json()
const groups = await (await get('/api/admin/slots/', H)).json()
check(homeSlots.length >= 15, `Imágenes: inicio tiene ${homeSlots.length} espacios de imagen`)
check(groups.length >= 3, `Imágenes: ${groups.reduce((n, g) => n + g.pages.length, 0)} páginas en ${groups.length} grupos`)

// 5) Editar páginas: guardar versión editada y restaurar
await put('/api/admin/texts/', { key: 'nosotros', value: '<section class="sec"><div class="container"><h2 class="h-md">Texto editado desde el panel</h2></div></section>' })
const edited = await text('/nosotros/')
check(edited.includes('Texto editado desde el panel') && edited.includes('class="site-header"') && edited.includes('class="footer"'), 'Editar páginas: el cambio aparece y el header/footer siguen intactos')
await put('/api/admin/texts/', { key: 'nosotros', value: null })
const restored = await text('/nosotros/')
check(!restored.includes('Texto editado desde el panel') && restored.includes('alerta y un diagnóstico'), 'Editar páginas: restaurar original devuelve la plantilla')

// 6) Imágenes: subir a un espacio y restaurar
const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), c => c.charCodeAt(0))
const slot = homeSlots.find(s => s.def.startsWith('/assets/'))
const fd = new FormData(); fd.append('file', new Blob([png], { type: 'image/png' }), 'prueba.png'); fd.append('slotKey', slot.key)
const up = await (await fetch(A + '/api/admin/upload/', { method: 'POST', headers: { cookie }, body: fd })).json()
check(up.ok && (await text('/')).includes(`src="${up.path}"`), `Imágenes: la imagen subida reemplaza a ${slot.def} en el inicio`)
check((await get(up.path)).headers.get('content-type') === 'image/png', 'Imágenes: el archivo subido se sirve correctamente')
await del('/api/admin/upload/', { slotKey: slot.key })
check(!(await text('/')).includes(up.path), 'Imágenes: restaurar original quita la imagen')
// Borra el archivo de prueba para no dejar basura en data/uploads
try { fs.unlinkSync('data/uploads/' + up.path.split('/').pop()) } catch {}

// 7) Menú
const menu = await (await get('/api/admin/menu/', H)).json()
await put('/api/admin/menu/', { ...menu, cta: { ...menu.cta, label: 'Cotizar ahora' }, items: [...menu.items, { type: 'link', label: 'Enlace nuevo', href: '/contacto/' }], soluciones: { ...menu.soluciones, sideText: 'Texto lateral editado' } })
const withMenu = await text('/cursos/')
check(withMenu.includes('>Enlace nuevo<') && withMenu.includes('Cotizar ahora') && withMenu.includes('Texto lateral editado'), 'Menú: enlace nuevo, botón y mega menú editados aparecen en el sitio')
await put('/api/admin/menu/', menu)
check(!(await text('/cursos/')).includes('Enlace nuevo'), 'Menú: restaurado')

// 8) Footer
const foot = await (await get('/api/admin/footer/', H)).json()
await put('/api/admin/footer/', { ...foot, copyright: '© Texto de footer editado', social: { ...foot.social, linkedin: '' } })
const withFoot = await text('/')
check(withFoot.includes('© Texto de footer editado') && !withFoot.includes('aria-label="LinkedIn"'), 'Footer: texto editado y red vacía se oculta')
await put('/api/admin/footer/', foot)
check((await text('/')).includes('aria-label="LinkedIn"'), 'Footer: restaurado')

// 9) SEO por página
const seo = await (await get('/api/admin/seo/', H)).json()
await put('/api/admin/seo/', { pageKey: 'cursos', ...seo.cursos, title: 'Título SEO de prueba' })
check((await text('/cursos/')).includes('<title>Título SEO de prueba</title>'), 'SEO: el título del panel se aplica a la página')
await put('/api/admin/seo/', { pageKey: 'cursos', ...seo.cursos })
check((await text('/cursos/')).includes(`<title>${seo.cursos.title}</title>`), 'SEO: restaurado')

// 10) Artículos
const art = await (await post('/api/admin/articles/', { title: 'Artículo de prueba e2e', slug: 'articulo-prueba-e2e', category: 'Pruebas', excerpt: 'Resumen de prueba', body: '<p>Cuerpo de prueba e2e</p>', published: true, date: new Date().toISOString() })).json()
const blogList = await text('/blog/'), artPage = await text('/blog/articulo-prueba-e2e/')
check(blogList.includes('Artículo de prueba e2e') && artPage.includes('Cuerpo de prueba e2e') && (await text('/')).includes('Artículo de prueba e2e'), 'Artículos: el nuevo aparece en el blog, su página y el inicio')
await put(`/api/admin/articles/${art.id}/`, { published: false })
check((await get('/blog/articulo-prueba-e2e/')).status === 404, 'Artículos: como borrador deja de publicarse')
await del(`/api/admin/articles/${art.id}/`)

// 11) Casos de estudio, productos y vacantes
const COLS = [
  ['cases', { title: 'Caso de prueba e2e', slug: 'caso-prueba-e2e', sector: 'Minería', service: 'Termografía', metric: '50% menos paros', summary: 'Resumen del caso', body: '<p>Cuerpo del caso e2e</p>', published: true, date: new Date().toISOString() }, '/casos-de-estudio/', '/casos-de-estudio/caso-prueba-e2e/', 'Cuerpo del caso e2e'],
  ['products', { name: 'Producto de prueba e2e', slug: 'producto-prueba-e2e', category: 'Sensores', brand: 'MPC', excerpt: 'Resumen del producto', body: '<p>Descripción del producto e2e</p>', specs: [['Característica', 'Especificación'], ['Peso', '1 kg']], published: true }, '/productos/', '/productos/producto-prueba-e2e/', 'Descripción del producto e2e'],
  ['vacancies', { title: 'Vacante de prueba e2e', slug: 'vacante-prueba-e2e', area: 'Ingeniería', location: 'Monterrey', type: 'Tiempo completo', description: '<p>Requisitos de la vacante e2e</p>', published: true }, '/carreras/', '/carreras/vacante-prueba-e2e/', 'Requisitos de la vacante e2e'],
  ['courses', { title: 'Curso de prueba e2e', slug: 'curso-prueba-e2e', description: 'Descripción del curso e2e', published: true }, '/cursos/', '/cursos/curso-prueba-e2e/', 'Descripción del curso e2e'],
  ['downloads', { title: 'Guía de prueba e2e', slug: 'guia-prueba-e2e', type: 'Guía', summary: 'Resumen de la guía e2e', published: true }, '/descargables/', '/descargables/guia-prueba-e2e/', 'Resumen de la guía e2e'],
]
for (const [name, data, list, detail, needle] of COLS) {
  const created = await (await post(`/api/admin/collections/${name}/`, data)).json()
  const inList = (await text(list)).includes(data.title || data.name)
  const inDetail = detail ? (await text(detail)).includes(needle) : (await text(list)).includes(needle)
  check(created.id && inList && inDetail, `${name}: el nuevo aparece en ${list}${detail ? ' y en su página' : ''}`)
  const dup = await post(`/api/admin/collections/${name}/`, data)
  check(dup.status === 409, `${name}: no permite slugs repetidos`)
  await put(`/api/admin/collections/${name}/${created.id}/`, { published: false })
  check(!(await visible(list)).includes(data.title || data.name), `${name}: como borrador deja de mostrarse`)
  await del(`/api/admin/collections/${name}/${created.id}/`)
}
check((await text('/productos/trea331-acelerometro-triaxial-industrial/')).includes('&lt;100 Ω'), 'Productos: el producto migrado conserva su tabla de características')

// 11b) Página con textos editados: sus listas y formularios siguen al día
const mainOf = (h) => h.slice(h.indexOf('data-page-content="true">') + 25, h.lastIndexOf('</main>'))
const EDITED = [
  ['carreras', '/carreras/', 'vacancies', { title: 'Vacante tras editar e2e', slug: 'vacante-editada-e2e', type: 'Tiempo completo', published: true }],
  ['cursos', '/cursos/', 'courses', { title: 'Curso tras editar e2e', slug: 'curso-editado-e2e', description: 'x', published: true }],
  ['casos-de-estudio', '/casos-de-estudio/', 'cases', { title: 'Caso tras editar e2e', slug: 'caso-editado-e2e', summary: 'x', body: '<p>x</p>', published: true, date: new Date().toISOString() }],
  ['home', '/', 'cases', { title: 'Caso en inicio editado e2e', slug: 'caso-inicio-editado-e2e', summary: 'x', body: '<p>x</p>', published: true, featured: true, date: new Date(Date.now() + 864e5).toISOString() }],
]
for (const [key, path, col, data] of EDITED) {
  await put('/api/admin/texts/', { key, value: mainOf(await text(path)).replace('</h1>', ' (texto editado e2e)</h1>') })
  const created = await (await post(`/api/admin/collections/${col}/`, data)).json()
  const page = await text(path)
  check(page.includes('(texto editado e2e)') && page.includes(data.title), `Editar páginas: ${path} conserva el texto editado y muestra lo nuevo de ${col}`)
  await del(`/api/admin/collections/${col}/${created.id}/`)
  await put('/api/admin/texts/', { key, value: null })
}
{
  await put('/api/admin/texts/', { key: 'contacto', value: mainOf(await text('/contacto/')).replace('</h1>', ' (texto editado e2e)</h1>') })
  const fc = (await (await get('/api/admin/forms/', H)).json()).contacto
  await put('/api/admin/forms/', { formKey: 'contacto', ...fc, fields: fc.fields.map(f => f.key === 'company' ? { ...f, label: 'Planta tras editar e2e' } : f) })
  const page = await text('/contacto/')
  check(page.includes('(texto editado e2e)') && page.includes('Planta tras editar e2e'), 'Editar páginas: /contacto/ editada sigue mostrando el formulario actual')
  await put('/api/admin/forms/', { formKey: 'contacto', ...fc })
  await put('/api/admin/texts/', { key: 'contacto', value: null })
}

// 12) Formularios
const forms = await (await get('/api/admin/forms/', H)).json()
const f0 = forms.contacto
await put('/api/admin/forms/', { formKey: 'contacto', ...f0, fields: f0.fields.map(f => f.key === 'company' ? { ...f, label: 'Empresa o planta' } : f), successMessage: 'Mensaje de éxito de prueba' })
check((await text('/contacto/')).includes('Empresa o planta'), 'Formularios: la etiqueta editada aparece en /contacto/')

// 13) Contacto → CRM (formulario y chatbot)
const sent = await (await fetch(A + '/api/contact/', { method: 'POST', headers: J, body: JSON.stringify({ formType: 'contacto', name: 'Prueba Formulario', email: 'form@ejemplo.com', company: 'ACME', interes: 'Termografía infrarroja', message: 'Hola' }) })).json()
check(sent.ok && sent.successMessage === 'Mensaje de éxito de prueba', 'Formularios: el envío responde con el mensaje configurado')
await put('/api/admin/forms/', { formKey: 'contacto', ...f0 })
const bad = await fetch(A + '/api/contact/', { method: 'POST', headers: J, body: JSON.stringify({ formType: 'contacto', name: '', email: 'x' }) })
check(bad.status === 400, 'Formularios: valida campos obligatorios')
await fetch(A + '/api/contact/', { method: 'POST', headers: J, body: JSON.stringify({ formType: 'contacto', name: 'Prueba Chatbot', email: 'chat@ejemplo.com', message: '[Chatbot] Interés: Termografía | Industria: Minería', source: 'chatbot' }) })
const contacts = await (await get('/api/admin/contacts/', H)).json()
const fromForm = contacts.find(x => x.name === 'Prueba Formulario'), fromBot = contacts.find(x => x.name === 'Prueba Chatbot')
check(fromForm?.interes === 'Termografía infrarroja' && fromBot?.source === 'chatbot', 'CRM: llegan el lead del formulario y el del chatbot con su origen')
for (const c of [fromForm, fromBot]) if (c) await del(`/api/admin/contacts/${c.id}/`)

// 14) Chatbot: apagado por defecto, se enciende desde el panel
const bot = await (await get('/api/admin/chatbot/', H)).json()
check(bot.enabled === false && JSON.stringify(bot).includes('Equipo MPC') && !/FleTrack|flotilla/i.test(JSON.stringify(bot)), 'Chatbot: configuración de MPC, apagado por defecto')
await put('/api/admin/chatbot/', { ...bot, enabled: true })
check((await (await get('/api/chatbot/')).json()).enabled === true, 'Chatbot: se enciende desde el panel')
await put('/api/admin/chatbot/', bot)
check((await (await get('/api/chatbot/')).json()).enabled === false, 'Chatbot: restaurado (apagado)')

// 15) Correo y acceso
const mail = await (await get('/api/admin/email-config/', H)).json()
check(mail.fromName === 'MPC México', 'Correo: configuración inicial de MPC')
const acc = await get('/api/admin/account/', H)
check(acc.status === 200, 'Acceso: la pantalla de contraseña responde')

// 16) Seguridad
const open = []
for (const p of ['/api/admin/collections/products/', '/api/admin/slots/', '/api/admin/contacts/', '/api/admin/texts/']) if ((await get(p)).status !== 401) open.push(p)
check(!open.length, `Seguridad: las APIs del panel piden sesión${open.length ? ': ' + open.join(', ') : ''}`)
check((await get('/admin/')).status === 307, 'Seguridad: /admin redirige al login sin sesión')

// 17) Prospección: alta manual, etapas e historial
{
  const np = await (await post('/api/admin/contacts/', { name: 'Prospecto e2e', company: 'Planta e2e', email: 'p@e2e.com', phone: '8112345678', industria: 'Acerera', status: 'nuevo', canal: 'Llamada', interes: 'Termografía infrarroja' })).json()
  const upd = await (await fetch(A + `/api/admin/contacts/${np.id}/`, { method: 'PATCH', headers: H, body: JSON.stringify({ status: 'calificado', followUp: '2030-01-15', value: '85000' }) })).json()
  const acts = (upd.activity || []).map(a => a.type)
  check(np.id && upd.status === 'calificado' && acts.includes('status') && acts.includes('followUp') && acts.includes('value'), 'Prospectos: alta manual, cambio de etapa, seguimiento y valor quedan en el historial')

  // 18) Cotizaciones: folio, conceptos, totales y registro en el prospecto
  const qt = await (await post('/api/admin/quotes/', { contactId: np.id, client: { name: 'Prospecto e2e', company: 'Planta e2e' }, currency: 'MXN', addIva: true, ivaRate: 16, discountPct: 10,
    items: [{ kind: 'servicio', concept: 'Póliza de monitoreo de condición', qty: 12, unit: 'mes', price: 10000 }, { kind: 'producto', concept: 'Acelerómetro', qty: 4, unit: 'pieza', price: 2500, discountPct: 20 }] })).json()
  const { calcQuote } = await import('../src/lib/quotes.js')
  const t = calcQuote(qt)   // (120000 + 8000) × 0.9 = 115200 · IVA 18432 · total 133632
  const hist = (await (await get('/api/admin/contacts/', H)).json()).find(c => c.id === np.id)?.activity || []
  check(/^MPC-\d{4}-\d{4}$/.test(qt.folio) && Math.round(t.total) === 133632 && hist.some(a => a.type === 'quote' && a.to === qt.folio), `Cotizaciones: folio ${qt.folio}, totales con descuento e IVA y registro en el prospecto`)
  check((await get(`/admin/quotes/${qt.id}/print/`, { cookie })).status === 200, 'Cotizaciones: la vista para imprimir abre')
  await del(`/api/admin/quotes/${qt.id}/`)
  await del(`/api/admin/contacts/${np.id}/`)
}

// 19) Usuarios: un vendedor entra, ve sus secciones y no la configuración
{
  const pass = 'Ventas-e2e-' + Math.random().toString(36).slice(2, 8)
  const u = await (await post('/api/admin/users/', { name: 'Vendedor e2e', username: 'vendedor.e2e', email: 'v@e2e.com', role: 'ventas', password: pass })).json()
  const lg = await fetch(A + '/api/admin/auth/login/', { method: 'POST', headers: J, body: JSON.stringify({ username: 'vendedor.e2e', password: pass }) })
  const vc = (lg.headers.get('set-cookie') || '').split(';')[0]
  const okCrm = (await get('/api/admin/contacts/', { cookie: vc })).status === 200
  const noCfg = (await get('/api/admin/integrations/', { cookie: vc })).status === 403 && (await get('/api/admin/users/', { cookie: vc })).status === 403
  check(u.id && lg.status === 200 && okCrm && noCfg, 'Usuarios: el perfil de ventas entra al CRM pero no a Integraciones ni Usuarios')
  await del(`/api/admin/users/${u.id}/`)
  if (u.sellerId) await del(`/api/admin/sellers/${u.sellerId}/`)
  check((await fetch(A + '/api/admin/auth/login/', { method: 'POST', headers: J, body: JSON.stringify({ username: 'vendedor.e2e', password: pass }) })).status === 401, 'Usuarios: al borrarlo ya no puede entrar')
}

// 20) Integraciones: Google Analytics y Clarity aparecen en el sitio
{
  const before = await (await get('/api/admin/integrations/', H)).json()
  const r = await put('/api/admin/integrations/', { ...before, ga4: 'G-E2ETEST123', ga4On: true, clarity: 'e2eclarity1', clarityOn: true })
  const home = await text('/')
  check(r.ok && home.includes('G-E2ETEST123') && home.includes('e2eclarity1') && home.includes('mpcTrack'), 'Integraciones: Google Analytics y Clarity se insertan en el sitio')
  await put('/api/admin/integrations/', before)
  check(!(await text('/')).includes('G-E2ETEST123'), 'Integraciones: restauradas')
}

// 21) SEO: URL personalizada con redirección, datos estructurados y llms.txt
{
  const seo0 = (await (await get('/api/admin/seo/', H)).json()).nosotros || {}
  const r = await put('/api/admin/seo/', { pageKey: 'nosotros', title: seo0.title || '', description: seo0.description || '', path: '/quienes-somos/' })
  const moved = await get('/quienes-somos/'), old = await get('/nosotros/')
  const homeLinks = await text('/')
  check(r.ok && moved.status === 200 && [301, 308].includes(old.status) && old.headers.get('location')?.includes('/quienes-somos/') && homeLinks.includes('href="/quienes-somos/"'), 'SEO: URL personalizada, la anterior redirige y los enlaces se actualizan')
  await put('/api/admin/seo/', { pageKey: 'nosotros', title: seo0.title || '', description: seo0.description || '', path: '' })
  check((await get('/nosotros/')).status === 200, 'SEO: URL restaurada')
  const course = await text('/cursos/categoria-i/'), job = await text('/carreras/analista-de-vibraciones-cat-ii/')
  check(course.includes('"@type":"Course"') && course.includes('"@type":"FAQPage"') && job.includes('"@type":"JobPosting"'), 'SEO: datos estructurados de curso, preguntas frecuentes y vacante')
  check((await text('/llms.txt')).includes('MPC México'), 'SEO: llms.txt describe a MPC')
}

// 22) Newsletter: suscripción desde el pie y registro en el panel
{
  const r = await (await fetch(A + '/api/newsletter/', { method: 'POST', headers: J, body: JSON.stringify({ email: 'nl@e2e.com', source: 'footer' }) })).json()
  const subs = await (await get('/api/admin/newsletter/', H)).json()
  const s = (Array.isArray(subs) ? subs : subs.items || []).find(x => x.email === 'nl@e2e.com')
  check(r.ok && s && (await text('/')).includes('data-newsletter'), 'Newsletter: el pie tiene la suscripción y el correo llega al panel')
  if (s) await del(`/api/admin/newsletter/${s.id}/`)
}

console.log(fails ? `\n${fails} prueba(s) fallaron` : '\nTodas las pruebas pasaron')
process.exit(fails ? 1 : 0)
