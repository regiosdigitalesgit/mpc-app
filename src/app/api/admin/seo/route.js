import { NextResponse } from 'next/server'
import { Seo } from '@/lib/data'
import { validatePath } from '@/lib/paths'
import { PAGE_BY_KEY } from '@/site.config'

export async function GET() {
  return NextResponse.json(Seo.all())
}

// SEO de una página: título, descripción, imagen para redes y frase clave (para el análisis)
export async function PUT(req) {
  const { pageKey, title, description, ogImage, keyphrase, path } = await req.json().catch(() => ({}))
  if (!pageKey || !PAGE_BY_KEY[pageKey]) return NextResponse.json({ error: 'Página no válida' }, { status: 400 })
  const clean = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : undefined)
  const data = Object.fromEntries(Object.entries({ title: clean(title, 120), description: clean(description, 320), ogImage: clean(ogImage, 500), keyphrase: clean(keyphrase, 80) }).filter(([, v]) => v !== undefined))
  // URL de la página: vacía = la original. La original redirige a la nueva.
  if (path !== undefined) {
    const v = validatePath(pageKey, path)
    if (v.error) return NextResponse.json({ error: v.error }, { status: 400 })
    data.path = v.path
  }
  return NextResponse.json(Seo.set(pageKey, data))
}
