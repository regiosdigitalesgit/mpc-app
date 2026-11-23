'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import { TOOLS, CUSTOM } from '@/lib/integrations-def'

const B = ''
const GROUPS = ['Analítica', 'Publicidad', 'Verificación']

// Integraciones: Analytics, Tag Manager, Clarity, pixeles y verificaciones de buscadores.
// Se pega el ID, se guarda y el código se agrega solo a todas las páginas públicas (nunca al panel).
export default function IntegrationsPage() {
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)

  useEffect(() => { fetch(`${B}/api/admin/integrations`).then(r => r.json()).then(setForm).catch(() => setForm({})) }, [])
  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setMsg(null) }

  async function save() {
    setSaving(true); setMsg(null)
    const res = await fetch(`${B}/api/admin/integrations`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const d = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) return setMsg({ bad: true, text: d.error || 'No se pudo guardar.' })
    setForm(d); setMsg({ text: 'Guardado. Los cambios ya están en el sitio público.' })
  }

  const active = form ? TOOLS.filter(t => form[t.key] && form[`${t.key}On`] !== false).length : 0

  return (
    <AdminShell title="Integraciones">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Integraciones</div>
          <div className="adm-page-subtitle">Conecta Analytics, Clarity, pixeles y verificaciones. Pega el ID y guarda: el código se agrega solo a todas las páginas públicas.</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {form && <span className="int-count">{active} activa{active === 1 ? '' : 's'}</span>}
          <button className="adm-btn adm-btn-primary" onClick={save} disabled={!form || saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </div>

      {msg && <div className={`int-msg${msg.bad ? ' is-bad' : ''}`}>{msg.text}</div>}

      {!form ? <div className="adm-card" style={{ padding: 40, textAlign: 'center', color: 'var(--adm-muted)' }}>Cargando…</div> : (
        <>
          {GROUPS.map(g => (
            <section key={g} className="int-group">
              <h2 className="int-group__title">{g}</h2>
              <div className="int-grid">
                {TOOLS.filter(t => t.group === g).map(t => {
                  const on = form[`${t.key}On`] !== false
                  const live = !!form[t.key] && on
                  return (
                    <div key={t.key} className={`adm-card int-card${live ? ' is-live' : ''}`}>
                      <div className="int-card__head">
                        <div>
                          <div className="int-card__name">{t.name}</div>
                          <div className="int-card__what">{t.what}</div>
                        </div>
                        <label className="int-switch" title={on ? 'Encendida' : 'Apagada'}>
                          <input type="checkbox" checked={on} onChange={e => set(`${t.key}On`, e.target.checked)} />
                          <span aria-hidden="true" />
                          <em className="sr-only">{on ? 'Apagar' : 'Encender'} {t.name}</em>
                        </label>
                      </div>
                      <div className="adm-field" style={{ margin: 0 }}>
                        <label className="adm-label" htmlFor={`int-${t.key}`}>{t.field}</label>
                        <input id={`int-${t.key}`} className="adm-input" value={form[t.key] || ''} placeholder={t.placeholder} onChange={e => set(t.key, e.target.value)} spellCheck={false} autoComplete="off" />
                      </div>
                      {t.extra && (
                        <div className="adm-field" style={{ margin: 0 }}>
                          <label className="adm-label" htmlFor={`int-${t.extra.key}`}>{t.extra.field}</label>
                          <input id={`int-${t.extra.key}`} className="adm-input" value={form[t.extra.key] || ''} placeholder={t.extra.placeholder} onChange={e => set(t.extra.key, e.target.value)} spellCheck={false} autoComplete="off" />
                        </div>
                      )}
                      <div className="int-card__where"><b>Dónde está:</b> {t.where}</div>
                      {t.hint && <div className="int-card__hint">{t.hint}</div>}
                      <div className={`int-status${live ? ' is-live' : ''}`}>{live ? 'Activa en el sitio' : form[t.key] ? 'Apagada' : 'Sin configurar'}</div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}

          <section className="int-group">
            <h2 className="int-group__title">Código personalizado</h2>
            <div className="adm-card int-card">
              {CUSTOM.map(c => (
                <div key={c.key} className="adm-field" style={{ margin: 0 }}>
                  <label className="adm-label" htmlFor={`int-${c.key}`}>{c.name}</label>
                  <textarea id={`int-${c.key}`} className="adm-input int-code" rows={5} value={form[c.key] || ''} onChange={e => set(c.key, e.target.value)} spellCheck={false} placeholder="<script>…</script>" />
                  <div className="int-card__where">{c.hint}</div>
                </div>
              ))}
            </div>
          </section>

          <div className="adm-card int-note">
            <b>Conversiones automáticas.</b> Cada formulario enviado (contacto y cotizador) se registra como <code>generate_lead</code> en Analytics, <code>Lead</code> en Meta y conversión en Google Ads. Los clics a WhatsApp, teléfono y correo se registran como <code>contact</code>. No hay que configurar nada más.
          </div>
        </>
      )}
    </AdminShell>
  )
}
