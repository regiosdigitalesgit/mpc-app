import { Footer } from '@/lib/data'

// Datos que necesita el documento: el contacto comercial general (Panel → Footer)
export function quoteContext() {
  const f = Footer.get() || {}
  const pick = (v, d) => (typeof v === 'string' && v.trim() ? v : d)
  return { contact: { email: pick(f.email, 'contacto@mpc.mx'), whatsapp: pick(f.phone, '+52 (81) 8357 3488') } }
}
