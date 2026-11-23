import { NextResponse } from 'next/server'
import { Contacts, FormsConfig } from '@/lib/data'
import { sendFormNotification } from '@/lib/mailer'

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const { formType = 'contacto', hp_nx, website, ...raw } = body

  // Campo trampa contra bots: si viene lleno, se responde OK sin guardar. Se llama hp_nx (y no
  // «website») porque el autollenado de navegadores como Brave llenaba «website» y descartaba leads reales.
  if (hp_nx) return NextResponse.json({ ok: true })

  const form = FormsConfig.get(formType)
  if (!form || form.active === false) {
    return NextResponse.json({ error: 'Formulario no disponible' }, { status: 403 })
  }

  const fields = (Array.isArray(form.fields) ? form.fields : []).filter(f => f.active !== false)
  const values = {}
  for (const f of fields) {
    const v = typeof raw[f.key] === 'string' ? raw[f.key].trim().slice(0, 5000) : ''
    if (f.required && !v) return NextResponse.json({ error: `El campo "${f.label}" es obligatorio` }, { status: 400 })
    if (f.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) return NextResponse.json({ error: 'Correo no válido' }, { status: 400 })
    if (f.type === 'file' && v && !/^\/api\/admin\/cv\/cv-[\w-]+\.(pdf|docx?)$/.test(v)) return NextResponse.json({ error: 'Adjunta tu CV de nuevo' }, { status: 400 })
    if (v) values[f.key] = f.type === 'file' ? new URL(req.url).origin + v : v
  }
  // El chatbot manda su resumen en `message` y su origen en `source`
  if (!values.message && typeof raw.message === 'string' && raw.message.trim()) values.message = raw.message.trim().slice(0, 5000)
  const meta = {}
  for (const k of ['source', 'page', 'traffic_original', 'traffic_recent']) if (typeof raw[k] === 'string' && raw[k]) meta[k] = raw[k].slice(0, 300)

  if (!values.name || !values.email) {
    return NextResponse.json({ error: 'Nombre y email son requeridos' }, { status: 400 })
  }

  Contacts.add({ formType, ...values, source: meta.source || 'formulario', ...meta })

  try {
    await sendFormNotification({ form, fields, values })
  } catch (err) {
    console.error('[contacto] No se pudo enviar el correo:', err.message)
  }

  return NextResponse.json({ ok: true, successMessage: form.successMessage || null })
}
