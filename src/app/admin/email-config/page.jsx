'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''

const DEFAULTS = {
  provider: 'smtp',
  host: '',
  port: '587',
  secure: false,
  user: '',
  password: '',
  fromName: 'MPC México',
  fromEmail: '',
  notifyEmail: '',
}

const PROVIDERS = [
  { id: 'smtp',     label: 'SMTP genérico' },
  { id: 'gmail',    label: 'Gmail (OAuth / App Password)' },
  { id: 'exchange', label: 'Microsoft Exchange / Office 365' },
  { id: 'imap',     label: 'IMAP + SMTP' },
]

export default function EmailConfigPage() {
  const [form, setForm]   = useState(DEFAULTS)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)
  const [showPass, setShowPass] = useState(false)

  useEffect(() => {
    fetch(`${B}/api/admin/email-config`).then(r => r.json()).then(d => {
      if (d && typeof d === 'object') setForm(prev => ({ ...prev, ...d }))
    })
  }, [])

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    await fetch(`${B}/api/admin/email-config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const isGmail    = form.provider === 'gmail'
  const isExchange = form.provider === 'exchange'
  const isSmtp     = form.provider === 'smtp' || form.provider === 'imap'

  return (
    <AdminShell title="Configuración de correo">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Configuración de correo</div>
          <div className="adm-page-subtitle">Configura el servidor para enviar notificaciones por email</div>
        </div>
      </div>

      <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 720 }}>

        {/* Proveedor */}
        <div className="adm-card">
          <div className="adm-card-header"><span className="adm-card-title">Proveedor de correo</span></div>
          <div className="adm-card-body adm-form">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
              {PROVIDERS.map(p => (
                <label
                  key={p.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                    border: `2px solid ${form.provider === p.id ? 'var(--adm-primary)' : 'var(--adm-border)'}`,
                    borderRadius: 8, cursor: 'pointer', background: form.provider === p.id ? 'rgba(59,130,246,.06)' : 'transparent',
                    transition: 'all .15s',
                  }}
                >
                  <input
                    type="radio" name="provider" value={p.id}
                    checked={form.provider === p.id}
                    onChange={() => set('provider', p.id)}
                    style={{ accentColor: 'var(--adm-primary)' }}
                  />
                  <span style={{ fontSize: 13, fontWeight: form.provider === p.id ? 600 : 400 }}>{p.label}</span>
                </label>
              ))}
            </div>

            {isGmail && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(59,130,246,.07)', borderRadius: 8, fontSize: 13, color: 'var(--adm-muted)' }}>
                Para Gmail usa una <strong>App Password</strong>: Google Account → Seguridad → Contraseñas de aplicaciones. Host: <code>smtp.gmail.com</code>, Puerto: <code>587</code>.
              </div>
            )}
            {isExchange && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(59,130,246,.07)', borderRadius: 8, fontSize: 13, color: 'var(--adm-muted)' }}>
                Para Office 365 usa <code>smtp.office365.com</code>, Puerto <code>587</code>, TLS activado. Para Exchange On-Premise verifica el host con tu administrador.
              </div>
            )}
          </div>
        </div>

        {/* Servidor */}
        <div className="adm-card">
          <div className="adm-card-header"><span className="adm-card-title">Servidor de envío (SMTP)</span></div>
          <div className="adm-card-body adm-form">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end' }}>
              <div className="adm-field">
                <label className="adm-label">Host SMTP</label>
                <input
                  className="adm-input" value={form.host}
                  onChange={e => set('host', e.target.value)}
                  placeholder={isGmail ? 'smtp.gmail.com' : isExchange ? 'smtp.office365.com' : 'mail.tudominio.com'}
                />
              </div>
              <div className="adm-field" style={{ width: 100 }}>
                <label className="adm-label">Puerto</label>
                <input
                  className="adm-input" type="number" value={form.port}
                  onChange={e => set('port', e.target.value)}
                  placeholder="587"
                />
              </div>
            </div>
            <div className="adm-field" style={{ marginTop: 4 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                <input type="checkbox" checked={!!form.secure} onChange={e => set('secure', e.target.checked)}
                  style={{ accentColor: 'var(--adm-primary)', width: 15, height: 15 }} />
                Usar SSL/TLS (puerto 465). Desactiva para STARTTLS (puerto 587).
              </label>
            </div>
          </div>
        </div>

        {/* Credenciales */}
        <div className="adm-card">
          <div className="adm-card-header"><span className="adm-card-title">Credenciales</span></div>
          <div className="adm-card-body adm-form">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="adm-field">
                <label className="adm-label">Usuario / Correo de autenticación</label>
                <input
                  className="adm-input" type="email" value={form.user}
                  onChange={e => set('user', e.target.value)}
                  placeholder="tu@empresa.com"
                  autoComplete="off"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">Contraseña {isGmail ? '/ App Password' : ''}</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="adm-input"
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    style={{ paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => !p)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: 'var(--adm-muted)', fontSize: 13,
                    }}
                  >
                    {showPass ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Remitente y notificaciones */}
        <div className="adm-card">
          <div className="adm-card-header"><span className="adm-card-title">Remitente y destinatario de notificaciones</span></div>
          <div className="adm-card-body adm-form">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="adm-field">
                <label className="adm-label">Nombre del remitente</label>
                <input
                  className="adm-input" value={form.fromName}
                  onChange={e => set('fromName', e.target.value)}
                  placeholder="MPC México"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">Correo del remitente</label>
                <input
                  className="adm-input" type="email" value={form.fromEmail}
                  onChange={e => set('fromEmail', e.target.value)}
                  placeholder="noreply@mpc.mx"
                />
              </div>
              <div className="adm-field" style={{ gridColumn: '1 / -1' }}>
                <label className="adm-label">Correo para recibir notificaciones</label>
                <input
                  className="adm-input" type="email" value={form.notifyEmail}
                  onChange={e => set('notifyEmail', e.target.value)}
                  placeholder="contacto@mpc.mx"
                />
                <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4, display: 'block' }}>
                  A este correo llegarán los avisos de contactos y postulaciones nuevas.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'}`}
            disabled={saving}
          >
            {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar configuración'}
          </button>
        </div>
      </form>
    </AdminShell>
  )
}
