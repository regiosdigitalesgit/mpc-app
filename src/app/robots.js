// robots.txt — el sitio público es visible para buscadores y asistentes de IA;
// el panel y la API no se indexan. En la versión de pruebas (SITE_NOINDEX=1) se bloquea todo.
import { SITE } from '@/site.config'
import { siteUrl } from '@/lib/paths'

// Se genera al pedirlo: depende de SITE_NOINDEX y del dominio (servidor o Panel → SEO)
export const dynamic = 'force-dynamic'

const PRIVATE = ['/admin/', '/api/']

// Rastreadores de buscadores y de asistentes de IA a los que se da acceso explícito
const AI_BOTS = [
  'Googlebot', 'Google-Extended', 'Bingbot', 'Applebot', 'Applebot-Extended', 'DuckDuckBot',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'PerplexityBot', 'Perplexity-User',
  'xAI-Bot', 'GrokBot', 'meta-externalagent', 'Amazonbot', 'CCBot', 'cohere-ai', 'MistralAI-User',
]

export default function robots() {
  // Versión de pruebas: ningún buscador debe indexarla
  if (SITE.noindex) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: [
      { userAgent: AI_BOTS, allow: '/', disallow: PRIVATE },
      { userAgent: '*', allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
