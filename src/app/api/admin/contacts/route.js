import { NextResponse } from 'next/server'
import { Contacts } from '@/lib/data'
import { MX_STATES } from '@/lib/mx-states'

export async function GET() {
  const all = Contacts.all()
  return NextResponse.json(all.slice().reverse())
}

// Alta manual de un prospecto que el equipo consiguió por fuera del sitio (llamada, referido, expo…)
export const CHANNELS = ['Llamada', 'WhatsApp', 'Referido', 'Evento o expo', 'Visita en persona', 'Redes sociales', 'Correo', 'Otro']
const STATUSES = ['nuevo', 'contactado', 'calificado', 'demo', 'propuesta', 'ganado', 'descartado']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function POST(req) {
  const b = await req.json().catch(() => ({}))
  const data = {
    name: str(b.name, 120), company: str(b.company, 120), email: str(b.email, 120), phone: str(b.phone, 40),
    industria: str(b.industria, 60), ubicacion: MX_STATES.includes(b.ubicacion) ? b.ubicacion : '', canal: CHANNELS.includes(b.canal) ? b.canal : 'Otro', interes: str(b.interes, 200),
  }
  if (!data.name) return NextResponse.json({ error: 'Escribe el nombre del prospecto.' }, { status: 400 })
  if (!data.email && !data.phone) return NextResponse.json({ error: 'Agrega al menos un correo o un teléfono para poder contactarlo.' }, { status: 400 })
  if (data.email && !EMAIL.test(data.email)) return NextResponse.json({ error: 'El correo no es válido.' }, { status: 400 })
  for (const k of Object.keys(data)) if (!data[k]) delete data[k]

  const now = new Date().toISOString()
  const status = STATUSES.includes(b.status) ? b.status : 'nuevo'
  const followUp = /^\d{4}-\d{2}-\d{2}$/.test(b.followUp || '') ? b.followUp : ''
  const value = String(b.value ?? '').replace(/[^\d.]/g, '').slice(0, 14)
  // Las notas de la captura van a «Notas internas» (editables); «message» queda sólo para lo que escribe el cliente en el sitio
  const notes = str(b.notes ?? b.message, 10000)
  const item = Contacts.add({ formType: 'manual', ...data }, {
    source: 'manual', read: true, status, ...(followUp ? { followUp } : {}), ...(value ? { value } : {}), ...(notes ? { notes } : {}),
    activity: [{ at: now, type: 'manual', to: data.canal }],
  })
  return NextResponse.json(item)
}
