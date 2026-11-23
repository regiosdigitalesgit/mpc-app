import { NextResponse } from 'next/server'
import { renderStatic } from '@/lib/render'
import { PAGE_GROUPS } from '@/site.config'

// Espacios de imagen detectados en el contenido de las páginas.
// ?page=<key> → solo esa página · sin parámetro → todas, agrupadas como en el panel
export async function GET(req) {
  const page = new URL(req.url).searchParams.get('page')
  if (page) {
    const r = renderStatic(page)
    return NextResponse.json(r ? r.slots : [])
  }
  const groups = PAGE_GROUPS.map(g => ({
    label: g.label,
    pages: g.pages.map(p => ({ ...p, slots: renderStatic(p.key)?.slots || [] })).filter(p => p.slots.length),
  })).filter(g => g.pages.length)
  return NextResponse.json(groups)
}
