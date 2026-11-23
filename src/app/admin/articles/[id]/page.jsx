'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import AdminShell from '../../AdminShell'
import WysiwygEditor from '@/components/WysiwygEditor'
import SeoPanel from '@/components/SeoPanel'
import ImageUploader from '@/components/ImageUploader'

const B = ''

export default function ArticleEditPage() {
  const router = useRouter()
  const { id } = useParams()
  const [saving, setSaving] = useState(false)
  const [saved,  setSaved]  = useState(false)
  const [form,   setForm]   = useState(null)

  useEffect(() => {
    fetch(`${B}/api/admin/articles/${id}`).then(r => r.json()).then(setForm)
  }, [id])

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    await fetch(`${B}/api/admin/articles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!form) return <AdminShell title="Cargando..."><div className="adm-empty">Cargando artículo...</div></AdminShell>

  return (
    <AdminShell title="Editar artículo">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Editar artículo</div>
          <div className="adm-page-subtitle">{form.title}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {form.slug && (
            <a href={`${B}/blog/${form.slug}/`} target="_blank" className="adm-btn adm-btn-secondary adm-btn-sm">
              Ver en sitio ↗
            </a>
          )}
          <a href={`${B}/admin/articles`} className="adm-btn adm-btn-secondary">← Volver</a>
        </div>
      </div>

      <form onSubmit={save}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* Main column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Contenido</span></div>
              <div className="adm-card-body adm-form">
                <div className="adm-field">
                  <label className="adm-label">Título *</label>
                  <input className="adm-input" value={form.title} onChange={e => set('title', e.target.value)} required />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Slug (URL)</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--adm-muted)', flexShrink: 0 }}>/blog/</span>
                    <input className="adm-input" value={form.slug} onChange={e => set('slug', e.target.value)} style={{ flex: 1 }} />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Resumen (aparece en el listado)</label>
                  <textarea className="adm-input adm-textarea" rows={3} value={form.excerpt} onChange={e => set('excerpt', e.target.value)} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Cuerpo del artículo</label>
                  <WysiwygEditor value={form.body || ''} onChange={v => set('body', v)} minHeight={360} />
                </div>
              </div>
            </div>

            {/* SEO */}
            <div className="adm-card">
              <div className="adm-card-header">
                <span className="adm-card-title">SEO</span>
                <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Optimización para buscadores</span>
              </div>
              <div className="adm-card-body adm-form">
                <SeoPanel
                  title={form.seoTitle || ''}
                  description={form.seoDesc || ''}
                  slug={form.slug || ''}
                  keyword={form.seoKeyword || ''}
                  onChange={set}
                />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Save button */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                type="submit"
                className="adm-btn adm-btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
              {saved && <span style={{ fontSize: 13, color: '#10b981' }}>✓ Guardado</span>}
            </div>

            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Publicación</span></div>
              <div className="adm-card-body adm-form">
                <div className="adm-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <label className="adm-toggle">
                    <input type="checkbox" checked={!!form.published} onChange={e => set('published', e.target.checked)} />
                    <span className="adm-toggle-slider" />
                  </label>
                  <span className="adm-label" style={{ margin: 0 }}>Publicado</span>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Categoría (tema)</label>
                  <input className="adm-input" list="art-topics" value={form.category || ''} onChange={e => set('category', e.target.value)} placeholder="Monitoreo de condición" />
                  <datalist id="art-topics">{['Monitoreo de condición', 'Análisis de vibraciones', 'Termografía infrarroja', 'Motores eléctricos', 'Confiabilidad', 'Plataforma ORIOS'].map(t => <option key={t} value={t} />)}</datalist>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Tipo de contenido</label>
                  <select className="adm-input" value={form.type || 'Artículo'} onChange={e => set('type', e.target.value)}>
                    {['Artículo', 'Guía', 'Noticia'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Autor</label>
                  <input className="adm-input" value={form.author || ''} onChange={e => set('author', e.target.value)} placeholder="Equipo MPC" />
                </div>
                <div className="adm-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <label className="adm-toggle">
                    <input type="checkbox" checked={!!form.featured} onChange={e => set('featured', e.target.checked)} />
                    <span className="adm-toggle-slider" />
                  </label>
                  <span className="adm-label" style={{ margin: 0 }}>Destacado en Blog y Recursos</span>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Tiempo de lectura</label>
                  <input className="adm-input" value={form.readTime || ''} onChange={e => set('readTime', e.target.value)} placeholder="5 min" />
                </div>
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Imagen de portada</span></div>
              <div className="adm-card-body adm-form">
                <ImageUploader
                  value={form.cover || ''}
                  onChange={url => set('cover', url)}
                  slotKey={`article-${id}`}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </AdminShell>
  )
}
