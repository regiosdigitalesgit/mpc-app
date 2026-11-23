'use client'
import { useEffect, useMemo, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import AdminShell from '../../AdminShell'
import { PAGE_BY_KEY, TEMPLATE_BY_KEY, SITE } from '@/site.config'
import { analyzeSeo, extractPage, RATING } from '@/lib/seo-analysis'

const B = ''

// "Quiénes Somos" → "/quienes-somos/" (lo mismo que valida el servidor)
function slugifyPath(v, original) {
  const segs = String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^https?:\/\/[^/]+/, '').split('/')
    .map(x => x.replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')).filter(Boolean)
  const p = segs.length ? `/${segs.join('/')}/` : ''
  return p === original ? '' : p
}

// Páginas y espacios de imagen vienen de la configuración del sitio y de la API,
// así una página nueva (p. ej. un producto) aparece aquí sin tocar este archivo.
export default function PageEditor() {
  const { key } = useParams()
  // Ficha de una colección: se edita sobre un elemento publicado y se guardan pares texto original → texto nuevo
  const tpl = TEMPLATE_BY_KEY[key]
  const info = PAGE_BY_KEY[key] || tpl || { label: key, path: `/${key}/` }
  const [samplePath, setSamplePath] = useState(null)
  const [sampleMissing, setSampleMissing] = useState(false)
  const pagePath = tpl ? samplePath : info.path
  const origRef = useRef(new Map())
  useEffect(() => {
    if (!tpl) return
    fetch(tpl.collection === 'articles' ? `${B}/api/admin/articles` : `${B}/api/admin/collections/${tpl.collection}`)
      .then(r => r.json())
      .then(list => {
        const it = (Array.isArray(list) ? list : []).find(x => x.published !== false && x.slug)
        if (it) setSamplePath(`${tpl.path}${it.slug}/`); else setSampleMissing(true)
      })
      .catch(() => setSampleMissing(true))
  }, [key])
  const [slots, setSlots] = useState([])

  const [html, setHtml] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)
  const [media, setMedia] = useState({})
  const [uploading, setUploading] = useState(null)
  const [uploadMsg, setUploadMsg] = useState({})
  const [tab, setTab] = useState('visual')
  const inputRefs = useRef({})
  const [seo, setSeo] = useState({ title: '', description: '', ogImage: '', keyphrase: '' })
  const [allSeo, setAllSeo] = useState({})
  const [seoError, setSeoError] = useState('')
  const [domain, setDomain] = useState(SITE.domain)
  const [edited, setEdited] = useState(false)
  const [seoSaving, setSeoSaving] = useState(false)
  const [seoSaved, setSeoSaved] = useState(false)
  const iframeRef = useRef(null)
  const [visualEditing, setVisualEditing] = useState(false)
  const [visualDirty, setVisualDirty] = useState(false)
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [iframeSrcdoc, setIframeSrcdoc] = useState(null)
  const [imgPicker, setImgPicker] = useState(false)

  useEffect(() => {
    if (tab === 'visual' && !iframeSrcdoc && pagePath) {
      setIframeLoaded(false)
      fetch(`${location.origin}${pagePath}`)
        .then(r => r.text())
        .then(text => {
          const o = location.origin
          // Extraer head (solo links/styles, sin scripts) y body
          const headRaw = (text.match(/<head>([\s\S]*?)<\/head>/i) || ['',''])[1]
          const bodyRaw = (text.match(/<body[^>]*>([\s\S]*?)<\/body>/i) || ['',''])[1]
          // Quitar TODOS los scripts — solo necesitamos CSS + HTML estático
          const strip = s => s.replace(/<script[\s\S]*?<\/script>/gi, '')
          // Convertir paths absolutos a URLs completas (srcDoc no tiene origen)
          const abs = s => s
            .replace(/(\s(?:href|src|action|srcset))="\//g, `$1="${o}/`)
            .replace(/url\(\//g, `url(${o}/`)
          const doc = `<!DOCTYPE html><html><head><meta charset="utf-8">${abs(strip(headRaw))}</head><body class="page-loaded">${abs(strip(bodyRaw))}</body></html>`
          setIframeSrcdoc(doc)
        })
        .catch(() => setIframeSrcdoc('<p style="padding:40px;font-family:sans-serif;color:#ef4444">Error al cargar la página.</p>'))
    }
  }, [tab, pagePath])

  useEffect(() => {
    setIframeSrcdoc(null)
    setIframeLoaded(false)
    setVisualEditing(false)
    setVisualDirty(false)
    try { const t = new URLSearchParams(location.search).get('tab'); if (t && !TEMPLATE_BY_KEY[key]) setTab(t) } catch {}
    if (TEMPLATE_BY_KEY[key]) {
      // Fichas: se guardan pares texto original → texto nuevo
      fetch(`${B}/api/admin/texts`).then(r => r.json()).then(d => setHtml(d[key] ?? null)).catch(e => setError(e.message))
    } else {
      // Páginas: HTML editable (edición guardada o plantilla) para el editor HTML y el análisis SEO
      setHtml(null)
      fetch(`${B}/api/admin/texts?key=${encodeURIComponent(key)}`)
        .then(r => r.json())
        .then(d => { if (d.error) throw new Error(d.error); setHtml(d.html ?? ''); setEdited(!!d.edited) })
        .catch(e => { setHtml(''); setError(`No se pudo cargar el contenido: ${e.message}`) })
    }
    fetch(`${B}/api/admin/seo`)
      .then(r => r.json())
      .then(d => { setAllSeo(d || {}); setSeo({ title: '', description: '', ogImage: '', keyphrase: '', ...(d[key] || {}) }) })
      .catch(() => {})
    fetch(`${B}/api/admin/seo/site`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d?.url) setDomain(d.url.replace(/^https?:\/\//, '')) })
      .catch(() => {})
    fetch(`${B}/api/admin/slots?page=${key}`)
      .then(r => r.ok ? r.json() : [])
      .then(d => setSlots(Array.isArray(d) ? d : []))
      .catch(() => {})
    fetch(`${B}/api/admin/upload`)
      .then(r => r.ok ? r.json() : {})
      .then(d => setMedia(d || {}))
      .catch(() => {})
  }, [key])

  async function saveSeo() {
    setSeoSaving(true); setSeoSaved(false); setSeoError('')
    const res = await fetch(`${B}/api/admin/seo`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageKey: key, ...seo, path: key === 'home' ? undefined : (seo.path ?? '') }),
    })
    const d = await res.json().catch(() => ({}))
    setSeoSaving(false)
    if (!res.ok) { setSeoError(d.error || 'No se pudo guardar.'); return }
    setSeo(p => ({ ...p, path: d.path || '' }))
    setAllSeo(p => ({ ...p, [key]: d }))
    setSeoSaved(true)
    setTimeout(() => setSeoSaved(false), 2500)
  }

  async function restoreOriginal() {
    if (!confirm('¿Descartar las ediciones de esta página y volver al diseño original? Esta acción no se puede deshacer.')) return
    await fetch(`${B}/api/admin/texts?key=${encodeURIComponent(key)}`, { method: 'DELETE' })
    const d = await (await fetch(`${B}/api/admin/texts?key=${encodeURIComponent(key)}`)).json()
    setHtml(d.html ?? ''); setEdited(false); setIframeSrcdoc(null); setIframeLoaded(false); setVisualEditing(false)
  }

  // Análisis SEO (estilo Yoast) con el contenido real de la página
  const pageData = useMemo(() => (typeof html === 'string' && html && typeof window !== 'undefined' ? extractPage(html) : null), [html])
  const report = useMemo(() => {
    const others = Object.entries(allSeo).filter(([k]) => k !== key)
    return analyzeSeo({ ...seo, path: seo.path || info.path, page: pageData, otherTitles: others.map(([, v]) => v.title || ''), otherKeyphrases: others.map(([, v]) => v.keyphrase || '').filter(Boolean) })
  }, [seo, pageData, allSeo, key, info.path])

  async function save() {
    if (html === null) return
    setSaving(true); setSaved(false); setError(null)
    try {
      const res = await fetch(`${B}/api/admin/texts`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: html }),
      })
      const d = await res.json()
      if (!d.ok) throw new Error(d.error || 'Error al guardar')
      setSaved(true); setEdited(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) { setError(e.message) }
    setSaving(false)
  }

  async function handleUpload(slotKey, file) {
    if (!file) return
    setUploading(slotKey)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('slotKey', slotKey)
    fd.append('alt', slotKey)
    fd.append('label', slotKey)
    const res = await fetch(`${B}/api/admin/upload`, { method: 'POST', body: fd })
    const d = await res.json()
    setUploading(null)
    if (res.ok && d.ok) {
      setMedia(p => ({ ...p, [slotKey]: d.entry }))
      setUploadMsg(p => ({ ...p, [slotKey]: '✓ Imagen actualizada' }))
      setTimeout(() => setUploadMsg(p => ({ ...p, [slotKey]: '' })), 3000)
    } else {
      setUploadMsg(p => ({ ...p, [slotKey]: d.error || 'Error al subir' }))
    }
  }

  function enableVisualEditing() {
    const doc = iframeRef.current?.contentDocument
    if (!doc) return
    // Freeze navigation
    try { doc.defaultView.navTo = () => {} } catch {}
    // Disable all anchor / button navigation
    doc.querySelectorAll('a[href], button[onclick], [onclick]').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation() }, true)
    })
    // Inject edit styles
    const style = doc.createElement('style')
    style.id = 'visual-edit-style'
    style.textContent = `
      [data-editable]:hover { outline: 2px dashed rgba(99,102,241,.5) !important; outline-offset: 2px; cursor: text !important; background: rgba(99,102,241,.04) !important; }
      [data-editable]:focus { outline: 2px solid rgba(99,102,241,.7) !important; outline-offset: 2px; background: rgba(99,102,241,.07) !important; }
      [data-editable] { transition: background .15s, outline .15s; }
      * { user-select: text !important; }
    `
    doc.head.appendChild(style)
    const content = doc.querySelector('[data-page-content="true"]')
    if (!content) return
    // Partes automáticas (listas y formularios): se gestionan en su propia sección del panel
    const DYN = { home: 'Casos de estudio', ind: 'Casos de estudio', casos: 'Casos de estudio', blog: 'Artículos', cursos: 'Cursos', vacantes: 'Vacantes', productos: 'Productos', recursos: 'Artículos, Casos de estudio y Descargables', desc: 'Descargables', form: 'Formularios' }
    content.querySelectorAll('[data-dyn]').forEach(d => {
      const name = d.dataset.dyn, where = name === 'home-posts' ? 'Artículos' : DYN[name.split('-')[0]] || 'su sección'
      ;[...d.children].forEach(c => { c.dataset.dynNote = '1'; c.title = `Se actualiza solo desde Panel → ${where}` })
    })
    style.textContent += `
      [data-dyn-note] { outline: 2px dashed rgba(148,163,184,.8) !important; outline-offset: 4px; cursor: not-allowed !important; }
      [data-dyn-note] * { cursor: not-allowed !important; }
    `
    // Mostrar lo que normalmente está oculto (pestañas, preguntas cerradas) para poder editarlo
    content.querySelectorAll('[hidden]').forEach(el => { if (el.closest('[data-dyn], dialog')) return; el.dataset.wasHidden = '1'; el.removeAttribute('hidden') })
    content.querySelectorAll('details:not([open])').forEach(el => { if (el.closest('[data-dyn]')) return; el.dataset.wasClosed = '1'; el.open = true })
    // Todo elemento con texto propio se vuelve editable (títulos, párrafos, botones, etiquetas, cifras…)
    const SKIP = 'script, style, svg, select, option, input, textarea, iframe, video, [data-dyn], dialog'
    const hasText = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
    origRef.current = new Map()
    content.querySelectorAll('*').forEach(el => {
      if (el.closest(SKIP) || el.parentElement?.closest('[data-editable]')) return
      if (!hasText(el)) return
      origRef.current.set(el, el.innerHTML)
      el.contentEditable = 'true'
      el.dataset.editable = '1'
      el.addEventListener('input', () => setVisualDirty(true))
    })
    setVisualEditing(true)
    setVisualDirty(false)
  }

  async function saveVisual() {
    const doc = iframeRef.current?.contentDocument
    if (!doc) return
    const content = doc.querySelector('[data-page-content="true"]')
    if (!content) return
    if (tpl) {
      // Pares texto original → texto nuevo, válidos para todas las fichas de este tipo
      const map = { ...(html && typeof html === 'object' ? html : {}) }
      const inv = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]))
      for (const [el, orig] of origRef.current) {
        const now = el.innerHTML
        if (now === orig) continue
        const base = inv[orig] ?? orig
        if (now === base) delete map[base]; else map[base] = now
      }
      const value = Object.keys(map).length ? map : null
      setSaving(true); setError(null)
      try {
        const res = await fetch(`${B}/api/admin/texts`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, value }) })
        const d = await res.json()
        if (!d.ok) throw new Error(d.error || 'Error al guardar')
        setHtml(value); setSaved(true); setTimeout(() => setSaved(false), 2500)
      } catch (e) { setError(e.message) }
      setSaving(false)
      setVisualEditing(false); setVisualDirty(false); setIframeLoaded(false); setIframeSrcdoc(null)
      return
    }
    // Strip edit artifacts
    content.querySelectorAll('[data-editable]').forEach(el => {
      el.removeAttribute('contenteditable')
      delete el.dataset.editable
    })
    content.querySelectorAll('[data-dyn-note]').forEach(el => { delete el.dataset.dynNote; el.removeAttribute('title') })
    content.querySelectorAll('[data-was-hidden]').forEach(el => { el.setAttribute('hidden', ''); delete el.dataset.wasHidden })
    content.querySelectorAll('[data-was-closed]').forEach(el => { el.open = false; delete el.dataset.wasClosed })
    const style = doc.getElementById('visual-edit-style')
    if (style) style.remove()
    const newHtml = content.innerHTML
    setHtml(newHtml)
    setSaving(true); setError(null)
    try {
      const res = await fetch(`${B}/api/admin/texts`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: newHtml }),
      })
      const d = await res.json()
      if (!d.ok) throw new Error(d.error || 'Error al guardar')
      setSaved(true); setEdited(true); setTimeout(() => setSaved(false), 2500)
    } catch (e) { setError(e.message) }
    setSaving(false)
    setVisualEditing(false); setVisualDirty(false)
  }

  async function handleDelete(slotKey) {
    const res = await fetch(`${B}/api/admin/upload`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotKey }),
    })
    if (res.ok) {
      setMedia(p => { const n = { ...p }; delete n[slotKey]; return n })
      setUploadMsg(p => ({ ...p, [slotKey]: '✓ Imagen original restaurada' }))
      setTimeout(() => setUploadMsg(p => ({ ...p, [slotKey]: '' })), 3000)
    }
  }

  const tabBtn = (id, label) => (
    <button
      onClick={() => setTab(id)}
      style={{
        padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
        border: `1px solid ${tab === id ? 'var(--adm-accent)' : 'var(--adm-border)'}`,
        background: tab === id ? 'rgba(99,102,241,.12)' : 'var(--adm-surface)',
        color: tab === id ? 'var(--adm-accent)' : 'var(--adm-text)',
        cursor: 'pointer',
      }}
    >{label}</button>
  )

  return (
    <AdminShell title={`Editar · ${info.label}`}>
      <div className="adm-page-header">
        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
            <a href={`${B}/admin/texts`} style={{ fontSize: 12, color: 'var(--adm-muted)', textDecoration: 'none' }}>
              ← Todas las páginas
            </a>
          </div>
          <div className="adm-page-title">{info.label}</div>
          <div className="adm-page-subtitle" style={{ fontFamily: 'monospace', fontSize: 12 }}>
            {info.path}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <a href={`${B}${info.path}`} target="_blank" className="adm-btn adm-btn-secondary adm-btn-sm">
            Ver página ↗
          </a>
          {tab === 'html' && html !== null && (
            <button className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'} adm-btn-sm`} onClick={save} disabled={saving} style={{ minWidth: 120 }}>
              {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar HTML'}
            </button>
          )}
          {tab === 'seo' && (
            <button className={`adm-btn ${seoSaved ? 'adm-btn-secondary' : 'adm-btn-primary'} adm-btn-sm`} onClick={saveSeo} disabled={seoSaving} style={{ minWidth: 120 }}>
              {seoSaving ? 'Guardando…' : seoSaved ? '✓ Guardado' : 'Guardar SEO'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '10px 16px', borderRadius: 8, marginBottom: 16, background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', fontSize: 13, color: '#ef4444' }}>
          {error}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {tabBtn('visual', 'Visual')}
        {!tpl && tabBtn('html', 'Editor HTML')}
        {!tpl && slots.length > 0 && tabBtn('images', `Imágenes (${slots.length})`)}
        {!tpl && tabBtn('seo', <>SEO <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', marginLeft: 6, background: RATING[report.rating].color }} /></>)}
        {!tpl && edited && <button className="adm-btn adm-btn-secondary adm-btn-sm" onClick={restoreOriginal} style={{ marginLeft: 'auto' }} title="Descarta los textos editados de esta página">Restaurar diseño original</button>}
      </div>

      {tpl && (
        <div style={{ padding: '10px 16px', borderRadius: 8, marginBottom: 16, background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.2)', fontSize: 13, lineHeight: 1.5 }}>
          {sampleMissing
            ? 'Aún no hay elementos publicados de este tipo para usar como ejemplo. Publica uno y vuelve aquí.'
            : <>Ejemplo: <strong>{samplePath || 'cargando…'}</strong>. Los textos fijos que cambies (botones, pasos, títulos de sección) se aplican a <strong>todas</strong> las fichas de este tipo. El contenido propio de cada una (título, descripción, fechas…) se edita en su sección del panel.</>}
        </div>
      )}

      {/* Visual editor tab */}
      {tab === 'visual' && (
        <div className="adm-card" style={{ overflow: 'hidden' }}>
          <div className="adm-card-header" style={{ flexWrap: 'wrap', gap: 8 }}>
            <span className="adm-card-title">Editor Visual · {info.label}</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 'auto' }}>
              {!visualEditing ? (
                <button
                  className="adm-btn adm-btn-secondary adm-btn-sm"
                  onClick={enableVisualEditing}
                  disabled={!iframeLoaded}
                  title={!iframeLoaded ? 'Cargando página...' : 'Activar edición visual'}
                >
                  {iframeLoaded ? '✏️  Activar edición' : 'Cargando…'}
                </button>
              ) : (
                <>
                  <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 600 }}>
                    Modo edición — haz clic en cualquier texto
                  </span>
                  <button
                    className={`adm-btn adm-btn-sm ${visualDirty ? 'adm-btn-primary' : 'adm-btn-secondary'}`}
                    onClick={saveVisual}
                    disabled={saving || !visualDirty}
                    style={{ minWidth: 120 }}
                  >
                    {saving ? 'Guardando…' : visualDirty ? 'Guardar cambios' : 'Sin cambios'}
                  </button>
                  <button
                    className="adm-btn adm-btn-secondary adm-btn-sm"
                    onClick={() => { setVisualEditing(false); setVisualDirty(false); setIframeLoaded(false); setIframeSrcdoc(null) }}
                  >
                    Cancelar
                  </button>
                </>
              )}
            </div>
          </div>
          {visualEditing && (
            <div style={{ background: 'rgba(245,158,11,.1)', borderBottom: '2px solid #f59e0b', padding: '7px 16px', fontSize: 12, color: '#92400e', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block', flexShrink: 0 }} />
              Edición activa. Haz clic en cualquier texto para modificarlo. Los enlaces y botones de navegación están desactivados.
            </div>
          )}
          <div style={{ position: 'relative', height: '80vh' }}>
            {!iframeLoaded && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--adm-bg)', zIndex: 2, flexDirection: 'column', gap: 12 }}>
                <div style={{ width: 32, height: 32, border: '3px solid var(--adm-border)', borderTopColor: 'var(--adm-accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Cargando vista previa…</span>
              </div>
            )}
            <iframe
              ref={iframeRef}
              srcDoc={iframeSrcdoc || ''}
              title={`Preview: ${info.label}`}
              onLoad={() => { if (iframeSrcdoc) setIframeLoaded(true) }}
              style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* HTML editor tab */}
      {tab === 'html' && (
        <div className="adm-card">
          <div className="adm-card-header">
            <span className="adm-card-title">Contenido HTML</span>
            <span style={{ fontSize: 11, color: 'var(--adm-muted)', fontWeight: 400 }}>
              Edita el HTML completo de esta página. Los cambios se guardan en texts.json y se aplican en tiempo real.
            </span>
          </div>
          <div className="adm-card-body">
            {html === null ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--adm-muted)', fontSize: 13 }}>
                Cargando contenido…
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginBottom: 10 }}>
                  {html.length.toLocaleString()} caracteres
                </div>
                <textarea
                  value={html}
                  onChange={e => setHtml(e.target.value)}
                  spellCheck={false}
                  style={{
                    width: '100%', minHeight: 500, fontFamily: 'monospace', fontSize: 11.5,
                    lineHeight: 1.55, background: 'var(--adm-bg)', border: '1px solid var(--adm-border)',
                    borderRadius: 8, padding: '12px 14px', color: 'var(--adm-text)',
                    resize: 'vertical', boxSizing: 'border-box',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10, gap: 8 }}>
                  <button
                    className={`adm-btn ${saved ? 'adm-btn-secondary' : 'adm-btn-primary'}`}
                    onClick={save}
                    disabled={saving}
                    style={{ minWidth: 140 }}
                  >
                    {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar cambios'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* SEO tab */}
      {tab === 'seo' && (
        <div className="adm-card">
          <div className="adm-card-header">
            <span className="adm-card-title">SEO · {info.label}</span>
            <button
              className="adm-btn adm-btn-secondary adm-btn-sm"
              onClick={() => setSeo(p => ({
                title:       p.title       || `${info.label} | ${SITE.name}`,
                description: p.description || `${info.label} — ${SITE.defaultDescription}`.slice(0, 160),
                ogImage:     p.ogImage     || (slots[0]?.file || SITE.logo),
              }))}
            >Generar SEO</button>
            <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 20, background: RATING[report.rating].bg, color: RATING[report.rating].color }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: RATING[report.rating].color }} />SEO: {RATING[report.rating].label} · {report.score}/100
            </span>
          </div>
          <div className="adm-card-body adm-form">
            <div className="adm-field">
              <label className="adm-label">Frase clave principal</label>
              <input className="adm-input" value={seo.keyphrase || ''} onChange={e => setSeo(p => ({ ...p, keyphrase: e.target.value }))} placeholder="Ej. análisis de vibraciones en Monterrey" />
              <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4 }}>La búsqueda con la que quieres que encuentren esta página. No se publica; sirve para el análisis.</div>
            </div>
            <div className="adm-field">
              <label className="adm-label">URL de la página</label>
              {key === 'home' ? (
                <input className="adm-input" value={`${domain}/`} disabled />
              ) : (
                <div className="seo-url">
                  <span className="seo-url__domain">{domain}</span>
                  <input className="adm-input" value={seo.path ?? ''} placeholder={info.path} onChange={e => setSeo(p => ({ ...p, path: e.target.value }))} onBlur={e => setSeo(p => ({ ...p, path: slugifyPath(e.target.value, info.path) }))} />
                </div>
              )}
              <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4 }}>
                {key === 'home' ? 'La página de inicio siempre está en la raíz del dominio.' : seo.path && seo.path !== info.path
                  ? <>La dirección original <b>{info.path}</b> redirige sola a la nueva y los enlaces del sitio se actualizan. Vacío = volver a {info.path}</>
                  : <>Vacío = la dirección original ({info.path}). Usa minúsculas y guiones, por ejemplo /quienes-somos/</>}
              </div>
              {seoError && <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 6, fontWeight: 600 }}>{seoError}</div>}
            </div>
            <div className="adm-field">
              <label className="adm-label">Meta título <span style={{ color: 'var(--adm-muted)', fontWeight: 400 }}>({seo.title?.length || 0}/60)</span></label>
              <input
                className="adm-input"
                value={seo.title || ''}
                onChange={e => setSeo(p => ({ ...p, title: e.target.value }))}
                placeholder="Título para Google (40–60 caracteres)"
                maxLength={90}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Meta descripción <span style={{ color: 'var(--adm-muted)', fontWeight: 400 }}>({seo.description?.length || 0}/160)</span></label>
              <textarea
                className="adm-input adm-textarea"
                rows={3}
                value={seo.description || ''}
                onChange={e => setSeo(p => ({ ...p, description: e.target.value }))}
                placeholder="Descripción para Google (120–160 caracteres)"
                maxLength={200}
              />
            </div>

            {/* OG Image con picker */}
            <div className="adm-field">
              <label className="adm-label">OG Image</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="adm-input"
                  value={seo.ogImage || ''}
                  onChange={e => setSeo(p => ({ ...p, ogImage: e.target.value }))}
                  placeholder="/img/og-imagen.jpg"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn-secondary adm-btn-sm"
                  onClick={() => setImgPicker(p => !p)}
                  style={{ flexShrink: 0 }}
                >Biblioteca</button>
              </div>

              {/* Image picker grid */}
              {imgPicker && (() => {
                const uploaded = Object.entries(media).map(([k, v]) => ({ src: v.file, key: k })).filter(x => x.src)
                const defaults = slots.map(s => ({ src: s.def, key: s.key }))
                const all = [...uploaded, ...defaults].filter((x, i, arr) => arr.findIndex(y => y.src === x.src) === i)
                return (
                  <div style={{ marginTop: 8, padding: 12, background: 'var(--adm-bg)', border: '1px solid var(--adm-border)', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginBottom: 8 }}>Haz clic en una imagen para usarla como OG Image, o sube una nueva:</div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', border: '1px dashed var(--adm-border)', borderRadius: 7, cursor: 'pointer', fontSize: 12, color: 'var(--adm-muted)' }}>
                        <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><path d="M8 1v10M3 6l5-5 5 5M2 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                        Subir imagen
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => {
                          const file = e.target.files[0]; if (!file) return
                          const fd = new FormData()
                          fd.append('file', file); fd.append('slotKey', `og-${key}`); fd.append('alt', key); fd.append('label', key)
                          const res = await fetch(`${B}/api/admin/upload`, { method: 'POST', body: fd })
                          const d = await res.json()
                          if (res.ok && d.ok) { setSeo(p => ({ ...p, ogImage: d.entry.file })); setImgPicker(false) }
                        }} />
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
                      {all.length === 0 && <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Sin imágenes disponibles — sube una usando el botón de arriba.</span>}
                      {all.map(({ src, key }) => (
                        <div
                          key={key}
                          onClick={() => { setSeo(p => ({ ...p, ogImage: src })); setImgPicker(false) }}
                          style={{
                            cursor: 'pointer', borderRadius: 6, overflow: 'hidden',
                            border: seo.ogImage === src ? '2px solid var(--adm-accent)' : '2px solid transparent',
                            position: 'relative',
                          }}
                          title={src}
                        >
                          <img src={src} alt="" style={{ width: '100%', height: 70, objectFit: 'cover', display: 'block' }} onError={e => { e.target.parentElement.style.display = 'none' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}

              {seo.ogImage && (
                <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <img src={seo.ogImage} alt="OG preview" style={{ maxHeight: 80, maxWidth: 200, borderRadius: 6, border: '1px solid var(--adm-border)', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none' }} />
                  <div style={{ fontSize: 11, color: 'var(--adm-muted)', lineHeight: 1.4, paddingTop: 4 }}>
                    Vista previa OG Image<br />1200×630 px recomendado
                  </div>
                </div>
              )}
            </div>

            {/* Google SERP preview */}
            <div style={{ background: '#fff', border: '1px solid #dadce0', borderRadius: 8, padding: '14px 16px', fontFamily: 'arial,sans-serif', marginTop: 4 }}>
              <div style={{ fontSize: 11, color: '#4d5156', marginBottom: 4 }}>{domain}{seo.path || info.path}</div>
              <div style={{ fontSize: 18, color: '#1a0dab', lineHeight: 1.3, marginBottom: 4 }}>{seo.title || info.label}</div>
              <div style={{ fontSize: 13.5, color: '#4d5156', lineHeight: 1.58 }}>{seo.description || 'Sin meta descripción'}</div>
            </div>

            {/* Análisis (estilo Yoast) */}
            <div style={{ marginTop: 18 }}>
              {[['seo', 'Análisis SEO'], ['content', 'Contenido'], ['readability', 'Legibilidad']].map(([g, t]) => {
                const list = report.checks.filter(c => c.group === g).sort((a, b) => ({ bad: 0, ok: 1, good: 2 }[a.level] - { bad: 0, ok: 1, good: 2 }[b.level]))
                if (!list.length) return null
                return (
                  <div key={g} style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{t}</div>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
                      {list.map(c => (
                        <li key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.45 }}>
                          <span aria-label={RATING[c.level].label} style={{ width: 10, height: 10, borderRadius: '50%', marginTop: 4, flexShrink: 0, background: RATING[c.level].color }} />
                          <span>{c.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
              <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>El análisis usa el contenido actual de la página ({report.words} palabras visibles). Se actualiza mientras escribes.</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button
                className={`adm-btn ${seoSaved ? 'adm-btn-secondary' : 'adm-btn-primary'}`}
                onClick={saveSeo}
                disabled={seoSaving}
                style={{ minWidth: 140 }}
              >
                {seoSaving ? 'Guardando…' : seoSaved ? '✓ Guardado' : 'Guardar SEO'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Images tab */}
      {tab === 'images' && slots.length > 0 && (
        <div className="adm-card">
          <div className="adm-card-header">
            <span className="adm-card-title">Imágenes de la página</span>
            <span style={{ fontSize: 11, color: 'var(--adm-muted)', fontWeight: 400 }}>
              Reemplaza las imágenes. Los cambios se aplican en tiempo real sin rebuild.
            </span>
          </div>
          <div className="adm-card-body">
            <div className="adm-media-grid">
              {slots.map(({ key: slotKey, label, def }) => {
                const slot = media[slotKey] || {}
                const currentImg = slot.file || def
                const isCustom = !!slot.file
                const isUp = uploading === slotKey
                const msg = uploadMsg[slotKey]

                return (
                  <div key={slotKey} className="adm-media-card">
                    <div className="adm-media-preview" style={{ position: 'relative' }}>
                      <img
                        src={currentImg}
                        alt={label}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => { e.target.style.opacity = 0 }}
                      />
                      {isCustom && (
                        <span style={{
                          position: 'absolute', top: 6, right: 6,
                          background: '#10b981', color: '#fff',
                          fontSize: 10, fontWeight: 700, padding: '2px 6px',
                          borderRadius: 4, letterSpacing: '0.04em',
                        }}>CUSTOM</span>
                      )}
                    </div>
                    <div className="adm-media-info">
                      <div className="adm-media-label">{label}</div>
                      <div style={{ fontSize: 10, opacity: 0.6, marginBottom: 4 }}>
                        {currentImg.split('/').pop()}
                      </div>
                      {msg && (
                        <div style={{ fontSize: 11, color: msg.startsWith('✓') ? '#10b981' : '#ef4444', marginBottom: 4 }}>
                          {msg}
                        </div>
                      )}
                      <input
                        ref={el => inputRefs.current[slotKey] = el}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUpload(slotKey, e.target.files[0])}
                      />
                      <button
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        onClick={() => inputRefs.current[slotKey]?.click()}
                        disabled={isUp}
                        style={{ width: '100%' }}
                      >
                        {isUp ? 'Subiendo…' : isCustom ? 'Reemplazar' : 'Subir imagen'}
                      </button>
                      {isCustom && (
                        <button
                          className="adm-btn adm-btn-sm"
                          onClick={() => handleDelete(slotKey)}
                          style={{ width: '100%', marginTop: 4, background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', color: '#ef4444' }}
                        >
                          Restaurar original
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
