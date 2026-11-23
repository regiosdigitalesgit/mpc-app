import { NextResponse } from 'next/server'
import { Account } from '@/lib/account'
import { Users } from '@/lib/users'
import { COOKIE_NAME } from '@/lib/auth'
import { sessionFromRequest } from '@/lib/session'

// Mi cuenta: cada quien cambia su propio usuario y contraseña (siempre pide la contraseña actual)
export async function GET(req) {
  const s = await sessionFromRequest(req)
  if (s?.owner) return NextResponse.json({ username: Account.username(), updatedAt: Account.updatedAt(), owner: true })
  const u = s && Users.find(s.uid)
  return NextResponse.json({ username: u?.username || '', updatedAt: u?.updatedAt || null, owner: false })
}

export async function PUT(req) {
  const s = await sessionFromRequest(req)
  if (!s) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  const { currentPassword = '', username = '', newPassword = '' } = await req.json().catch(() => ({}))
  const user = String(username).trim()
  const currentName = s.owner ? Account.username() : s.username

  const okCurrent = s.owner ? Account.verify(Account.username(), String(currentPassword)) : Users.checkPassword(s.uid, String(currentPassword))
  if (!okCurrent) return NextResponse.json({ error: 'La contraseña actual no es correcta' }, { status: 400 })
  if (user && !/^[a-zA-Z0-9._@-]{3,40}$/.test(user)) {
    return NextResponse.json({ error: 'El usuario debe tener de 3 a 40 caracteres (letras, números, punto, guion, guion bajo o @)' }, { status: 400 })
  }
  if (user && user.toLowerCase() !== currentName.toLowerCase() && (Users.usernameTaken(user, s.uid) || (!s.owner && user.toLowerCase() === Account.username().toLowerCase()))) {
    return NextResponse.json({ error: 'Ese nombre de usuario ya existe' }, { status: 400 })
  }
  if (newPassword && String(newPassword).length < 8) {
    return NextResponse.json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' }, { status: 400 })
  }
  if (!newPassword && (!user || user === currentName)) {
    return NextResponse.json({ error: 'No hay cambios que guardar' }, { status: 400 })
  }

  let saved
  if (s.owner) saved = Account.save({ username: user, password: newPassword || null })
  else { const u = Users.update(s.uid, { ...(user ? { username: user } : {}), ...(newPassword ? { password: newPassword } : {}) }); saved = { username: u.username, updatedAt: u.updatedAt } }

  // Se cierra la sesión para volver a entrar con los datos nuevos
  const res = NextResponse.json({ ok: true, ...saved })
  res.cookies.set(COOKIE_NAME, '', { maxAge: 0, path: '/' })
  return res
}
