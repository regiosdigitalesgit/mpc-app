import { NextResponse } from 'next/server'
import { Users } from '@/lib/users'
import { sessionFromRequest } from '@/lib/session'
import { validateUser } from '../validate'

export async function PUT(req, { params }) {
  const id = (await params).id
  if (!Users.find(id)) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
  const { user, error } = validateUser(await req.json().catch(() => ({})), id)
  if (error) return NextResponse.json({ error }, { status: 400 })
  const me = await sessionFromRequest(req)
  if (me?.uid === id && (user.active === false || user.role !== 'admin')) return NextResponse.json({ error: 'No puedes quitarte el acceso de administrador a ti mismo.' }, { status: 400 })
  return NextResponse.json(Users.update(id, user))
}

export async function DELETE(req, { params }) {
  const id = (await params).id
  const me = await sessionFromRequest(req)
  if (me?.uid === id) return NextResponse.json({ error: 'No puedes borrar tu propio usuario.' }, { status: 400 })
  Users.delete(id)
  return NextResponse.json({ ok: true })
}
