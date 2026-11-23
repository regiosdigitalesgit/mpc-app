'use client'
import { useEffect, useState } from 'react'
import AdminShell from '../AdminShell'
import { PAGE_GROUPS, TEMPLATE_GROUP } from '@/site.config'

const B = ''

// Las páginas salen de src/site.config.js (PAGE_GROUPS)
const SECTIONS = [...PAGE_GROUPS, TEMPLATE_GROUP]

export default function TextsPage() {
  const [saved, setSaved] = useState({})

  useEffect(() => {
    fetch(`${B}/api/admin/texts`).then(r => r.json()).then(d => setSaved(d || {}))
  }, [])

  const totalPages    = SECTIONS.flatMap(s => s.pages).length
  const customCount   = SECTIONS.flatMap(s => s.pages).filter(p => saved[p.key] !== undefined).length

  return (
    <AdminShell title="Páginas del sitio">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Páginas del sitio</div>
          <div className="adm-page-subtitle">{customCount} de {totalPages} páginas editadas · Texto, imágenes y SEO en un solo editor</div>
        </div>
      </div>

      {SECTIONS.map(section => (
        <div key={section.label} className="adm-card" style={{ marginBottom: 16 }}>
          <div className="adm-card-header">
            <span className="adm-card-title">{section.label}</span>
            {section.note && (
              <span style={{ fontSize: 12, color: 'var(--adm-muted)', fontWeight: 400 }}>{section.note}</span>
            )}
          </div>
          <div className="adm-card-body" style={{ padding: 0 }}>
            <table className="adm-table">
              <tbody>
                {section.pages.map(p => {
                  const isCustom = saved[p.key] !== undefined
                  return (
                    <tr key={p.key}>
                      <td style={{ fontWeight: 500, width: '40%' }}>{p.label}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--adm-muted)' }}>{p.path}</td>
                      <td style={{ width: 130, textAlign: 'center' }}>
                        <span className={`adm-badge ${isCustom ? 'adm-badge-green' : 'adm-badge-gray'}`}>
                          {isCustom ? 'Personalizada' : 'Original'}
                        </span>
                      </td>
                      <td style={{ width: 180 }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <a href={`${B}/admin/texts/${p.key}`} className="adm-btn adm-btn-primary adm-btn-sm">
                            Editar
                          </a>
                          <a href={`${B}${p.path}`} target="_blank" className="adm-btn adm-btn-secondary adm-btn-sm">
                            Ver
                          </a>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </AdminShell>
  )
}
