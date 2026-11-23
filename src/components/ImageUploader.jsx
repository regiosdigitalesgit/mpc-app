'use client'
import { useState, useRef } from 'react'

const B = ''

export default function ImageUploader({ value, onChange, slotKey = 'upload', defaultSrc = '', label = '', contain = false }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Máximo 8MB'); return }
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('slotKey', slotKey)
      fd.append('alt', label || slotKey)
      const res = await fetch(`${B}/api/admin/upload`, { method: 'POST', body: fd })
      const data = await res.json()
      if (data.path) { onChange(data.path); setError('') }
      else setError(data.error || 'Error al subir')
    } catch {
      setError('Error de conexión')
    }
    setUploading(false)
    e.target.value = ''
  }

  const isCustom = !!value && value !== defaultSrc
  const displaySrc = value || defaultSrc

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />

      {displaySrc ? (
        <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
          <img
            src={displaySrc}
            alt={label || slotKey}
            style={{ width: '100%', display: 'block', objectFit: contain ? 'contain' : 'cover', background: contain === 'dark' ? '#0b1a3a' : contain ? '#f3f5f9' : undefined, padding: contain ? 16 : 0, boxSizing: 'border-box', aspectRatio: '16/9', maxHeight: 220 }}
            onError={e => { e.target.style.display = 'none' }}
          />
          {!isCustom && (
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'rgba(0,0,0,.55)', padding: '5px 10px',
              fontSize: 11, color: 'rgba(255,255,255,.85)', textAlign: 'center',
            }}>
              Imagen actual del sitio · sube una nueva para reemplazarla
            </div>
          )}
          <div
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'flex-end', padding: 10, gap: 6, opacity: 0, transition: 'opacity .2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,.45)'; e.currentTarget.style.opacity = '1' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0)'; e.currentTarget.style.opacity = '0' }}
          >
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              style={{ flex: 1, padding: '7px 12px', background: '#fff', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#1e293b' }}
            >
              {uploading ? 'Subiendo...' : isCustom ? 'Cambiar imagen' : 'Subir imagen personalizada'}
            </button>
            {isCustom && (
              <button
                type="button"
                onClick={() => onChange('')}
                style={{ padding: '7px 10px', background: '#ef4444', border: 'none', borderRadius: 6, fontSize: 12, color: '#fff', cursor: 'pointer', fontWeight: 600 }}
                title="Restaurar imagen original"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          style={{
            width: '100%', aspectRatio: '16/9', borderRadius: 8,
            background: '#f8fafc', border: '2px dashed var(--adm-border)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            cursor: uploading ? 'default' : 'pointer', gap: 10, transition: 'border-color .2s, background .2s',
          }}
          onMouseEnter={e => { if (!uploading) { e.currentTarget.style.borderColor = 'var(--adm-primary)'; e.currentTarget.style.background = '#eff6ff' } }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--adm-border)'; e.currentTarget.style.background = '#f8fafc' }}
        >
          {uploading ? (
            <>
              <div style={{ width: 32, height: 32, border: '3px solid var(--adm-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Subiendo imagen...</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" width="36" height="36" style={{ color: '#94a3b8' }}>
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--adm-text)' }}>Haz clic para subir una imagen</div>
                <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>JPG, PNG, WebP · Máx 8MB</div>
              </div>
            </>
          )}
        </div>
      )}

      {error && <div style={{ color: '#ef4444', fontSize: 12, marginTop: 6 }}>{error}</div>}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
