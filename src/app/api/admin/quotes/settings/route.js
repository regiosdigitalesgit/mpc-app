import { NextResponse } from 'next/server'
import { QuoteSettings, QuoteThemes } from '@/lib/data'
import { QUOTE_THEMES } from '@/lib/quotes'

export async function GET() {
  return NextResponse.json({ ...QuoteSettings.get(), customThemes: QuoteThemes.all() })
}

export async function PUT(req) {
  const b = await req.json().catch(() => ({}))
  const clean = {
    ivaRate: Math.min(100, Math.max(0, parseFloat(b.ivaRate) || 0)),
    addIvaDefault: b.addIvaDefault !== false,
    validDays: Math.min(365, Math.max(1, parseInt(b.validDays, 10) || 15)),
    theme: QUOTE_THEMES.some(t => t.value === b.theme) || QuoteThemes.find(b.theme) ? b.theme : QUOTE_THEMES[0].value,
    currency: b.currency === 'USD' ? 'USD' : 'MXN',
    payment: typeof b.payment === 'string' ? b.payment.trim().slice(0, 300) : '',
    delivery: typeof b.delivery === 'string' ? b.delivery.trim().slice(0, 200) : '',
    term: typeof b.term === 'string' ? b.term.trim().slice(0, 120) : '',
  }
  return NextResponse.json({ ...QuoteSettings.set(clean), customThemes: QuoteThemes.all() })
}
