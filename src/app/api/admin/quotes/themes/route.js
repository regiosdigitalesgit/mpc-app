import { NextResponse } from 'next/server'
import { QuoteThemes } from '@/lib/data'
import { validColors } from '@/lib/quotes'

// Colores propios del PDF de cotización: nombre + 3 colores (base oscura, principal y acento)
export async function GET() {
  return NextResponse.json(QuoteThemes.all())
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}))
  const label = typeof b.label === 'string' ? b.label.trim().slice(0, 40) : ''
  if (!label) return NextResponse.json({ error: 'Ponle un nombre al color.' }, { status: 400 })
  if (!validColors(b.colors)) return NextResponse.json({ error: 'Elige los tres colores.' }, { status: 400 })
  if (QuoteThemes.all().length >= 12) return NextResponse.json({ error: 'Llegaste al máximo de 12 colores propios. Borra alguno para agregar otro.' }, { status: 400 })
  return NextResponse.json(QuoteThemes.create({ label, colors: b.colors.map(c => c.toLowerCase()) }))
}
