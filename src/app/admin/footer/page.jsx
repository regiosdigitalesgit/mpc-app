'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import ImageUploader from '@/components/ImageUploader'

const B = ''

function Section({ title, subtitle, children, action }) {
  return (
    <div className="adm-card" style={{ marginBottom: 16 }}>
      <div className="adm-card-header">
        <div>
          <span className="adm-card-title">{title}</span>
          {subtitle && <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>{subtitle}</div>}
        </div>
        {action}
      </div>
      <div className="adm-card-body adm-form">{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div className="adm-field">
      <label className="adm-label">{label}</label>
      {children}
      {hint && <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>{hint}</span>}
    </div>
  )
}

const arrowBtn = (disabled) => ({
  border: 'none', background: 'none', cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? .3 : .7, fontSize: 11, padding: '2px 6px', color: 'var(--adm-text)',
})

function LinksEditor({ items = [], onChange }) {
  const update = (i, k, v) => onChange(items.map((it, idx) => idx === i ? { ...it, [k]: v } : it))
  const move = (i, d) => {
    const next = [...items]; const s = i + d
    if (s < 0 || s >= next.length) return
    ;[next[i], next[s]] = [next[s], next[i]]; onChange(next)
  }
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 50px 32px', gap: 8, alignItems: 'center', padding: '10px 12px', border: '1px solid var(--adm-border)', borderRadius: 8, background: 'var(--adm-surface)' }}>
            <input className="adm-input" style={{ fontSize: 13 }} value={it.label || ''} onChange={e => update(i, 'label', e.target.value)} placeholder="Texto" />
            <input className="adm-input" style={{ fontSize: 13 }} value={it.href || ''} onChange={e => update(i, 'href', e.target.value)} placeholder="/ruta/" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} style={arrowBtn(i === 0)}>▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} style={arrowBtn(i === items.length - 1)}>▼</button>
            </div>
            <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} title="Eliminar" style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 16 }}>×</button>
          </div>
        ))}
      </div>
      <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginTop: 10 }} onClick={() => onChange([...items, { label: '', href: '/' }])}>+ Agregar enlace</button>
    </div>
  )
}

export default function FooterPage() {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch(`${B}/api/admin/footer`).then(r => r.json()).then(setData)
  }, [])

  const set = (k, v) => setData(p => ({ ...p, [k]: v }))
  const setCol = (i, v) => set('columns', data.columns.map((c, idx) => idx === i ? v : c))

  async function save() {
    setSaving(true)
    await fetch(`${B}/api/admin/footer`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  if (!data) return <AdminShell title="Footer"><div className="adm-empty">Cargando footer...</div></AdminShell>

  return (
    <AdminShell title="Footer">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Footer</div>
          <div className="adm-page-subtitle">Columnas de enlaces, redes sociales y texto inferior</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {saved && <span style={{ fontSize: 13, color: '#10b981' }}>✓ Guardado</span>}
          <a href={`${B}/`} target="_blank" className="adm-btn adm-btn-secondary">Ver sitio ↗</a>
          <button onClick={save} className="adm-btn adm-btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
        {(data.columns || []).map((col, i) => (
          <Section
            key={i}
            title={col.title || `Columna ${i + 1}`}
            action={<button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => set('columns', data.columns.filter((_, idx) => idx !== i))}>Quitar columna</button>}
          >
            <Field label="Título de la columna">
              <input className="adm-input" value={col.title || ''} onChange={e => setCol(i, { ...col, title: e.target.value })} />
            </Field>
            <Field label="Enlaces">
              <LinksEditor items={col.items} onChange={v => setCol(i, { ...col, items: v })} />
            </Field>
          </Section>
        ))}
      </div>
      <button type="button" className="adm-btn adm-btn-secondary" style={{ marginBottom: 16 }} onClick={() => set('columns', [...(data.columns || []), { title: 'Nueva columna', items: [] }])}>
        + Agregar columna
      </button>

      <Section title="Encabezado del footer" subtitle="Frase a la derecha del logo (admite <b>negritas</b>)">
        <Field label="Logo del pie"><ImageUploader value={data.logo || ''} defaultSrc="/assets/logo-color-mpc.png" onChange={url => set('logo', url)} slotKey="logo-footer" contain /></Field>
        <Field label="Frase"><input className="adm-input" value={data.tagline || ''} onChange={e => set('tagline', e.target.value)} /></Field>
      </Section>

      <Section title="Newsletter" subtitle="Suscripción en el pie de todas las páginas. Los correos llegan a Contenido → Newsletter">
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 12 }}>
          <input type="checkbox" checked={data.newsletter?.on !== false} onChange={e => set('newsletter', { ...(data.newsletter || {}), on: e.target.checked })} /> Mostrar la suscripción en el pie
        </label>
        <Field label="Título"><input className="adm-input" value={data.newsletter?.title ?? ''} placeholder="Recibe lo nuevo de MPC" onChange={e => set('newsletter', { ...(data.newsletter || {}), title: e.target.value })} /></Field>
        <Field label="Texto"><input className="adm-input" value={data.newsletter?.text ?? ''} placeholder="Artículos de nuestros analistas, casos reales y las fechas de los próximos cursos." onChange={e => set('newsletter', { ...(data.newsletter || {}), text: e.target.value })} /></Field>
      </Section>

      <Section title="Contacto y redes sociales" subtitle="Deja vacía una red para ocultar su ícono">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Correo"><input className="adm-input" value={data.email || ''} onChange={e => set('email', e.target.value)} /></Field>
          <Field label="Teléfono"><input className="adm-input" value={data.phone || ''} onChange={e => set('phone', e.target.value)} /></Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {['facebook', 'linkedin', 'instagram', 'tiktok', 'youtube'].map(k => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input className="adm-input" value={data.social?.[k] || ''} onChange={e => set('social', { ...data.social, [k]: e.target.value })} placeholder={`https://${k}.com/...`} />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Texto inferior">
        <Field label="Copyright"><input className="adm-input" value={data.copyright || ''} onChange={e => set('copyright', e.target.value)} /></Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Enlace legal (texto)"><input className="adm-input" value={data.legal?.label || ''} onChange={e => set('legal', { ...data.legal, label: e.target.value })} /></Field>
          <Field label="Enlace legal (ruta)"><input className="adm-input" value={data.legal?.href || ''} onChange={e => set('legal', { ...data.legal, href: e.target.value })} /></Field>
        </div>
      </Section>
    </AdminShell>
  )
}
