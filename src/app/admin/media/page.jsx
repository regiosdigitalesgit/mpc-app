'use client'
import { useEffect, useState, useRef } from 'react'
import AdminShell from '../AdminShell'

const B = ''

// Los espacios de imagen se detectan solos en cada página (ver src/lib/media-slots.js)

export default function MediaPage() {
  const [media, setMedia] = useState({})
  const [SECTIONS, setSections] = useState([])
  const [uploading, setUploading] = useState(null)
  const [uploadMsg, setUploadMsg] = useState({})
  const [deleting, setDeleting] = useState(null)
  const inputRefs = useRef({})

  useEffect(() => {
    fetch(`${B}/api/admin/slots`)
      .then(r => r.ok ? r.json() : [])
      .then(groups => setSections((Array.isArray(groups) ? groups : []).flatMap(g => g.pages.map(p => ({
        title: `${g.label} · ${p.label}`,
        path: p.path,
        slots: p.slots.map(sl => ({ key: sl.key, label: sl.label, default: sl.def })),
      })))))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetch(`${B}/api/admin/upload`)
      .then(r => r.ok ? r.json() : {})
      .then(d => setMedia(d || {}))
      .catch(() => {})
  }, [])

  async function handleDelete(slotKey) {
    setDeleting(slotKey)
    const res = await fetch(`${B}/api/admin/upload`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotKey }),
    })
    setDeleting(null)
    if (res.ok) {
      setMedia(p => { const n = { ...p }; delete n[slotKey]; return n })
      setUploadMsg(p => ({ ...p, [slotKey]: '✓ Restaurada original' }))
      setTimeout(() => setUploadMsg(p => ({ ...p, [slotKey]: '' })), 3000)
    } else {
      setUploadMsg(p => ({ ...p, [slotKey]: 'Error al eliminar' }))
    }
  }

  async function handleUpload(slotKey, defaultPath, file) {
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
      setUploadMsg(p => ({ ...p, [slotKey]: '✓ Actualizada' }))
      setTimeout(() => setUploadMsg(p => ({ ...p, [slotKey]: '' })), 3000)
    } else {
      setUploadMsg(p => ({ ...p, [slotKey]: d.error || 'Error' }))
    }
  }

  const totalSlots = SECTIONS.reduce((n, s) => n + s.slots.length, 0)
  const customCount = Object.keys(media).length

  return (
    <AdminShell title="Imágenes">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Gestión de Imágenes</div>
          <div className="adm-page-subtitle">{customCount} imágenes reemplazadas de {totalSlots} slots disponibles</div>
        </div>
      </div>

      {SECTIONS.map(section => (
        <div key={section.title} style={{ marginBottom: 32 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--adm-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, paddingBottom: 6, borderBottom: '1px solid var(--adm-border)' }}>
            {section.title}
          </div>
          <div className="adm-media-grid">
            {section.slots.map(({ key: slotKey, label, default: defaultPath }) => {
              const slot = media[slotKey] || {}
              const currentImg = slot.file || defaultPath
              const isUploading = uploading === slotKey
              const isDeleting = deleting === slotKey
              const msg = uploadMsg[slotKey]
              const isCustom = !!slot.file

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
                    <div className="adm-media-path" style={{ fontSize: 10, opacity: 0.6 }}>
                      {currentImg.split('/').pop()}
                    </div>
                    {msg && (
                      <div style={{ fontSize: 11, color: msg.startsWith('✓') ? '#10b981' : '#ef4444', marginTop: 2 }}>
                        {msg}
                      </div>
                    )}
                    <div style={{ marginTop: 6 }}>
                      <input
                        ref={el => inputRefs.current[slotKey] = el}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUpload(slotKey, defaultPath, e.target.files[0])}
                      />
                      <button
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        onClick={() => inputRefs.current[slotKey]?.click()}
                        disabled={isUploading || isDeleting}
                        style={{ width: '100%' }}
                      >
                        {isUploading ? 'Subiendo...' : isCustom ? 'Reemplazar' : 'Subir nueva'}
                      </button>
                      {isCustom && (
                        <button
                          className="adm-btn adm-btn-sm"
                          onClick={() => handleDelete(slotKey)}
                          disabled={isDeleting || isUploading}
                          style={{ width: '100%', marginTop: 4, background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', color: '#ef4444' }}
                        >
                          {isDeleting ? 'Eliminando...' : 'Restaurar original'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </AdminShell>
  )
}
