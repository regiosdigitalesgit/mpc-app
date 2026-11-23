import { NextResponse } from 'next/server'
import { Articles } from '@/lib/data'

export async function GET(_, { params }) {
  const { id } = await params
  const item = Articles.find(id)
  if (!item) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(item)
}

export async function PUT(req, { params }) {
  const { id } = await params
  const data = await req.json()
  const item = Articles.update(id, data)
  if (!item) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(item)
}

export async function DELETE(_, { params }) {
  const { id } = await params
  Articles.delete(id)
  return NextResponse.json({ ok: true })
}
