import { NextResponse } from 'next/server'
import { Quotes, Contacts } from '@/lib/data'
import { cleanQuote } from './clean'

export async function GET() {
  return NextResponse.json(Quotes.all().slice().reverse())
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const q = Quotes.create(cleanQuote(body))
  if (q.contactId) Contacts.log(q.contactId, { type: 'quote', to: q.folio })
  return NextResponse.json(q)
}
