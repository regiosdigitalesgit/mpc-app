'use client'
import { useEffect, useRef, useState } from 'react'

const QUILL_CSS = 'https://cdn.quilljs.com/1.3.7/quill.snow.css'
const QUILL_JS  = 'https://cdn.quilljs.com/1.3.7/quill.min.js'

const TOOLBAR = [
  [{ header: [2, 3, 4, false] }],
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'blockquote'],
  ['clean'],
]

export default function WysiwygEditor({ value = '', onChange, minHeight = 300 }) {
  const [tab, setTab] = useState('visual')
  const [ready, setReady] = useState(false)
  const divRef   = useRef(null)
  const quillRef = useRef(null)
  const valRef   = useRef(value)

  useEffect(() => { valRef.current = value }, [value])

  // Load Quill from CDN once
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.Quill) { setReady(true); return }

    if (!document.getElementById('_ql_css')) {
      const link  = document.createElement('link')
      link.id     = '_ql_css'
      link.rel    = 'stylesheet'
      link.href   = QUILL_CSS
      document.head.appendChild(link)
    }

    const script    = document.createElement('script')
    script.src      = QUILL_JS
    script.onload   = () => setReady(true)
    document.head.appendChild(script)
  }, [])

  // Init Quill
  useEffect(() => {
    if (!ready || quillRef.current || !divRef.current) return
    const q = new window.Quill(divRef.current, {
      theme: 'snow',
      modules: { toolbar: TOOLBAR },
    })
    q.root.innerHTML = valRef.current
    q.on('text-change', () => onChange(q.root.innerHTML))
    quillRef.current = q
  }, [ready])

  function switchTab(t) {
    if (t === tab) return
    if (tab === 'visual' && quillRef.current) onChange(quillRef.current.root.innerHTML)
    if (t === 'visual' && quillRef.current) quillRef.current.root.innerHTML = valRef.current
    setTab(t)
  }

  return (
    <div style={{ border: '1px solid var(--adm-border)', borderRadius: 8, overflow: 'hidden' }}>
      {/* Tabs */}
      <div style={{ display: 'flex', background: 'var(--adm-sidebar, #f8fafc)', borderBottom: '1px solid var(--adm-border)' }}>
        {[
          { id: 'visual', label: 'Editor visual' },
          { id: 'html',   label: 'Código HTML'  },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            style={{
              padding: '8px 18px', fontSize: 13,
              fontWeight: tab === t.id ? 600 : 400,
              color: tab === t.id ? 'var(--adm-primary, #2563eb)' : 'var(--adm-muted, #64748b)',
              background: 'transparent', border: 'none',
              borderBottom: tab === t.id ? '2px solid var(--adm-primary, #2563eb)' : '2px solid transparent',
              cursor: 'pointer', transition: 'all .15s',
            }}
          >
            {t.label}
          </button>
        ))}
        {tab === 'html' && (
          <span style={{
            marginLeft: 'auto', padding: '8px 14px', fontSize: 11.5,
            color: 'var(--adm-muted)', alignSelf: 'center',
            background: '#fef3c7', borderRadius: 4,
          }}>
            Modo técnico
          </span>
        )}
      </div>

      {/* Visual editor */}
      <div style={{ display: tab === 'visual' ? 'block' : 'none' }}>
        {!ready && (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--adm-muted)', fontSize: 13 }}>
            Cargando editor...
          </div>
        )}
        <div ref={divRef} style={{ minHeight, display: ready ? 'block' : 'none' }} />
      </div>

      {/* HTML editor */}
      {tab === 'html' && (
        <>
          <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            style={{
              width: '100%', minHeight, padding: 14, margin: 0,
              fontFamily: 'monospace', fontSize: 12, lineHeight: 1.6,
              border: 'none', outline: 'none', resize: 'vertical',
              background: '#0f172a', color: '#94a3b8',
              boxSizing: 'border-box', display: 'block',
            }}
          />
          <div style={{ padding: '4px 14px 8px', fontSize: 11, color: 'var(--adm-muted)', background: '#0f172a' }}>
            {value.length.toLocaleString()} caracteres
          </div>
        </>
      )}
    </div>
  )
}
