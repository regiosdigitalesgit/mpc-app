import fs from 'fs'
import path from 'path'
import { DATA_DIR, dataPaths } from '@/lib/data-dir'

const DIR = DATA_DIR

function read(file) {
  const p = dataPaths(file).find(f => fs.existsSync(f))
  if (!p) {
    const listFiles = ['articles.json', 'contacts.json', 'subscribers.json', 'quotes.json', 'sellers.json', 'quote-themes.json', 'cases.json', 'products.json', 'vacancies.json', 'downloads.json', 'courses.json']
    return listFiles.includes(file) ? [] : {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf-8')) } catch { return null }
}

// Escritura atómica: primero a un archivo temporal y luego se reemplaza de un solo paso.
// Si el servidor se reinicia a la mitad, el archivo original queda intacto (nunca a medias).
function write(file, data) {
  fs.mkdirSync(DIR, { recursive: true })
  const dest = path.join(DIR, file), tmp = `${dest}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8')
  fs.renameSync(tmp, dest)
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// ── ARTICLES ──────────────────────────────────────────────
export const Articles = {
  all: () => read('articles.json'),
  // Publicados, del más reciente al más antiguo
  published: () => read('articles.json')
    .filter(a => a.published)
    .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)),
  find: (id) => read('articles.json').find(a => a.id === id),
  findBySlug: (slug) => read('articles.json').find(a => a.slug === slug),
  create: (data) => {
    const list = read('articles.json')
    const item = { ...data, id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    write('articles.json', [...list, item])
    return item
  },
  update: (id, data) => {
    const list = read('articles.json').map(a => a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a)
    write('articles.json', list)
    return list.find(a => a.id === id)
  },
  delete: (id) => {
    write('articles.json', read('articles.json').filter(a => a.id !== id))
  },
}

// ── SEO ───────────────────────────────────────────────────
export const Seo = {
  all: () => read('seo.json'),
  get: (pageKey) => read('seo.json')[pageKey] || {},
  set: (pageKey, data) => {
    const all = read('seo.json')
    all[pageKey] = { ...all[pageKey], ...data }
    write('seo.json', all)
    return all[pageKey]
  },
}

// ── AJUSTES DEL SITIO (dominio) ───────────────────────────
export const SiteSettings = {
  get: () => read('site-settings.json') || {},
  set: (data) => { const all = { ...(read('site-settings.json') || {}), ...data }; write('site-settings.json', all); return all },
}

// ── INTEGRACIONES (Analytics, Pixel, Clarity…) ────────────
export const Integrations = {
  get: () => read('integrations.json') || {},
  set: (data) => { write('integrations.json', data); return data },
}

// ── FORMS CONFIG ──────────────────────────────────────────
export const FormsConfig = {
  all: () => read('forms-config.json'),
  get: (formKey) => read('forms-config.json')[formKey] || {},
  set: (formKey, data) => {
    const all = read('forms-config.json')
    all[formKey] = { ...all[formKey], ...data }
    write('forms-config.json', all)
    return all[formKey]
  },
}

// ── CONTACTS ──────────────────────────────────────────────
export const Contacts = {
  all: () => read('contacts.json'),
  find: (id) => read('contacts.json').find(c => c.id === id),
  add: (data, extra = {}) => {
    const list = read('contacts.json')
    const now = new Date().toISOString()
    const item = { ...data, id: `con-${Date.now()}`, read: false, status: 'nuevo', createdAt: now, activity: [{ at: now, type: 'created' }], ...extra }
    write('contacts.json', [...list, item])
    return item
  },
  update: (id, data) => {
    const list = read('contacts.json').map(c => c.id === id ? { ...c, ...data } : c)
    write('contacts.json', list)
  },
  // Cambios del vendedor (estado, notas, seguimiento, valor) con su historial
  track: (id, changes) => {
    const now = new Date().toISOString()
    let updated = null
    const list = read('contacts.json').map(c => {
      if (c.id !== id) return c
      const activity = Array.isArray(c.activity) ? [...c.activity] : [{ at: c.createdAt, type: 'created' }]
      for (const [field, value] of Object.entries(changes)) {
        if ((c[field] ?? '') === (value ?? '')) continue
        activity.push(field === 'notes' ? { at: now, type: 'notes' } : { at: now, type: field, from: c[field] ?? '', to: value ?? '' })
      }
      updated = { ...c, ...changes, read: true, activity: activity.slice(-100), updatedAt: now }
      return updated
    })
    write('contacts.json', list)
    return updated
  },
  markRead: (id) => {
    const list = read('contacts.json').map(c => c.id === id ? { ...c, read: true } : c)
    write('contacts.json', list)
  },
  delete: (id) => {
    write('contacts.json', read('contacts.json').filter(c => c.id !== id))
  },
  // Agrega un evento al historial del prospecto (p. ej. una cotización)
  log: (id, event) => {
    const now = new Date().toISOString()
    write('contacts.json', read('contacts.json').map(c => c.id === id ? { ...c, activity: [...(Array.isArray(c.activity) ? c.activity : []), { at: now, ...event }].slice(-100) } : c))
  },
}

// ── NEWSLETTER ─────────────────────────────────────────────
// Un registro por correo (sin duplicados). status: 'activo' | 'baja'
export const Subscribers = {
  all: () => read('subscribers.json'),
  add: ({ email, name = '', source = 'blog' }) => {
    const list = read('subscribers.json')
    const key = email.trim().toLowerCase()
    const found = list.find(s => s.email === key)
    if (found) {
      if (found.status === 'baja') Subscribers.update(found.id, { status: 'activo', resubscribedAt: new Date().toISOString() })
      return { item: found, existed: found.status !== 'baja' }
    }
    const item = { id: `sub-${newId()}`, email: key, name: name.trim(), source, status: 'activo', createdAt: new Date().toISOString() }
    write('subscribers.json', [...list, item])
    return { item, existed: false }
  },
  update: (id, data) => write('subscribers.json', read('subscribers.json').map(s => s.id === id ? { ...s, ...data } : s)),
  delete: (id) => write('subscribers.json', read('subscribers.json').filter(s => s.id !== id)),
}

// ── EMAIL CONFIG ───────────────────────────────────────────
export const EmailConfig = {
  get: () => read('email-config.json'),
  set: (data) => {
    const current = read('email-config.json')
    const updated = { ...current, ...data, updatedAt: new Date().toISOString() }
    write('email-config.json', updated)
    return updated
  },
}

// ── MEDIA (imágenes subidas desde el panel) ───────────────
export const Media = {
  all: () => read('media.json'),
  get: (slotKey) => read('media.json')[slotKey] || null,
  set: (slotKey, data) => {
    const all = read('media.json')
    all[slotKey] = { ...all[slotKey], ...data, updatedAt: new Date().toISOString() }
    write('media.json', all)
    return all[slotKey]
  },
  remove: (slotKey) => {
    const all = read('media.json')
    delete all[slotKey]
    write('media.json', all)
  },
}

// ── TEXTS (contenido editado de cada página; si no existe se usa la plantilla) ──
export const Texts = {
  all: () => read('texts.json') || {},
  get: (key) => (read('texts.json') || {})[key],
  set: (key, value) => {
    const all = read('texts.json') || {}
    if (value === null || value === undefined) delete all[key]
    else all[key] = value
    write('texts.json', all)
    return value
  },
}

// ── MENU ──────────────────────────────────────────────────
export const Menu = {
  get: () => read('menu.json'),
  set: (data) => { write('menu.json', data); return data },
}

// ── FOOTER ────────────────────────────────────────────────
export const Footer = {
  get: () => read('footer.json'),
  set: (data) => { write('footer.json', data); return data },
}

// ── CHATBOT ───────────────────────────────────────────────
export const Chatbot = {
  get: () => read('chatbot.json'),
  set: (data) => { write('chatbot.json', data); return data },
}

// ── PLANES (precios) ──────────────────────────────────────
export const Plans = {
  get: () => read('plans.json'),
  set: (data) => { write('plans.json', data); return data },
}

// ── PANTALLA DE ACCESO AL PANEL ───────────────────────────
export const LoginScreen = {
  get: () => read('login.json') || {},
  set: (data) => { write('login.json', data); return data },
}

// ── COTIZACIONES (herramienta del CRM) ────────────────────
// Folio consecutivo por año: MPC-2026-0001
export const Quotes = {
  all: () => read('quotes.json'),
  find: (id) => read('quotes.json').find(q => q.id === id),
  create: (data) => {
    const list = read('quotes.json')
    const year = new Date().getFullYear()
    const n = list.filter(q => q.folio?.startsWith(`MPC-${year}-`)).reduce((m, q) => Math.max(m, parseInt(q.folio.split('-')[2], 10) || 0), 0) + 1
    const now = new Date().toISOString()
    const item = { ...data, id: `cot-${Date.now()}`, folio: `MPC-${year}-${String(n).padStart(4, '0')}`, createdAt: now, updatedAt: now }
    write('quotes.json', [...list, item])
    return item
  },
  update: (id, data) => {
    let updated = null
    const list = read('quotes.json').map(q => q.id === id ? (updated = { ...q, ...data, id: q.id, folio: q.folio, createdAt: q.createdAt, updatedAt: new Date().toISOString() }) : q)
    write('quotes.json', list)
    return updated
  },
  delete: (id) => write('quotes.json', read('quotes.json').filter(q => q.id !== id)),
}

// Ajustes de cotizaciones: IVA, vigencia y plazo por defecto (Panel → Cotizaciones → Configuración)
export const QUOTE_SETTINGS_DEFAULTS = { ivaRate: 16, addIvaDefault: true, validDays: 15, currency: 'MXN', payment: '50% de anticipo y 50% contra entrega del reporte.', delivery: '', term: '', theme: 'mpc' }
export const QuoteSettings = {
  get: () => ({ ...QUOTE_SETTINGS_DEFAULTS, ...(read('quote-settings.json') || {}) }),
  set: (data) => { write('quote-settings.json', data); return { ...QUOTE_SETTINGS_DEFAULTS, ...data } },
}

// ── COLORES PROPIOS DEL PDF DE COTIZACIÓN ─────────────────
export const QuoteThemes = {
  all: () => read('quote-themes.json') || [],
  find: (id) => (read('quote-themes.json') || []).find(x => x.value === id),
  create: (data) => { const item = { ...data, value: `c-${Date.now().toString(36)}` }; write('quote-themes.json', [...(read('quote-themes.json') || []), item]); return item },
  delete: (id) => write('quote-themes.json', (read('quote-themes.json') || []).filter(x => x.value !== id)),
}

// ── VENDEDORES (quién hace la cotización) ─────────────────
export const Sellers = {
  all: () => read('sellers.json'),
  find: (id) => read('sellers.json').find(x => x.id === id),
  create: (data) => { const item = { ...data, id: `ven-${Date.now()}` }; write('sellers.json', [...read('sellers.json'), item]); return item },
  update: (id, data) => { let u = null; write('sellers.json', read('sellers.json').map(x => x.id === id ? (u = { ...x, ...data, id }) : x)); return u },
  delete: (id) => write('sellers.json', read('sellers.json').filter(x => x.id !== id)),
}

// ── COLECCIONES (casos de estudio, productos, vacantes) ─────
// Misma interfaz que Articles: all, published, find, findBySlug, create, update, delete
function collection(file) {
  return {
    all: () => read(file),
    published: () => read(file)
      .filter(a => a.published)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)),
    find: (id) => read(file).find(a => a.id === id),
    findBySlug: (slug) => read(file).find(a => a.slug === slug),
    create: (data) => {
      const item = { ...data, id: newId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      write(file, [...read(file), item])
      return item
    },
    update: (id, data) => {
      const list = read(file).map(a => a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a)
      write(file, list)
      return list.find(a => a.id === id)
    },
    delete: (id) => write(file, read(file).filter(a => a.id !== id)),
  }
}

export const Cases = collection('cases.json')
export const Products = collection('products.json')
export const Vacancies = collection('vacancies.json')
export const Downloads = collection('downloads.json')
export const Courses = collection('courses.json')
export const COLLECTIONS = { articles: Articles, cases: Cases, products: Products, vacancies: Vacancies, downloads: Downloads, courses: Courses }
