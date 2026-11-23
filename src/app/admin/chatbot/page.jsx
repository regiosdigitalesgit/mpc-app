'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''

const FUNNEL_LABELS = {
  prospecto: { name: 'Prospectos', color: '#3b82f6', desc: 'Leads interesados en productos o servicios' },
  soporte:   { name: 'Soporte',    color: '#10b981', desc: 'Clientes que necesitan ayuda' },
}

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

function StepEditor({ step, index, total, onChange, onRemove, onMove }) {
  const isOptionStep = !step.field
  const [collapsed, setCollapsed] = useState(false)

  function updateOption(i, field, val) {
    const opts = (step.options || []).map((o, idx) => idx === i ? { ...o, [field]: val } : o)
    onChange({ ...step, options: opts })
  }
  function addOption() {
    onChange({ ...step, options: [...(step.options || []), { label: '', value: '' }] })
  }
  function removeOption(i) {
    onChange({ ...step, options: (step.options || []).filter((_, idx) => idx !== i) })
  }
  function toggleType() {
    if (isOptionStep) {
      onChange({ ...step, field: 'name', placeholder: 'Escribe aquí…', options: undefined, dataKey: undefined })
    } else {
      onChange({ ...step, field: null, placeholder: undefined, inputType: undefined, options: [{ label: '', value: '' }], dataKey: 'valor' })
    }
  }

  return (
    <div style={{
      border: '1px solid var(--adm-border)', borderRadius: 10,
      background: 'var(--adm-surface)', overflow: 'hidden', marginBottom: 8
    }}>
      <div
        onClick={() => setCollapsed(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', cursor: 'pointer',
          background: 'var(--adm-surface-2, var(--adm-surface))',
          borderBottom: collapsed ? 'none' : '1px solid var(--adm-border)',
        }}
      >
        <div style={{
          width: 22, height: 22, borderRadius: 6,
          background: isOptionStep ? 'rgba(59,130,246,.15)' : 'rgba(16,185,129,.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 700,
          color: isOptionStep ? '#3b82f6' : '#10b981',
          flexShrink: 0,
        }}>{index + 1}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--adm-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {step.question || '(sin pregunta)'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
            {isOptionStep ? `Selección · ${(step.options || []).length} opciones` : `Texto · campo: ${step.field}`}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
          <button onClick={() => onMove(-1)} disabled={index === 0}
            style={{ border: 'none', background: 'none', cursor: index === 0 ? 'default' : 'pointer', opacity: index === 0 ? .3 : .6, fontSize: 11, padding: '3px 6px', color: 'var(--adm-text)' }}>▲</button>
          <button onClick={() => onMove(1)} disabled={index === total - 1}
            style={{ border: 'none', background: 'none', cursor: index === total - 1 ? 'default' : 'pointer', opacity: index === total - 1 ? .3 : .6, fontSize: 11, padding: '3px 6px', color: 'var(--adm-text)' }}>▼</button>
          <button onClick={onRemove}
            style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 16, padding: '3px 6px' }}>×</button>
        </div>
        <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginLeft: 2 }}>{collapsed ? '▸' : '▾'}</span>
      </div>

      {!collapsed && (
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Pregunta / mensaje del bot">
            <textarea className="adm-input adm-textarea" rows={2} value={step.question || ''} onChange={e => onChange({ ...step, question: e.target.value })} placeholder="¿Cuál es tu pregunta?" />
          </Field>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Tipo de paso:</span>
            <button
              type="button" onClick={toggleType}
              style={{
                padding: '4px 12px', borderRadius: 6, border: '1px solid var(--adm-border)',
                background: isOptionStep ? 'rgba(59,130,246,.1)' : 'rgba(16,185,129,.1)',
                color: isOptionStep ? '#3b82f6' : '#10b981',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
            >
              {isOptionStep ? '▤ Selección de opciones' : '✎ Campo de texto libre'}
            </button>
            <span style={{ fontSize: 11, color: 'var(--adm-muted)' }}>(click para cambiar)</span>
          </div>

          {isOptionStep ? (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--adm-muted)', marginBottom: 8 }}>
                Clave de datos &nbsp;
                <input className="adm-input" style={{ display: 'inline-block', width: 120, fontSize: 12 }}
                  value={step.dataKey || ''} onChange={e => onChange({ ...step, dataKey: e.target.value })} placeholder="ej: solution" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(step.options || []).map((opt, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 28px', gap: 6, alignItems: 'center' }}>
                    <input className="adm-input" style={{ fontSize: 12 }} value={opt.label || ''} onChange={e => updateOption(i, 'label', e.target.value)} placeholder="Texto de la opción" />
                    <input className="adm-input" style={{ fontSize: 12 }} value={opt.value || ''} onChange={e => updateOption(i, 'value', e.target.value)} placeholder="Valor guardado" />
                    <button type="button" onClick={() => removeOption(i)} style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: 16, cursor: 'pointer', padding: 0, lineHeight: 1 }}>×</button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addOption} className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginTop: 8 }}>+ Agregar opción</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <Field label="Campo (field)">
                <input className="adm-input" style={{ fontSize: 12 }} value={step.field || ''} onChange={e => onChange({ ...step, field: e.target.value })} placeholder="ej: name, email" />
              </Field>
              <Field label="Placeholder">
                <input className="adm-input" style={{ fontSize: 12 }} value={step.placeholder || ''} onChange={e => onChange({ ...step, placeholder: e.target.value })} placeholder="Texto de ayuda" />
              </Field>
              <Field label="Tipo de input">
                <select className="adm-input" style={{ fontSize: 12 }} value={step.inputType || 'text'} onChange={e => onChange({ ...step, inputType: e.target.value })}>
                  <option value="text">Texto</option>
                  <option value="email">Email</option>
                  <option value="tel">Teléfono</option>
                </select>
              </Field>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FunnelEditor({ funnelKey, funnel, onChange }) {
  const meta = FUNNEL_LABELS[funnelKey] || {}

  function setField(field, val) { onChange({ ...funnel, [field]: val }) }

  function updateStep(i, step) {
    const steps = (funnel.steps || []).map((s, idx) => idx === i ? step : s)
    setField('steps', steps)
  }
  function removeStep(i) { setField('steps', (funnel.steps || []).filter((_, idx) => idx !== i)) }
  function moveStep(i, dir) {
    const steps = [...(funnel.steps || [])]
    const j = i + dir
    if (j < 0 || j >= steps.length) return
    ;[steps[i], steps[j]] = [steps[j], steps[i]]
    setField('steps', steps)
  }
  function addStep() {
    const newStep = { id: `step_${Date.now()}`, question: '', field: null, dataKey: 'valor', options: [{ label: '', value: '' }] }
    setField('steps', [...(funnel.steps || []), newStep])
  }

  function updateSuccessOption(i, field, val) {
    const opts = (funnel.successOptions || []).map((o, idx) => idx === i ? { ...o, [field]: val } : o)
    setField('successOptions', opts)
  }
  function removeSuccessOption(i) { setField('successOptions', (funnel.successOptions || []).filter((_, idx) => idx !== i)) }
  function addSuccessOption() { setField('successOptions', [...(funnel.successOptions || []), { label: '', action: 'close' }]) }

  return (
    <div style={{ padding: '0 0 8px' }}>
      {/* Pasos */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 10 }}>
          Pasos del flujo ({(funnel.steps || []).length})
        </div>
        {(funnel.steps || []).map((step, i) => (
          <StepEditor
            key={step.id || i}
            step={step}
            index={i}
            total={(funnel.steps || []).length}
            onChange={s => updateStep(i, s)}
            onRemove={() => removeStep(i)}
            onMove={dir => moveStep(i, dir)}
          />
        ))}
        <button type="button" onClick={addStep} className="adm-btn adm-btn-secondary adm-btn-sm">
          + Agregar paso
        </button>
      </div>

      {/* Mensaje de éxito */}
      <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 10 }}>
          Mensaje de confirmación
        </div>
        <Field label="Texto que ve el usuario al completar el flujo" hint="Usa {name}, {solution}, {area} etc. para personalizar">
          <textarea className="adm-input adm-textarea" rows={2} value={funnel.successMessage || ''} onChange={e => setField('successMessage', e.target.value)} />
        </Field>
      </div>

      {/* Opciones de éxito */}
      <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 10 }}>
          Botones después de completar
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
          {(funnel.successOptions || []).map((opt, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 28px', gap: 6, alignItems: 'center' }}>
              <input className="adm-input" style={{ fontSize: 12 }} value={opt.label || ''} onChange={e => updateSuccessOption(i, 'label', e.target.value)} placeholder="Texto del botón" />
              <input className="adm-input" style={{ fontSize: 12 }} value={opt.action || ''} onChange={e => updateSuccessOption(i, 'action', e.target.value)} placeholder="close | link:/ruta/" />
              <button type="button" onClick={() => removeSuccessOption(i)} style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: 16, cursor: 'pointer', padding: 0, lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addSuccessOption} className="adm-btn adm-btn-secondary adm-btn-sm">+ Agregar botón</button>
        <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 6 }}>
          Acciones: <code>close</code> cierra el chat · <code>link:/ruta/</code> lleva a esa página (ej: <code>link:/contacto/</code>)
        </div>
      </div>

      {/* Note template */}
      <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 16 }}>
        <Field label="Plantilla del mensaje en Contactos" hint="Texto que aparece en el panel de Contactos para leads de este funnel. Usa {campo} para datos captados.">
          <input className="adm-input" style={{ fontSize: 12 }} value={funnel.noteTemplate || ''} onChange={e => setField('noteTemplate', e.target.value)} />
        </Field>
        <Field label="Tipo de formulario (formType)" hint="Los mensajes del chatbot llegan a la bandeja de Contactos">
          <select className="adm-input" style={{ fontSize: 12 }} value={funnel.formType || 'contacto'} onChange={e => setField('formType', e.target.value)}>
            <option value="contacto">contacto</option>
          </select>
        </Field>
      </div>
    </div>
  )
}

export default function ChatbotPage() {
  const [config, setConfig] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState('welcome')

  useEffect(() => {
    fetch(`${B}/api/admin/chatbot`).then(r => r.json()).then(setConfig)
  }, [])

  function setWelcome(field, val) { setConfig(c => ({ ...c, welcome: { ...c.welcome, [field]: val } })) }
  function updateWelcomeOption(i, field, val) {
    const opts = (config.welcome?.options || []).map((o, idx) => idx === i ? { ...o, [field]: val } : o)
    setWelcome('options', opts)
  }
  function updateFunnel(key, data) { setConfig(c => ({ ...c, funnels: { ...c.funnels, [key]: data } })) }

  async function save() {
    setSaving(true)
    await fetch(`${B}/api/admin/chatbot`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!config) return <AdminShell title="Chatbot"><div className="adm-empty">Cargando…</div></AdminShell>

  const tabs = [
    { id: 'welcome', label: 'Bienvenida' },
    { id: 'prospecto', label: 'Prospecto', color: FUNNEL_LABELS.prospecto.color },
    { id: 'soporte',   label: 'Soporte',   color: FUNNEL_LABELS.soporte.color },
  ]

  return (
    <AdminShell title="Chatbot">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Configurar chatbot</div>
          <div className="adm-page-subtitle">Flujos de conversación, preguntas y mensajes de confirmación</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.enabled !== false}
              onChange={e => setConfig(c => ({ ...c, enabled: e.target.checked }))}
              style={{ width: 15, height: 15 }}
            />
            <span style={{ color: config.enabled !== false ? 'var(--adm-text)' : 'var(--adm-muted)', fontWeight: 500 }}>
              {config.enabled !== false ? 'Chatbot activo' : 'Chatbot desactivado'}
            </span>
          </label>
          <button className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'}`} onClick={save} disabled={saving}>
            {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '1px solid var(--adm-border)', paddingBottom: 0 }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 13, fontWeight: activeTab === tab.id ? 700 : 400,
              color: activeTab === tab.id ? (tab.color || 'var(--adm-primary)') : 'var(--adm-muted)',
              borderBottom: activeTab === tab.id ? `2px solid ${tab.color || 'var(--adm-primary)'}` : '2px solid transparent',
              marginBottom: -1, borderRadius: '4px 4px 0 0',
              transition: 'all 0.15s',
            }}
          >
            {tab.id !== 'welcome' && (
              <span style={{
                display: 'inline-block', width: 7, height: 7, borderRadius: '50%',
                background: tab.color, marginRight: 6, verticalAlign: 'middle',
                opacity: activeTab === tab.id ? 1 : 0.4,
              }} />
            )}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Bienvenida */}
      {activeTab === 'welcome' && (
        <Section title="Pantalla de bienvenida" subtitle="El primer mensaje y las opciones del menú principal">
          <Field label="Mensaje de bienvenida" hint="El primer texto que ve el usuario al abrir el chat">
            <textarea className="adm-input adm-textarea" rows={2} value={config.welcome?.greeting || ''} onChange={e => setWelcome('greeting', e.target.value)} />
          </Field>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginTop: 12, marginBottom: 8 }}>
            Opciones del menú principal
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(config.welcome?.options || []).map((opt, i) => {
              const meta = FUNNEL_LABELS[opt.funnel] || {}
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', border: '1px solid var(--adm-border)', borderRadius: 8, background: 'var(--adm-surface)',
                }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: meta.color || 'var(--adm-muted)', width: 70, flexShrink: 0 }}>
                    {meta.name || opt.funnel}
                  </span>
                  <input className="adm-input" style={{ fontSize: 13, flex: 1 }} value={opt.label || ''} onChange={e => updateWelcomeOption(i, 'label', e.target.value)} placeholder="Texto de la opción" />
                  <select className="adm-input" style={{ fontSize: 12, width: 120 }} value={opt.funnel || ''} onChange={e => updateWelcomeOption(i, 'funnel', e.target.value)}>
                    <option value="prospecto">Prospecto</option>
                    <option value="soporte">Soporte</option>
                  </select>
                </div>
              )
            })}
          </div>
          <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 8 }}>
            Cada opción dispara un flujo específico (prospecto o soporte).
          </div>
        </Section>
      )}

      {/* Tab: Funnels */}
      {activeTab !== 'welcome' && config.funnels?.[activeTab] && (
        <div className="adm-card">
          <div className="adm-card-header">
            <div>
              <span className="adm-card-title">Flujo · {FUNNEL_LABELS[activeTab]?.name}</span>
              <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 2 }}>{FUNNEL_LABELS[activeTab]?.desc}</div>
            </div>
          </div>
          <div className="adm-card-body">
            <FunnelEditor
              funnelKey={activeTab}
              funnel={config.funnels[activeTab]}
              onChange={f => updateFunnel(activeTab, f)}
            />
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <button className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'}`} onClick={save} disabled={saving}>
          {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar todos los cambios'}
        </button>
      </div>
    </AdminShell>
  )
}
