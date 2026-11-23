import { NextResponse } from 'next/server'
import { QuoteThemes, QuoteSettings } from '@/lib/data'

// Borrar un color propio. Las cotizaciones que ya lo usan conservan sus colores.
export async function DELETE(req, { params }) {
  const id = (await params).id
  QuoteThemes.delete(id)
  const s = QuoteSettings.get()
  if (s.theme === id) QuoteSettings.set({ ...s, theme: 'mpc' })
  return NextResponse.json({ ok: true })
}
