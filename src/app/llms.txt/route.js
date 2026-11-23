// /llms.txt — resumen de MPC México para asistentes de IA (ChatGPT, Perplexity, Gemini, Grok…).
// Se arma con el SEO de cada página (Panel → SEO) y con el contenido publicado, así siempre está al día.
import { SITE, PAGE_GROUPS } from '@/site.config'
import { Seo, Footer, Articles, Cases, Courses, Products, Vacancies } from '@/lib/data'
import { siteUrl, publicPath } from '@/lib/paths'

export const dynamic = 'force-dynamic'

export function GET() {
  const seo = Seo.all() || {}
  const U = siteUrl()
  const foot = Footer.get() || {}
  const clean = (t = '') => String(t).replace(/\s*\|\s*MPC México$/, '')
  const line = (p) => `- [${clean(seo[p.key]?.title || p.label)}](${U}${publicPath(p.key)})${seo[p.key]?.description ? `: ${seo[p.key].description}` : ''}`
  const groups = PAGE_GROUPS.map(g => `## ${g.label}\n\n${g.pages.map(line).join('\n')}`).join('\n\n')
  const list = (title, items, base, desc) => (items.length ? `\n## ${title}\n\n${items.map(x => `- [${x.title || x.name}](${U}/${base}/${x.slug}/)${desc(x) ? `: ${desc(x)}` : ''}`).join('\n')}\n` : '')

  const text = `# ${SITE.name}

> MPC México (Mantenimiento Predictivo Computarizado) es una empresa mexicana con más de 35 años de experiencia en confiabilidad industrial, con sede en Monterrey, Nuevo León, y servicio en todo México. Ofrece monitoreo de condición, análisis avanzado de vibraciones, análisis de circuitos de motores eléctricos y termografía infrarroja, con analistas certificados y su plataforma ORIOS para dar seguimiento a la condición de cada activo. Es representante del Vibration Institute y prepara analistas para la certificación ISO 18436-2 (categorías I a IV).

Datos clave:
- Sitio: ${U}
- Servicios: pólizas de monitoreo de condición, análisis avanzado de vibración, análisis de circuitos de motores eléctricos y termografía infrarroja.
- Plataforma: ORIOS (prioridades P1/P2, reportes e historial por activo).
- Industrias: acerera, cementera, papelera, minera, automotriz, de alimentos y química.
- Contacto: ${foot.email || 'contacto@mpc.mx'}${foot.phone ? ` · ${foot.phone}` : ''}
- Cotización: ${U}${publicPath('contacto') || '/contacto/'}

${groups}
${list('Cursos de certificación', Courses.published(), 'cursos', c => c.description)}${list('Productos', Products.published(), 'productos', p => p.excerpt)}${list('Casos de estudio', Cases.published(), 'casos-de-estudio', c => c.summary)}${list('Artículos', Articles.published().slice(0, 15), 'blog', a => a.excerpt)}${list('Vacantes', Vacancies.published(), 'carreras', v => v.summary)}`

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
