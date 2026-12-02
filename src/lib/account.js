import fs from 'fs'
import path from 'path'
import { DATA_DIR } from '@/lib/data-dir'
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto'

// Credenciales del panel: data/auth.json (contraseña cifrada con scrypt).
// Si el archivo no existe se usan ADMIN_USER / ADMIN_PASS de .env.local.
const FILE = path.join(DATA_DIR, 'auth.json')

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function checkHash(password, stored) {
  const [salt, hash] = String(stored).split(':')
  if (!salt || !hash) return false
  const a = Buffer.from(hash, 'hex')
  const b = scryptSync(password, salt, 64)
  return a.length === b.length && timingSafeEqual(a, b)
}

function read() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf-8')) } catch { return null }
}

export const Account = {
  username: () => read()?.username || process.env.ADMIN_USER || 'admin',
  // El usuario no distingue mayúsculas ni espacios sobrantes; la contraseña sí es exacta
  verify(username, password) {
    const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()
    const acc = read()
    if (acc) return same(username, acc.username) && checkHash(password, acc.passwordHash)
    return same(username, process.env.ADMIN_USER) && password === process.env.ADMIN_PASS
  },
  save({ username, password }) {
    const current = read() || {}
    const next = {
      username: username || current.username || process.env.ADMIN_USER || 'admin',
      passwordHash: password ? hashPassword(password) : current.passwordHash,
      updatedAt: new Date().toISOString(),
    }
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2), 'utf-8')
    return { username: next.username, updatedAt: next.updatedAt }
  },
  updatedAt: () => read()?.updatedAt || null,
}
