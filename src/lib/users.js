import fs from 'fs'
import path from 'path'
import { DATA_DIR } from '@/lib/data-dir'
import { hashPassword, checkHash } from '@/lib/account'
import { Sellers } from '@/lib/data'

// Usuarios adicionales del panel (data/users.json). La cuenta principal sigue en data/auth.json
// (Account) y siempre es administrador. Cada usuario de ventas tiene su ficha de vendedor
// (Sellers) para que sus cotizaciones salgan con su nombre, correo y WhatsApp.
const FILE = path.join(DATA_DIR, 'users.json')
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf-8')) } catch { return [] } }
const write = (list) => { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(list, null, 2), 'utf-8') }
const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

// Lo que se puede mostrar (nunca la contraseña)
export const publicUser = ({ passwordHash, ...u }) => u

function syncSeller(u) {
  if (u.role !== 'ventas') return u.sellerId || ''
  const data = { name: u.name, role: 'Ventas', email: u.email || '', whatsapp: u.whatsapp || '' }
  if (u.sellerId && Sellers.find(u.sellerId)) { Sellers.update(u.sellerId, data); return u.sellerId }
  return Sellers.create(data).id
}

export const Users = {
  all: () => read().map(publicUser),
  find: (id) => { const u = read().find(x => x.id === id); return u ? publicUser(u) : null },
  usernameTaken: (username, exceptId) => read().some(x => x.id !== exceptId && same(x.username, username)),
  // Devuelve el usuario si el usuario y la contraseña son correctos y está activo
  verify(username, password) {
    const u = read().find(x => same(x.username, username))
    return u && u.active !== false && checkHash(password, u.passwordHash) ? publicUser(u) : null
  },
  create({ name, username, email, whatsapp, role, password }) {
    const now = new Date().toISOString()
    const u = { id: `usr-${Date.now()}`, name, username, email, whatsapp, role, active: true, passwordHash: hashPassword(password), createdAt: now, updatedAt: now }
    u.sellerId = syncSeller(u)
    write([...read(), u])
    return publicUser(u)
  },
  update(id, changes) {
    let out = null
    write(read().map(x => {
      if (x.id !== id) return x
      const next = { ...x, ...changes, updatedAt: new Date().toISOString() }
      if (changes.password) { next.passwordHash = hashPassword(changes.password); delete next.password }
      next.sellerId = syncSeller(next)
      out = publicUser(next)
      return next
    }))
    return out
  },
  setPassword: (id, password) => Users.update(id, { password }),
  checkPassword: (id, password) => { const u = read().find(x => x.id === id); return !!u && checkHash(password, u.passwordHash) },
  delete: (id) => write(read().filter(x => x.id !== id)),
}
