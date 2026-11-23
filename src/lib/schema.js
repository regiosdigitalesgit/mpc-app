// Datos estructurados (Schema.org, JSON-LD) de cada página.
// Ayudan a Google y a los asistentes de IA (ChatGPT, Perplexity, Gemini, Grok…) a entender
// quién es MPC México, qué servicios, productos y cursos ofrece, y sus vacantes (Google for Jobs).
// Solo describe lo que la página muestra; contacto y redes salen del footer del panel.
import { SITE, PAGE_BY_PATH } from '@/site.config'
import { siteUrl } from '@/lib/paths'
import { courseEditions } from '@/site/pages.mjs'

const U = () => siteUrl()
const orgId = () => `${U()}/#organizacion`
const abs = (src) => (!src ? undefined : /^https?:/.test(src) ? src : `${U()}${src}`)
const txt = (h = '') => String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const AREA = [
  { '@type': 'City', name: 'Monterrey', containedInPlace: { '@type': 'State', name: 'Nuevo León' } },
  { '@type': 'Country', name: 'México' },
]

// Soluciones (servicios). La clave es la ruta original de la plantilla.
const SERVICES = {
  '/polizas-de-monitoreo-de-condicion/': 'Pólizas de monitoreo de condición',
  '/analisis-avanzado-de-vibracion/': 'Análisis avanzado de vibración',
  '/analisis-de-circuitos-de-motores-electricos/': 'Análisis de circuitos de motores eléctricos',
  '/termografia-infrarroja/': 'Termografía infrarroja',
}

export function organization(footer = {}) {
  return {
    '@type': 'Organization',
    '@id': orgId(),
    name: SITE.name,
    alternateName: 'MPC — Mantenimiento Predictivo Computarizado',
    url: U(),
    logo: `${U()}${SITE.logo}`,
    description: SITE.defaultDescription,
    address: { '@type': 'PostalAddress', addressLocality: 'Monterrey', addressRegion: 'Nuevo León', addressCountry: 'MX' },
    areaServed: AREA,
    sameAs: Object.values(footer.social || {}).filter(u => typeof u === 'string' && /^https:\/\//.test(u)),
    knowsAbout: ['monitoreo de condición', 'análisis de vibraciones', 'termografía infrarroja', 'análisis de circuitos de motores eléctricos', 'mantenimiento predictivo', 'confiabilidad industrial', 'certificación ISO 18436-2', 'Vibration Institute'],
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'ventas', telephone: footer.phone || undefined, email: footer.email || undefined, areaServed: 'MX', availableLanguage: ['es'] }],
    makesOffer: Object.values(SERVICES).map(name => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
  }
}

const crumbs = (path, title, parentLabel) => {
  const items = [{ name: 'Inicio', url: `${U()}/` }]
  const parts = path.split('/').filter(Boolean)
  let acc = ''
  parts.forEach((part, i) => {
    acc += `/${part}`
    const info = PAGE_BY_PATH[`${acc}/`]
    items.push({ name: i === parts.length - 1 ? title : (info?.label || parentLabel || part), url: `${U()}${acc}/` })
  })
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) }
}

// Ficha de una colección → su tipo de Schema
function entitySchema(entity, url, description) {
  const { type, data: d } = entity
  const org = { '@id': orgId() }
  if (type === 'post' || type === 'case') return {
    '@type': type === 'post' ? 'BlogPosting' : 'Article', headline: d.title, description: d.excerpt || d.summary || description,
    image: abs(d.img || d.cover || d.image), datePublished: d.date || d.createdAt, dateModified: d.updatedAt || d.date,
    author: org, publisher: org, mainEntityOfPage: url, inLanguage: 'es-MX',
  }
  if (type === 'product') return {
    '@type': 'Product', name: d.name, description: txt(d.excerpt || d.body).slice(0, 300) || description, image: abs(d.image),
    brand: d.brand ? { '@type': 'Brand', name: d.brand } : undefined, category: d.category || undefined, url,
    mpn: d.model || undefined, sku: d.model || undefined,
    ...(Array.isArray(d.gallery) && d.gallery.length ? { image: [abs(d.image), ...d.gallery.map(g => abs(g.image))].filter(Boolean) } : {}),
  }
  if (type === 'course') return {
    '@type': 'Course', name: d.title, description: txt(d.description) || description, url, provider: org, inLanguage: 'es-MX',
    educationalCredentialAwarded: 'Certificación Vibration Institute (ISO 18436-2)',
    hasCourseInstance: courseEditions(d).map(e => ({
      '@type': 'CourseInstance', courseMode: 'onsite', startDate: e.start, endDate: e.end || e.start,
      location: e.venue ? { '@type': 'Place', name: e.venue, address: e.city || 'México' } : undefined,
    })),
  }
  if (type === 'vacancy') return {
    '@type': 'JobPosting', title: d.title, description: d.description || `<p>${d.summary || d.title}</p>`, datePosted: d.date || d.createdAt,
    employmentType: /medio/i.test(d.type || '') ? 'PART_TIME' : 'FULL_TIME', hiringOrganization: { '@type': 'Organization', name: SITE.name, sameAs: U(), logo: `${U()}${SITE.logo}` },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: d.location || 'Monterrey', addressRegion: 'Nuevo León', addressCountry: 'MX' } },
    directApply: true,
  }
  if (type === 'download') return { '@type': 'DigitalDocument', name: d.title, description: d.summary || description, url, publisher: org, inLanguage: 'es-MX' }
  return null
}

// JSON-LD de una URL pública
// original = ruta de la plantilla (los servicios se reconocen por ella aunque la URL cambie)
// entity = ficha de colección que se está viendo · faqs = preguntas frecuentes visibles → FAQPage
export function pageSchema({ path, original = path, title, description, entity, footer, faqs = [], parentLabel }) {
  const url = `${U()}${path}`
  const graph = [
    organization(footer),
    { '@type': 'WebSite', '@id': `${U()}/#sitio`, url: U(), name: SITE.name, inLanguage: 'es-MX', publisher: { '@id': orgId() } },
    { '@type': 'WebPage', '@id': `${url}#pagina`, url, name: title, description, inLanguage: 'es-MX', isPartOf: { '@id': `${U()}/#sitio` }, about: { '@id': orgId() } },
  ]
  if (path !== '/') graph.push(crumbs(path, title.replace(/\s*\|\s*MPC México$/, ''), parentLabel))
  if (SERVICES[original]) graph.push({ '@type': 'Service', name: SERVICES[original], serviceType: SERVICES[original], description, url, provider: { '@id': orgId() }, areaServed: AREA })
  const ent = entity && entitySchema(entity, url, description)
  if (ent) graph.push(ent)
  if (faqs.length) graph.push({ '@type': 'FAQPage', '@id': `${url}#preguntas`, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
  return { '@context': 'https://schema.org', '@graph': JSON.parse(JSON.stringify(graph)) } // quita campos vacíos
}
