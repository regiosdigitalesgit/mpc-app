import { NextResponse } from 'next/server'
import { Subscribers } from '@/lib/data'

export async function DELETE(req, { params }) {
  Subscribers.delete((await params).id)
  return NextResponse.json({ ok: true })
}

// Cambia el estado (activo / baja)
export async function PATCH(req, { params }) {
  const body = await req.json().catch(() => ({}))
  if (!['activo', 'baja'].includes(body.status)) return NextResponse.json({ error: 'Estado no válido' }, { status: 400 })
  Subscribers.update((await params).id, { status: body.status })
  return NextResponse.json({ ok: true })
}
