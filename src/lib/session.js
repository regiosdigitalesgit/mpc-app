import { verifyToken, COOKIE_NAME } from '@/lib/auth'
import { Account } from '@/lib/account'
import { Users } from '@/lib/users'

// Quién está usando el panel. Se consulta en cada solicitud: si un usuario se desactiva o se borra,
// pierde el acceso al momento aunque tuviera la sesión abierta; el rol también se toma del registro actual.
export async function sessionFromToken(token) {
  const p = token ? await verifyToken(token) : null
  if (!p) return null
  if (!p.uid || p.uid === 'owner') return { uid: 'owner', username: Account.username(), name: 'Administrador principal', role: 'admin', owner: true }
  const u = Users.find(p.uid)
  if (!u || u.active === false) return null
  return { uid: u.id, username: u.username, name: u.name, role: u.role, sellerId: u.sellerId || '', email: u.email || '', whatsapp: u.whatsapp || '' }
}

export const sessionFromRequest = (req) => sessionFromToken(req.cookies.get(COOKIE_NAME)?.value)

// Para las rutas que reciben archivos y no pasan por el middleware (ver src/middleware.js):
// misma revisión de sesión y permisos. Devuelve la respuesta de rechazo o null si puede seguir.
export async function guard(req) {
  const { NextResponse } = await import('next/server')
  const { canAccess } = await import('@/lib/roles')
  const s = await sessionFromRequest(req)
  if (!s) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (!canAccess(s.role, new URL(req.url).pathname, req.method)) return NextResponse.json({ error: 'Tu perfil no tiene acceso a esta sección.' }, { status: 403 })
  return null
}
