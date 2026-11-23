'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import SellersManager from './SellersManager'
import { calcQuote, money, quoteStatus, QUOTE_STATUSES, QUOTE_THEMES } from '@/lib/quotes'

// Cotizaciones: lista con estado, cliente e importes; se crean aquí o desde la ficha de un prospecto
export default function QuotesPage() {
  const [list, setList] = useState(null)
  const [filter, setFilter] = useState('')
  const [settings, setSettings] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    fetch('/api/admin/quotes').then(r => r.json()).then(setList).catch(() => setList([]))
    fetch('/api/admin/quotes/settings').then(r => r.json()).then(setSettings).catch(() => {})
    fetch('/api/admin/me').then(r => (r.ok ? r.json() : null)).then(m => setIsAdmin(m?.role === 'admin')).catch(() => {})
  }, [])

  async function saveSettings() {
    const res = await fetch('/api/admin/quotes/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) })
    if (res.ok) { setSettings(await res.json()); setSavedMsg('✓ Guardado'); setTimeout(() => setSavedMsg(''), 2500) } else setSavedMsg('No se pudo guardar')
  }

  async function remove(q) {
    if (!confirm(`¿Eliminar la cotización ${q.folio}? Esta acción no se puede deshacer.`)) return
    await fetch(`/api/admin/quotes/${q.id}`, { method: 'DELETE' })
    setList(l => l.filter(x => x.id !== q.id))
  }

  const rows = (list || []).filter(q => !filter || q.status === filter)
  const sum = (status) => {
    const by = {}
    for (const q of (list || []).filter(q => q.status === status)) { const t = calcQuote(q); by[t.currency] = (by[t.currency] || 0) + t.total }
    const parts = Object.entries(by).map(([cur, v]) => money(v, 0, cur))
    return parts.length ? parts.join(' + ') : money(0, 0)
  }

  return (
    <AdminShell title="Cotizaciones">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Cotizaciones</div>
          <div className="adm-page-subtitle">Arma propuestas de servicios, productos y cursos, y descárgalas o envíalas en PDF con la imagen de MPC</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isAdmin && <button type="button" className="adm-btn adm-btn-secondary" onClick={() => setShowSettings(v => !v)} aria-expanded={showSettings}>Configuración</button>}
          <a href="/admin/quotes/new/" className="adm-btn adm-btn-primary">+ Nueva cotización</a>
        </div>
      </div>

      {isAdmin && showSettings && settings && (
        <div className="adm-card" style={{ marginBottom: 16 }}>
          <div className="adm-card-header">
            <div>
              <span className="adm-card-title">Configuración de cotizaciones</span>
              <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>Valores con los que arranca cada cotización nueva. Las ya creadas conservan los suyos.</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {savedMsg && <span style={{ fontSize: 13, color: savedMsg.startsWith('✓') ? '#10b981' : '#ef4444' }}>{savedMsg}</span>}
              <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={saveSettings}>Guardar</button>
            </div>
          </div>
          <div className="adm-card-body adm-form">
            <div className="qe-settings">
              <div className="adm-field">
                <label className="adm-label">Tasa de IVA (%)</label>
                <input className="adm-input" type="number" min="0" max="100" step="0.5" value={settings.ivaRate} onChange={e => setSettings(v => ({ ...v, ivaRate: e.target.value }))} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Precios</label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, minHeight: 38 }}>
                  <input type="checkbox" checked={settings.addIvaDefault !== false} onChange={e => setSettings(v => ({ ...v, addIvaDefault: e.target.checked }))} /> Cotizar más IVA por defecto
                </label>
              </div>
              <div className="adm-field">
                <label className="adm-label">Vigencia (días)</label>
                <input className="adm-input" type="number" min="1" max="365" value={settings.validDays} onChange={e => setSettings(v => ({ ...v, validDays: e.target.value }))} />
              </div>
              <div className="adm-field">
                <label className="adm-label">Color del PDF</label>
                <select className="adm-input" value={settings.theme || QUOTE_THEMES[0].value} onChange={e => setSettings(v => ({ ...v, theme: e.target.value }))}>
                  {[...QUOTE_THEMES, ...(settings.customThemes || [])].map(th => <option key={th.value} value={th.value}>{th.label}</option>)}
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">Moneda</label>
                <select className="adm-input" value={settings.currency || 'MXN'} onChange={e => setSettings(v => ({ ...v, currency: e.target.value }))}>
                  <option value="MXN">Pesos mexicanos (MXN)</option><option value="USD">Dólares (USD)</option>
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">Condiciones de pago</label>
                <input className="adm-input" value={settings.payment || ''} onChange={e => setSettings(v => ({ ...v, payment: e.target.value }))} placeholder="50% de anticipo y 50% contra entrega del reporte." />
              </div>
              <div className="adm-field">
                <label className="adm-label">Tiempo de entrega</label>
                <input className="adm-input" value={settings.delivery || ''} onChange={e => setSettings(v => ({ ...v, delivery: e.target.value }))} placeholder="Ej. Reporte 5 días hábiles después de la visita" />
              </div>
              <div className="adm-field">
                <label className="adm-label">Vigencia del contrato</label>
                <input className="adm-input" value={settings.term || ''} onChange={e => setSettings(v => ({ ...v, term: e.target.value }))} placeholder="Ej. 12 meses (pólizas)" />
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 16 }}><SellersManager /></div>
          </div>
        </div>
      )}

      <div className="qe-stats">
        <div><b>{list ? list.length : '—'}</b><span>Cotizaciones</span></div>
        <div><b>{sum('enviada')}</b><span>En propuestas enviadas</span></div>
        <div><b>{sum('aceptada')}</b><span>Aceptado</span></div>
      </div>

      <div style={{ display: 'flex', gap: 6, margin: '16px 0 12px', flexWrap: 'wrap' }}>
        {[{ value: '', label: 'Todas' }, ...QUOTE_STATUSES].map(s => (
          <button key={s.value} type="button" onClick={() => setFilter(s.value)} className={`adm-btn adm-btn-sm ${filter === s.value ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{s.label}</button>
        ))}
      </div>

      <div className="adm-card">
        {!list ? <div className="adm-empty">Cargando…</div> : rows.length === 0 ? (
          <div className="adm-empty">Aún no hay cotizaciones. Crea una aquí o desde la ficha de un prospecto en <a href="/admin/contacts/">Prospectos (CRM)</a>.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="adm-table qt-table">
              <thead><tr><th>Folio</th><th>Cliente</th><th>Estado</th><th>Conceptos</th><th>Total</th><th>Fecha</th><th></th></tr></thead>
              <tbody>
                {rows.map(q => {
                  const t = calcQuote(q), st = quoteStatus(q.status)
                  return (
                    <tr key={q.id}>
                      <td><a href={`/admin/quotes/${q.id}/`} style={{ fontWeight: 600 }}>{q.folio}</a></td>
                      <td>{q.client?.company || q.client?.name || '—'}<div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{q.client?.company ? q.client?.name : q.client?.email}</div></td>
                      <td><span style={{ fontSize: 11.5, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: st.bg, color: st.color }}>{st.label}</span></td>
                      <td>{t.count}</td>
                      <td>{money(t.total, 2, t.currency)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{new Date(q.createdAt).toLocaleDateString('es-MX')}</td>
                      <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                        <a className="adm-btn adm-btn-secondary adm-btn-sm" href={`/admin/quotes/${q.id}/print/`} target="_blank" rel="noopener">Ver PDF</a>{' '}
                        <button className="adm-btn adm-btn-sm" style={{ color: '#ef4444', background: 'none' }} onClick={() => remove(q)} aria-label={`Eliminar ${q.folio}`}>Eliminar</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  )
}
