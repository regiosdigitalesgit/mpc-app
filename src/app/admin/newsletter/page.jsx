'use client'
import { useEffect, useMemo, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''
const SOURCES = { blog: 'Blog', footer: 'Footer', articulo: 'Artículo', sitio: 'Sitio' }

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

function exportCSV(list) {
  const rows = list.map(s => [s.email, s.name || '', SOURCES[s.source] || s.source || '', s.status, fmtDate(s.createdAt)])
  const csv = [['Correo', 'Nombre', 'Origen', 'Estado', 'Fecha de alta'], ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `newsletter-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
}

export default function NewsletterPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('activo')

  useEffect(() => {
    fetch(`${B}/api/admin/newsletter`).then(r => r.json()).then(d => {
      setItems(Array.isArray(d) ? d : [])
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    let list = items
    if (status !== 'all') list = list.filter(s => s.status === status)
    const q = search.trim().toLowerCase()
    if (q) list = list.filter(s => [s.email, s.name].some(v => v?.toLowerCase().includes(q)))
    return list
  }, [items, status, search])

  const active = items.filter(s => s.status === 'activo').length
  const last30 = items.filter(s => Date.now() - new Date(s.createdAt) < 30 * 864e5).length

  async function setSubStatus(s, next) {
    await fetch(`${B}/api/admin/newsletter/${s.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) })
    setItems(prev => prev.map(x => x.id === s.id ? { ...x, status: next } : x))
  }

  async function remove(s) {
    if (!confirm(`¿Eliminar a ${s.email} de la lista? Esta acción no se puede deshacer.`)) return
    await fetch(`${B}/api/admin/newsletter/${s.id}`, { method: 'DELETE' })
    setItems(prev => prev.filter(x => x.id !== s.id))
  }

  const stats = [
    { label: 'Suscriptores activos', value: active, color: '#22c55e', key: 'activo' },
    { label: 'Dados de baja', value: items.length - active, color: '#94a3b8', key: 'baja' },
    { label: 'Altas en 30 días', value: last30, color: '#6366f1', key: 'all' },
  ]

  return (
    <AdminShell title="Newsletter">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Newsletter</div>
          <div className="adm-page-subtitle">Correos registrados desde el blog, los artículos y el footer del sitio</div>
        </div>
        <button onClick={() => exportCSV(filtered)} className="adm-btn adm-btn-secondary adm-btn-sm" disabled={!filtered.length}>
          ↓ Exportar CSV{filtered.length ? ` (${filtered.length})` : ''}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <button key={s.label} onClick={() => setStatus(s.key)} style={{
            border: `1.5px solid ${status === s.key ? s.color : 'var(--adm-border)'}`, borderRadius: 12, padding: '12px 16px',
            background: 'var(--adm-surface)', cursor: 'pointer', textAlign: 'left',
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{s.label}</div>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por correo o nombre…" className="adm-input" style={{ flex: '1 1 240px', fontSize: 13 }} />
        <div style={{ display: 'flex', gap: 6 }}>
          {[['activo', 'Activos'], ['baja', 'Bajas'], ['all', 'Todos']].map(([id, label]) => (
            <button key={id} onClick={() => setStatus(id)} className={`adm-btn adm-btn-sm ${status === id ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{label}</button>
          ))}
        </div>
      </div>

      <div className="adm-card">
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--adm-muted)' }}>Cargando…</div>
        ) : filtered.length === 0 ? (
          <div className="adm-card-body"><div className="adm-empty">
            <div className="adm-empty-title">{items.length ? 'Sin resultados con este filtro' : 'Aún no hay suscriptores'}</div>
            {!items.length && <div style={{ fontSize: 13, color: 'var(--adm-muted)', marginTop: 6 }}>Las altas llegan desde el formulario del blog, de cada artículo y del footer.</div>}
          </div></div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Correo</th><th>Origen</th><th>Estado</th><th>Alta</th><th style={{ width: 170 }}></th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontSize: 14 }}>
                      <a href={`mailto:${s.email}`} style={{ color: 'var(--adm-primary)' }}>{s.email}</a>
                      {s.name && <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{s.name}</div>}
                    </td>
                    <td><span className="adm-badge adm-badge-gray">{SOURCES[s.source] || s.source || '—'}</span></td>
                    <td>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: s.status === 'activo' ? '#f0fdf4' : '#f1f5f9', color: s.status === 'activo' ? '#15803d' : '#64748b' }}>
                        {s.status === 'activo' ? 'Activo' : 'Baja'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{fmtDate(s.createdAt)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => setSubStatus(s, s.status === 'activo' ? 'baja' : 'activo')}>
                        {s.status === 'activo' ? 'Dar de baja' : 'Reactivar'}
                      </button>{' '}
                      <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => remove(s)} aria-label={`Eliminar ${s.email}`}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  )
}
