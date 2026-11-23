import { NextResponse } from 'next/server'
import { COLLECTIONS } from '@/lib/data'

const ALLOWED = ['cases', 'products', 'vacancies', 'downloads', 'courses']
const col = (name) => ALLOWED.includes(name) ? COLLECTIONS[name] : null

export async function GET(_, { params }) {
  const { name, id } = await params
  const item = col(name)?.find(id)
  if (!item) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(item)
}

export async function PUT(req, { params }) {
  const { name, id } = await params
  const C = col(name)
  if (!C?.find(id)) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  const data = await req.json()
  const dup = data.slug && C.findBySlug(data.slug)
  if (dup && dup.id !== id) return NextResponse.json({ error: 'Ya existe un elemento con ese slug' }, { status: 409 })
  return NextResponse.json(C.update(id, data))
}

export async function DELETE(_, { params }) {
  const { name, id } = await params
  const C = col(name)
  if (!C) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  C.delete(id)
  return NextResponse.json({ ok: true })
}
