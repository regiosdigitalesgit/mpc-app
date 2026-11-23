const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Datos de un vendedor: nombre obligatorio; correo con formato válido si viene
export function cleanSeller(b = {}) {
  const s = { name: str(b.name, 80), role: str(b.role, 80), email: str(b.email, 120), whatsapp: str(b.whatsapp, 40) }
  if (!s.name) return { error: 'El vendedor necesita nombre.' }
  if (s.email && !EMAIL.test(s.email)) return { error: 'El correo del vendedor no es válido.' }
  return { seller: s }
}
