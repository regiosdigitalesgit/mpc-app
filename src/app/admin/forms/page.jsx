'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''

const FIELD_TYPES = [
  { value: 'text',     label: 'Texto corto' },
  { value: 'email',    label: 'Email' },
  { value: 'tel',      label: 'Teléfono' },
  { value: 'textarea', label: 'Área de texto' },
  { value: 'select',   label: 'Selector' },
  { value: 'choice',   label: 'Opciones (una)' },
  { value: 'multichoice', label: 'Opciones (varias)' },
  { value: 'file',     label: 'Archivo' },
]

function newKey() {
  return 'campo_' + Date.now().toString(36)
}

function toArray(fields) {
  if (Array.isArray(fields)) return fields
  return Object.entries(fields || {}).map(([key, v]) => ({ key, ...v }))
}

// ── LISTA ──────────────────────────────────────────────────
function FormsList({ data, onEdit }) {
  return (
    <div className="adm-card">
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Formulario</th>
              <th>Campos</th>
              <th>Email destinatario</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(data).map(([key, form]) => {
              const fields = toArray(form.fields)
              return (
                <tr key={key}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{form.label || key}</div>
                    <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2, maxWidth: 520, lineHeight: 1.45 }}>{form.usage || key}</div>
                  </td>
                  <td>
                    <span className="adm-badge adm-badge-blue">{fields.length} campos</span>
                  </td>
                  <td style={{ fontSize: 13 }}>{form.recipientEmail || <span style={{ color: 'var(--adm-muted)' }}>Sin configurar</span>}</td>
                  <td>
                    <span className={`adm-badge ${form.active ? 'adm-badge-green' : 'adm-badge-gray'}`}>
                      {form.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => onEdit(key)} className="adm-btn adm-btn-secondary adm-btn-sm">
                      Editar
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── EDITOR ─────────────────────────────────────────────────
function FormEditor({ formKey, form, onChange, onSave, onBack, saving, saved }) {
  const fields = toArray(form.fields)

  function setMeta(field, value) {
    onChange({ ...form, [field]: value })
  }

  function setField(idx, field, value) {
    const next = fields.map((f, i) => i === idx ? { ...f, [field]: value } : f)
    onChange({ ...form, fields: next })
  }

  function addField() {
    onChange({ ...form, fields: [...fields, { key: newKey(), label: 'Nuevo campo', type: 'text', required: false, active: true }] })
  }

  function removeField(idx) {
    onChange({ ...form, fields: fields.filter((_, i) => i !== idx) })
  }

  function moveField(idx, dir) {
    const next = [...fields]
    const swap = idx + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[idx], next[swap]] = [next[swap], next[idx]]
    onChange({ ...form, fields: next })
  }

  return (
    <>
      {/* Back button */}
      <button onClick={onBack} className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginBottom: 16 }}>
        ← Volver a formularios
      </button>

      {/* Settings card */}
      <div className="adm-card" style={{ marginBottom: 16 }}>
        <div className="adm-card-header">
          <span className="adm-card-title">Configuración general</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label className="adm-toggle" style={{ transform: 'scale(.85)' }}>
              <input type="checkbox" checked={!!form.active} onChange={e => setMeta('active', e.target.checked)} />
              <span className="adm-toggle-slider" />
            </label>
            <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{form.active ? 'Activo' : 'Desactivado'}</span>
          </div>
        </div>
        <div className="adm-card-body adm-form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="adm-field">
              <label className="adm-label">Nombre del formulario</label>
              <input className="adm-input" value={form.label || ''} onChange={e => setMeta('label', e.target.value)} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Asunto del correo de notificación</label>
              <input className="adm-input" value={form.subject || ''} onChange={e => setMeta('subject', e.target.value)} />
            </div>
            <div className="adm-field">
              <label className="adm-label">Email destinatario</label>
              <input className="adm-input" type="email" value={form.recipientEmail || ''} onChange={e => setMeta('recipientEmail', e.target.value)} placeholder="contacto@mpc.mx" />
            </div>
            <div className="adm-field">
              <label className="adm-label">CC (copia a)</label>
              <input className="adm-input" type="email" value={form.ccEmail || ''} onChange={e => setMeta('ccEmail', e.target.value)} placeholder="ventas@mpc.mx" />
            </div>
            <div className="adm-field" style={{ gridColumn: '1 / -1' }}>
              <label className="adm-label">Mensaje de confirmación al usuario</label>
              <textarea className="adm-input adm-textarea" rows={2} value={form.successMessage || ''} onChange={e => setMeta('successMessage', e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      {/* Fields card */}
      <div className="adm-card">
        <div className="adm-card-header">
          <span className="adm-card-title">Campos del formulario</span>
          <button type="button" onClick={addField} className="adm-btn adm-btn-secondary adm-btn-sm">
            + Agregar campo
          </button>
        </div>
        <div className="adm-card-body">

          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 140px 70px 70px 50px 32px',
            gap: 8, padding: '6px 10px',
            fontSize: 11, fontWeight: 600, color: 'var(--adm-muted)',
            textTransform: 'uppercase', letterSpacing: '.04em',
          }}>
            <span>Etiqueta</span>
            <span>Tipo</span>
            <span style={{ textAlign: 'center' }}>Req.</span>
            <span style={{ textAlign: 'center' }}>Activo</span>
            <span style={{ textAlign: 'center' }}>Orden</span>
            <span></span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {fields.length === 0 && (
              <div style={{ padding: '24px 10px', textAlign: 'center', color: 'var(--adm-muted)', fontSize: 13 }}>
                Sin campos. Haz clic en "Agregar campo" para comenzar.
              </div>
            )}
            {fields.map((f, i) => (
              <div key={f.key || i} style={{
                display: 'grid', gridTemplateColumns: '1fr 140px 70px 70px 50px 32px',
                gap: 8, alignItems: 'center',
                padding: '8px 10px',
                background: f.active ? 'var(--adm-surface)' : 'transparent',
                border: '1px solid var(--adm-border)', borderRadius: 8,
                opacity: f.active ? 1 : 0.55,
              }}>
                <input
                  className="adm-input"
                  style={{ fontSize: 13, padding: '6px 10px' }}
                  value={f.label}
                  onChange={e => setField(i, 'label', e.target.value)}
                  placeholder="Etiqueta"
                />
                <select
                  className="adm-input"
                  style={{ fontSize: 13, padding: '6px 8px' }}
                  value={f.type || 'text'}
                  onChange={e => setField(i, 'type', e.target.value)}
                >
                  {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <div style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={!!f.required} onChange={e => setField(i, 'required', e.target.checked)} style={{ accentColor: 'var(--adm-primary)', width: 15, height: 15 }} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <input type="checkbox" checked={!!f.active} onChange={e => setField(i, 'active', e.target.checked)} style={{ accentColor: 'var(--adm-primary)', width: 15, height: 15 }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <button type="button" onClick={() => moveField(i, -1)} disabled={i === 0}
                    style={{ border: 'none', background: 'none', cursor: i === 0 ? 'default' : 'pointer', opacity: i === 0 ? .25 : .7, fontSize: 11, padding: '2px 6px', lineHeight: 1, color: 'var(--adm-text)' }}>▲</button>
                  <button type="button" onClick={() => moveField(i, 1)} disabled={i === fields.length - 1}
                    style={{ border: 'none', background: 'none', cursor: i === fields.length - 1 ? 'default' : 'pointer', opacity: i === fields.length - 1 ? .25 : .7, fontSize: 11, padding: '2px 6px', lineHeight: 1, color: 'var(--adm-text)' }}>▼</button>
                </div>
                <button type="button" onClick={() => removeField(i)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 18, padding: 0, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Eliminar campo"
                >×</button>
                {['text', 'email', 'tel', 'url', 'textarea'].includes(f.type || 'text') && (
                  <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--adm-muted)', flex: 'none' }}>Texto de ejemplo</span>
                    <input className="adm-input" style={{ fontSize: 13, padding: '5px 10px' }} value={f.placeholder || ''} placeholder="Se muestra dentro del campo vacío (opcional)" onChange={e => setField(i, 'placeholder', e.target.value)} />
                  </div>
                )}
                {['select', 'choice', 'multichoice'].includes(f.type) && (
                  <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--adm-muted)' }}>Opciones (una por línea){f.type !== 'select' ? ' · en el sitio se muestran como tarjetas con ícono, una pregunta por paso' : ''}</span>
                    <textarea className="adm-input adm-textarea" rows={3} style={{ fontSize: 13 }}
                      value={(f.options || []).join('\n')}
                      onChange={e => setField(i, 'options', e.target.value.split('\n'))}
                      onBlur={e => setField(i, 'options', e.target.value.split('\n').map(o => o.trim()).filter(Boolean))} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16, gap: 10 }}>
            <button type="button" onClick={onBack} className="adm-btn adm-btn-secondary adm-btn-sm">
              Cancelar
            </button>
            <button
              type="button"
              className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'} adm-btn-sm`}
              onClick={onSave}
              disabled={saving}
            >
              {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ── ROOT PAGE ──────────────────────────────────────────────
export default function FormsPage() {
  const [data, setData]       = useState({})
  const [editing, setEditing] = useState(null)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => {
    fetch(`${B}/api/admin/forms`).then(r => r.json()).then(setData)
  }, [])

  function updateForm(formKey, form) {
    setData(prev => ({ ...prev, [formKey]: form }))
  }

  async function saveForm(formKey) {
    setSaving(true)
    await fetch(`${B}/api/admin/forms`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formKey, ...data[formKey] }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const title = editing ? (data[editing]?.label || editing) : 'Formularios'
  const subtitle = editing ? 'Edita campos y configuración' : `${Object.keys(data).length} formularios configurados`

  return (
    <AdminShell title="Formularios">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">{title}</div>
          <div className="adm-page-subtitle">{subtitle}</div>
        </div>
      </div>

      {!editing ? (
        <FormsList data={data} onEdit={key => { setEditing(key); setSaved(false) }} />
      ) : (
        <FormEditor
          formKey={editing}
          form={data[editing] || {}}
          onChange={form => updateForm(editing, form)}
          onSave={() => saveForm(editing)}
          onBack={() => setEditing(null)}
          saving={saving}
          saved={saved}
        />
      )}
    </AdminShell>
  )
}
