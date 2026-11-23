'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''

export default function AccountPage() {
  const [username, setUsername] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [form, setForm] = useState({ username: '', currentPassword: '', newPassword: '', confirm: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    fetch(`${B}/api/admin/account`).then(r => r.json()).then(d => {
      setUsername(d.username)
      setUpdatedAt(d.updatedAt)
      setForm(f => ({ ...f, username: d.username }))
    })
  }, [])

  function set(k, v) { setForm(p => ({ ...p, [k]: v })); setError('') }

  async function save(e) {
    e.preventDefault()
    if (form.newPassword && form.newPassword !== form.confirm) {
      setError('La nueva contraseña y su confirmación no coinciden')
      return
    }
    setSaving(true)
    const res = await fetch(`${B}/api/admin/account`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.username, currentPassword: form.currentPassword, newPassword: form.newPassword }),
    })
    const out = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) { setError(out.error || 'No se pudo guardar'); return }
    setDone(true)
    setTimeout(() => { window.location.href = `${B}/admin/login/` }, 2500)
  }

  const fmt = (d) => d ? new Date(d).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' }) : 'Nunca'

  return (
    <AdminShell title="Mi cuenta">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Mi cuenta</div>
          <div className="adm-page-subtitle">Cambia el usuario y la contraseña para entrar al panel</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 560px) 300px', gap: 20, alignItems: 'start' }}>
        <form className="adm-card" onSubmit={save}>
          <div className="adm-card-header"><span className="adm-card-title">Datos de acceso</span></div>
          <div className="adm-card-body adm-form">
            {done ? (
              <div style={{ padding: '12px 14px', borderRadius: 8, background: '#ecfdf5', color: '#065f46', fontSize: 14 }}>
                ✓ Cambios guardados. Vuelve a iniciar sesión con tus nuevos datos…
              </div>
            ) : (
              <>
                {error && (
                  <div style={{ padding: '10px 14px', borderRadius: 8, background: '#fef2f2', color: '#b91c1c', fontSize: 13.5 }}>{error}</div>
                )}
                <div className="adm-field">
                  <label className="adm-label" htmlFor="acc-user">Usuario</label>
                  <input id="acc-user" className="adm-input" value={form.username} onChange={e => set('username', e.target.value)} autoComplete="username" required />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="acc-new">Nueva contraseña</label>
                  <input id="acc-new" className="adm-input" type="password" value={form.newPassword} onChange={e => set('newPassword', e.target.value)} autoComplete="new-password" placeholder="Déjala vacía si solo cambias el usuario" />
                  <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Mínimo 8 caracteres.</span>
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="acc-confirm">Confirmar nueva contraseña</label>
                  <input id="acc-confirm" className="adm-input" type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} autoComplete="new-password" />
                </div>
                <hr style={{ border: 0, borderTop: '1px solid var(--adm-border)', margin: '4px 0' }} />
                <div className="adm-field">
                  <label className="adm-label" htmlFor="acc-current">Contraseña actual *</label>
                  <input id="acc-current" className="adm-input" type="password" value={form.currentPassword} onChange={e => set('currentPassword', e.target.value)} autoComplete="current-password" required />
                  <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Por seguridad, confirma tu contraseña actual para guardar cualquier cambio.</span>
                </div>
                <div>
                  <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
                    {saving ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                </div>
              </>
            )}
          </div>
        </form>

        <div className="adm-card">
          <div className="adm-card-header"><span className="adm-card-title">Sesión actual</span></div>
          <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5 }}>
            <div><div style={{ color: 'var(--adm-muted)', fontSize: 12 }}>Usuario</div><div style={{ fontWeight: 600 }}>{username || '—'}</div></div>
            <div><div style={{ color: 'var(--adm-muted)', fontSize: 12 }}>Último cambio de acceso</div><div>{fmt(updatedAt)}</div></div>
            <div style={{ color: 'var(--adm-muted)', fontSize: 12, lineHeight: 1.5 }}>Al guardar, se cerrará la sesión y tendrás que entrar de nuevo con los datos nuevos.</div>
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
