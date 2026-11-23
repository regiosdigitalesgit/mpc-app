'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import { ROLES } from '@/lib/roles'

// Configuración → Usuarios (solo administradores): perfiles del panel y su nivel de acceso
const EMPTY = { name: '', username: '', email: '', whatsapp: '', role: 'ventas', password: '', active: true }

// Contraseña temporal fácil de dictar: 3 bloques sin caracteres confusos (sin 0/O, 1/l)
const tempPassword = () => {
  const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const r = (n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => c[x % c.length]).join('')
  return `${r(4)}-${r(4)}-${r(4)}`
}

export default function UsersPage() {
  const [list, setList] = useState(null)
  const [form, setForm] = useState(null)        // { ...datos, id? } cuando la ventana está abierta
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [created, setCreated] = useState(null)  // usuario y contraseña recién creados, para compartirlos

  useEffect(() => { fetch('/api/admin/users').then(r => r.json()).then(setList).catch(() => setList([])) }, [])
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e) {
    e.preventDefault(); setError('')
    const editing = !!form.id
    const res = await fetch(editing ? `/api/admin/users/${form.id}` : '/api/admin/users', { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) { setError(d.error || 'No se pudo guardar'); return }
    setList(l => (editing ? l.map(u => (u.id === d.id ? d : u)) : [...l, d]))
    if (!editing || form.password) setCreated({ username: d.username, password: form.password, name: d.name, reset: editing })
    setForm(null); flash(editing ? '✓ Usuario actualizado' : '✓ Usuario creado')
  }
  async function toggle(u) {
    const res = await fetch(`/api/admin/users/${u.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...u, active: u.active === false }) })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) return flash(d.error || 'No se pudo cambiar')
    setList(l => l.map(x => (x.id === d.id ? d : x))); flash(d.active === false ? `✓ ${d.name} ya no puede entrar` : `✓ ${d.name} puede entrar de nuevo`)
  }
  async function remove(u) {
    if (!confirm(`¿Eliminar a ${u.name}? Ya no podrá entrar al panel. Sus cotizaciones y prospectos se conservan.`)) return
    const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) return flash(d.error || 'No se pudo eliminar')
    setList(l => l.filter(x => x.id !== u.id)); flash('✓ Usuario eliminado')
  }

  const field = (label, el, hint) => <div className="adm-field"><label className="adm-label">{label}</label>{el}{hint && <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>{hint}</span>}</div>

  return (
    <AdminShell title="Usuarios">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Usuarios</div>
          <div className="adm-page-subtitle">Da de alta a tu equipo y elige qué puede ver cada quien en el panel</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {msg && <span style={{ fontSize: 13, color: msg.startsWith('✓') ? '#10b981' : '#ef4444' }}>{msg}</span>}
          <button className="adm-btn adm-btn-primary" onClick={() => { setError(''); setForm({ ...EMPTY, password: tempPassword() }) }}>+ Nuevo usuario</button>
        </div>
      </div>

      <div className="usr-roles">
        {Object.entries(ROLES).map(([k, r]) => <div key={k}><b>{r.label}</b><span>{r.description}</span></div>)}
      </div>

      {created && (
        <div className="usr-created" role="status">
          <div>
            <b>{created.reset ? `Nueva contraseña de ${created.name}` : `${created.name} ya puede entrar`}</b>
            <span>Comparte estos datos por un medio privado. La contraseña no se vuelve a mostrar; cada quien puede cambiarla en «Mi cuenta».</span>
          </div>
          <code>Usuario: {created.username}{'\n'}Contraseña: {created.password}{'\n'}Entrar en: {typeof location !== 'undefined' ? location.origin : ''}/admin/</code>
          <button className="qe-x" onClick={() => setCreated(null)} aria-label="Cerrar">×</button>
        </div>
      )}

      <div className="adm-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="adm-table">
            <thead><tr><th>Nombre</th><th>Usuario</th><th>Perfil</th><th>Contacto</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td><b>Administrador principal</b><div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>La cuenta con la que se configuró el panel</div></td>
                <td>—</td><td><span className="adm-badge adm-badge-blue">Administrador</span></td><td>—</td>
                <td><span className="adm-badge adm-badge-green">Activo</span></td>
                <td style={{ textAlign: 'right' }}><a className="adm-btn adm-btn-secondary adm-btn-sm" href="/admin/account/">Mi cuenta</a></td>
              </tr>
              {(list || []).map(u => (
                <tr key={u.id} style={{ opacity: u.active === false ? .55 : 1 }}>
                  <td><b>{u.name}</b></td>
                  <td>{u.username}</td>
                  <td><span className={`adm-badge ${u.role === 'admin' ? 'adm-badge-blue' : 'adm-badge-purple'}`}>{ROLES[u.role]?.label || u.role}</span></td>
                  <td style={{ fontSize: 12.5 }}>{[u.email, u.whatsapp].filter(Boolean).join(' · ') || '—'}</td>
                  <td><span className={`adm-badge ${u.active === false ? 'adm-badge-red' : 'adm-badge-green'}`}>{u.active === false ? 'Desactivado' : 'Activo'}</span></td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => { setError(''); setForm({ ...u, password: '' }) }}>Editar</button>{' '}
                    <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => toggle(u)}>{u.active === false ? 'Activar' : 'Desactivar'}</button>{' '}
                    <button className="adm-btn adm-btn-sm" style={{ color: '#ef4444', background: 'none' }} onClick={() => remove(u)} aria-label={`Eliminar a ${u.name}`}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list && list.length === 0 && <div className="adm-empty">Aún no hay usuarios. Crea el primero con «Nuevo usuario».</div>}
      </div>

      {form && (
        <div className="qe-modal" role="dialog" aria-modal="true" aria-labelledby="usr-title" onKeyDown={e => { if (e.key === 'Escape') setForm(null) }}>
          <form className="qe-modal__card" onSubmit={submit} style={{ maxWidth: 620 }}>
            <div className="qe-modal__head">
              <h2 id="usr-title">{form.id ? `Editar a ${form.name}` : 'Nuevo usuario'}</h2>
              <button type="button" className="qe-x" onClick={() => setForm(null)} aria-label="Cerrar">×</button>
            </div>
            <div className="qe-2">
              {field('Nombre *', <input className="adm-input" required autoFocus value={form.name} onChange={e => set('name', e.target.value)} />)}
              {field('Usuario para entrar *', <input className="adm-input" required value={form.username} onChange={e => set('username', e.target.value.replace(/\s/g, ''))} placeholder="ej. carlos.ruiz" autoCapitalize="none" spellCheck={false} />)}
              {field('Correo', <input className="adm-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />)}
              {field('WhatsApp', <input className="adm-input" value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} />)}
            </div>
            {field('Perfil', (
              <div className="usr-pick">
                {Object.entries(ROLES).map(([k, r]) => (
                  <label key={k} className={form.role === k ? 'is-on' : ''}>
                    <input type="radio" name="role" value={k} checked={form.role === k} onChange={() => set('role', k)} />
                    <span><b>{r.label}</b><small>{r.description}</small></span>
                  </label>
                ))}
              </div>
            ))}
            {field(form.id ? 'Nueva contraseña (opcional)' : 'Contraseña temporal *', (
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="adm-input" value={form.password} onChange={e => set('password', e.target.value)} minLength={form.id && !form.password ? 0 : 8} required={!form.id} placeholder={form.id ? 'Déjala vacía para no cambiarla' : ''} style={{ flex: 1, fontFamily: 'ui-monospace, monospace' }} />
                <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => set('password', tempPassword())}>Generar</button>
              </div>
            ), 'Mínimo 8 caracteres. Al terminar te la mostramos para que se la compartas.')}
            {form.role === 'ventas' && <p style={{ fontSize: 12.5, color: 'var(--adm-muted)' }}>Su nombre, correo y WhatsApp se usan como «Tu asesor» en sus cotizaciones.</p>}
            {error && <div className="qe-alert" role="alert">{error}</div>}
            <div className="qe-modal__foot">
              <button type="button" className="adm-btn adm-btn-secondary" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="adm-btn adm-btn-primary">{form.id ? 'Guardar cambios' : 'Crear usuario'}</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  )
}
