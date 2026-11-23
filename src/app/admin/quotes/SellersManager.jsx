'use client'
import { useEffect, useState } from 'react'

// Lista de vendedores para prellenar las cotizaciones (Cotizaciones → Configuración)
export default function SellersManager() {
  const [list, setList] = useState(null)
  const [draft, setDraft] = useState({ name: '', role: '', email: '', whatsapp: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => { fetch('/api/admin/sellers').then(r => r.json()).then(setList).catch(() => setList([])) }, [])
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 2500) }
  const edit = (id, k, v) => setList(l => l.map(x => x.id === id ? { ...x, [k]: v, dirty: true } : x))

  async function saveRow(x) {
    const r = await fetch(`/api/admin/sellers/${x.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) })
    const d = await r.json()
    if (!r.ok) return flash(d.error || 'No se pudo guardar')
    setList(l => l.map(y => y.id === x.id ? d : y)); flash('✓ Vendedor actualizado')
  }
  async function removeRow(x) {
    if (!confirm(`¿Quitar a ${x.name} de la lista? Las cotizaciones que ya hizo conservan sus datos.`)) return
    await fetch(`/api/admin/sellers/${x.id}`, { method: 'DELETE' })
    setList(l => l.filter(y => y.id !== x.id))
  }
  async function add(e) {
    e.preventDefault()
    const r = await fetch('/api/admin/sellers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) })
    const d = await r.json()
    if (!r.ok) return flash(d.error || 'No se pudo agregar')
    setList(l => [...l.filter(y => y.id !== d.id), d].sort((a, b) => a.name.localeCompare(b.name, 'es')))
    setDraft({ name: '', role: '', email: '', whatsapp: '' }); flash('✓ Vendedor agregado')
  }

  const row = (x, onChange) => (
    <>
      <input className="adm-input" value={x.name} onChange={e => onChange('name', e.target.value)} placeholder="Nombre" aria-label="Nombre" required />
      <input className="adm-input" value={x.role} onChange={e => onChange('role', e.target.value)} placeholder="Puesto" aria-label="Puesto" />
      <input className="adm-input" type="email" value={x.email} onChange={e => onChange('email', e.target.value)} placeholder="Correo" aria-label="Correo" />
      <input className="adm-input" value={x.whatsapp} onChange={e => onChange('whatsapp', e.target.value)} placeholder="WhatsApp" aria-label="WhatsApp" />
    </>
  )

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="adm-label" style={{ margin: 0 }}>Vendedores</span>
        {msg && <span style={{ fontSize: 13, color: msg.startsWith('✓') ? '#10b981' : '#ef4444' }}>{msg}</span>}
      </div>
      {list === null ? <p style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Cargando…</p> : list.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Aún no hay vendedores. Agrégalos aquí o guárdalos desde una cotización.</p>
      )}
      {(list || []).map(x => (
        <div key={x.id} className="qe-seller">
          {row(x, (k, v) => edit(x.id, k, v))}
          <div style={{ display: 'flex', gap: 4 }}>
            <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => saveRow(x)} disabled={!x.dirty}>Guardar</button>
            <button type="button" className="adm-btn adm-btn-sm" style={{ color: '#ef4444', background: 'none' }} onClick={() => removeRow(x)} aria-label={`Quitar a ${x.name}`}>Quitar</button>
          </div>
        </div>
      ))}
      <form className="qe-seller qe-seller--new" onSubmit={add}>
        {row(draft, (k, v) => setDraft(d => ({ ...d, [k]: v })))}
        <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm">+ Agregar</button>
      </form>
    </div>
  )
}
