import { NextResponse } from 'next/server'
import { Quotes, Contacts } from '@/lib/data'
import { sendQuoteEmail, emailConfigured } from '@/lib/mailer'
import { guard } from '@/lib/session'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX = 10 * 1024 * 1024

// ¿Está listo el correo? (el panel avisa antes de intentar enviar)
export async function GET(req) {
  const deny = await guard(req); if (deny) return deny
  return NextResponse.json({ configured: emailConfigured() })
}

// Envía la cotización con su PDF (generado en el panel) y la marca como enviada
export async function POST(req, { params }) {
  const deny = await guard(req); if (deny) return deny
  const id = (await params).id
  const q = Quotes.find(id)
  if (!q) return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 })
  const fd = await req.formData().catch(() => null)
  if (!fd) return NextResponse.json({ error: 'Solicitud no válida' }, { status: 400 })

  const to = String(fd.get('to') || '').trim()
  const cc = String(fd.get('cc') || '').split(',').map(s => s.trim()).filter(Boolean)
  const subject = String(fd.get('subject') || '').trim().slice(0, 200) || `Cotización ${q.folio} · MPC México`
  const message = String(fd.get('message') || '').slice(0, 5000)
  const file = fd.get('pdf')
  if (!EMAIL.test(to)) return NextResponse.json({ error: 'Escribe un correo válido para el cliente.' }, { status: 400 })
  if (cc.some(e => !EMAIL.test(e))) return NextResponse.json({ error: 'Revisa los correos en copia (sepáralos con comas).' }, { status: 400 })
  if (!file || typeof file.arrayBuffer !== 'function' || file.size > MAX) return NextResponse.json({ error: 'No se pudo adjuntar el PDF.' }, { status: 400 })

  const pdf = Buffer.from(await file.arrayBuffer())
  if (pdf.subarray(0, 4).toString() !== '%PDF') return NextResponse.json({ error: 'El archivo adjunto no es un PDF.' }, { status: 400 })

  try {
    const sellerEmail = EMAIL.test(q.advisor?.email || '') ? q.advisor.email : ''
    await sendQuoteEmail({ to, cc: cc.join(', '), subject, message, pdf, filename: String(file.name || `Cotizacion-${q.folio}.pdf`).slice(0, 120), folio: q.folio, replyTo: sellerEmail })
  } catch (err) {
    const configured = err.code !== 'not-configured'
    return NextResponse.json({ error: configured ? `El servidor de correo rechazó el envío: ${err.message}` : err.message }, { status: configured ? 502 : 409 })
  }

  const now = new Date().toISOString()
  const updated = Quotes.update(id, { status: q.status === 'borrador' ? 'enviada' : q.status, sends: [...(q.sends || []), { at: now, to, cc: cc.join(', ') }].slice(-20) })
  if (q.contactId) Contacts.log(q.contactId, { type: 'quoteSent', from: q.folio, to })
  return NextResponse.json({ ok: true, quote: updated })
}
