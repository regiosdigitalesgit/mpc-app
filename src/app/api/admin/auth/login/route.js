import { NextResponse } from 'next/server'
import { signToken, COOKIE_NAME } from '@/lib/auth'
import { Account } from '@/lib/account'
import { Users } from '@/lib/users'

export async function POST(req) {
  const { username, password } = await req.json().catch(() => ({}))
  const user = String(username || '').trim(), pass = String(password || '')
  if (!user || !pass) return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })

  // Cuenta principal (administrador) o un usuario dado de alta en Configuración → Usuarios
  let payload = null
  if (Account.verify(user, pass)) payload = { uid: 'owner', username: user, role: 'admin' }
  else { const u = Users.verify(user, pass); if (u) payload = { uid: u.id, username: u.username, role: u.role } }
  if (!payload) return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })

  const token = await signToken(payload)
  const res = NextResponse.json({ ok: true, role: payload.role })
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
  return res
}
