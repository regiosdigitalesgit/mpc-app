import { NextResponse } from 'next/server'
import { Texts } from '@/lib/data'
import { pageSource } from '@/lib/render'

// El editor visual guarda el HTML tal como lo tiene el navegador: rutas absolutas
// (http://localhost:3006/assets/…) y atributos de edición. Se limpian antes de
// guardar para que las imágenes sigan funcionando en producción y en el módulo Imágenes.
function clean(html) {
  if (typeof html !== 'string') return html
  return html
    .replace(/(src|href)="https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//g, '$1="/')
    .replace(/(src|href)="https?:\/\/(?:www\.)?mpc\.mx\//g, '$1="/')
    .replace(/\s(?:contenteditable|spellcheck|tabindex)="[^"]*"/g, '')
    .replace(/<div dir="auto">([\s\S]*?)<\/div>/g, '$1')
}

// ?key=<página> → HTML editable de esa página ({ html, edited }); sin key → todas las ediciones guardadas
export async function GET(req) {
  const key = new URL(req.url).searchParams.get('key')
  if (key) {
    const src = pageSource(key)
    return src ? NextResponse.json(src) : NextResponse.json({ error: 'Página no encontrada' }, { status: 404 })
  }
  return NextResponse.json(Texts.all())
}

export async function PUT(req) {
  const { key, value } = await req.json()
  if (!key) return NextResponse.json({ error: 'key requerido' }, { status: 400 })
  Texts.set(key, clean(value))
  return NextResponse.json({ ok: true })
}

// Quita la edición guardada: la página vuelve a su plantilla original
export async function DELETE(req) {
  const key = new URL(req.url).searchParams.get('key')
  if (!key) return NextResponse.json({ error: 'key requerido' }, { status: 400 })
  Texts.set(key, null)
  return NextResponse.json({ ok: true })
}
