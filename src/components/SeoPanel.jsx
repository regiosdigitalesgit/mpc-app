'use client'
import { useState } from 'react'

const MAX_TITLE = 60
const MAX_DESC  = 160
const MIN_TITLE = 40
const MIN_DESC  = 120

function meter(val, min, max) {
  const pct   = Math.min(100, Math.round((val / max) * 100))
  const color = val >= min && val <= max ? '#10b981' : val > 0 ? '#f59e0b' : '#e2e8f0'
  return { pct, color }
}

function escape(str) {
  return (str || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function highlight(text, kw) {
  if (!kw || !text) return escape(text)
  const esc  = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re   = new RegExp(`(${esc})`, 'gi')
  return escape(text).replace(re, '<mark style="background:#fef08a;color:#713f12;border-radius:2px">$1</mark>')
}

export default function SeoPanel({ title = '', description = '', slug = '', keyword = '', baseUrl = 'mpc.mx/blog', onChange }) {
  const [tab, setTab] = useState('google')

  const kw          = keyword.toLowerCase().trim()
  const titleLen    = title.length
  const descLen     = description.length
  const displayUrl  = slug ? `${baseUrl}/${slug}` : baseUrl
  const displayTitle = title || 'Título del artículo'
  const displayDesc  = description || 'Escribe una meta descripción para que aparezca en los resultados de búsqueda de Google...'

  const tm = meter(titleLen, MIN_TITLE, MAX_TITLE)
  const dm = meter(descLen,  MIN_DESC,  MAX_DESC)

  const checks = [
    {
      ok:   titleLen >= MIN_TITLE && titleLen <= MAX_TITLE,
      warn: titleLen > 0 && (titleLen < MIN_TITLE || titleLen > MAX_TITLE),
      label: 'Meta título',
      msg:   titleLen === 0 ? 'Sin meta título' :
             titleLen < MIN_TITLE ? `Muy corto — ${MIN_TITLE - titleLen} caracteres más` :
             titleLen > MAX_TITLE ? `Muy largo — ${titleLen - MAX_TITLE} caracteres extra` :
             'Longitud óptima',
    },
    {
      ok:   descLen >= MIN_DESC && descLen <= MAX_DESC,
      warn: descLen > 0 && (descLen < MIN_DESC || descLen > MAX_DESC),
      label: 'Meta descripción',
      msg:   descLen === 0 ? 'Sin meta descripción' :
             descLen < MIN_DESC ? `Muy corta — ${MIN_DESC - descLen} caracteres más` :
             descLen > MAX_DESC ? `Muy larga — ${descLen - MAX_DESC} caracteres extra` :
             'Longitud óptima',
    },
    {
      ok:   !!(kw && title.toLowerCase().includes(kw)),
      warn: !!(kw && !title.toLowerCase().includes(kw)),
      label: 'Palabra clave en título',
      msg:   !kw ? 'Define una palabra clave primero' :
             title.toLowerCase().includes(kw) ? 'Aparece en el título' :
             'No aparece en el título',
    },
    {
      ok:   !!(kw && description.toLowerCase().includes(kw)),
      warn: !!(kw && !description.toLowerCase().includes(kw)),
      label: 'Palabra clave en descripción',
      msg:   !kw ? 'Define una palabra clave primero' :
             description.toLowerCase().includes(kw) ? 'Aparece en la descripción' :
             'No aparece en la descripción',
    },
  ]

  const score      = checks.filter(c => c.ok).length
  const scoreColor = score >= 3 ? '#10b981' : score >= 2 ? '#f59e0b' : '#ef4444'
  const scoreLabel = score >= 3 ? 'Bueno' : score >= 2 ? 'Mejorable' : 'Incompleto'

  const TABS = [
    { id: 'google', label: 'Google' },
    { id: 'social', label: 'Redes sociales' },
    { id: 'checks', label: 'Análisis' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Keyword */}
      <div className="adm-field" style={{ margin: 0 }}>
        <label className="adm-label">Palabra clave objetivo</label>
        <input
          className="adm-input"
          value={keyword}
          onChange={e => onChange('seoKeyword', e.target.value)}
          placeholder="ej. empaque industrial JIT"
        />
        <span style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 3 }}>
          La frase que quieres que encuentren en Google
        </span>
      </div>

      {/* Meta title */}
      <div className="adm-field" style={{ margin: 0 }}>
        <label className="adm-label">Meta título</label>
        <input
          className="adm-input"
          value={title}
          onChange={e => onChange('seoTitle', e.target.value)}
          placeholder="Título para Google (40–60 caracteres)"
        />
      </div>

      {/* Meta desc */}
      <div className="adm-field" style={{ margin: 0 }}>
        <label className="adm-label">Meta descripción</label>
        <textarea
          className="adm-input adm-textarea"
          rows={3}
          value={description}
          onChange={e => onChange('seoDesc', e.target.value)}
          placeholder="Descripción para Google (120–160 caracteres)"
        />
      </div>

      {/* Score */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid var(--adm-border)' }}>
        <div style={{
          width: 40, height: 40, borderRadius: '50%', background: scoreColor,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
        }}>
          {score}/4
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: scoreColor }}>{scoreLabel}</div>
          <div style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 1 }}>{score} de 4 criterios cumplidos</div>
        </div>
        {/* Length meters */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {[{ label: 'Título', m: tm, val: titleLen, max: MAX_TITLE }, { label: 'Desc', m: dm, val: descLen, max: MAX_DESC }].map(x => (
            <div key={x.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--adm-muted)', marginBottom: 2 }}>
                <span>{x.label}</span><span style={{ color: x.m.color }}>{x.val}/{x.max}</span>
              </div>
              <div style={{ height: 3, background: '#e2e8f0', borderRadius: 4 }}>
                <div style={{ height: '100%', width: `${x.m.pct}%`, background: x.m.color, borderRadius: 4, transition: 'width .3s' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview tabs */}
      <div>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--adm-border)', marginBottom: 12 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 14px', fontSize: 12.5,
                fontWeight: tab === t.id ? 600 : 400,
                color: tab === t.id ? 'var(--adm-primary)' : 'var(--adm-muted)',
                background: 'none', border: 'none',
                borderBottom: tab === t.id ? '2px solid var(--adm-primary)' : '2px solid transparent',
                cursor: 'pointer', marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Google preview */}
        {tab === 'google' && (
          <div style={{ background: '#fff', border: '1px solid #dadce0', borderRadius: 8, padding: '14px 16px', fontFamily: 'arial, sans-serif' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{ width: 26, height: 26, background: '#e8eaed', borderRadius: '50%' }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#202124' }}>MPC México</div>
                <div style={{ fontSize: 11, color: '#4d5156' }}>{displayUrl}</div>
              </div>
            </div>
            <div
              style={{ fontSize: 18, color: '#1a0dab', lineHeight: 1.3, marginBottom: 4, cursor: 'pointer' }}
              dangerouslySetInnerHTML={{ __html: highlight(displayTitle, kw) }}
            />
            <div
              style={{ fontSize: 13.5, color: '#4d5156', lineHeight: 1.58 }}
              dangerouslySetInnerHTML={{ __html: highlight(displayDesc, kw) }}
            />
          </div>
        )}

        {/* Social preview */}
        {tab === 'social' && (
          <div style={{ border: '1px solid #dadde1', borderRadius: 6, overflow: 'hidden', maxWidth: 380, fontFamily: 'Helvetica, Arial, sans-serif' }}>
            <div style={{ background: '#ddd', aspectRatio: '1.91', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 48 48" fill="none" style={{ width: 40, height: 40, opacity: .3 }}>
                <rect x="4" y="8" width="40" height="32" rx="3" stroke="#555" strokeWidth="2"/>
                <circle cx="18" cy="20" r="4" stroke="#555" strokeWidth="2"/>
                <path d="M4 34l10-10 8 8 6-6 16 12" stroke="#555" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{ padding: '8px 12px 10px', background: '#f2f3f5' }}>
              <div style={{ fontSize: 10, color: '#8a8d91', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>MPC.MX</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1c1e21', marginBottom: 3 }}>{displayTitle}</div>
              <div style={{ fontSize: 12, color: '#606770', lineHeight: 1.4 }}>{description?.slice(0, 120) || displayDesc.slice(0, 120)}</div>
            </div>
          </div>
        )}

        {/* Checklist */}
        {tab === 'checks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {checks.map((c, i) => (
              <div
                key={i}
                style={{
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                  padding: '9px 12px', borderRadius: 7,
                  background: c.ok ? '#f0fdf4' : c.warn ? '#fffbeb' : '#f8fafc',
                  border: `1px solid ${c.ok ? '#bbf7d0' : c.warn ? '#fde68a' : '#e2e8f0'}`,
                }}
              >
                <span style={{ fontSize: 15, flexShrink: 0, marginTop: 1 }}>
                  {c.ok ? '✅' : c.warn ? '⚠️' : '○'}
                </span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: c.ok ? '#15803d' : c.warn ? '#92400e' : 'var(--adm-text)' }}>{c.label}</div>
                  <div style={{ fontSize: 12, color: c.ok ? '#15803d' : c.warn ? '#b45309' : 'var(--adm-muted)', marginTop: 1 }}>{c.msg}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
