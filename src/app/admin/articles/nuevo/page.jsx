'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminShell from '../../AdminShell'
import WysiwygEditor from '@/components/WysiwygEditor'
import SeoPanel from '@/components/SeoPanel'
import ImageUploader from '@/components/ImageUploader'

const B = ''

export default function ArticleNewPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form,   setForm]   = useState({
    title: '', slug: '', excerpt: '', cover: '', category: '', readTime: '',
    published: false, body: '', seoTitle: '', seoDesc: '', seoKeyword: '',
  })

  function set(k, v) {
    setForm(p => {
      const next = { ...p, [k]: v }
      if (k === 'title' && !p.slug) next.slug = toSlug(v)
      return next
    })
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`${B}/api/admin/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (res.ok) router.push('/admin/articles')
  }

  return (
    <AdminShell title="Nuevo artículo">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Nuevo artículo</div>
          <div className="adm-page-subtitle">Completa la información del artículo</div>
        </div>
        <a href={`${B}/admin/articles`} className="adm-btn adm-btn-secondary">← Volver</a>
      </div>

      <form onSubmit={save}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* Main */}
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
                    <input className="adm-input" value={form.slug} onChange={e => set('slug', e.target.value)} placeholder="mi-articulo" style={{ flex: 1 }} />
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
                  title={form.seoTitle}
                  description={form.seoDesc}
                  slug={form.slug}
                  keyword={form.seoKeyword}
                  onChange={set}
                />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <button type="submit" className="adm-btn adm-btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={saving}>
              {saving ? 'Creando...' : 'Crear artículo'}
            </button>

            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Publicación</span></div>
              <div className="adm-card-body adm-form">
                <div className="adm-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <label className="adm-toggle">
                    <input type="checkbox" checked={form.published} onChange={e => set('published', e.target.checked)} />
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
                  <input className="adm-input" value={form.readTime} onChange={e => set('readTime', e.target.value)} placeholder="5 min" />
                </div>
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Imagen de portada</span></div>
              <div className="adm-card-body adm-form">
                <ImageUploader
                  value={form.cover}
                  onChange={url => set('cover', url)}
                  slotKey="article-nuevo"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </AdminShell>
  )
}

function toSlug(str) {
  return str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
