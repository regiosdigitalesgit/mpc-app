'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import ImageUploader from '@/components/ImageUploader'

const B = ''

// Íconos disponibles para los mega menús (definidos en src/site/site.mjs)
const ICONS = ['calendar', 'wave', 'bolt', 'thermo', 'nut', 'bricks', 'box', 'pick', 'car', 'apple', 'flask', 'news', 'book', 'users', 'briefcase', 'check', 'mail', 'phone', 'pin', 'items', 'gauge', 'layers', 'cap', 'search', 'wrench', 'cart', 'factory', 'cpu', 'download']
const TYPES = [
  { value: 'link', label: 'Enlace' },
  { value: 'soluciones', label: 'Mega menú Soluciones' },
  { value: 'industrias', label: 'Mega menú Industrias' },
  { value: 'recursos', label: 'Desplegable Recursos' },
]

function Section({ title, subtitle, children, collapsible = false }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="adm-card" style={{ marginBottom: 16 }}>
      <div className="adm-card-header" style={{ cursor: collapsible ? 'pointer' : 'default' }} onClick={() => collapsible && setOpen(v => !v)}>
        <div>
          <span className="adm-card-title">{title}</span>
          {subtitle && <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>{subtitle}</div>}
        </div>
        {collapsible && <span style={{ fontSize: 14, color: 'var(--adm-muted)', userSelect: 'none' }}>{open ? '▾' : '▸'}</span>}
      </div>
      {open && <div className="adm-card-body adm-form">{children}</div>}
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

// Lista ordenable. `cols`: { key, placeholder, width, type: 'icon' | 'select', options }
function ItemsEditor({ items = [], onChange, cols, blank }) {
  const update = (i, field, val) => onChange(items.map((it, idx) => idx === i ? { ...it, [field]: val } : it))
  const move = (i, dir) => {
    const next = [...items]; const swap = i + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[i], next[swap]] = [next[swap], next[i]]
    onChange(next)
  }
  const grid = cols.map(c => c.width || '1fr').join(' ') + ' 50px 32px'
  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: grid, gap: 8, alignItems: 'center', padding: '10px 12px', border: '1px solid var(--adm-border)', borderRadius: 8, background: 'var(--adm-surface)' }}>
            {cols.map(c => c.type === 'icon' || c.type === 'select' ? (
              <select key={c.key} className="adm-input" style={{ fontSize: 12 }} value={item[c.key] || ''} onChange={e => update(i, c.key, e.target.value)}>
                {(c.type === 'icon' ? ICONS.map(v => ({ value: v, label: v })) : c.options).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input key={c.key} className="adm-input" style={{ fontSize: 13 }} value={item[c.key] || ''} onChange={e => update(i, c.key, e.target.value)} placeholder={c.placeholder} />
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} style={{ border: 'none', background: 'none', cursor: i === 0 ? 'default' : 'pointer', opacity: i === 0 ? .3 : .7, fontSize: 11, padding: '2px 6px', color: 'var(--adm-text)' }}>▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} style={{ border: 'none', background: 'none', cursor: i === items.length - 1 ? 'default' : 'pointer', opacity: i === items.length - 1 ? .3 : .7, fontSize: 11, padding: '2px 6px', color: 'var(--adm-text)' }}>▼</button>
            </div>
            <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} title="Eliminar" style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 16, lineHeight: 1 }}>×</button>
          </div>
        ))}
      </div>
      <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginTop: 10 }} onClick={() => onChange([...items, { ...blank }])}>+ Agregar</button>
    </div>
  )
}

const pair = (data, set, k1, l1, k2, l2) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
    <Field label={l1}><input className="adm-input" value={data[k1] || ''} onChange={e => set(k1, e.target.value)} /></Field>
    <Field label={l2}><input className="adm-input" value={data[k2] || ''} onChange={e => set(k2, e.target.value)} /></Field>
  </div>
)

export default function MenuPage() {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { fetch(`${B}/api/admin/menu`).then(r => r.json()).then(setData) }, [])

  const set = (k, v) => setData(p => ({ ...p, [k]: v }))
  const sub = (k) => (field, v) => setData(p => ({ ...p, [k]: { ...(p[k] || {}), [field]: v } }))

  async function save() {
    setSaving(true)
    await fetch(`${B}/api/admin/menu`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  if (!data) return <AdminShell title="Menú de navegación"><div className="adm-empty">Cargando menú...</div></AdminShell>
  const S = data.soluciones || {}, I = data.industrias || {}, R = data.recursos || {}, K = data.cursos || {}

  return (
    <AdminShell title="Menú de navegación">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Menú de navegación</div>
          <div className="adm-page-subtitle">Barra superior, mega menús y botón de cotizar</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {saved && <span style={{ fontSize: 13, color: '#10b981' }}>✓ Guardado</span>}
          <a href={`${B}/`} target="_blank" className="adm-btn adm-btn-secondary">Ver sitio ↗</a>
          <button onClick={save} className="adm-btn adm-btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</button>
        </div>
      </div>

      <Section title="Barra superior" subtitle="Orden de los elementos. Cada uno puede ser un enlace o abrir un menú desplegable.">
        <ItemsEditor
          items={data.items}
          onChange={v => set('items', v)}
          cols={[
            { key: 'type', type: 'select', options: TYPES, width: '200px' },
            { key: 'label', placeholder: 'Texto' },
            { key: 'href', placeholder: '/ruta/', width: '220px' },
          ]}
          blank={{ type: 'link', label: '', href: '/' }}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
          <Field label="Botón (texto)"><input className="adm-input" value={data.cta?.label || ''} onChange={e => set('cta', { ...data.cta, label: e.target.value })} /></Field>
          <Field label="Botón (ruta)"><input className="adm-input" value={data.cta?.href || ''} onChange={e => set('cta', { ...data.cta, href: e.target.value })} /></Field>
        </div>
      </Section>

      <Section title="Logotipo" subtitle="Versión blanca (sobre fondos azules) y versión a color (sobre fondos claros)" collapsible>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Logo blanco"><ImageUploader value={data.logoLight || ''} defaultSrc="/assets/logo-blanco-mpc.png" onChange={url => set('logoLight', url)} slotKey="logo-light" contain="dark" /></Field>
          <Field label="Logo a color"><ImageUploader value={data.logoDark || ''} defaultSrc="/assets/logo-color-mpc.png" onChange={url => set('logoDark', url)} slotKey="logo-dark" contain /></Field>
        </div>
      </Section>

      {[['soluciones', 'Mega menú: Soluciones', S, true], ['industrias', 'Mega menú: Industrias', I, false], ['recursos', 'Mega menú: Recursos', R, true], ['cursos', 'Mega menú: Cursos', K, true]].map(([key, title, P, withDesc]) => (
        <Section key={key} title={title} subtitle="Encabezado, opciones y tarjeta con imagen" collapsible>
          <Field label="Etiqueta (texto pequeño en mayúsculas)"><input className="adm-input" value={P.eyebrow || ''} onChange={e => sub(key)('eyebrow', e.target.value)} /></Field>
          <Field label="Título del panel"><input className="adm-input" value={P.title || ''} onChange={e => sub(key)('title', e.target.value)} /></Field>
          <Field label="Descripción (opcional)"><input className="adm-input" value={P.subtitle || ''} onChange={e => sub(key)('subtitle', e.target.value)} /></Field>
          <Field label="Opciones" hint={key === 'cursos' ? 'Los cursos y su próxima fecha aparecen solos desde Panel → Cursos. Aquí puedes agregar enlaces extra.' : key === 'recursos' ? 'Grupo, ícono, nombre, descripción y página. La tarjeta lateral muestra sola el artículo destacado o el más reciente.' : withDesc ? 'Ícono, nombre, descripción corta y página a la que lleva.' : 'Ícono, nombre y página a la que lleva.'}>
            <ItemsEditor items={P.items} onChange={v => sub(key)('items', v)}
              cols={withDesc
                ? [...(key === 'recursos' ? [{ key: 'group', placeholder: 'Grupo', width: '150px' }] : []), { key: 'icon', type: 'icon', width: '110px' }, { key: 'name', placeholder: 'Nombre' }, { key: 'desc', placeholder: 'Descripción corta' }, { key: 'href', placeholder: '/ruta/', width: '200px' }]
                : [{ key: 'icon', type: 'icon', width: '110px' }, { key: 'name', placeholder: 'Nombre' }, { key: 'href', placeholder: '/ruta/', width: '240px' }]}
              blank={{ icon: 'check', name: '', desc: '', href: '/' }} />
          </Field>
          {pair(P, sub(key), 'moreLabel', 'Enlace inferior (texto)', 'moreHref', 'Enlace inferior (ruta)')}
          {pair(P, sub(key), 'sideTitle', 'Tarjeta: título', 'sideText', 'Tarjeta: texto')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Tarjeta: botón (texto)"><input className="adm-input" value={P.sideButton?.label || ''} onChange={e => sub(key)('sideButton', { ...P.sideButton, label: e.target.value })} /></Field>
            <Field label="Tarjeta: botón (ruta)"><input className="adm-input" value={P.sideButton?.href || ''} onChange={e => sub(key)('sideButton', { ...P.sideButton, href: e.target.value })} /></Field>
          </div>
          <Field label="Imagen de la tarjeta">
            <ImageUploader value={P.image || ''} onChange={url => sub(key)('image', url)} slotKey={`mm-${key}-img`} />
          </Field>
        </Section>
      ))}
    </AdminShell>
  )
}
