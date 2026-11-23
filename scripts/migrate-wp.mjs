// Migra el contenido dinámico del sitio original (WordPress + WooCommerce) a data/*.json.
// Uso: node scripts/migrate-wp.mjs [https://mpcmx.regiosdigitales.com]
// · Artículos  → data/articles.json   (API /wp/v2/posts)
// · Casos      → data/cases.json      (API /wp/v2/caso-de-estudio + datos de la tarjeta del listado)
// · Productos  → data/products.json   (API de WooCommerce Store + ficha publicada)
// Las imágenes se descargan a public/assets. Reescribe esos tres archivos por completo.
import fs from 'fs'
import path from 'path'

const ORIGIN = (process.argv[2] || 'https://mpcmx.regiosdigitales.com').replace(/\/$/, '')
const DATA = path.join(process.cwd(), 'data')
const ASSETS = path.join(process.cwd(), 'public', 'assets')

const getJson = async (p) => { const r = await fetch(ORIGIN + p); if (!r.ok) throw new Error(`${r.status} ${p}`); return r.json() }
const getHtml = async (p) => (await fetch(ORIGIN + p)).text()
const decode = (s = '') => s.replace(/&#8211;/g, '–').replace(/&#8212;/g, '—').replace(/&#8220;|&#8221;/g, '"').replace(/&#8216;|&#8217;/g, '’').replace(/&#038;|&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
const strip = (h = '') => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const id = (prefix, n) => `${prefix}${n}`

// Limpia el HTML de WordPress: sin clases, estilos, atributos data-*, párrafos vacíos ni comentarios
const cleanBody = (h = '') => decode(h)
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\s(class|style|id|data-[\w-]+)="[^"]*"/g, '')
  .replace(/<p>\s*(&nbsp;)?\s*<\/p>/g, '')
  .replace(/<span>([\s\S]*?)<\/span>/g, '$1')
  .replace(/\n{2,}/g, '\n').trim()

async function download(url) {
  if (!url) return ''
  const clean = url.replace(/-\d+x\d+(?=\.\w+$)/, '')
  const name = clean.split('/').pop()
  const dest = path.join(ASSETS, name)
  if (!fs.existsSync(dest)) {
    const r = await fetch(clean)
    if (!r.ok) return ''
    fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()))
  }
  return '/assets/' + name
}

const readTime = (html) => `${Math.max(1, Math.round(strip(html).split(' ').length / 200))} min`

// ── Artículos ──────────────────────────────────────────
const cats = Object.fromEntries((await getJson('/wp-json/wp/v2/categories?per_page=100')).map(c => [c.id, decode(c.name)]))
const posts = await getJson('/wp-json/wp/v2/posts?per_page=100&_embed')
const articles = []
for (const [i, p] of posts.entries()) {
  const cover = await download(p._embedded?.['wp:featuredmedia']?.[0]?.source_url)
  const body = cleanBody(p.content.rendered)
  articles.push({
    id: id('art', i + 1),
    title: decode(p.title.rendered),
    slug: p.slug,
    // El extracto se muestra como entrada arriba de la portada (igual que el original)
    excerpt: strip(p.excerpt.rendered).replace(/\s*\[…\]$|\s*\[&hellip;\]$/, ''),
    cover,
    category: cats[p.categories?.[0]] || '',
    readTime: readTime(body),
    published: p.status === 'publish',
    date: new Date(p.date_gmt + 'Z').toISOString(),
    body,
    seoTitle: decode(p.yoast_head_json?.title || ''),
    seoDesc: decode(p.yoast_head_json?.description || ''),
    createdAt: new Date(p.date_gmt + 'Z').toISOString(),
    updatedAt: new Date(p.modified_gmt + 'Z').toISOString(),
  })
}

// ── Casos de estudio ───────────────────────────────────
const sectors = Object.fromEntries((await getJson('/wp-json/wp/v2/sector?per_page=100').catch(() => [])).map(s => [s.id, decode(s.name)]))
// Servicio, resumen y resultado solo aparecen en la tarjeta de Inicio (campos ACF no expuestos en la API).
// Orden de la tarjeta: sector, servicio, título, resultado; el resumen es el texto entre título y resultado.
const homeHtml = await getHtml('/')
const cardData = (title) => {
  const t = homeHtml.indexOf(`>${title}<`)
  if (t < 0) return {}
  const start = homeHtml.lastIndexOf('e-loop-item', t)
  const end = homeHtml.indexOf('Ver caso', t)
  const block = homeHtml.slice(start, end > 0 ? end : t + 8000)
  const heads = [...block.matchAll(/elementor-heading-title[^>]*>([\s\S]*?)<\/(h\d|p|span|div)>/g)].map(m => strip(m[1]))
  const afterTitle = block.slice(block.indexOf(`>${title}<`) + title.length)
  const summary = strip((afterTitle.match(/elementor-widget-text-editor[\s\S]*?<\/div>\s*<\/div>/) || [''])[0].replace(/^[^>]*>/, ''))
  return { service: heads[1] || '', summary, metric: heads[3] || '' }
}
const caseList = await getJson('/wp-json/wp/v2/caso-de-estudio?per_page=100&_embed')
const cases = []
for (const [i, c] of caseList.entries()) {
  const cover = await download(c._embedded?.['wp:featuredmedia']?.[0]?.source_url)
  const extra = cardData(decode(c.title.rendered))
  cases.push({
    id: id('case', i + 1),
    title: decode(c.title.rendered),
    slug: c.slug,
    sector: sectors[c.sector?.[0]] || '',
    service: extra.service || '',
    summary: extra.summary || '',
    metric: extra.metric || '',
    cover,
    body: cleanBody(c.content.rendered),
    published: c.status === 'publish',
    date: new Date(c.date_gmt + 'Z').toISOString(),
    seoTitle: '', seoDesc: '',
    createdAt: new Date(c.date_gmt + 'Z').toISOString(),
    updatedAt: new Date(c.modified_gmt + 'Z').toISOString(),
  })
}

// ── Productos ──────────────────────────────────────────
const storeProducts = await getJson('/wp-json/wc/store/v1/products?per_page=100')
// El resumen de la tarjeta solo está en el listado /productos/ (texto después del nombre)
const productsHtml = await getHtml('/productos/')
const productExcerpt = (name) => {
  const i = productsHtml.indexOf(`>${name}<`)
  if (i < 0) return ''
  const m = productsHtml.slice(i, i + 6000).match(/elementor-widget-text-editor[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>/)
  return m ? strip(m[1]) : ''
}
const products = []
for (const [i, p] of storeProducts.entries()) {
  const image = await download(p.images?.[0]?.src)
  const page = await getHtml(`/producto/${p.slug}/`)
  // Fabricante: segunda etiqueta (h4) de la ficha; tabla de características; ficha técnica (PDF)
  const tags = [...page.matchAll(/<h4 class="elementor-heading-title[^>]*>([\s\S]*?)<\/h4>/g)].map(m => strip(m[1]))
  const table = page.match(/<table[\s\S]*?<\/table>/)?.[0] || ''
  const specs = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => strip(c[1]))).filter(r => r.length >= 2)
  const pdf = page.match(/href="([^"]+\.pdf)"/)?.[1] || ''
  products.push({
    id: id('prod', i + 1),
    name: decode(p.name),
    slug: p.slug,
    category: decode(p.categories?.[0]?.name || ''),
    brand: tags.find(t => t && t !== decode(p.categories?.[0]?.name || '')) || '',
    image,
    excerpt: productExcerpt(decode(p.name)) || strip(p.short_description),
    body: cleanBody(p.description),
    specs,
    datasheet: pdf ? await download(pdf) : '',
    published: true,
    order: i,
    seoTitle: '', seoDesc: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
}

for (const [file, list] of [['articles.json', articles], ['cases.json', cases], ['products.json', products]]) {
  fs.writeFileSync(path.join(DATA, file), JSON.stringify(list, null, 2))
  console.log(`${file}: ${list.length} → ${list.map(x => x.slug).join(', ')}`)
}
