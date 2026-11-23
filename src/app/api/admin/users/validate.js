import { ROLES } from '@/lib/roles'
import { Users } from '@/lib/users'
import { Account } from '@/lib/account'

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Valida los datos de un usuario; `id` cuando se edita (la contraseña es opcional al editar)
export function validateUser(b = {}, id = null) {
  const u = { name: str(b.name, 80), username: str(b.username, 40), email: str(b.email, 120), whatsapp: str(b.whatsapp, 40), role: ROLES[b.role] ? b.role : 'ventas' }
  if (typeof b.active === 'boolean') u.active = b.active
  if (!u.name) return { error: 'Escribe el nombre.' }
  if (!/^[a-zA-Z0-9._@-]{3,40}$/.test(u.username)) return { error: 'El usuario debe tener de 3 a 40 caracteres (letras, números, punto, guion, guion bajo o @).' }
  if (Users.usernameTaken(u.username, id) || u.username.toLowerCase() === Account.username().toLowerCase()) return { error: 'Ese nombre de usuario ya existe.' }
  if (u.email && !EMAIL.test(u.email)) return { error: 'El correo no es válido.' }
  const password = typeof b.password === 'string' ? b.password : ''
  if ((!id || password) && password.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres.' }
  if (password) u.password = password
  return { user: u }
}
