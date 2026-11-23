// URL pública de cada página y dominio del sitio, editables desde el panel (SEO).
// Cada página tiene una ruta original (site.config.js). Si en el panel se le pone otra,
// el sitio la sirve en la nueva, la ruta original redirige (308, permanente) a la nueva
// y todos los enlaces internos se reescriben. El dominio se usa para canonical, sitemap,
// datos estructurados, robots y llms.txt.
import { Seo, SiteSettings } from '@/lib/data'
import { SITE, PAGES, PAGE_BY_KEY } from '@/site.config'

// Rutas que no pueden usarse para una página
const RESERVED = /^\/(admin|api|blog|category|assets|uploads|_next|icon|apple-icon|robots|sitemap|llms)(\/|\.|$)/

export function siteUrl() {
  const u = SiteSettings.get().url
  return typeof u === 'string' && /^https?:\/\/[^/\s]+$/.test(u) ? u : SITE.url
}
export const siteDomain = () => siteUrl().replace(/^https?:\/\//, '')

// Normaliza lo que escribe el usuario: "Quiénes Somos" → "/quienes-somos/"
export function normalizePath(v) {
  if (typeof v !== 'string') return ''
  const segs = v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^https?:\/\/[^/]+/, '').split('/')
    .map(s => s.replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''))
    .filter(Boolean)
  return segs.length ? `/${segs.join('/')}/` : ''
}

// { key: rutaPersonalizada } solo de las páginas que la cambiaron
export function customPaths() {
  const seo = Seo.all() || {}
  const out = {}
  for (const p of PAGES) {
    const c = seo[p.key]?.path
    if (p.key !== 'home' && c && c !== p.path) out[p.key] = c
  }
  return out
}

export const publicPath = (key) => customPaths()[key] || PAGE_BY_KEY[key]?.path

// Valida una ruta nueva para una página. Devuelve { path } o { error }.
export function validatePath(key, raw) {
  const info = PAGE_BY_KEY[key]
  if (!info) return { error: 'Página no válida' }
  if (key === 'home') return { error: 'La página de inicio siempre está en /' }
  const path = normalizePath(raw)
  if (!path || path === info.path) return { path: '' } // vacío = la ruta original
  if (RESERVED.test(path)) return { error: `La ruta ${path} está reservada para el sistema.` }
  const custom = customPaths()
  for (const p of PAGES) {
    if (p.key === key) continue
    if (p.path === path || custom[p.key] === path) return { error: `La ruta ${path} ya la usa la página «${p.label}».` }
  }
  return { path }
}

// Reescribe los enlaces internos a las rutas personalizadas (href="/nosotros/" → href="/quienes-somos/")
export function rewriteLinks(html) {
  const custom = customPaths()
  const keys = Object.keys(custom)
  if (!keys.length || !html) return html
  const map = new Map(keys.map(k => [PAGE_BY_KEY[k].path, custom[k]]))
  return html.replace(/href="(\/[^"#?]*)([#?][^"]*)?"/g, (m, p, rest = '') => {
    const to = map.get(p.endsWith('/') ? p : `${p}/`)
    return to ? `href="${to}${rest}"` : m
  })
}

// URL pedida → { key } de la página que se sirve ahí, o { redirect } si es una ruta original movida
export function routeFor(p) {
  const custom = customPaths()
  for (const [k, c] of Object.entries(custom)) if (c === p) return { key: k, original: PAGE_BY_KEY[k].path }
  for (const k of Object.keys(custom)) if (PAGE_BY_KEY[k].path === p) return { redirect: custom[k] }
  return null
}
