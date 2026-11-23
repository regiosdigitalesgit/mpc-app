import nodemailer from 'nodemailer'
import { EmailConfig } from '@/lib/data'

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Envía la notificación de un formulario usando la configuración SMTP del panel.
// Si el correo no está configurado, no falla: el mensaje igual queda en la bandeja.
export async function sendFormNotification({ form, fields, values }) {
  const cfg = EmailConfig.get() || {}
  const to = form.recipientEmail || cfg.notifyEmail
  if (!cfg.host || !cfg.user || !cfg.password || !to) return { sent: false, reason: 'not-configured' }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: Number(cfg.port) || 587,
    secure: cfg.secure === true || cfg.secure === 'true' || Number(cfg.port) === 465,
    auth: { user: cfg.user, pass: cfg.password },
  })

  const rows = fields
    .filter(f => values[f.key])
    .map(f => `<tr><td style="padding:6px 12px;color:#4a4f58;white-space:nowrap;vertical-align:top"><b>${esc(f.label)}</b></td><td style="padding:6px 12px;color:#111316">${esc(values[f.key]).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')

  await transporter.sendMail({
    from: `"${cfg.fromName || 'MPC México'}" <${cfg.fromEmail || cfg.user}>`,
    to,
    cc: form.ccEmail || undefined,
    replyTo: values.email || undefined,
    subject: form.subject || 'Nuevo mensaje de contacto – MPC México',
    html: `<div style="font-family:Inter,Arial,sans-serif;font-size:14px"><h2 style="font-size:18px;color:#111316">${esc(form.label || 'Nuevo mensaje')}</h2><table style="border-collapse:collapse">${rows}</table><p style="color:#7a7a7a;font-size:12px;margin-top:20px">Recibido desde el sitio web de MPC México.</p></div>`,
  })
  return { sent: true }
}

// Envía una cotización al cliente con el PDF adjunto, usando el SMTP del panel.
// A diferencia de los avisos de formularios, aquí sí se informa el error: el asesor está esperando.
export function emailConfigured() {
  const cfg = EmailConfig.get() || {}
  return !!(cfg.host && cfg.user && cfg.password)
}

export async function sendQuoteEmail({ to, cc, subject, message, pdf, filename, folio, replyTo }) {
  const cfg = EmailConfig.get() || {}
  if (!cfg.host || !cfg.user || !cfg.password) {
    const e = new Error('El correo no está configurado. Ve a Configuración → Correo electrónico y agrega los datos del servidor SMTP.')
    e.code = 'not-configured'; throw e
  }
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: Number(cfg.port) || 587,
    secure: cfg.secure === true || cfg.secure === 'true' || Number(cfg.port) === 465,
    auth: { user: cfg.user, pass: cfg.password },
  })
  const body = esc(message || '').replace(/\n/g, '<br>')
  await transporter.sendMail({
    from: `"${cfg.fromName || 'MPC México'}" <${cfg.fromEmail || cfg.user}>`,
    to,
    cc: cc || undefined,
    replyTo: replyTo || cfg.notifyEmail || cfg.fromEmail || cfg.user,   // las respuestas del cliente le llegan al vendedor
    subject,
    text: message || '',
    html: `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111316;max-width:560px">
      <div style="padding:22px 26px;border-radius:14px 14px 0 0;background:linear-gradient(135deg,#050e2b,#0a3fb0 70%,#0057ff);color:#fff">
        <div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.7">Propuesta comercial</div>
        <div style="font-size:20px;font-weight:600;margin-top:4px">Cotización ${esc(folio || '')}</div>
      </div>
      <div style="padding:22px 26px;border:1px solid #e7e9ef;border-top:0;border-radius:0 0 14px 14px">${body}
        <p style="margin-top:18px;color:#5b616b;font-size:13px">Adjuntamos la cotización en PDF.</p></div>
    </div>`,
    attachments: [{ filename, content: pdf, contentType: 'application/pdf' }],
  })
}
