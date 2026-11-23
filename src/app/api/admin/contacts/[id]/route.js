import { NextResponse } from 'next/server'
import { Contacts } from '@/lib/data'
import { MX_STATES } from '@/lib/mx-states'

// Datos del prospecto que se pueden completar o corregir desde su ficha
const DATA_FIELDS = { name: ['Nombre', 120], company: ['Empresa', 120], email: ['Correo', 120], phone: ['Teléfono', 40], industria: ['Industria', 60], ubicacion: ['Ubicación', 40], interes: ['Interés', 200] }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const STATUSES = ['nuevo', 'contactado', 'calificado', 'demo', 'propuesta', 'ganado', 'descartado']

export async function DELETE(req, { params }) {
  Contacts.delete((await params).id)
  return NextResponse.json({ ok: true })
}

// Cambios del vendedor: estado, notas, próximo seguimiento y valor estimado (se guardan con historial)
export async function PATCH(req, { params }) {
  const id = (await params).id
  const body = await req.json().catch(() => ({}))
  const changes = {}
  if (typeof body.status === 'string' && STATUSES.includes(body.status)) changes.status = body.status
  if (typeof body.notes === 'string') changes.notes = body.notes.slice(0, 10000)
  if (typeof body.followUp === 'string') changes.followUp = /^\d{4}-\d{2}-\d{2}$/.test(body.followUp) ? body.followUp : ''
  if (body.value !== undefined) changes.value = String(body.value).replace(/[^\d.]/g, '').slice(0, 14)

  // Edición de datos: { data: { name, company, email, phone, industria, ubicacion, interes } }
  if (body.data && typeof body.data === 'object') {
    const cur = Contacts.find(id)
    if (!cur) return NextResponse.json({ error: 'Contacto no encontrado' }, { status: 404 })
    const next = {}, labels = []
    for (const [k, [label, max]] of Object.entries(DATA_FIELDS)) {
      if (typeof body.data[k] !== 'string') continue
      const v = body.data[k].trim().slice(0, max)
      if ((cur[k] || '') !== v) { next[k] = v; labels.push(label) }
    }
    if ('name' in next && !next.name) return NextResponse.json({ error: 'El prospecto necesita nombre.' }, { status: 400 })
    if (next.email && !EMAIL.test(next.email)) return NextResponse.json({ error: 'El correo no es válido.' }, { status: 400 })
    if (next.ubicacion && !MX_STATES.includes(next.ubicacion)) return NextResponse.json({ error: 'Elige un estado de la lista.' }, { status: 400 })
    if (!labels.length) return NextResponse.json(cur)
    Contacts.update(id, next)
    Contacts.log(id, { type: 'data', to: labels.join(', ') })
    return NextResponse.json(Contacts.find(id))
  }

  if (Object.keys(changes).length) {
    const updated = Contacts.track(id, changes)
    if (!updated) return NextResponse.json({ error: 'Contacto no encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  }
  Contacts.markRead(id)
  return NextResponse.json({ ok: true })
}
