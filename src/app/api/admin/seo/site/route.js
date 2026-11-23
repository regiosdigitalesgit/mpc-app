import { NextResponse } from 'next/server'
import { SiteSettings } from '@/lib/data'
import { SITE } from '@/site.config'
import { siteUrl } from '@/lib/paths'

// Dominio del sitio: se usa en canonical, sitemap, robots, datos estructurados y llms.txt
export async function GET() {
  return NextResponse.json({ url: siteUrl(), default: SITE.url })
}

export async function PUT(req) {
  const { url } = await req.json().catch(() => ({}))
  let v = typeof url === 'string' ? url.trim().toLowerCase().replace(/\/+$/, '') : ''
  if (v && !/^https?:\/\//.test(v)) v = `https://${v}`
  if (v && !/^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}(:\d+)?$/.test(v)) return NextResponse.json({ error: 'Escribe un dominio válido, por ejemplo https://mpc.mx' }, { status: 400 })
  SiteSettings.set({ url: v })
  return NextResponse.json({ url: siteUrl(), default: SITE.url })
}
