'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import { PAGE_GROUPS } from '@/site.config'
import { analyzeSeo, extractPage, RATING } from '@/lib/seo-analysis'

const B = ''

// Resumen de salud SEO de todas las páginas. Solo lectura: el SEO se edita en cada página
// (Editar páginas → página → pestaña SEO), para que exista un solo lugar donde cambiarlo.
// Dominio del sitio: dirección oficial que ven Google y las redes (canonical, sitemap, etc.)
function DomainCard() {
  const [url, setUrl] = useState('')
  const [def, setDef] = useState('')
  const [msg, setMsg] = useState(null)
  useEffect(() => { fetch(`${B}/api/admin/seo/site`).then(r => r.json()).then(d => { setUrl(d.url || ''); setDef(d.default || '') }).catch(() => {}) }, [])
  async function save() {
    setMsg(null)
    const res = await fetch(`${B}/api/admin/seo/site`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) return setMsg({ bad: true, text: d.error || 'No se pudo guardar.' })
    setUrl(d.url); setMsg({ text: 'Guardado. Canonical, sitemap y datos estructurados ya usan este dominio.' })
  }
  return (
    <div className="adm-card" style={{ marginBottom: 16 }}>
      <div className="adm-card-header"><span className="adm-card-title">Dominio del sitio</span></div>
      <div className="adm-card-body adm-form">
        <div className="adm-field">
          <label className="adm-label">Dirección oficial</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input className="adm-input" style={{ flex: '1 1 260px' }} value={url} placeholder={def} onChange={e => setUrl(e.target.value)} />
            <button className="adm-btn adm-btn-primary" onClick={save}>Guardar dominio</button>
          </div>
          <div style={{ fontSize: 11, color: 'var(--adm-muted)', marginTop: 4 }}>Es la dirección con la que Google indexa el sitio. Escríbela con https y sin diagonal final, por ejemplo https://mpc.mx. La URL de cada página se cambia en su pestaña SEO.</div>
          {msg && <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, color: msg.bad ? '#b91c1c' : '#15803d' }}>{msg.text}</div>}
        </div>
      </div>
    </div>
  )
}

export default function SeoOverview() {
  const [rows, setRows] = useState(null)

  useEffect(() => {
    (async () => {
      const seo = await (await fetch(`${B}/api/admin/seo`)).json()
      const pages = PAGE_GROUPS.flatMap(g => g.pages.map(p => ({ ...p, group: g.label })))
      const out = await Promise.all(pages.map(async p => {
        const src = await (await fetch(`${B}/api/admin/texts?key=${encodeURIComponent(p.key)}`)).json().catch(() => ({}))
        const data = seo[p.key] || {}
        const others = Object.entries(seo).filter(([k]) => k !== p.key)
        const r = analyzeSeo({ ...data, path: data.path || p.path, page: src.html ? extractPage(src.html) : null, otherTitles: others.map(([, v]) => v.title || ''), otherKeyphrases: others.map(([, v]) => v.keyphrase || '').filter(Boolean) })
        return { ...p, data, r, issues: r.checks.filter(c => c.level === 'bad') }
      }))
      setRows(out)
    })()
  }, [])

  const avg = rows ? Math.round(rows.reduce((t, x) => t + x.r.score, 0) / rows.length) : 0
  const counts = rows ? ['good', 'ok', 'bad'].map(k => rows.filter(x => x.r.rating === k).length) : [0, 0, 0]

  return (
    <AdminShell title="Salud SEO">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Salud SEO</div>
          <div className="adm-page-subtitle">Calificación de cada página. Para cambiar el SEO de una página, ábrela con «Editar SEO».</div>
        </div>
      </div>

      <DomainCard />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="adm-card" style={{ padding: '14px 16px' }}><div style={{ fontSize: 24, fontWeight: 700 }}>{rows ? `${avg}/100` : '…'}</div><div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Promedio del sitio</div></div>
        {['good', 'ok', 'bad'].map((k, i) => (
          <div key={k} className="adm-card" style={{ padding: '14px 16px' }}><div style={{ fontSize: 24, fontWeight: 700, color: RATING[k].color }}>{rows ? counts[i] : '…'}</div><div style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{RATING[k].label}</div></div>
        ))}
      </div>

      <div className="adm-card">
        {!rows ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--adm-muted)' }}>Analizando páginas…</div> : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Página</th><th>Frase clave</th><th>Título SEO</th><th>Calificación</th><th>Pendientes</th><th></th></tr></thead>
              <tbody>
                {rows.map(x => (
                  <tr key={x.key}>
                    <td><div style={{ fontWeight: 600, fontSize: 14 }}>{x.label}</div><div style={{ fontSize: 11, color: 'var(--adm-muted)', fontFamily: 'monospace' }}>{x.data.path || x.path}{x.data.path ? <span style={{ fontFamily: 'inherit', marginLeft: 6 }}>(antes {x.path})</span> : null}</div></td>
                    <td style={{ fontSize: 13 }}>{x.data.keyphrase || <span style={{ color: '#dc2626' }}>Sin definir</span>}</td>
                    <td style={{ fontSize: 13, maxWidth: 320 }}>{x.data.title || <span style={{ color: '#dc2626' }}>Sin título</span>}</td>
                    <td><span style={{ fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: RATING[x.r.rating].bg, color: RATING[x.r.rating].color, whiteSpace: 'nowrap' }}>{RATING[x.r.rating].label} · {x.r.score}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--adm-muted)', maxWidth: 280 }}>{x.issues.length ? x.issues.slice(0, 2).map(c => c.text).join(' · ') : '—'}</td>
                    <td><a className="adm-btn adm-btn-secondary adm-btn-sm" href={`${B}/admin/texts/${x.key}?tab=seo`}>Editar SEO</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="adm-card" style={{ marginTop: 16 }}>
        <div className="adm-card-header"><span className="adm-card-title">SEO técnico (automático)</span></div>
        <div className="adm-card-body" style={{ fontSize: 13, lineHeight: 1.7 }}>
          <div>Estas piezas se generan solas a partir del contenido; no requieren edición:</div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            <li><a href="/sitemap.xml" target="_blank">Mapa del sitio</a> con todas las páginas y artículos.</li>
            <li><a href="/robots.txt" target="_blank">robots.txt</a>: permite a Google, Bing y a los asistentes de IA (ChatGPT, Perplexity, Gemini, Grok…) leer el sitio; bloquea el panel.</li>
            <li><a href="/llms.txt" target="_blank">llms.txt</a>: resumen de MPC, sus servicios, cursos y productos para asistentes de IA.</li>
            <li>Datos estructurados (Schema.org) en cada página: empresa, servicios, productos, cursos, vacantes, artículos, preguntas frecuentes y migas de pan.</li>
          </ul>
        </div>
      </div>
    </AdminShell>
  )
}
