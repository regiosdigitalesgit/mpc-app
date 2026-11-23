'use client'
import { useEffect, useRef, useState } from 'react'
import AdminShell from '../AdminShell'
import { BrandPanel } from '../login/LoginView'
import { LOGIN_ICONS, LOGIN_DEFAULTS, withLoginDefaults } from '@/lib/login-screen'

// Pantalla de acceso al panel: textos, módulos y fondo, con vista previa en vivo
function Section({ title, subtitle, children }) {
  return (
    <div className="adm-card" style={{ marginBottom: 16 }}>
      <div className="adm-card-header">
        <div>
          <span className="adm-card-title">{title}</span>
          {subtitle && <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>{subtitle}</div>}
        </div>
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

const ColorField = ({ label, value, onChange }) => (
  <Field label={label}>
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <input type="color" value={value} onChange={e => onChange(e.target.value)} aria-label={label}
        style={{ width: 44, height: 38, padding: 2, border: '1px solid var(--adm-border)', borderRadius: 8, background: '#fff', cursor: 'pointer' }} />
      <input className="adm-input" value={value} onChange={e => onChange(e.target.value)} maxLength={7} style={{ fontFamily: 'ui-monospace, monospace' }} />
    </div>
  </Field>
)

export default function LoginScreenPage() {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => { fetch('/api/admin/login-screen').then(r => r.json()).then(setData) }, [])

  const set = (k, v) => setData(d => ({ ...d, [k]: v }))
  const setBg = (k, v) => setData(d => ({ ...d, background: { ...d.background, [k]: v } }))
  const setMod = (i, k, v) => setData(d => ({ ...d, modules: d.modules.map((m, idx) => idx === i ? { ...m, [k]: v } : m) }))
  const moveMod = (i, dir) => setData(d => { const m = [...d.modules]; const j = i + dir; if (j < 0 || j >= m.length) return d; [m[i], m[j]] = [m[j], m[i]]; return { ...d, modules: m } })

  async function save() {
    setSaving(true); setMsg('')
    const res = await fetch('/api/admin/login-screen', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    setSaving(false)
    if (res.ok) { setData(await res.json()); setMsg('✓ Guardado'); setTimeout(() => setMsg(''), 2500) } else setMsg('No se pudo guardar')
  }

  async function upload(file) {
    if (!file) return
    setUploading(true)
    const fd = new FormData(); fd.append('file', file); fd.append('slotKey', 'login-bg'); fd.append('label', 'Fondo de la pantalla de acceso')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const d = await res.json().catch(() => ({}))
    setUploading(false)
    if (res.ok && d.ok) setData(prev => ({ ...prev, background: { ...prev.background, mode: 'image', image: d.path } }))
    else setMsg(d.error || 'No se pudo subir la imagen')
  }

  if (!data) return <AdminShell title="Pantalla de acceso"><div className="adm-empty">Cargando…</div></AdminShell>
  const bg = data.background
  const preview = withLoginDefaults(data)

  return (
    <AdminShell title="Pantalla de acceso">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Pantalla de acceso</div>
          <div className="adm-page-subtitle">Textos y fondo de la página donde se inicia sesión en el panel</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {msg && <span style={{ fontSize: 13, color: msg.startsWith('✓') ? '#10b981' : '#ef4444' }}>{msg}</span>}
          <a href="/admin/login/" target="_blank" rel="noopener" className="adm-btn adm-btn-secondary">Ver pantalla ↗</a>
          <button onClick={save} className="adm-btn adm-btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 20, alignItems: 'start' }} className="lgs-grid">
        <div>
          <Section title="Panel de marca" subtitle="Lado izquierdo de la pantalla (en el teléfono no se muestra)">
            <Field label="Encabezado pequeño"><input className="adm-input" value={data.eyebrow} onChange={e => set('eyebrow', e.target.value)} placeholder={LOGIN_DEFAULTS.eyebrow} /></Field>
            <Field label="Título" hint="Escribe entre asteriscos la parte que lleva el degradado. Ejemplo: Todo tu sitio, *en un solo lugar*.">
              <input className="adm-input" value={data.title} onChange={e => set('title', e.target.value)} placeholder={LOGIN_DEFAULTS.title} />
            </Field>
            <Field label="Texto inferior"><input className="adm-input" value={data.footer} onChange={e => set('footer', e.target.value)} placeholder={LOGIN_DEFAULTS.footer} /></Field>
          </Section>

          <Section title="Módulos" subtitle="Tarjetas que aparecen debajo del título (hasta 6)">
            {data.modules.map((m, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr) 32px 28px', gap: 8, alignItems: 'start', padding: 10, border: '1px solid var(--adm-border)', borderRadius: 10, background: 'var(--adm-surface)' }}>
                <select className="adm-input" value={m.icon} onChange={e => setMod(i, 'icon', e.target.value)} aria-label="Ícono">
                  {Object.entries(LOGIN_ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                <div style={{ display: 'grid', gap: 6 }}>
                  <input className="adm-input" value={m.title} onChange={e => setMod(i, 'title', e.target.value)} placeholder="Título" />
                  <input className="adm-input" value={m.desc} onChange={e => setMod(i, 'desc', e.target.value)} placeholder="Descripción corta" />
                </div>
                <div style={{ display: 'grid', gap: 2 }}>
                  <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => moveMod(i, -1)} disabled={i === 0} aria-label="Subir">▲</button>
                  <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => moveMod(i, 1)} disabled={i === data.modules.length - 1} aria-label="Bajar">▼</button>
                </div>
                <button type="button" onClick={() => set('modules', data.modules.filter((_, idx) => idx !== i))} aria-label="Quitar módulo" title="Quitar" style={{ border: 0, background: 'none', color: '#ef4444', fontSize: 18, cursor: 'pointer' }}>×</button>
              </div>
            ))}
            {data.modules.length < 6 && <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ justifySelf: 'start' }} onClick={() => set('modules', [...data.modules, { icon: 'layout', title: '', desc: '' }])}>+ Agregar módulo</button>}
          </Section>

          <Section title="Fondo del panel de marca">
            <div style={{ display: 'flex', gap: 8 }}>
              {[['gradient', 'Degradado'], ['image', 'Imagen']].map(([k, l]) => (
                <button key={k} type="button" onClick={() => setBg('mode', k)} className={`adm-btn adm-btn-sm ${bg.mode === k ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{l}</button>
              ))}
            </div>
            {bg.mode === 'gradient' ? (<>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                <ColorField label="Color inicial" value={bg.from} onChange={v => setBg('from', v)} />
                <ColorField label="Color medio" value={bg.via} onChange={v => setBg('via', v)} />
                <ColorField label="Color final" value={bg.to} onChange={v => setBg('to', v)} />
              </div>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
                <input type="checkbox" checked={bg.glows} onChange={e => setBg('glows', e.target.checked)} /> Brillos animados de colores
              </label>
              <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ justifySelf: 'start' }}
                onClick={() => setData(d => ({ ...d, background: { ...d.background, ...LOGIN_DEFAULTS.background, image: d.background.image } }))}>Restaurar colores de MPC</button>
            </>) : (<>
              <Field label="Imagen" hint="JPG, PNG o WebP de hasta 8 MB. Se recomienda al menos 1200 × 1600 px.">
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  {bg.image && <img src={bg.image} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--adm-border)' }} />}
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => upload(e.target.files[0])} />
                  <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? 'Subiendo…' : bg.image ? 'Cambiar imagen' : 'Subir imagen'}</button>
                </div>
              </Field>
              <Field label={`Oscurecer la imagen: ${bg.overlay}%`} hint="Oscurece la foto para que el texto blanco se lea bien.">
                <input type="range" min="0" max="90" step="5" value={bg.overlay} onChange={e => setBg('overlay', Number(e.target.value))} />
              </Field>
            </>)}
          </Section>

          <Section title="Formulario" subtitle="Lado derecho de la pantalla">
            <Field label="Título"><input className="adm-input" value={data.formTitle} onChange={e => set('formTitle', e.target.value)} placeholder={LOGIN_DEFAULTS.formTitle} /></Field>
            <Field label="Texto debajo del título"><input className="adm-input" value={data.formSubtitle} onChange={e => set('formSubtitle', e.target.value)} placeholder={LOGIN_DEFAULTS.formSubtitle} /></Field>
          </Section>
        </div>

        <div style={{ position: 'sticky', top: 76 }}>
          <div className="adm-label" style={{ marginBottom: 8 }}>Vista previa</div>
          <div className="lgs-preview">
            <BrandPanel C={preview} />
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
