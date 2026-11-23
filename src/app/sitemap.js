import { Articles, Cases, Products, Downloads, Vacancies, Courses } from '@/lib/data'
import { STATIC_PAGES } from '@/site/pages.mjs'
import { siteUrl, customPaths } from '@/lib/paths'
import { PAGE_BY_PATH } from '@/site.config'

export const dynamic = 'force-dynamic'

export default function sitemap() {
  const S = siteUrl()
  const custom = customPaths()
  const pages = Object.keys(STATIC_PAGES).map(p => ({ url: S + (custom[PAGE_BY_PATH[p]?.key] || p), changeFrequency: 'monthly', priority: p === '/' ? 1 : 0.7 }))
  const item = (base, prio) => (a) => ({ url: `${S}/${base}/${a.slug}/`, lastModified: a.updatedAt || a.createdAt, changeFrequency: 'yearly', priority: prio })
  return [
    ...pages,
    ...Articles.published().map(item('blog', 0.6)),
    ...Cases.published().map(item('casos-de-estudio', 0.6)),
    ...Products.published().map(item('productos', 0.6)),
    ...Downloads.published().map(item('descargables', 0.5)),
    ...Vacancies.published().map(item('carreras', 0.5)),
    ...Courses.published().map(item('cursos', 0.7)),
  ]
}
