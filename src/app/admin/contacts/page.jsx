'use client'
import { useEffect, useMemo, useState } from 'react'
import AdminShell from '../AdminShell'
import { MX_STATES } from '@/lib/mx-states'

// Íconos de Lucide para las acciones rápidas de la ficha
const Ic = ({ d }) => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
const IC_WA = '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'
const IC_PHONE = '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'
const IC_MAIL = '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'
const IC_PEN = '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>'
const btnIc = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }

const B = ''

// ── Origen del prospecto: de qué formulario (o del chatbot) llegó ──
const ORIGINS = {
  contacto:              { label: 'Cotizar',               cls: 'adm-badge-green' },
  'cotizacion-producto': { label: 'Cotización de producto', cls: 'adm-badge-green' },
  inscripcion:           { label: 'Inscripción a curso',   cls: 'adm-badge-blue' },
  descarga:              { label: 'Descarga',              cls: 'adm-badge-gray' },
  chatbot:               { label: 'Chatbot',               cls: 'adm-badge-gray' },
  manual:                { label: 'Captura manual',        cls: 'adm-badge-purple' },
  postulacion:           { label: 'Postulación a vacante', cls: 'adm-badge-purple' },
  cv:                    { label: 'Envío de CV',           cls: 'adm-badge-purple' },
}
// Candidatos (RH): postulaciones y CV. Se ven en su propia pestaña, con sus propias etapas.
const CANDIDATE_FORMS = ['postulacion', 'cv']
const isCand = (c) => CANDIDATE_FORMS.includes(c?.formType)

const originOf = (c) => (c.source === 'chatbot' ? 'chatbot' : c.formType)
const originInfo = (c) => ORIGINS[originOf(c)] || { label: c.formType || 'Otro', cls: 'adm-badge-gray' }

// Datos extra que llegan de los formularios (cotizador, demo, contacto, chatbot)
const EXTRA_LABELS = {
  source: 'Desde', canal: 'Cómo llegó', perfil: 'Rol en la planta', industria: 'Industria', interes: 'Necesidad', situacion: 'Situación actual',
  puesto: 'Puesto', curso: 'Curso', producto: 'Producto', cantidad: 'Cantidad de piezas', aplicacion: 'Equipo donde se instalará', montaje: 'Tipo de montaje',
  ambiente: 'Condiciones del área', cableado: 'Cables y accesorios', plazo: 'Lo necesita para', area: 'Área de interés',
  whatsapp: 'WhatsApp', linkedin: 'LinkedIn', cv: 'CV', pais: 'País', estado: 'Estado', ciudad: 'Ciudad', page: 'Página de origen',
}

const QUALITY = { Alta: ['#15803d', '#dcfce7'], Media: ['#b45309', '#fef3c7'], Baja: ['#64748b', '#f1f5f9'] }
function QualityBadge({ value }) {
  if (!QUALITY[value]) return null
  const [color, bg] = QUALITY[value]
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: bg, color, marginLeft: 6 }}>Lead {value.toLowerCase()}</span>
}

// ── Embudo de ventas ──
const STATUS_OPTIONS = [
  { value: 'nuevo',      label: 'Nuevo',             color: '#6366f1', bg: '#eef2ff' },
  { value: 'contactado', label: 'Contactado',        color: '#0ea5e9', bg: '#e0f2fe' },
  { value: 'calificado', label: 'Calificado',        color: '#8b5cf6', bg: '#f3e8ff' },
  { value: 'demo',       label: 'Diagnóstico agendado', color: '#f59e0b', bg: '#fffbeb' },
  { value: 'propuesta',  label: 'Propuesta enviada', color: '#ea580c', bg: '#fff7ed' },
  { value: 'ganado',     label: 'Ganado',            color: '#16a34a', bg: '#f0fdf4' },
  { value: 'descartado', label: 'Perdido',           color: '#94a3b8', bg: '#f1f5f9' },
]
const OPEN = ['nuevo', 'contactado', 'calificado', 'demo', 'propuesta']
const CAND_LABELS = { nuevo: 'Nuevo', contactado: 'Contactado', calificado: 'En revisión', demo: 'Entrevista', propuesta: 'Oferta enviada', ganado: 'Contratado', descartado: 'Descartado' }
const statusList = (cand) => (cand ? STATUS_OPTIONS.map(o => ({ ...o, label: CAND_LABELS[o.value] })) : STATUS_OPTIONS)
function statusInfo(s, cand) { const l = statusList(cand); return l.find(o => o.value === (s || 'nuevo')) || l[0] }

const interestOf = (c) => c.interes || c.curso || c.producto || c.area || c.source || ''
// Sugerencias para el campo «Interés» (se puede escribir otro)
const INTERESTS = ['Póliza de monitoreo de condición', 'Análisis avanzado de vibración', 'Análisis de circuitos de motores eléctricos', 'Termografía infrarroja', 'Plataforma ORIOS', 'Curso Categoría I', 'Curso Categoría II', 'Curso Categoría III', 'Capacitación para grupo empresarial', 'Sensores y acelerómetros', 'Equipo de medición']
const INDUSTRIES = ['Acerera', 'Cementera', 'Papelera', 'Minera', 'Automotriz', 'Alimentos', 'Química', 'Energía', 'Otra']
const InterestList = () => <><datalist id="crm-interests">{INTERESTS.map(i => <option key={i} value={i} />)}</datalist><datalist id="crm-industries">{INDUSTRIES.map(i => <option key={i} value={i} />)}</datalist></>
const today = () => new Date().toISOString().slice(0, 10)
const isDue = (c) => c.followUp && c.followUp <= today() && OPEN.includes(c.status || 'nuevo')
const money = (v) => (v ? `$${Number(v).toLocaleString('es-MX', { maximumFractionDigits: 0 })}` : '')
const waLink = (phone) => {
  const d = String(phone || '').replace(/\D/g, '')
  return d ? `https://wa.me/${d.length === 10 ? '52' + d : d}` : ''
}

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}
function fmtDay(ymd) {
  if (!ymd) return ''
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
}

function exportCSV(contacts) {
  const fields = ['nombre', 'email', 'empresa', 'telefono', 'ubicacion', 'origen', 'estatus del prospecto', 'interes', 'industria', 'valor estimado', 'proximo seguimiento', 'fecha', 'mensaje', 'notas', 'calidad', 'curso', 'producto', 'cv', 'linkedin', 'pagina']
  const rows = contacts.map(c => [
    c.name || '', c.email || '', c.company || '', c.phone || '', c.ubicacion || '',
    originInfo(c).label, statusInfo(c.status, isCand(c)).label, interestOf(c), c.industria || '',
    c.value || '', c.followUp || '', fmtDate(c.createdAt),
    (c.message || '').replace(/\n/g, ' '), (c.notes || '').replace(/\n/g, ' '),
    c.calidad || '', c.curso || '', c.producto || '', c.cv || '', c.linkedin || '', c.page || '',
  ])
  const csv = [fields, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `prospectos-${today()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

async function patch(id, body) {
  const res = await fetch(`${B}/api/admin/contacts/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return res.ok ? res.json() : null
}

const SMALL_LABEL = { fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }

// ── Historial ──
function activityText(a) {
  if (a.type === 'created') return 'Llegó el prospecto'
  if (a.type === 'manual') return `Dado de alta en el panel${a.to ? ` · ${a.to}` : ''}`
  if (a.type === 'status') return `Estatus: ${statusInfo(a.from).label} → ${statusInfo(a.to).label}`
  if (a.type === 'data') return `Actualizó sus datos: ${a.to}`
  if (a.type === 'notes') return 'Actualizó las notas'
  if (a.type === 'followUp') return a.to ? `Próximo seguimiento: ${fmtDay(a.to)}` : 'Quitó el seguimiento'
  if (a.type === 'value') return a.to ? `Valor estimado: ${money(a.to)}` : 'Quitó el valor estimado'
  if (a.type === 'quote') return `Cotización ${a.to} creada`
  if (a.type === 'quoteStatus') return `Cotización ${a.from}: ${a.to}`
  if (a.type === 'quoteSent') return `Cotización ${a.from} enviada a ${a.to}`
  return a.type
}

// ── Ficha del prospecto ──
function ContactDrawer({ contact, onClose, onUpdate, onDelete }) {
  const [notes, setNotes] = useState(contact.notes || '')
  const [followUp, setFollowUp] = useState(contact.followUp || '')
  const [value, setValue] = useState(contact.value || '')
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState(null)       // datos en edición
  const [editErr, setEditErr] = useState('')

  // Si el interés sólo se mostró (venía del formulario como producto o solución) no se cuenta como cambio
  const dataToSave = () => (!contact.interes && edit.interes === interestOf(contact) ? { ...edit, interes: undefined } : edit)
  async function saveData(e) {
    e.preventDefault(); setEditErr(''); setSaving(true)
    const res = await fetch(`${B}/api/admin/contacts/${contact.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: dataToSave() }) })
    const d = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) { setEditErr(d.error || 'No se pudo guardar'); return }
    onUpdate(d); setEdit(null)
  }

  async function save(body) {
    setSaving(true)
    const updated = await patch(contact.id, body)
    if (updated) onUpdate(updated)
    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm('¿Eliminar este prospecto permanentemente?')) return
    await fetch(`${B}/api/admin/contacts/${contact.id}`, { method: 'DELETE' })
    onDelete(contact.id)
    onClose()
  }

  const status = contact.status || 'nuevo'
  const extra = Object.keys(EXTRA_LABELS).filter(k => contact[k] && !(k === 'source' && /^(formulario|chatbot|manual)$/.test(contact[k])))
  const wa = waLink(contact.phone)
  const activity = [...(contact.activity || [{ at: contact.createdAt, type: 'created' }])].reverse()

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.35)', zIndex: 9998, backdropFilter: 'blur(2px)' }} />
      <div role="dialog" aria-label={`Prospecto ${contact.name}`} style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(500px, 100vw)', zIndex: 9999,
        background: '#fff', boxShadow: '-4px 0 40px rgba(0,0,0,.12)', display: 'flex', flexDirection: 'column', overflowY: 'auto',
      }}>
        {/* Encabezado */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a' }}>{contact.name}<QualityBadge value={contact.calidad} /></div>
              <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                {contact.company ? `${contact.company} · ` : ''}{originInfo(contact).label} · {fmtDate(contact.createdAt)}
              </div>
            </div>
            <button onClick={onClose} aria-label="Cerrar" style={{ border: 'none', background: '#f1f5f9', borderRadius: 8, cursor: 'pointer', width: 34, height: 34, color: '#64748b', fontSize: 20, flexShrink: 0 }}>×</button>
          </div>
          <div style={{ ...SMALL_LABEL, marginTop: 14, marginBottom: 0 }}>{isCand(contact) ? 'Estatus del candidato' : 'Estatus del prospecto'}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            {statusList(isCand(contact)).map(opt => (
              <button key={opt.value} onClick={() => save({ status: opt.value })} style={{
                border: `1.5px solid ${status === opt.value ? opt.color : '#e2e8f0'}`, background: status === opt.value ? opt.bg : '#fff',
                color: status === opt.value ? opt.color : '#64748b', borderRadius: 20, padding: '5px 12px', fontSize: 12,
                fontWeight: status === opt.value ? 600 : 400, cursor: 'pointer',
              }}>{opt.label}</button>
            ))}
            {saving && <span style={{ fontSize: 11, color: '#94a3b8', alignSelf: 'center', marginLeft: 4 }}>Guardando…</span>}
          </div>
        </div>

        <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Acciones rápidas */}
          <div style={{ display: 'flex', gap: 8 }}>
            {wa && <a href={wa} target="_blank" rel="noopener" className="adm-btn adm-btn-primary adm-btn-sm" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', background: '#16a34a', borderColor: '#16a34a', ...btnIc }}><Ic d={IC_WA} />WhatsApp</a>}
            {contact.phone && <a href={`tel:${contact.phone}`} className="adm-btn adm-btn-secondary adm-btn-sm" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', ...btnIc }}><Ic d={IC_PHONE} />Llamar</a>}
            {contact.email && <a href={`mailto:${contact.email}`} className="adm-btn adm-btn-secondary adm-btn-sm" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', ...btnIc }}><Ic d={IC_MAIL} />Correo</a>}
          </div>
          {!isCand(contact) && <a href={`/admin/quotes/new/?contact=${encodeURIComponent(contact.id)}`} className="adm-btn adm-btn-primary adm-btn-sm" style={{ textAlign: 'center', textDecoration: 'none', justifyContent: 'center' }}>Crear cotización</a>}

          {/* Seguimiento */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label>
              <div style={SMALL_LABEL}>Próximo seguimiento</div>
              <input type="date" className="adm-input" value={followUp} onChange={e => { setFollowUp(e.target.value); save({ followUp: e.target.value }) }} />
              {isDue({ ...contact, followUp }) && <div style={{ fontSize: 11, color: '#dc2626', marginTop: 4, fontWeight: 600 }}>Seguimiento pendiente</div>}
            </label>
            <label>
              <div style={SMALL_LABEL}>Valor estimado (MXN)</div>
              <input inputMode="decimal" className="adm-input" placeholder="Ej. 12000" value={value}
                onChange={e => setValue(e.target.value.replace(/[^\d.]/g, ''))}
                onBlur={() => { if (value !== (contact.value || '')) save({ value }) }} />
            </label>
          </div>

          {/* Datos (editables: los formularios no siempre traen todo, como la ubicación) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <div style={{ ...SMALL_LABEL, marginBottom: 0 }}>Datos del prospecto</div>
              {!edit && <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={btnIc} onClick={() => { setEditErr(''); setEdit({ name: contact.name || '', company: contact.company || '', email: contact.email || '', phone: contact.phone || '', industria: contact.industria || '', ubicacion: contact.ubicacion || '', interes: interestOf(contact) }) }}><Ic d={IC_PEN} />Editar datos</button>}
            </div>
            {edit ? (
              <form onSubmit={saveData} style={{ background: '#f8fafc', borderRadius: 10, padding: '14px 16px', display: 'grid', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[['name', 'Nombre'], ['company', 'Empresa'], ['email', 'Correo'], ['phone', 'WhatsApp o teléfono']].map(([k, l]) => (
                    <label key={k}><div style={SMALL_LABEL}>{l}</div><input className="adm-input" type={k === 'email' ? 'email' : 'text'} required={k === 'name'} value={edit[k]} onChange={e => setEdit(v => ({ ...v, [k]: e.target.value }))} /></label>
                  ))}
                  <label><div style={SMALL_LABEL}>Ubicación (estado)</div>
                    <select className="adm-input" value={edit.ubicacion} onChange={e => setEdit(v => ({ ...v, ubicacion: e.target.value }))}><option value="">Sin dato</option>{MX_STATES.map(s => <option key={s}>{s}</option>)}</select></label>
                  <label><div style={SMALL_LABEL}>Industria</div><input className="adm-input" list="crm-industries" value={edit.industria} onChange={e => setEdit(v => ({ ...v, industria: e.target.value }))} placeholder="Ej. 6 a 20" /></label>
                </div>
                <label><div style={SMALL_LABEL}>Interés</div><input className="adm-input" list="crm-interests" value={edit.interes} onChange={e => setEdit(v => ({ ...v, interes: e.target.value }))} placeholder="Elige de la lista o escribe, ej. Póliza de monitoreo para 40 equipos" /><InterestList /></label>
                {editErr && <div className="qe-alert" role="alert">{editErr}</div>}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => setEdit(null)}>Cancelar</button>
                  <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm" disabled={saving}>{saving ? 'Guardando…' : 'Guardar datos'}</button>
                </div>
              </form>
            ) : (
              <div style={{ background: '#f8fafc', borderRadius: 10, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <InfoRow label="Ubicación" value={contact.ubicacion || 'Sin dato · agrégala con «Editar datos»'} />
                {contact.email && <InfoRow label="Correo" value={contact.email} href={`mailto:${contact.email}`} />}
                {contact.phone && <InfoRow label="Teléfono" value={contact.phone} href={`tel:${contact.phone}`} />}
                {contact.company && <InfoRow label="Empresa" value={contact.company} />}
                {extra.map(k => { const v = String(contact[k]); const link = /^(https?:|\/api\/)/.test(v); return <InfoRow key={k} label={EXTRA_LABELS[k]} value={k === 'cv' && link ? 'Ver CV (privado)' : v} href={link ? v : undefined} /> })}
              </div>
            )}
          </div>

          {contact.message && (
            <div>
              <div style={SMALL_LABEL}>{contact.source === 'manual' ? 'Notas de la captura' : 'Mensaje que envió el cliente'}</div>
              {contact.source !== 'manual' && <div style={{ fontSize: 11.5, color: '#94a3b8', margin: '-2px 0 6px' }}>Lo escribió el cliente en el formulario del sitio, por eso no se edita. Tus comentarios van en «Notas internas».</div>}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 14px', fontSize: 13, color: '#0f172a', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>{contact.message}</div>
            </div>
          )}

          {/* Notas */}
          <div>
            <div style={SMALL_LABEL}>Notas internas</div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4} className="adm-input"
              placeholder="Qué se habló, objeciones, próximos pasos… (solo visible en el panel)"
              style={{ resize: 'vertical', lineHeight: 1.6, fontFamily: 'inherit' }}
              onBlur={() => { if (notes !== (contact.notes || '')) save({ notes }) }} />
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Se guardan al salir del campo</div>
          </div>

          {/* Historial */}
          <div>
            <div style={SMALL_LABEL}>Historial</div>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10, borderLeft: '2px solid #e2e8f0', marginLeft: 6 }}>
              {activity.map((a, i) => (
                <li key={i} style={{ position: 'relative', paddingLeft: 16, fontSize: 13 }}>
                  <span style={{ position: 'absolute', left: -6, top: 4, width: 10, height: 10, borderRadius: '50%', background: i ? '#cbd5e1' : 'var(--adm-primary)' }} />
                  <div style={{ color: '#0f172a' }}>{activityText(a)}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{fmt(a.at)}</div>
                </li>
              ))}
            </ol>
          </div>

          <div style={{ fontSize: 12, color: '#94a3b8', borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
            <div>Recibido: {fmt(contact.createdAt)}</div>
            <div style={{ marginTop: 2 }}>ID: <code style={{ fontSize: 11 }}>{contact.id}</code></div>
          </div>
        </div>

        <div style={{ padding: '12px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', background: '#fff' }}>
          <button onClick={handleDelete} className="adm-btn adm-btn-danger adm-btn-sm">Eliminar prospecto</button>
        </div>
      </div>
    </>
  )
}

function InfoRow({ label, value, href }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13 }}>
      <span style={{ color: '#64748b', flexShrink: 0, minWidth: 130 }}>{label}</span>
      {href ? <a href={href} style={{ color: 'var(--adm-primary)', wordBreak: 'break-all' }}>{value}</a>
        : <span style={{ color: '#0f172a', wordBreak: 'break-word' }}>{value}</span>}
    </div>
  )
}

function StatusPill({ status, cand }) {
  const st = statusInfo(status, cand)
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: st.bg, color: st.color, whiteSpace: 'nowrap' }}>{st.label}</span>
}

function FollowChip({ c }) {
  if (!c.followUp) return <span style={{ color: 'var(--adm-muted)' }}>—</span>
  const due = isDue(c)
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: due ? '#fef2f2' : '#f1f5f9', color: due ? '#dc2626' : '#475569', whiteSpace: 'nowrap' }}>{due ? 'Vence ' : ''}{fmtDay(c.followUp)}</span>
}

// ── Tablero (arrastra la tarjeta a otra columna para cambiar su estado) ──
function Board({ items, onOpen, onMove, cand }) {
  const [over, setOver] = useState(null)
  return (
    <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(230px, 1fr)', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
      {statusList(cand).map(s => {
        const col = items.filter(c => (c.status || 'nuevo') === s.value)
        const total = col.reduce((t, c) => t + (Number(c.value) || 0), 0)
        return (
          <div key={s.value}
            onDragOver={e => { e.preventDefault(); setOver(s.value) }}
            onDragLeave={() => setOver(o => (o === s.value ? null : o))}
            onDrop={e => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) onMove(id, s.value) }}
            style={{ background: over === s.value ? s.bg : 'var(--adm-surface)', border: `1.5px ${over === s.value ? 'dashed' : 'solid'} ${over === s.value ? s.color : 'var(--adm-border)'}`, borderRadius: 14, padding: 10, minHeight: 320, transition: 'background .12s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 4px 10px' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
              <b style={{ fontSize: 13 }}>{s.label}</b>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--adm-muted)' }}>{col.length}</span>
            </div>
            {total > 0 && <div style={{ fontSize: 11, color: 'var(--adm-muted)', padding: '0 4px 8px' }}>{money(total)}</div>}
            <div style={{ display: 'grid', gap: 8 }}>
              {col.map(c => (
                <button key={c.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', c.id)} onClick={() => onOpen(c)}
                  style={{ textAlign: 'left', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', cursor: 'grab', boxShadow: '0 1px 2px rgba(0,0,0,.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {!c.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6366f1', flexShrink: 0 }} />}
                    <b style={{ fontSize: 13, color: '#0f172a' }}>{c.name}</b>
                  </div>
                  {c.company && <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{c.company}</div>}
                  {interestOf(c) && <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>{interestOf(c)}</div>}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                    <span className={`adm-badge ${originInfo(c).cls}`}>{originInfo(c).label}</span>
                    {c.followUp && <FollowChip c={c} />}
                    {c.value && <span style={{ fontSize: 11, fontWeight: 600, color: '#15803d' }}>{money(c.value)}</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Página ──
export default function ContactsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const [origin, setOrigin] = useState('all')
  const [status, setStatus] = useState('all')
  const [onlyDue, setOnlyDue] = useState(false)
  const [view, setView] = useState('table')
  const [drawer, setDrawer] = useState(null)
  const [kind, setKind] = useState('ventas')   // 'ventas' = prospectos de venta · 'rh' = candidatos

  useEffect(() => {
    try { const v = localStorage.getItem('mpc-crm-view'); if (v) setView(v) } catch {}
    fetch(`${B}/api/admin/contacts`).then(r => r.json()).then(d => {
      setItems(Array.isArray(d) ? d.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [])
      setLoading(false)
    })
  }, [])
  function changeView(v) { setView(v); try { localStorage.setItem('mpc-crm-view', v) } catch {} }

  const filtered = useMemo(() => {
    let list = items.filter(c => (kind === 'rh') === isCand(c))
    if (origin !== 'all') list = list.filter(c => originOf(c) === origin)
    if (status !== 'all' && view === 'table') list = list.filter(c => (c.status || 'nuevo') === status)
    if (onlyDue) list = list.filter(isDue)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c => [c.name, c.email, c.company, c.phone, c.message, c.notes, interestOf(c)].some(v => v?.toLowerCase().includes(q)))
    }
    return list
  }, [items, origin, status, onlyDue, search, view, kind])

  function handleUpdate(updated) {
    setItems(prev => prev.map(c => (c.id === updated.id ? updated : c)))
    setDrawer(d => (d && d.id === updated.id ? updated : d))
  }
  function handleDelete(id) { setItems(prev => prev.filter(c => c.id !== id)) }

  async function openContact(c) {
    if (!c.read) {
      await fetch(`${B}/api/admin/contacts/${c.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      setItems(prev => prev.map(x => (x.id === c.id ? { ...x, read: true } : x)))
    }
    setDrawer({ ...c, read: true })
  }

  async function move(id, newStatus) {
    const c = items.find(x => x.id === id)
    if (!c || (c.status || 'nuevo') === newStatus) return
    setItems(prev => prev.map(x => (x.id === id ? { ...x, status: newStatus } : x)))
    const updated = await patch(id, { status: newStatus })
    if (updated) handleUpdate(updated)
  }

  const scoped = items.filter(c => (kind === 'rh') === isCand(c))
  const unread = scoped.filter(c => !c.read).length
  const due = scoped.filter(isDue).length
  const open = scoped.filter(c => OPEN.includes(c.status || 'nuevo'))
  const pipeline = open.reduce((t, c) => t + (Number(c.value) || 0), 0)
  const won = scoped.filter(c => c.status === 'ganado')
  const byStatus = STATUS_OPTIONS.reduce((acc, s) => ({ ...acc, [s.value]: scoped.filter(c => (c.status || 'nuevo') === s.value).length }), {})
  const byOrigin = Object.keys(ORIGINS).reduce((acc, k) => ({ ...acc, [k]: scoped.filter(c => originOf(c) === k).length }), {})

  const kpi = (label, value, color, onClick, active) => (
    <button onClick={onClick} style={{ border: `1.5px solid ${active ? color : 'var(--adm-border)'}`, borderRadius: 12, padding: '12px 16px', background: 'var(--adm-surface)', cursor: onClick ? 'pointer' : 'default', textAlign: 'left' }}>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
    </button>
  )

  return (
    <AdminShell title="Prospectos">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Prospectos</div>
          <div className="adm-page-subtitle">{kind === 'rh' ? `${scoped.length} candidatos · ${unread} sin leer · postulaciones a vacantes y CV enviados desde Carreras` : `${scoped.length} prospectos · ${unread} sin leer · los formularios y el chatbot llegan aquí; los que consigas por fuera, dalos de alta con «Nuevo prospecto»`}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div role="tablist" aria-label="Tipo" style={{ display: 'flex', gap: 4, padding: 3, borderRadius: 10, background: 'var(--adm-border)' }}>
            {[['ventas', 'Prospectos'], ['rh', 'Candidatos']].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={kind === v} onClick={() => { setKind(v); setOrigin('all'); setStatus('all') }} className={`adm-btn adm-btn-sm ${kind === v ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{l} ({items.filter(c => (v === 'rh') === isCand(c)).length})</button>
            ))}
          </div>
          <div role="tablist" aria-label="Vista" style={{ display: 'flex', gap: 4, padding: 3, borderRadius: 10, background: 'var(--adm-border)' }}>
            {[['table', 'Tabla'], ['board', 'Tablero']].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => changeView(v)} className={`adm-btn adm-btn-sm ${view === v ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{l}</button>
            ))}
          </div>
          <button onClick={() => setNewOpen(true)} className="adm-btn adm-btn-primary adm-btn-sm">+ Nuevo prospecto</button>
          <button onClick={() => exportCSV(filtered)} className="adm-btn adm-btn-secondary adm-btn-sm">↓ Exportar CSV{filtered.length !== items.length ? ` (${filtered.length})` : ''}</button>
        </div>
      </div>

      {/* Resumen de ventas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 14 }}>
        {kpi('En proceso', open.length, '#6366f1')}
        {kpi('Seguimientos pendientes', due, due ? '#dc2626' : '#64748b', () => setOnlyDue(v => !v), onlyDue)}
        {kpi('Valor en proceso (MXN)', money(pipeline) || '$0', '#ea580c')}
        {kpi('Ganados', won.length, '#16a34a', () => { changeView('table'); setStatus(status === 'ganado' ? 'all' : 'ganado') }, status === 'ganado')}
      </div>

      {/* Embudo por estado (solo en tabla; en el tablero ya son columnas) */}
      {view === 'table' && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {statusList(kind === 'rh').map(s => (
            <button key={s.value} onClick={() => setStatus(status === s.value ? 'all' : s.value)} style={{
              border: `1.5px solid ${status === s.value ? s.color : 'var(--adm-border)'}`, background: status === s.value ? s.bg : 'var(--adm-surface)',
              borderRadius: 20, padding: '6px 14px', fontSize: 12.5, cursor: 'pointer', color: status === s.value ? s.color : '#475569', fontWeight: status === s.value ? 600 : 500,
            }}>{s.label} <b style={{ marginLeft: 4 }}>{byStatus[s.value] || 0}</b></button>
          ))}
        </div>
      )}

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, empresa, teléfono, interés o notas…" className="adm-input" style={{ paddingLeft: 36, fontSize: 13 }} />
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: .4 }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          {search && <button onClick={() => setSearch('')} aria-label="Limpiar búsqueda" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 18 }}>×</button>}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[['all', 'Todos los orígenes', scoped.length], ...Object.entries(ORIGINS).filter(([k]) => (kind === 'rh') === CANDIDATE_FORMS.includes(k)).map(([k, o]) => [k, o.label, byOrigin[k]])].map(([k, l, n]) => (
            <button key={k} onClick={() => setOrigin(k)} className={`adm-btn adm-btn-sm ${origin === k ? 'adm-btn-primary' : 'adm-btn-secondary'}`}>{l} ({n || 0})</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="adm-card" style={{ padding: 40, textAlign: 'center', color: 'var(--adm-muted)' }}>Cargando…</div>
      ) : view === 'board' ? (
        <Board items={filtered} onOpen={openContact} onMove={move} cand={kind === 'rh'} />
      ) : (
        <div className="adm-card">
          {filtered.length === 0 ? (
            <div className="adm-card-body"><div className="adm-empty">
              <div className="adm-empty-title">{search ? `Sin resultados para "${search}"` : 'Sin prospectos con estos filtros'}</div>
              {search && <div><button onClick={() => setSearch('')} className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginTop: 8 }}>Limpiar búsqueda</button></div>}
            </div></div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table crm-table">
                <thead><tr><th style={{ width: 8 }}></th><th>Prospecto</th><th>Estatus</th><th>Origen</th><th>Interés</th><th>Seguimiento</th><th>Valor</th><th>Fecha</th></tr></thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id} onClick={() => openContact(c)} style={{ cursor: 'pointer', background: !c.read ? 'rgba(99,102,241,.04)' : undefined }}>
                      <td style={{ padding: '0 0 0 14px' }}>{!c.read && <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#6366f1' }} />}</td>
                      <td>
                        <div style={{ fontWeight: !c.read ? 600 : 500, fontSize: 14 }}>{c.name}<QualityBadge value={c.calidad} /></div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{[c.company, c.phone].filter(Boolean).join(' · ')}</div>
                      </td>
                      <td><StatusPill status={c.status} cand={isCand(c)} /></td>
                      <td><span className={`adm-badge ${originInfo(c).cls}`}>{originInfo(c).label}</span></td>
                      <td style={{ fontSize: 13, maxWidth: 200 }}>{interestOf(c) || <span style={{ color: 'var(--adm-muted)' }}>—</span>}</td>
                      <td><FollowChip c={c} /></td>
                      <td style={{ fontSize: 13, color: '#15803d', fontWeight: 600 }}>{money(c.value) || <span style={{ color: 'var(--adm-muted)', fontWeight: 400 }}>—</span>}</td>
                      <td style={{ fontSize: 12, color: 'var(--adm-muted)', whiteSpace: 'nowrap' }}>{fmtDate(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!loading && <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 8, textAlign: 'right' }}>{filtered.length} de {scoped.length} {kind === 'rh' ? 'candidatos' : 'prospectos'}{view === 'board' ? ' · arrastra una tarjeta para cambiar su estado' : ''}</div>}

      {drawer && <ContactDrawer key={drawer.id} contact={drawer} onClose={() => setDrawer(null)} onUpdate={handleUpdate} onDelete={handleDelete} />}
      {newOpen && <NewProspect onClose={() => setNewOpen(false)} onCreated={c => { setItems(prev => [c, ...prev]); setNewOpen(false); setDrawer(c) }} />}
    </AdminShell>
  )
}

// ── Alta manual: prospectos que el equipo consigue por fuera del sitio ──
const CHANNELS = ['Llamada', 'WhatsApp', 'Referido', 'Evento o expo', 'Visita en persona', 'Redes sociales', 'Correo', 'Otro']
function NewProspect({ onClose, onCreated }) {
  const [f, setF] = useState({ name: '', company: '', email: '', phone: '', industria: '', ubicacion: '', canal: 'Llamada', status: 'nuevo', value: '', followUp: '', interes: '', notes: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))
  async function submit(e) {
    e.preventDefault(); setError(''); setSaving(true)
    const res = await fetch(`${B}/api/admin/contacts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
    const d = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) { setError(d.error || 'No se pudo guardar'); return }
    onCreated(d)
  }
  const field = (label, el) => <div className="adm-field"><label className="adm-label">{label}</label>{el}</div>
  return (
    <div className="qe-modal" role="dialog" aria-modal="true" aria-labelledby="np-title" onKeyDown={e => { if (e.key === 'Escape') onClose() }}>
      <form className="qe-modal__card" onSubmit={submit} style={{ maxWidth: 640 }}>
        <div className="qe-modal__head">
          <h2 id="np-title">Nuevo prospecto</h2>
          <button type="button" className="qe-x" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--adm-muted)', marginTop: -6 }}>Para clientes que conseguiste por fuera del sitio: una llamada, un referido, una expo…</p>
        <div className="qe-2">
          {field('Nombre *', <input className="adm-input" required autoFocus value={f.name} onChange={e => set('name', e.target.value)} />)}
          {field('Empresa', <input className="adm-input" value={f.company} onChange={e => set('company', e.target.value)} />)}
          {field('Correo', <input className="adm-input" type="email" value={f.email} onChange={e => set('email', e.target.value)} />)}
          {field('WhatsApp o teléfono', <input className="adm-input" value={f.phone} onChange={e => set('phone', e.target.value)} />)}
          {field('¿Cómo llegó?', <select className="adm-input" value={f.canal} onChange={e => set('canal', e.target.value)}>{CHANNELS.map(c => <option key={c}>{c}</option>)}</select>)}
          {field('Industria', <select className="adm-input" value={f.industria} onChange={e => set('industria', e.target.value)}><option value="">Sin dato</option>{INDUSTRIES.map(u => <option key={u}>{u}</option>)}</select>)}
          {field('Ubicación (estado)', <select className="adm-input" value={f.ubicacion} onChange={e => set('ubicacion', e.target.value)}><option value="">Sin dato</option>{MX_STATES.map(s => <option key={s}>{s}</option>)}</select>)}
          {field('Estatus del prospecto', <select className="adm-input" value={f.status} onChange={e => set('status', e.target.value)}>{STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>)}
          {field('Valor estimado (MXN al mes)', <input className="adm-input" type="number" min="0" value={f.value} onChange={e => set('value', e.target.value)} />)}
          {field('Próximo seguimiento', <input className="adm-input" type="date" value={f.followUp} onChange={e => set('followUp', e.target.value)} />)}
        </div>
        {field('Interés', <><input className="adm-input" list="crm-interests" value={f.interes} onChange={e => set('interes', e.target.value)} placeholder="Elige de la lista o escribe, ej. Póliza de monitoreo para 40 equipos" /><InterestList /></>)}
        {field('Notas internas', <textarea className="adm-input" rows={3} value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="Qué necesita, con quién hablaste, acuerdos…" />)}
        {error && <div className="qe-alert" role="alert">{error}</div>}
        <div className="qe-modal__foot">
          <button type="button" className="adm-btn adm-btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar prospecto'}</button>
        </div>
      </form>
    </div>
  )
}
