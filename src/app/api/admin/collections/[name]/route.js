import { NextResponse } from 'next/server'
import { COLLECTIONS } from '@/lib/data'

// Casos de estudio, productos y vacantes (los artículos tienen su propia API)
const ALLOWED = ['cases', 'products', 'vacancies', 'downloads', 'courses']
const col = (name) => ALLOWED.includes(name) ? COLLECTIONS[name] : null

export async function GET(_, { params }) {
  const { name } = await params
  const C = col(name)
  if (!C) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(C.all())
}

export async function POST(req, { params }) {
  const { name } = await params
  const C = col(name)
  if (!C) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  const data = await req.json()
  if (data.slug && C.findBySlug(data.slug)) return NextResponse.json({ error: 'Ya existe un elemento con ese slug' }, { status: 409 })
  return NextResponse.json(C.create(data), { status: 201 })
}
