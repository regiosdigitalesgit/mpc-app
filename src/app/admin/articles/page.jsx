'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'

const B = ''

export default function ArticlesPage() {
  const [items, setItems] = useState([])

  useEffect(() => {
    fetch(`${B}/api/admin/articles`).then(r => r.json()).then(setItems)
  }, [])

  async function togglePublished(item) {
    await fetch(`${B}/api/admin/articles/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !item.published }),
    })
    setItems(prev => prev.map(a => a.id === item.id ? { ...a, published: !a.published } : a))
  }

  async function del(id) {
    if (!confirm('¿Eliminar este artículo?')) return
    await fetch(`${B}/api/admin/articles/${id}`, { method: 'DELETE' })
    setItems(prev => prev.filter(a => a.id !== id))
  }

  return (
    <AdminShell title="Artículos">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Artículos</div>
          <div className="adm-page-subtitle">{items.length} artículos en total</div>
        </div>
        <a href={`${B}/admin/articles/nuevo`} className="adm-btn adm-btn-primary">
          + Nuevo artículo
        </a>
      </div>

      <div className="adm-card">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td colSpan={5}>
                  <div className="adm-empty">
                    <div className="adm-empty-title">Sin artículos</div>
                    <div>Crea el primer artículo del blog</div>
                  </div>
                </td></tr>
              )}
              {items.map(a => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 500 }}>{a.title}</td>
                  <td><span className="adm-badge adm-badge-blue">{a.category || '—'}</span></td>
                  <td>
                    <button
                      onClick={() => togglePublished(a)}
                      className={`adm-badge ${a.published ? 'adm-badge-green' : 'adm-badge-gray'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                    >
                      {a.published ? 'Publicado' : 'Borrador'}
                    </button>
                  </td>
                  <td style={{ color: 'var(--adm-muted)', fontSize: 12 }}>
                    {new Date(a.createdAt).toLocaleDateString('es-MX')}
                  </td>
                  <td>
                    <div className="adm-table-actions">
                      <a href={`${B}/admin/articles/${a.id}`} className="adm-btn adm-btn-secondary adm-btn-sm">Editar</a>
                      <button onClick={() => del(a.id)} className="adm-btn adm-btn-danger adm-btn-sm">Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}
