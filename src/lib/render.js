// Arma el contenido de cualquier página pública. Lo usan el sitio, el editor de
// páginas y la pantalla de imágenes, para que los tres vean exactamente lo mismo.
import { Articles, Cases, Products, Vacancies, Downloads, Courses, Seo, FormsConfig, Texts, Media } from '@/lib/data'
import { applyMedia } from '@/lib/media-slots'
import { setCollections } from '@/site/site.mjs'
import { STATIC_PAGES, postPage, casePage, productPage, downloadPage, vacancyPage, coursePage } from '@/site/pages.mjs'
import { PAGE_BY_KEY, SITE } from '@/site.config'
import { routeFor } from '@/lib/paths'

// Textos fijos de las fichas editados en el panel: pares { texto original: texto nuevo }.
// Se reemplaza el contenido completo de un elemento (">original<"), nunca fragmentos sueltos.
const ENT = (s) => [s, s.replace(/"/g, '&quot;'), s.replace(/'/g, '&#39;'), s.replace(/"/g, '&quot;').replace(/'/g, '&#39;'), s.replace(/&nbsp;/g, '\u00a0')]
function applyPhrases(html, map) {
  if (!map || typeof map !== 'object') return html
  for (const [from, to] of Object.entries(map)) {
    if (!from || typeof to !== 'string') continue
    for (const f of new Set(ENT(from))) html = html.split('>' + f + '<').join('>' + to + '<')
  }
  return html
}
const phr = (key, html) => applyPhrases(html, Texts.get(key))

// Carga artículos, casos, productos y vacantes publicados para las plantillas
export function loadCollections() {
  const posts = Articles.published().map(a => ({
    slug: a.slug, title: a.title, cat: a.category, img: a.cover,
    body: a.body, excerpt: a.excerpt, readTime: a.readTime, date: a.date || a.createdAt,
    type: a.type || 'Artículo', author: a.author || '', featured: !!a.featured,
    seoTitle: a.seoTitle, seoDesc: a.seoDesc,
  }))
  const c = { posts, cases: Cases.published(), products: Products.published(), vacancies: Vacancies.published(), downloads: Downloads.published(), courses: Courses.published() }
  setCollections(c)
  return c
}

// Partes automáticas: <div class="dyn" data-dyn="…"> (listas de artículos, casos, cursos, vacantes,
// productos, descargables y formularios). Una página editada en el panel guarda su HTML completo;
// estas partes se reemplazan siempre por la versión actual para que lo nuevo siga apareciendo.
function dynRegions(html) {
  const out = [], open = /<div class="dyn" data-dyn="([^"]+)">/g
  let m
  while ((m = open.exec(html))) {
    const tag = /<div\b|<\/div>/gi
    tag.lastIndex = m.index + m[0].length
    let depth = 1, t
    while (depth && (t = tag.exec(html))) depth += t[0] === '</div>' || t[0] === '</DIV>' ? -1 : 1
    if (depth) break
    out.push({ name: m[1], start: m.index, end: tag.lastIndex })
    open.lastIndex = tag.lastIndex // las partes anidadas viajan con su contenedor
  }
  return out
}
export function mergeDynamic(edited, base) {
  const fresh = {}
  for (const r of dynRegions(base)) (fresh[r.name] ||= []).push(base.slice(r.start, r.end))
  const seen = {}
  let out = '', pos = 0
  for (const r of dynRegions(edited)) {
    const i = seen[r.name] = (seen[r.name] ?? -1) + 1
    const now = fresh[r.name]?.[i]
    out += edited.slice(pos, r.start) + (now ?? edited.slice(r.start, r.end))
    pos = r.end
  }
  return out + edited.slice(pos)
}

// HTML de plantilla (sin ediciones del panel)
function templateHtml(p) {
  const page = STATIC_PAGES[p]
  if (!page) return null
  return page.render({ form: FormsConfig.get('contacto'), forms: FormsConfig.all() })
}

// HTML editable de una página (para el análisis SEO del panel): la edición guardada o la plantilla
export function pageSource(key) {
  const info = PAGE_BY_KEY[key]
  if (!info) return null
  loadCollections()
  const base = templateHtml(info.path)
  const edited = Texts.get(key)
  return { html: edited != null ? mergeDynamic(edited, base || '') : (base ?? ''), edited: edited != null }
}

// Contenido final de una página registrada: edición del panel (si existe) + imágenes
export function renderStatic(key) {
  const info = PAGE_BY_KEY[key]
  if (!info) return null
  loadCollections()
  const base = templateHtml(info.path)
  if (base === null) return null
  const edited = Texts.get(key)
  return { info, ...applyMedia(edited != null ? mergeDynamic(edited, base) : base, key, Media.all()), edited: edited != null }
}

// Descripción para buscadores: corta al final de una oración (o de una palabra), nunca a la mitad
const clip = (t = '', n = 155) => { t = String(t).trim(); if (t.length <= n) return t; const c = t.slice(0, n), dot = c.lastIndexOf('. '); return dot > 80 ? c.slice(0, dot + 1) : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…' }
const seoFor = (item, fallbackDesc) => ({
  title: item.seoTitle || `${item.title || item.name} | ${SITE.name}`,
  description: item.seoDesc || fallbackDesc || SITE.defaultDescription,
  ogImage: item.cover || item.img || item.image,
})

// Resuelve una URL pública → { path, key, title, html, seo, canonical, type }
export function resolve(slugParts = []) {
  const { posts, cases, products, downloads, vacancies, courses } = loadCollections()
  const p = '/' + slugParts.join('/') + (slugParts.length ? '/' : '')

  // URL personalizada desde el panel (SEO): se sirve en la ruta nueva y la original redirige
  const moved = routeFor(p)
  if (moved?.redirect) return { redirect: moved.redirect }
  const page = moved?.key ? STATIC_PAGES[moved.original] : STATIC_PAGES[p]
  if (page) {
    const r = renderStatic(page.key)
    return { path: p, original: moved?.original || p, key: page.key, title: page.title, html: r.html, seo: Seo.get(page.key), canonical: p }
  }

  if (slugParts.length !== 2) return null
  const [base, slug] = slugParts

  if (base === 'blog') {
    const post = posts.find(x => x.slug === slug)
    if (!post) return null
    return { path: '/blog/', key: 'blog', title: post.title, html: phr('ficha-articulo', postPage(post, SITE.url)), seo: seoFor(post, post.excerpt), canonical: `/blog/${slug}/`, type: 'article', entity: { type: 'post', data: post } }
  }
  if (base === 'casos-de-estudio') {
    const c = cases.find(x => x.slug === slug)
    if (!c) return null
    return { path: '/casos-de-estudio/', key: 'casos-de-estudio', title: c.title, html: phr('ficha-caso', casePage(c, SITE.url)), seo: seoFor(c, c.summary), canonical: `/casos-de-estudio/${slug}/`, type: 'article', entity: { type: 'case', data: c } }
  }
  if (base === 'cursos') {
    const c = courses.find(x => x.slug === slug)
    if (!c) return null
    return { path: '/cursos/', key: 'cursos', title: c.title, html: phr('ficha-curso', coursePage(c, FormsConfig.get('inscripcion'))), seo: seoFor(c, c.description || ''), canonical: `/cursos/${slug}/`, entity: { type: 'course', data: c } }
  }
  if (base === 'carreras') {
    const v = vacancies.find(x => x.slug === slug)
    if (!v) return null
    return { path: '/carreras/', key: 'carreras', title: v.title, html: phr('ficha-vacante', vacancyPage(v, SITE.url, FormsConfig.get('postulacion'), FormsConfig.get('cv'))), seo: seoFor(v, v.summary || ''), canonical: `/carreras/${slug}/`, entity: { type: 'vacancy', data: v } }
  }
  if (base === 'descargables') {
    const d = downloads.find(x => x.slug === slug)
    if (!d) return null
    return { path: '/descargables/', key: 'descargables', title: d.title, html: phr('ficha-descargable', downloadPage(d, SITE.url, FormsConfig.get('descarga'))), seo: seoFor(d, d.summary), canonical: `/descargables/${slug}/`, entity: { type: 'download', data: d } }
  }
  if (base === 'productos') {
    const pr = products.find(x => x.slug === slug)
    if (!pr) return null
    return { path: '/productos/', key: 'productos', title: pr.name, html: phr('ficha-producto', productPage(pr, FormsConfig.get('cotizacion-producto'))), seo: seoFor(pr, clip((pr.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())), canonical: `/productos/${slug}/`, entity: { type: 'product', data: pr } }
  }
  return null
}
