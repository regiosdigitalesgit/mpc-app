import { NextResponse } from 'next/server'
import { Sellers } from '@/lib/data'
import { cleanSeller } from '../clean'

export async function PUT(req, { params }) {
  const id = (await params).id
  if (!Sellers.find(id)) return NextResponse.json({ error: 'Vendedor no encontrado' }, { status: 404 })
  const { seller, error } = cleanSeller(await req.json().catch(() => ({})))
  if (error) return NextResponse.json({ error }, { status: 400 })
  return NextResponse.json(Sellers.update(id, seller))
}

export async function DELETE(req, { params }) {
  Sellers.delete((await params).id)
  return NextResponse.json({ ok: true })
}
