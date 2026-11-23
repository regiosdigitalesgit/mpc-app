import { NextResponse } from 'next/server'
import { Quotes, Contacts } from '@/lib/data'
import { cleanQuote } from '../clean'

export async function GET(req, { params }) {
  const q = Quotes.find((await params).id)
  return q ? NextResponse.json(q) : NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 })
}

export async function PUT(req, { params }) {
  const id = (await params).id
  const prev = Quotes.find(id)
  if (!prev) return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 })
  const q = Quotes.update(id, cleanQuote(await req.json().catch(() => ({}))))
  // El cambio de estado queda en el historial del prospecto
  if (q.contactId && prev.status !== q.status) Contacts.log(q.contactId, { type: 'quoteStatus', from: q.folio, to: q.status })
  return NextResponse.json(q)
}

export async function DELETE(req, { params }) {
  Quotes.delete((await params).id)
  return NextResponse.json({ ok: true })
}
