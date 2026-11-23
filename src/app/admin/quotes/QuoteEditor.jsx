'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminShell from '../AdminShell'
import QuoteDocument from './QuoteDocument'
import { QUOTE_STATUSES, QUOTE_THEMES, KINDS, UNITS, SERVICES, CURRENCIES, calcQuote, money, newQuote, blankItem, quoteTheme } from '@/lib/quotes'
import { quotePdfBlob, pdfFileName, downloadBlob } from './pdf'

const Field = ({ label, children, hint }) => (
  <div className="adm-field">
    <label className="adm-label">{label}</label>
    {children}
    {hint && <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>{hint}</span>}
  </div>
)
const Card = ({ title, children, action }) => (
  <div className="adm-card" style={{ marginBottom: 14 }}>
    <div className="adm-card-header"><span className="adm-card-title">{title}</span>{action}</div>
    <div className="adm-card-body adm-form">{children}</div>
  </div>
)
// Color del PDF: los de MPC y los propios. «+ Nuevo color» arma un degradado con 3 colores y lo guarda para usarlo siempre.
const NEW_COLORS = ['#14213d', '#2f6fdf', '#f2a541']
function ThemePicker({ q, setQ, themes, setThemes, isAdmin }) {
  const [draft, setDraft] = useState(null)   // { label, colors, error }
  const own = q.themeColors ? q.theme : ''
  const pick = (th) => setQ(p => (th.colors ? { ...p, theme: th.value, themeColors: th.colors } : { ...p, theme: th.value, themeColors: undefined }))
  const current = own || quoteTheme(q.theme)
  async function saveDraft(e) {
    e.preventDefault()
    const res = await fetch('/api/admin/quotes/themes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) { setDraft(v => ({ ...v, error: d.error || 'No se pudo guardar' })); return }
    setThemes(l => [...l, d]); pick(d); setDraft(null)
  }
  async function remove(th) {
    if (!confirm(`¿Borrar el color «${th.label}»? Las cotizaciones que ya lo usan lo conservan.`)) return
    const res = await fetch(`/api/admin/quotes/themes/${th.value}`, { method: 'DELETE' })
    if (res.ok) setThemes(l => l.filter(x => x.value !== th.value))
  }
  const setColor = (i, v) => setDraft(d => ({ ...d, colors: d.colors.map((c, j) => (j === i ? v : c)) }))
  return (
    <>
      <div className="qe-themes" role="radiogroup" aria-label="Color del PDF">
        {[...QUOTE_THEMES.map(th => ({ ...th, grad: th.swatch })), ...themes.map(th => ({ ...th, grad: th.colors }))].map(th => (
          <span key={th.value} className={`qe-theme${current === th.value ? ' is-on' : ''}`}>
            <button type="button" role="radio" aria-checked={current === th.value} onClick={() => pick(th)}>
              <span className="qe-theme__sw" style={{ background: `linear-gradient(120deg, ${th.grad.join(', ')})` }} />
              {th.label}
            </button>
            {th.colors && isAdmin && <button type="button" className="qe-theme__del" onClick={() => remove(th)} aria-label={`Borrar el color ${th.label}`} title="Borrar color">×</button>}
          </span>
        ))}
        {!draft && <button type="button" className="qe-theme qe-theme--add" onClick={() => setDraft({ label: '', colors: NEW_COLORS, error: '' })}>+ Nuevo color</button>}
      </div>
      {draft && (
        <form className="qe-newtheme" onSubmit={saveDraft}>
          <div className="qe-newtheme__preview" style={{ background: `linear-gradient(120deg, ${draft.colors[0]} 0%, ${draft.colors[1]} 60%, ${draft.colors[2]} 100%)` }}>
            <span>Propuesta comercial</span><b>Así se verá tu portada</b>
          </div>
          <div className="qe-newtheme__fields">
            <Field label="Nombre"><input className="adm-input" value={draft.label} onChange={e => setDraft(d => ({ ...d, label: e.target.value }))} placeholder="Ej. Azul y dorado" maxLength={40} required autoFocus /></Field>
            {['Base', 'Principal', 'Acento'].map((l, i) => (
              <Field key={l} label={l}>
                <label className="qe-color">
                  <input type="color" value={draft.colors[i]} onChange={e => setColor(i, e.target.value)} aria-label={l} />
                  <input className="adm-input" value={draft.colors[i]} onChange={e => setColor(i, e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value)} maxLength={7} spellCheck={false} aria-label={`${l} (código)`} />
                </label>
              </Field>
            ))}
          </div>
          <p className="qe-newtheme__hint">La base es el fondo de la portada y del pie (usa un tono oscuro para que el texto blanco se lea bien); el principal va en botones e íconos, y el acento cierra el degradado.</p>
          {draft.error && <div className="qe-alert" role="alert">{draft.error}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" onClick={() => setDraft(null)}>Cancelar</button>
            <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm">Guardar y usar</button>
          </div>
        </form>
      )}
    </>
  )
}

const fallbackContact = { email: 'contacto@mpc.mx', whatsapp: '+52 (81) 8357 3488' }

// ── Cotizador vertical con el PDF siempre visible (referencia: Quote Line Editor de Salesforce,
// cotizaciones de HubSpot y PandaDoc). Secciones apiladas a la izquierda; a la derecha, la vista
// previa del PDF fija y escalada al ancho disponible. Pensado para vendedores con poca o mucha experiencia.
const SECTIONS = [['q-cliente', 'Cliente'], ['q-conceptos', 'Conceptos'], ['q-condiciones', 'Condiciones'], ['q-diseno', 'Presentación']]
const KIND_ICON = {
  servicio: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  producto: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  curso: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
  otro: '<path d="M12 5v14M5 12h14"/>',
}
const I = ({ d, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
const VALID_PRESETS = [15, 30, 60]
const PAY_PRESETS = ['50% de anticipo y 50% contra entrega del reporte.', '100% al aceptar la propuesta.', 'Crédito a 30 días.', 'Pagos mensuales durante la vigencia del contrato.']
const Seg = ({ value, options, onChange }) => (
  <div className="q3-seg" role="radiogroup">
    {options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{l}</button>)}
  </div>
)
const PAGE_W = 816   // ancho de una hoja carta a 96 px/in

export default function QuoteEditor({ id }) {
  const router = useRouter()
  const [q, setQ] = useState(null)
  const [ctx, setCtx] = useState({ contact: fallbackContact })
  const [catalog, setCatalog] = useState({ servicio: SERVICES, producto: [], curso: [] })
  const [contacts, setContacts] = useState([])
  const [picker, setPicker] = useState(false)       // buscador de catálogo
  const [pickKind, setPickKind] = useState('servicio')
  const [pickQ, setPickQ] = useState('')
  const [open, setOpen] = useState({})              // alcance desplegado por renglón
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState('')
  const [send, setSend] = useState(null)
  const [mailReady, setMailReady] = useState(true)
  const [sellers, setSellers] = useState([])
  const [saveSeller, setSaveSeller] = useState(true)
  const [themes, setThemes] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [scale, setScale] = useState(0.5)
  const [showIssues, setShowIssues] = useState(false)
  const docRef = useRef(null)
  const previewRef = useRef(null)

  useEffect(() => {
    (async () => {
      const [footer, settings, products, courses, list, me, crm] = await Promise.all([
        fetch('/api/admin/footer').then(r => r.json()).catch(() => ({})),
        fetch('/api/admin/quotes/settings').then(r => r.json()).catch(() => ({})),
        fetch('/api/admin/collections/products').then(r => (r.ok ? r.json() : [])).catch(() => []),
        fetch('/api/admin/collections/courses').then(r => (r.ok ? r.json() : [])).catch(() => []),
        fetch('/api/admin/sellers').then(r => r.json()).catch(() => []),
        fetch('/api/admin/me').then(r => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/admin/contacts').then(r => (r.ok ? r.json() : [])).catch(() => []),
      ])
      const live = (l) => (Array.isArray(l) ? l : []).filter(x => x.published !== false)
      setCatalog({
        servicio: SERVICES,
        producto: live(products).map(p => ({ name: p.name, description: [p.brand, p.category].filter(Boolean).join(' · ') + (p.excerpt ? ' — ' + p.excerpt : ''), unit: 'pieza', img: p.image })),
        curso: live(courses).map(c => ({ name: c.title, description: [c.code ? 'Certificación ' + c.code + ' · Vibration Institute (ISO 18436-2)' : '', c.trainingHours ? c.trainingHours + ' horas de capacitación' : ''].filter(Boolean).join(' · '), unit: 'participante', img: c.image })),
      })
      setContacts((Array.isArray(crm) ? crm : []).filter(c => !['postulacion', 'cv'].includes(c.formType)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
      setSellers(Array.isArray(list) ? list : [])
      setThemes(settings.customThemes || [])
      setIsAdmin(me?.role === 'admin')
      setCtx({ contact: { email: footer?.email || fallbackContact.email, whatsapp: footer?.phone || fallbackContact.whatsapp } })
      if (id) {
        const r = await fetch(`/api/admin/quotes/${id}`)
        if (r.ok) setQ(await r.json()); else setMsg('No se encontró la cotización')
      } else {
        const cid = new URLSearchParams(location.search).get('contact')
        const contact = cid ? (Array.isArray(crm) ? crm : []).find(x => x.id === cid) || null : null
        const fresh = newQuote(contact, [], settings)
        let lastId = ''
        try { lastId = localStorage.getItem('mpc:ultimo-vendedor') || '' } catch {}
        const last = (Array.isArray(list) ? list : []).find(x => x.id === (me?.sellerId || lastId))
        if (last) fresh.advisor = { sellerId: last.id, name: last.name, role: last.role, email: last.email, whatsapp: last.whatsapp }
        if (!fresh.items[0]?.concept) fresh.items = []
        setQ(fresh)
      }
    })()
  }, [id])

  useEffect(() => {
    if (!q?.id) return
    fetch(`/api/admin/quotes/${q.id}/send`).then(r => r.json()).then(d => setMailReady(!!d.configured)).catch(() => {})
    const accion = new URLSearchParams(location.search).get('accion')
    if (!accion) return
    history.replaceState(null, '', location.pathname)
    if (accion === 'pdf') setTimeout(() => downloadPdf(), 400)
    if (accion === 'enviar') openSend(q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id])

  // Guardado automático (cotizaciones con folio): 1.5 s después del último cambio
  useEffect(() => {
    if (!id || !dirty || !q) return
    const t = setTimeout(() => save(), 1500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, dirty, id])

  // La vista previa se escala al ancho de su columna
  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.max(0.3, Math.min(1, (e.contentRect.width - 24) / PAGE_W))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [q === null])

  const totals = useMemo(() => (q ? calcQuote(q) : null), [q])
  if (!q) return <AdminShell title="Cotización"><div className="adm-empty">{msg || 'Cargando…'}</div></AdminShell>

  const cur = q.currency || 'MXN'
  const edit = (fn) => { setQ(fn); setDirty(true) }
  const set = (k, v) => edit(p => ({ ...p, [k]: v }))
  const setClient = (k, v) => edit(p => ({ ...p, client: { ...p.client, [k]: v } }))
  const setAdvisor = (k, v) => edit(p => ({ ...p, advisor: { ...(p.advisor || {}), [k]: v } }))
  const setItem = (i, k, v) => edit(p => ({ ...p, items: p.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) }))
  const moveItem = (i, d) => edit(p => { const a = [...p.items]; const j = i + d; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return { ...p, items: a } })
  const addItem = (kind, opt) => {
    const idx = q.items.length
    edit(p => ({ ...p, items: [...p.items, { ...blankItem(kind), ...(opt ? { concept: opt.name, description: opt.description || '', unit: opt.unit || blankItem(kind).unit } : {}) }] }))
    if (!opt) setOpen(o => ({ ...o, [idx]: true }))
    setPicker(false); setPickQ('')
  }
  const lineTotal = (it) => (Math.max(0, parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0)) * (1 - Math.min(100, parseFloat(it.discountPct) || 0) / 100)

  const issues = [
    !q.client?.name?.trim() && ['q-cliente', 'Falta el nombre del cliente.'],
    !q.client?.email?.trim() && ['q-cliente', 'Falta el correo del cliente (para enviarle la cotización).'],
    !q.advisor?.name?.trim() && ['q-cliente', 'Indica quién hace la cotización.'],
    !totals.lines.length && ['q-conceptos', 'Agrega al menos un concepto.'],
    totals.lines.some(l => !l.price) && ['q-conceptos', 'Hay conceptos sin precio.'],
  ].filter(Boolean)
  const go = (sec) => { document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setShowIssues(false) }

  async function save(next = {}, accion = '') {
    setSaving(true); setMsg('')
    let data = { ...q, ...next }
    const a = data.advisor || {}
    if (!a.sellerId && a.name?.trim() && saveSeller) {
      const r = await fetch('/api/admin/sellers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) })
      if (r.ok) { const sv = await r.json(); data = { ...data, advisor: { ...a, sellerId: sv.id } }; setSellers(l => [...l.filter(x => x.id !== sv.id), sv].sort((x, y) => x.name.localeCompare(y.name, 'es'))) }
    }
    try { if (data.advisor?.sellerId) localStorage.setItem('mpc:ultimo-vendedor', data.advisor.sellerId) } catch {}
    const body = JSON.stringify(data)
    const res = id
      ? await fetch(`/api/admin/quotes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body })
      : await fetch('/api/admin/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    setSaving(false)
    if (!res.ok) { setMsg('No se pudo guardar'); return null }
    const saved = await res.json()
    setDirty(false)
    if (!id) { router.replace(`/admin/quotes/${saved.id}/${accion ? `?accion=${accion}` : ''}`); return null }
    setQ(p => ({ ...p, folio: saved.folio, sends: saved.sends, updatedAt: saved.updatedAt, advisor: saved.advisor }))
    return saved
  }
  async function downloadPdf() {
    if (!id) { await save({}, 'pdf'); return }
    const saved = await save(); if (!saved) return
    setBusy('Generando PDF…')
    try { downloadBlob(await quotePdfBlob(docRef.current), pdfFileName(saved)) }
    catch { setMsg('No se pudo generar el PDF. Intenta de nuevo.') }
    setBusy('')
  }
  function openSend(base = q) {
    const c = base.client || {}
    const first = String(c.name || '').trim().split(/\s+/)[0]
    setSend({
      to: c.email || '', cc: base.advisor?.email || '',
      subject: `Cotización ${base.folio || ''} · MPC México`.replace('  ', ' '),
      message: `Hola${first ? ' ' + first : ''},\n\nTe compartimos nuestra propuesta${c.company ? ' para ' + c.company : ''}${c.reference ? ' (ref. ' + c.reference + ')' : ''}. En el PDF adjunto encontrarás el alcance, la inversión y las condiciones.\n\nQuedamos a tus órdenes para cualquier duda.\n\nSaludos,\n${base.advisor?.name || 'Equipo comercial MPC México'}`,
      error: '',
    })
  }
  async function startSend() {
    if (!id) { await save({}, 'enviar'); return }
    const saved = await save(); if (saved) openSend({ ...q, ...saved })
  }
  async function submitSend(e) {
    e.preventDefault()
    setSend(v => ({ ...v, error: '' })); setBusy('Generando PDF…')
    try {
      const blob = await quotePdfBlob(docRef.current)
      setBusy('Enviando…')
      const fd = new FormData()
      for (const k of ['to', 'cc', 'subject', 'message']) fd.append(k, send[k] || '')
      fd.append('pdf', blob, pdfFileName(q))
      const res = await fetch(`/api/admin/quotes/${id}/send`, { method: 'POST', body: fd })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error || 'No se pudo enviar')
      setQ(d.quote); setSend(null); setMsg(`✓ Enviada a ${send.to}`); setTimeout(() => setMsg(''), 5000)
    } catch (err) { setSend(v => (v ? { ...v, error: err.message } : v)) }
    setBusy('')
  }
  const pickContact = (cid) => {
    const c = contacts.find(x => x.id === cid)
    if (!c) return
    edit(p => ({ ...p, contactId: c.id, client: { ...p.client, name: c.name || '', company: c.company || '', email: c.email || '', phone: c.phone || c.whatsapp || '', city: c.ubicacion || c.ciudad || '' } }))
  }
  const list = (catalog[pickKind] || []).filter(o => !pickQ.trim() || (o.name + ' ' + (o.description || '')).toLowerCase().includes(pickQ.toLowerCase()))
  const status = saving ? 'Guardando…' : dirty ? (id ? 'Cambios sin guardar' : 'Sin guardar') : id ? 'Guardado' : 'Borrador sin folio'
  const st = QUOTE_STATUSES.find(s => s.value === q.status) || QUOTE_STATUSES[0]

  return (
    <AdminShell title="Cotización">
      {/* Encabezado del registro (al estilo de Salesforce): quién, en qué estado y las acciones */}
      <header className="q3-head">
        <div className="q3-head__id">
          <a href="/admin/quotes/" className="q3-back" aria-label="Volver a cotizaciones">←</a>
          <div>
            <p className="q3-head__eyebrow">Cotización {q.folio || '· nueva'}</p>
            <h1 className="q3-head__title">{q.client?.company || q.client?.name || 'Cliente sin nombre'}</h1>
          </div>
          <label className="q3-status" style={{ '--c': st.color, '--bg': st.bg }}>
            <span className="sr-only">Estado</span>
            <select value={q.status} onChange={e => set('status', e.target.value)}>{QUOTE_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          </label>
        </div>
        <div className="q3-head__kpis">
          <div><span>Total</span><b>{money(totals.total, 2, cur)}</b></div>
          <div><span>Conceptos</span><b>{totals.count}</b></div>
          <div><span>Vigencia</span><b>{q.validDays} {Number(q.validDays) === 1 ? 'día' : 'días'}</b></div>
        </div>
        <div className="q3-head__actions">
          <span className={`q3-save${dirty ? ' is-dirty' : ''}`}>{status}</span>
          {msg && <span className="q3-msg" data-ok={msg.startsWith('✓') || undefined}>{msg}</span>}
          {issues.length > 0 && (
            <span className="q3-issues">
              <button type="button" onClick={() => setShowIssues(v => !v)} aria-expanded={showIssues}>{issues.length} pendiente{issues.length > 1 ? 's' : ''}</button>
              {showIssues && <ul>{issues.map(([s, t], i) => <li key={i}><button type="button" onClick={() => go(s)}>{t}</button></li>)}</ul>}
            </span>
          )}
          {!id && <button type="button" className="adm-btn adm-btn-secondary" onClick={() => save()} disabled={saving}>Guardar</button>}
          <button type="button" className="adm-btn adm-btn-secondary" onClick={downloadPdf} disabled={saving || !!busy || !totals.lines.length}>{busy === 'Generando PDF…' && !send ? busy : 'Descargar PDF'}</button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={startSend} disabled={saving || !!busy || !totals.lines.length}>Enviar al cliente</button>
        </div>
      </header>

      <div className="q3-layout">
        <div className="q3-form">
          <nav className="q3-jump" aria-label="Secciones">{SECTIONS.map(([sid, l], i) => <button key={sid} type="button" onClick={() => go(sid)}><span>{i + 1}</span>{l}{issues.some(([s]) => s === sid) && <i aria-label="Tiene pendientes" />}</button>)}</nav>

          {/* 1. Cliente */}
          <section id="q-cliente" className="q3-sec">
            <header><span>1</span><div><h2>Cliente</h2><p>Para quién es y quién la envía.</p></div></header>
            {contacts.length > 0 && (
              <Field label="Elegir de Prospectos" hint="Sus datos se llenan solos y la cotización queda en su historial.">
                <select className="adm-input q3-in" value={q.contactId || ''} onChange={e => pickContact(e.target.value)}>
                  <option value="">Escribir los datos a mano</option>
                  {contacts.map(c => <option key={c.id} value={c.id}>{c.name}{c.company ? ` · ${c.company}` : ''}</option>)}
                </select>
              </Field>
            )}
            <div className="q3-grid">
              <Field label="Empresa"><input className="adm-input q3-in" value={q.client.company} onChange={e => setClient('company', e.target.value)} placeholder="Ej. Aceros del Norte" /></Field>
              <Field label="Contacto *"><input className="adm-input q3-in" value={q.client.name} onChange={e => setClient('name', e.target.value)} placeholder="Ej. Laura Méndez, Jefa de mantenimiento" /></Field>
              <Field label="Correo *"><input className="adm-input q3-in" type="email" value={q.client.email} onChange={e => setClient('email', e.target.value)} placeholder="nombre@empresa.com" /></Field>
              <Field label="Teléfono o WhatsApp"><input className="adm-input q3-in" value={q.client.phone} onChange={e => setClient('phone', e.target.value)} placeholder="81 1234 5678" /></Field>
              <Field label="Planta o sitio del servicio"><input className="adm-input q3-in" value={q.client.site || ''} onChange={e => setClient('site', e.target.value)} placeholder="Ej. Planta Apodaca, línea de laminación" /></Field>
              <Field label="Ciudad"><input className="adm-input q3-in" value={q.client.city} onChange={e => setClient('city', e.target.value)} placeholder="Ej. Monterrey, N.L." /></Field>
              <Field label="Referencia del cliente" hint="Número de requisición, RFQ u orden de compra, si te la dieron."><input className="adm-input q3-in" value={q.client.reference || ''} onChange={e => setClient('reference', e.target.value)} placeholder="Ej. REQ-4512" /></Field>
              <Field label="Vendedor *">
                <select className="adm-input q3-in" value={q.advisor?.sellerId || ''} onChange={e => {
                  const sv = sellers.find(x => x.id === e.target.value)
                  set('advisor', sv ? { sellerId: sv.id, name: sv.name, role: sv.role, email: sv.email, whatsapp: sv.whatsapp } : { sellerId: '', name: '', role: '', email: '', whatsapp: '' })
                }}>
                  <option value="">{sellers.length ? 'Otro (escribir sus datos)' : 'Escribe los datos'}</option>
                  {sellers.map(sv => <option key={sv.id} value={sv.id}>{sv.name}{sv.role ? ` · ${sv.role}` : ''}</option>)}
                </select>
              </Field>
            </div>
            {!q.advisor?.sellerId && (
              <div className="q3-sub">
                <div className="q3-grid">
                  <Field label="Nombre del vendedor *"><input className="adm-input q3-in" value={q.advisor?.name || ''} onChange={e => setAdvisor('name', e.target.value)} placeholder="Ej. Juan Pérez" /></Field>
                  <Field label="Puesto"><input className="adm-input q3-in" value={q.advisor?.role || ''} onChange={e => setAdvisor('role', e.target.value)} placeholder="Ingeniero de ventas" /></Field>
                  <Field label="Correo"><input className="adm-input q3-in" type="email" value={q.advisor?.email || ''} onChange={e => setAdvisor('email', e.target.value)} placeholder="nombre@mpc.mx" /></Field>
                  <Field label="WhatsApp"><input className="adm-input q3-in" value={q.advisor?.whatsapp || ''} onChange={e => setAdvisor('whatsapp', e.target.value)} placeholder="81 1234 5678" /></Field>
                </div>
                {q.advisor?.name?.trim() && <label className="q3-check"><input type="checkbox" checked={saveSeller} onChange={e => setSaveSeller(e.target.checked)} /> Guardar en la lista de vendedores</label>}
              </div>
            )}
          </section>

          {/* 2. Conceptos (editor de partidas) */}
          <section id="q-conceptos" className="q3-sec">
            <header><span>2</span><div><h2>Conceptos</h2><p>Servicios, productos y cursos que incluye la propuesta.</p></div>
              <div className="q3-sec__tools"><button type="button" className="adm-btn adm-btn-primary" onClick={() => setPicker(v => !v)} aria-expanded={picker}>+ Agregar del catálogo</button><button type="button" className="adm-btn adm-btn-secondary" onClick={() => addItem('otro')}>+ Concepto libre</button></div>
            </header>
            {picker && (
              <div className="q3-picker">
                <div className="q3-picker__bar">
                  <Seg value={pickKind} onChange={k => { setPickKind(k); setPickQ('') }} options={[['servicio', 'Servicios'], ['producto', 'Productos'], ['curso', 'Cursos']]} />
                  <input className="adm-input q3-in" value={pickQ} onChange={e => setPickQ(e.target.value)} placeholder="Buscar…" autoFocus />
                </div>
                <div className="q3-picker__list">
                  {list.map(o => {
                    const n = q.items.filter(it => it.concept === o.name).length
                    return (
                      <button key={o.name} type="button" className="q3-opt" onClick={() => addItem(pickKind, o)}>
                        <span className="q3-opt__ic">{o.img ? <img src={o.img} alt="" /> : <I d={KIND_ICON[pickKind]} />}</span>
                        <span className="q3-opt__t"><b>{o.name}</b><small>{o.description}</small></span>
                        <span className={`q3-opt__add${n ? ' is-in' : ''}`}>{n ? `En la cotización (${n})` : 'Agregar'}</span>
                      </button>
                    )
                  })}
                  {!list.length && <p className="q3-hint">Sin resultados. Usa «Concepto libre» o publica el {pickKind} en su sección del panel.</p>}
                </div>
              </div>
            )}

            <div className="q3-lines" role="table" aria-label="Conceptos">
              <div className="q3-line q3-line--head" role="row">
                <span role="columnheader" className="q3-l-q">Cantidad</span><span role="columnheader" className="q3-l-u">Unidad</span>
                <span role="columnheader" className="q3-l-p">Precio unitario</span><span role="columnheader" className="q3-l-d">Descuento</span><span role="columnheader" className="q3-l-t r">Importe</span>
              </div>
              {q.items.length === 0 && <div className="q3-empty">Aún no hay conceptos. Usa <b>Agregar del catálogo</b> para empezar.</div>}
              {q.items.map((it, i) => (
                <div key={i} className={`q3-line${open[i] ? ' is-open' : ''}`} role="row">
                  <div className="q3-line__concept">
                    <span className="q3-kind" title={KINDS[it.kind]}><I d={KIND_ICON[it.kind] || KIND_ICON.otro} s={14} /></span>
                    <input className="adm-input q3-in" value={it.concept} onChange={e => setItem(i, 'concept', e.target.value)} placeholder="Nombre del concepto" aria-label="Concepto" />
                  </div>
                  <input className="adm-input q3-in q3-num q3-l-q" type="number" inputMode="decimal" min="0" value={it.qty} onChange={e => setItem(i, 'qty', e.target.value)} aria-label="Cantidad" />
                  <select className="adm-input q3-in q3-l-u" value={UNITS.includes(it.unit) ? it.unit : (it.unit || 'servicio')} onChange={e => setItem(i, 'unit', e.target.value)} aria-label="Unidad">
                    {[...new Set([...UNITS, it.unit].filter(Boolean))].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <div className="q3-money q3-l-p"><span>$</span><input className="adm-input q3-in q3-num" type="number" inputMode="decimal" min="0" value={it.price} onChange={e => setItem(i, 'price', e.target.value)} placeholder="0.00" aria-label="Precio unitario" /></div>
                  <div className="q3-money q3-l-d"><input className="adm-input q3-in q3-num" type="number" min="0" max="100" value={it.discountPct} onChange={e => setItem(i, 'discountPct', e.target.value)} aria-label="Descuento" /><span>%</span></div>
                  <b className="q3-line__total q3-l-t">{money(lineTotal(it), 2)}</b>
                  <span className="q3-line__menu">
                    <button type="button" onClick={() => setOpen(o => ({ ...o, [i]: !o[i] }))} title="Alcance" aria-expanded={!!open[i]}>{open[i] ? '▴' : '▾'}</button>
                  </span>
                  {open[i] && (
                    <div className="q3-line__more">
                      <Field label="Alcance (qué incluye)"><textarea className="adm-input q3-in" rows={3} value={it.description} onChange={e => setItem(i, 'description', e.target.value)} placeholder="Equipos, puntos de medición, entregables, duración…" /></Field>
                      <div className="q3-line__acts">
                        <button type="button" onClick={() => moveItem(i, -1)} disabled={i === 0}>↑ Subir</button>
                        <button type="button" onClick={() => moveItem(i, 1)} disabled={i === q.items.length - 1}>↓ Bajar</button>
                        <button type="button" onClick={() => edit(p => ({ ...p, items: [...p.items.slice(0, i + 1), { ...it }, ...p.items.slice(i + 1)] }))}>Duplicar</button>
                        <button type="button" className="is-del" onClick={() => { edit(p => ({ ...p, items: p.items.filter((_, j) => j !== i) })); setOpen({}) }}>Quitar</button>
                      </div>
                    </div>
                  )}
                  {!open[i] && it.description && <p className="q3-line__desc" onClick={() => setOpen(o => ({ ...o, [i]: true }))}>{it.description}</p>}
                </div>
              ))}
            </div>

            {/* Totales al pie de las partidas */}
            <div className="q3-totals">
              <div><span>Subtotal</span><b>{money(totals.subtotal, 2, cur)}</b></div>
              <div><span>Descuento general</span><span className="q3-money q3-money--sm"><input className="adm-input q3-in q3-num" type="number" min="0" max="100" value={q.discountPct} onChange={e => set('discountPct', e.target.value)} aria-label="Descuento general" /><span>%</span></span><b>{totals.discount > 0 ? '−' + money(totals.discount, 2, cur) : '—'}</b></div>
              <div><span>IVA</span><span className="q3-iva"><label><input type="checkbox" checked={q.addIva} onChange={e => set('addIva', e.target.checked)} /> Sumar</label>{q.addIva && <span className="q3-money q3-money--sm"><input className="adm-input q3-in q3-num" type="number" min="0" max="100" step="0.5" value={q.ivaRate ?? 16} onChange={e => set('ivaRate', e.target.value)} aria-label="Tasa de IVA" /><span>%</span></span>}</span><b>{money(totals.iva, 2, cur)}</b></div>
              <div className="is-total"><span>Total {cur}</span><b>{money(totals.total, 2, cur)}</b></div>
            </div>
          </section>

          {/* 3. Condiciones */}
          <section id="q-condiciones" className="q3-sec">
            <header><span>3</span><div><h2>Condiciones comerciales</h2><p>Moneda, vigencia, pago y entrega.</p></div></header>
            <div className="q3-grid">
              <Field label="Moneda"><Seg value={cur} onChange={v => set('currency', v)} options={Object.keys(CURRENCIES).map(k => [k, k === 'MXN' ? 'Pesos (MXN)' : 'Dólares (USD)'])} /></Field>
              <Field label="Vigencia de la cotización">
                <div className="q3-row"><Seg value={String(q.validDays)} onChange={v => set('validDays', parseInt(v, 10))} options={VALID_PRESETS.map(d => [String(d), `${d} días`])} /><span className="q3-money q3-money--sm"><input className="adm-input q3-in q3-num" type="number" min="1" value={q.validDays} onChange={e => set('validDays', e.target.value)} aria-label="Días" /><span>días</span></span></div>
              </Field>
            </div>
            <Field label="Forma de pago">
              <div className="q3-chips">{PAY_PRESETS.map(p => <button key={p} type="button" className={q.payment === p ? 'is-on' : ''} onClick={() => set('payment', p)}>{p}</button>)}</div>
              <input className="adm-input q3-in" style={{ marginTop: 8 }} value={q.payment || ''} onChange={e => set('payment', e.target.value)} placeholder="O escribe otra forma de pago" />
            </Field>
            <div className="q3-grid">
              <Field label="Tiempo de entrega"><input className="adm-input q3-in" value={q.delivery || ''} onChange={e => set('delivery', e.target.value)} placeholder="Ej. Reporte 5 días hábiles después de la visita" /></Field>
              <Field label="Vigencia del contrato"><input className="adm-input q3-in" value={q.term || ''} onChange={e => set('term', e.target.value)} placeholder="Ej. 12 meses (pólizas)" /></Field>
            </div>
            <Field label="Notas y exclusiones" hint="Cada renglón aparece como una condición en el PDF."><textarea className="adm-input q3-in" rows={3} value={q.notes} onChange={e => set('notes', e.target.value)} placeholder={'Ej. Los viáticos fuera de Monterrey se cotizan aparte.\nNo incluye andamios ni libranzas eléctricas.'} /></Field>
          </section>

          {/* 4. Presentación */}
          <section id="q-diseno" className="q3-sec">
            <header><span>4</span><div><h2>Presentación del PDF</h2><p>Texto de portada y colores.</p></div></header>
            <Field label="Texto de presentación" hint="Vacío = texto general de MPC. Dos líneas sobre lo que platicaron con el cliente hacen la propuesta más personal.">
              <textarea className="adm-input q3-in" rows={3} value={q.intro || ''} onChange={e => set('intro', e.target.value)} placeholder="Ej. Con base en la visita a tu planta, te proponemos un programa de monitoreo para tus 40 equipos críticos…" />
            </Field>
            <ThemePicker q={q} setQ={(fn) => edit(fn)} themes={themes} setThemes={setThemes} isAdmin={isAdmin} />
            {q.sends?.length > 0 && (
              <ul className="q3-sends">{q.sends.slice().reverse().map((x, i) => <li key={i}>Enviada a <b>{x.to}</b>{x.cc ? ` (copia: ${x.cc})` : ''} · {new Date(x.at).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</li>)}</ul>
            )}
          </section>
        </div>

        {/* Vista previa del PDF: siempre visible */}
        <aside className="q3-preview" aria-label="Vista previa del PDF">
          <div className="q3-preview__bar">
            <span>Vista previa del PDF</span>
            {q.id && <a href={`/admin/quotes/${q.id}/print/`} target="_blank" rel="noopener">Abrir completa ↗</a>}
          </div>
          <div className="q3-preview__doc" ref={previewRef}>
            <div style={{ zoom: scale }}><QuoteDocument quote={q} {...ctx} /></div>
          </div>
        </aside>
      </div>

      <div className="qe-offscreen" aria-hidden="true" ref={docRef}><QuoteDocument quote={q} {...ctx} /></div>

      {send && (
        <div className="qe-modal" role="dialog" aria-modal="true" aria-labelledby="qe-send-title" onKeyDown={e => { if (e.key === 'Escape' && !busy) setSend(null) }}>
          <form className="qe-modal__card" onSubmit={submitSend}>
            <div className="qe-modal__head">
              <h2 id="qe-send-title">Enviar cotización {q.folio}</h2>
              <button type="button" className="qe-x" onClick={() => setSend(null)} disabled={!!busy} aria-label="Cerrar">×</button>
            </div>
            {issues.length > 0 && <div className="qe-alert">Antes de enviar revisa: {issues.map(([, t]) => t).join(' ')}</div>}
            {!mailReady && <div className="qe-alert">El correo todavía no está configurado. Agrega los datos del servidor en <a href="/admin/email-config/">Configuración → Correo electrónico</a> para poder enviar.</div>}
            <div className="adm-field"><label className="adm-label" htmlFor="qs-to">Para</label><input id="qs-to" className="adm-input" type="email" required value={send.to} onChange={e => setSend(v => ({ ...v, to: e.target.value }))} placeholder="correo@cliente.com" autoFocus /></div>
            <div className="adm-field"><label className="adm-label" htmlFor="qs-cc">Copia (opcional)</label><input id="qs-cc" className="adm-input" value={send.cc} onChange={e => setSend(v => ({ ...v, cc: e.target.value }))} placeholder="Separa varios correos con comas" /></div>
            <div className="adm-field"><label className="adm-label" htmlFor="qs-subject">Asunto</label><input id="qs-subject" className="adm-input" value={send.subject} onChange={e => setSend(v => ({ ...v, subject: e.target.value }))} /></div>
            <div className="adm-field"><label className="adm-label" htmlFor="qs-msg">Mensaje</label><textarea id="qs-msg" className="adm-input" rows={8} value={send.message} onChange={e => setSend(v => ({ ...v, message: e.target.value }))} /></div>
            <p className="qe-attach">Archivo adjunto: <b>{pdfFileName(q)}</b></p>
            {send.error && <div className="qe-alert" role="alert">{send.error}</div>}
            <div className="qe-modal__foot">
              <button type="button" className="adm-btn adm-btn-secondary" onClick={() => setSend(null)} disabled={!!busy}>Cancelar</button>
              <button type="submit" className="adm-btn adm-btn-primary" disabled={!!busy || !mailReady}>{busy || 'Enviar con PDF'}</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  )
}
