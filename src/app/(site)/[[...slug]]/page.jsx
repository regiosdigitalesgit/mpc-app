import { notFound, permanentRedirect } from 'next/navigation'
import { header, footer } from '@/site/site.mjs'
import { resolve } from '@/lib/render'
import { Menu, Footer } from '@/lib/data'
import { SITE, PAGE_BY_PATH } from '@/site.config'
import { pageSchema } from '@/lib/schema'
import { siteUrl, rewriteLinks, publicPath } from '@/lib/paths'
import { verificationMeta } from '@/lib/integrations'

// Preguntas frecuentes visibles (faqSection: <details><summary>pregunta</summary><div class="faq__a">respuesta</div>)
// → FAQPage para buscadores e IA. Solo ese marcado: el temario de los cursos y el menú también usan <details>.
const txt = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const faqsOf = (html) => [...html.matchAll(/<details[^>]*>\s*<summary[^>]*>((?:(?!<details|<\/summary>)[\s\S])*)<\/summary>\s*<div class="faq__a[^"]*">((?:(?!<\/details>)[\s\S])*?)<\/div>\s*<\/details>/g)].map(m => [txt(m[1]), txt(m[2])]).filter(([q, a]) => q && a)

// Ruta pública de lo que se está viendo: la canónica de la ficha o la de la página (ya personalizada)
const publicOf = (r) => {
  if (!r.entity) return r.path
  // Fichas: /blog/slug/ → si el listado cambió de URL en el panel, la ficha conserva su ruta original
  return r.canonical
}

// Todo se genera al pedirlo: lo que se guarda en el panel aparece de inmediato
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { slug } = await params
  const r = resolve(slug)
  if (!r || r.redirect) return { title: r ? SITE.name : `Página no encontrada | ${SITE.name}` }
  const base = siteUrl()
  const title = r.seo.title || `${r.title} | ${SITE.name}`
  const description = r.seo.description || SITE.defaultDescription
  const image = r.seo.ogImage || SITE.logo
  const url = base + publicOf(r)
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: url },
    verification: verificationMeta(),
    // Versión de pruebas (SITE_NOINDEX=1): ningún buscador la indexa
    robots: SITE.noindex ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: { title, description, url, siteName: SITE.name, locale: 'es_MX', type: r.type || 'website', images: [{ url: image }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function SitePage({ params }) {
  const { slug } = await params
  const r = resolve(slug)
  if (!r) notFound()
  if (r.redirect) permanentRedirect(r.redirect)
  // data-page-content: lo que el editor visual del panel puede modificar
  const foot = Footer.get()
  const html = rewriteLinks(`<a class="skip" href="#contenido">Saltar al contenido</a>${header(r.original || r.path, Menu.get())}<main id="contenido" data-page-content="true">${r.html}</main>${footer(foot)}`)
  // Datos estructurados para buscadores y asistentes de IA
  const path = publicOf(r)
  const ld = pageSchema({
    path, original: r.original || r.path, footer: foot, entity: r.entity,
    faqs: r.entity?.type === 'post' ? [] : faqsOf(r.html),
    title: r.seo.title || `${r.title} | ${SITE.name}`, description: r.seo.description || SITE.defaultDescription,
    parentLabel: PAGE_BY_PATH[r.path]?.label,
  })
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replaceAll('<', String.fromCharCode(92) + 'u003c') }} />
      <div className="site" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
    </>
  )
}
