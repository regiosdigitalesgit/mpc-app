'use client'
// Listado y editor genéricos para casos de estudio, productos y vacantes.
// Cada colección define sus campos en CONFIG; la API es /api/admin/collections/<name>.
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AdminShell from '@/app/admin/AdminShell'
import WysiwygEditor from '@/components/WysiwygEditor'
import ImageUploader from '@/components/ImageUploader'

const slugify = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const CONFIG = {
  courses: {
    title: 'Cursos', singular: 'curso', nuevo: 'Nuevo curso', este: 'este curso', base: '/cursos/',
    titleKey: 'title', badgeKey: 'code',
    main: [
      { key: 'title', label: 'Nombre del curso *', required: true },
      { key: 'slug', label: 'Slug (URL)', type: 'slug' },
      { key: 'editions', label: 'Fechas del curso (convocatorias). Una fecha desaparece sola cuando termina; desactívala si se cancela', type: 'editions' },
      { key: 'description', label: 'Descripción (aparece bajo el título y en el listado)', type: 'textarea' },
      { key: 'profile', label: 'Perfil del analista: qué podrá hacer al certificarse', type: 'textarea' },
      { key: 'skills', label: 'Habilidades (una por línea: título | texto)', type: 'textarea' },
      { key: 'requirements', label: 'Requisitos (requisito | valor)', type: 'specs' },
      { key: 'syllabus', label: 'Temario (un módulo por línea: módulo | horas | tema; tema; tema)', type: 'textarea' },
    ],
    side: [
      { key: 'closed', label: 'Pausar inscripciones (oculta fechas y sede; el formulario pide aviso de la próxima fecha)', type: 'bool' },
      { key: 'code', label: 'Clave corta', placeholder: 'CAT I' },
      { key: 'level', label: 'Nivel de certificación (1 a 4)', type: 'number' },
      { key: 'trainingHours', label: 'Horas mínimas de capacitación', type: 'number' },
      { key: 'audience', label: 'Dirigido a', placeholder: 'Personal con 6 meses de experiencia' },
      { key: 'brochure', label: 'Brochure (PDF)', type: 'file' },
      { key: 'certLogo', label: 'Logo de certificación', type: 'image' },
      { key: 'order', label: 'Orden en el listado', type: 'number' },
    ],
    image: { key: 'image', label: 'Imagen del curso' },
    seo: true,
  },
  downloads: {
    title: 'Descargables', singular: 'descargable', nuevo: 'Nuevo descargable', este: 'este descargable', base: '/descargables/',
    titleKey: 'title', badgeKey: 'type',
    main: [
      { key: 'title', label: 'Título *', required: true },
      { key: 'slug', label: 'Slug (URL)', type: 'slug' },
      { key: 'summary', label: 'Resumen (aparece en la tarjeta)', type: 'textarea' },
      { key: 'body', label: 'Qué incluye (aparece en la página de descarga)', type: 'rich' },
    ],
    side: [
      { key: 'file', label: 'Archivo PDF', type: 'file' },
      { key: 'gated', label: 'Pedir datos antes de descargar', type: 'bool' },
      { key: 'featured', label: 'Destacado en Recursos', type: 'bool' },
      { key: 'type', label: 'Tipo', placeholder: 'Guía técnica', options: ['Guía técnica', 'Whitepaper', 'Boletín', 'Infografía', 'Ficha técnica', 'Presentación'] },
      { key: 'topic', label: 'Tema', placeholder: 'Análisis de vibraciones', options: ['Monitoreo de condición', 'Análisis de vibraciones', 'Termografía infrarroja', 'Motores eléctricos', 'Confiabilidad', 'Plataforma ORIOS'] },
      { key: 'pages', label: 'Número de páginas', type: 'number' },
      { key: 'date', label: 'Fecha', type: 'date' },
    ],
    image: { key: 'cover', label: 'Portada (imagen)' },
    seo: true,
  },
  cases: {
    title: 'Casos de estudio', singular: 'caso de estudio', nuevo: 'Nuevo caso de estudio', este: 'este caso de estudio', base: '/casos-de-estudio/',
    titleKey: 'title', badgeKey: 'sector',
    main: [
      { key: 'title', label: 'Título *', required: true },
      { key: 'slug', label: 'Slug (URL)', type: 'slug' },
      { key: 'summary', label: 'Resumen (aparece en la tarjeta y bajo el título)', type: 'textarea' },
      { key: 'results', label: 'Datos clave (uno por línea: qué es | valor | descripción). Ej.: Reducción de fallas | 68% | en motores y reductores', type: 'textarea', placeholder: 'Reducción de fallas | 68% | en motores y reductores\nEquipos monitoreados | 24 | motores críticos' },
      { key: 'challenge', label: '01 · El reto (por qué el equipo es crítico)', type: 'rich' },
      { key: 'context', label: '02 · Antecedentes', type: 'rich' },
      { key: 'findings', label: '03 · Mediciones y hallazgos', type: 'rich' },
      { key: 'evidence', label: 'Evidencia: gráficas o fotos con su descripción', type: 'gallery' },
      { key: 'data', label: 'Datos técnicos del equipo (dato | valor)', type: 'specs' },
      { key: 'diagnosis', label: '04 · Diagnóstico (se muestra destacado)', type: 'textarea' },
      { key: 'actions', label: '05 · Acciones y resultado', type: 'rich' },
      { key: 'lessons', label: '06 · Lecciones (una por línea)', type: 'textarea' },
      { key: 'quote', label: 'Testimonio del cliente (opcional)', type: 'textarea' },
      { key: 'body', label: 'Contenido libre adicional (opcional; se muestra al final)', type: 'rich' },
    ],
    side: [
      { key: 'featured', label: 'Destacado en el listado', type: 'bool' },
      { key: 'company', label: 'Empresa o tipo de planta', placeholder: 'Planta automotriz Tier 1' },
      { key: 'sector', label: 'Sector', placeholder: 'Automotriz', options: ['Acerera', 'Cementera', 'Papelera', 'Minera', 'Automotriz', 'Alimentos', 'Química'] },
      { key: 'service', label: 'Servicio aplicado', placeholder: 'Análisis de vibraciones', options: ['Pólizas de monitoreo de condición', 'Análisis de vibraciones', 'Análisis avanzado de vibración', 'Motores eléctricos', 'Termografía infrarroja', 'Plataforma ORIOS'] },
      { key: 'assets', label: 'Activo', placeholder: 'Compresor de tornillo' },
      { key: 'component', label: 'Componente', placeholder: 'Par de engranes' },
      { key: 'analyst', label: 'Analista', placeholder: 'Nombre del analista' },
      { key: 'analystRole', label: 'Cargo del analista', placeholder: 'Analista de vibraciones' },
      { key: 'quoteAuthor', label: 'Testimonio: nombre y cargo', placeholder: 'Gerente de mantenimiento' },
      { key: 'metric', label: 'Resultado destacado', placeholder: '68% menos fallas' },
      { key: 'date', label: 'Fecha', type: 'date' },
    ],
    image: { key: 'cover', label: 'Imagen de portada' },
    seo: true,
  },
  products: {
    title: 'Productos', singular: 'producto', nuevo: 'Nuevo producto', este: 'este producto', base: '/productos/',
    titleKey: 'name', badgeKey: 'category',
    main: [
      { key: 'name', label: 'Nombre *', required: true, placeholder: 'Ej. Analizador de vibraciones portátil' },
      { key: 'slug', label: 'Slug (URL)', type: 'slug' },
      { key: 'excerpt', label: 'Resumen: una o dos líneas junto a la foto y en la tarjeta del listado', type: 'textarea', placeholder: 'Qué es y para qué sirve, en una frase.' },
      { key: 'highlights', label: 'Datos clave (uno por línea: valor | etiqueta). Tarjetas destacadas bajo la foto', type: 'textarea', placeholder: '100 mV/g | Sensibilidad\n4 canales | Medición simultánea\nIP65 | Protección' },
      { key: 'body', label: 'Descripción completa', type: 'rich' },
      { key: 'features', label: 'Beneficios (uno por línea)', type: 'textarea', placeholder: 'Diagnóstico en sitio sin enviar datos a la oficina' },
      { key: 'specs', label: 'Especificaciones. Para crear un grupo (p. ej. «Desempeño», «Pantalla», «Batería») escribe una fila con el nombre del grupo y deja vacío el valor', type: 'specs' },
      { key: 'applications', label: 'Aplicaciones: equipos o usos donde se utiliza (uno por línea)', type: 'textarea', placeholder: 'Motores eléctricos\nBombas centrífugas\nRutas de monitoreo' },
      { key: 'includes', label: 'Qué incluye (uno por línea)', type: 'textarea', placeholder: 'Analizador\nSensor triaxial con cable\nEstuche rígido\nSoftware y licencia' },
      { key: 'gallery', label: 'Más imágenes (vistas, detalle, en operación)', type: 'gallery' },
      { key: 'video', label: 'Video (enlace de YouTube, opcional)', placeholder: 'https://www.youtube.com/watch?v=…' },
      { key: 'docs', label: 'Otros documentos (nombre | enlace): brochure, certificados, notas de aplicación', type: 'specs' },
      { key: 'faq', label: 'Preguntas frecuentes (una por línea: pregunta | respuesta)', type: 'textarea', placeholder: '¿Es compatible con mi colector? | Sí, con cualquier colector con entrada IEPE.' },
      { key: 'related', label: 'Accesorios y productos relacionados', type: 'refs', collection: 'products' },
    ],
    side: [
      { key: 'kind', label: 'Tipo de producto', type: 'select', options: [['sensor', 'Sensor'], ['instrumento', 'Instrumento portátil (analizador, colector, cámara)'], ['sistema', 'Sistema de monitoreo en línea'], ['software', 'Software o plataforma'], ['accesorio', 'Accesorio o refacción'], ['otro', 'Otro']] },
      { key: 'category', label: 'Categoría', placeholder: 'Acelerómetros', options: ['Acelerómetros', 'Sensores de velocidad', 'Analizadores de vibraciones', 'Colectores de datos', 'Cámaras termográficas', 'Monitoreo en línea', 'Balanceo y alineación', 'Cables y accesorios', 'Software'] },
      { key: 'brand', label: 'Fabricante', placeholder: 'CTC' },
      { key: 'model', label: 'Modelo o número de parte', placeholder: 'TREA331' },
      { key: 'availability', label: 'Disponibilidad', placeholder: 'Bajo pedido · 2 a 3 semanas', options: ['En existencia', 'Bajo pedido', 'Bajo pedido · 2 a 3 semanas', 'Consultar disponibilidad'] },
      { key: 'datasheet', label: 'Ficha técnica (PDF)', type: 'file' },
      { key: 'manual', label: 'Manual (PDF, opcional)', type: 'file' },
      { key: 'order', label: 'Orden en el listado', type: 'number' },
    ],
    image: { key: 'image', label: 'Imagen principal' },
    seo: true,
  },
  vacancies: {
    title: 'Vacantes', singular: 'vacante', nuevo: 'Nueva vacante', este: 'esta vacante', base: '/carreras/',
    titleKey: 'title', badgeKey: 'area',
    main: [
      { key: 'title', label: 'Puesto *', required: true },
      { key: 'slug', label: 'Slug (URL)', type: 'slug' },
      { key: 'summary', label: 'Resumen (aparece en el listado y bajo el título)', type: 'textarea' },
      { key: 'description', label: 'Descripción: responsabilidades, requisitos y lo que ofrecemos', type: 'rich' },
    ],
    side: [
      { key: 'area', label: 'Área', placeholder: 'Ingeniería, Ventas…' },
      { key: 'location', label: 'Ubicación', placeholder: 'Monterrey, N.L.' },
      { key: 'type', label: 'Tipo', placeholder: 'Tiempo completo' },
      { key: 'date', label: 'Fecha de publicación', type: 'date' },
      { key: 'order', label: 'Orden', type: 'number' },
    ],
  },
}

const api = (name, id = '') => `/api/admin/collections/${name}/${id ? id + '/' : ''}`

export function CollectionList({ name }) {
  const C = CONFIG[name]
  const [items, setItems] = useState(null)
  useEffect(() => { fetch(api(name)).then(r => r.json()).then(setItems) }, [name])

  async function toggle(item) {
    await fetch(api(name, item.id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ published: !item.published }) })
    setItems(prev => prev.map(a => a.id === item.id ? { ...a, published: !a.published } : a))
  }
  async function del(id) {
    if (!confirm(`¿Eliminar ${C.este}?`)) return
    await fetch(api(name, id), { method: 'DELETE' })
    setItems(prev => prev.filter(a => a.id !== id))
  }

  return (
    <AdminShell title={C.title}>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">{C.title}</div>
          <div className="adm-page-subtitle">{items ? `${items.length} en total` : 'Cargando…'}</div>
        </div>
        <a href={`/admin/${name}/nuevo/`} className="adm-btn adm-btn-primary">+ {C.nuevo}</a>
      </div>
      <div className="adm-card">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>{C.main[0].label.replace(' *', '')}</th><th>{C.side[0].label}</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {items && items.length === 0 && (
                <tr><td colSpan={4}><div className="adm-empty"><div className="adm-empty-title">Sin {C.title.toLowerCase()}</div><div>Crea el primero con el botón de arriba.</div></div></td></tr>
              )}
              {(items || []).map(a => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 500 }}>{a[C.titleKey]}</td>
                  <td><span className="adm-badge adm-badge-blue">{a[C.badgeKey] || '—'}</span></td>
                  <td>
                    <button onClick={() => toggle(a)} className={`adm-badge ${a.published ? 'adm-badge-green' : 'adm-badge-gray'}`} style={{ border: 'none', cursor: 'pointer' }}>
                      {a.published ? 'Publicado' : 'Borrador'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-table-actions">
                      <a href={`/admin/${name}/${a.id}/`} className="adm-btn adm-btn-secondary adm-btn-sm">Editar</a>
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

function SpecsEditor({ value = [], onChange }) {
  const rows = value.length ? value : [['Característica', 'Especificación']]
  const set = (i, j, v) => onChange(rows.map((r, k) => k === i ? (j === 0 ? [v, r[1]] : [r[0], v]) : r))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 32px', gap: 6 }}>
          <input className="adm-input" value={r[0]} onChange={e => set(i, 0, e.target.value)} style={i === 0 ? { fontWeight: 600 } : null} />
          <input className="adm-input" value={r[1]} onChange={e => set(i, 1, e.target.value)} style={i === 0 ? { fontWeight: 600 } : null} />
          {i > 0 ? <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => onChange(rows.filter((_, k) => k !== i))} aria-label="Quitar fila">×</button> : <span />}
        </div>
      ))}
      <span style={{ fontSize: 11, color: 'var(--adm-muted)' }}>Fila con valor vacío = título de grupo.</span>
      <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...rows, ['', '']])}>+ Agregar fila</button>
    </div>
  )
}

// Archivo (PDF): se sube a data/uploads o se pega la ruta
function FileField({ f, v, set }) {
  const [state, setState] = useState('')
  const upload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    setState('Subiendo…')
    const fd = new FormData(); fd.append('file', file); fd.append('slotKey', 'descargable')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd }).then(r => r.json()).catch(() => ({ error: 'No se pudo subir' }))
    if (res.path) { set(f.key, res.path); setState('Archivo listo') } else setState(res.error || 'No se pudo subir')
    e.target.value = ''
  }
  return (
    <div className="adm-field">
      <label className="adm-label">{f.label}</label>
      <input className="adm-input" value={v || ''} placeholder="/uploads/guia.pdf" onChange={e => set(f.key, e.target.value)} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
        <label className="adm-btn adm-btn-secondary adm-btn-sm" style={{ cursor: 'pointer' }}>Subir PDF<input type="file" accept="application/pdf" style={{ display: 'none' }} onChange={upload} /></label>
        {v && <a className="adm-btn adm-btn-secondary adm-btn-sm" href={v} target="_blank" rel="noopener">Ver archivo ↗</a>}
        {state && <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>{state}</span>}
      </div>
    </div>)
}

// Lista de imágenes con descripción (evidencia de un caso)
function GalleryEditor({ value = [], onChange }) {
  const rows = Array.isArray(value) ? value : []
  const upd = (i, k, v) => onChange(rows.map((r, j) => j === i ? { ...r, [k]: v } : r))
  const move = (i, d) => { const n = [...rows]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n) }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '180px 1fr auto', gap: 12, alignItems: 'start', padding: 12, border: '1px solid var(--adm-border)', borderRadius: 10 }}>
          <ImageUploader value={r.image || ''} onChange={u => upd(i, 'image', u)} slotKey={'evidencia-' + i + '-' + Date.now().toString(36)} />
          <textarea className="adm-input adm-textarea" rows={3} value={r.caption || ''} placeholder="Qué muestra esta gráfica o foto" onChange={e => upd(i, 'caption', e.target.value)} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
            <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>▼</button>
            <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ color: '#ef4444' }} onClick={() => onChange(rows.filter((_, j) => j !== i))}>×</button>
          </div>
        </div>
      ))}
      <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...rows, { image: '', caption: '' }])}>+ Agregar imagen</button>
    </div>
  )
}

// Fechas de un curso: cada una con su sede, horario, examen y fecha límite
const ED_FIELDS = [
  ['start', 'Inicio', 'date'], ['end', 'Fin', 'date'], ['deadline', 'Fecha límite de registro', 'date'],
  ['duration', 'Duración', 'text', '4 días'], ['schedule', 'Horario', 'text', 'Lun–Jue, 8:00–17:30 h'], ['exam', 'Examen', 'text', 'Sáb 28 nov, 9:00–11:00 h'],
  ['venue', 'Sede', 'text', 'Krystal Urban Monterrey'], ['city', 'Ciudad', 'text', 'Monterrey, Nuevo León'], ['map', 'Enlace de Google Maps', 'text', 'https://maps.app.goo.gl/…'],
]
function EditionsEditor({ value = [], onChange }) {
  const rows = Array.isArray(value) ? value : []
  const upd = (i, k, v) => onChange(rows.map((r, j) => j === i ? { ...r, [k]: v } : r))
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {rows.length === 0 && <div style={{ padding: 14, border: '1px dashed var(--adm-border)', borderRadius: 10, fontSize: 13, color: 'var(--adm-muted)' }}>Sin fechas. El curso se muestra como "Fechas por confirmar" y el formulario invita a recibir aviso de la próxima fecha.</div>}
      {rows.map((r, i) => {
        const past = (r.end || r.start) && (r.end || r.start) < today
        return (
          <div key={i} style={{ padding: 14, border: '1px solid var(--adm-border)', borderRadius: 12, background: past || r.active === false ? 'var(--adm-surface)' : 'transparent', opacity: past ? .6 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <label className="adm-toggle"><input type="checkbox" checked={r.active !== false} onChange={e => upd(i, 'active', e.target.checked)} /><span className="adm-toggle-slider" /></label>
              <strong style={{ fontSize: 13 }}>{past ? 'Fecha pasada (ya no se muestra)' : r.active === false ? 'Desactivada' : 'Activa'}</strong>
              <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ marginLeft: 'auto', color: '#ef4444' }} onClick={() => onChange(rows.filter((_, j) => j !== i))}>Quitar</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {ED_FIELDS.map(([k, label, type, ph]) => (
                <label key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: 'var(--adm-muted)' }}>{label}
                  <input className="adm-input" type={type} placeholder={ph || ''} value={(r[k] || '').slice(0, type === 'date' ? 10 : undefined)} onChange={e => upd(i, k, e.target.value)} />
                </label>
              ))}
            </div>
          </div>
        )
      })}
      <button type="button" className="adm-btn adm-btn-secondary adm-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...rows, { active: true, ...(rows.at(-1) ? { venue: rows.at(-1).venue, city: rows.at(-1).city, map: rows.at(-1).map, duration: rows.at(-1).duration, schedule: rows.at(-1).schedule } : {}) }])}>+ Agregar fecha</button>
    </div>
  )
}

// Elegir otros elementos de la colección (p. ej. accesorios compatibles). Guarda sus slugs en orden.
function RefsPicker({ f, v, self, set }) {
  const [all, setAll] = useState(null)
  const [q, setQ] = useState('')
  useEffect(() => { fetch(`/api/admin/collections/${f.collection}`).then(r => r.json()).then(l => setAll(Array.isArray(l) ? l : [])).catch(() => setAll([])) }, [f.collection])
  const chosen = Array.isArray(v) ? v : []
  if (!all) return <div style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Cargando…</div>
  const others = all.filter(x => x.id !== self && x.slug)
  if (!others.length) return <div style={{ fontSize: 13, color: 'var(--adm-muted)' }}>Aún no hay otros productos. Cuando agregues más, podrás relacionarlos aquí; mientras, la ficha muestra los de la misma categoría.</div>
  const toggle = (slug) => set(f.key, chosen.includes(slug) ? chosen.filter(x => x !== slug) : [...chosen, slug])
  const shown = others.filter(x => !q || (x.name + ' ' + (x.category || '')).toLowerCase().includes(q.toLowerCase()))
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {others.length > 6 && <input className="adm-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar producto…" />}
      <div style={{ display: 'grid', gap: 6, maxHeight: 260, overflow: 'auto' }}>
        {shown.map(x => (
          <label key={x.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', border: '1px solid var(--adm-border)', borderRadius: 10, cursor: 'pointer', background: chosen.includes(x.slug) ? 'rgba(0,87,255,.06)' : '#fff' }}>
            <input type="checkbox" checked={chosen.includes(x.slug)} onChange={() => toggle(x.slug)} />
            {x.image && <img src={x.image} alt="" style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6, background: '#f3f5f9' }} />}
            <span style={{ fontSize: 13.5 }}><b>{x.name}</b>{x.category ? <span style={{ color: 'var(--adm-muted)' }}> · {x.category}</span> : null}</span>
          </label>
        ))}
      </div>
      <span style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>{chosen.length ? `${chosen.length} seleccionado(s).` : 'Ninguno seleccionado: se muestran los de la misma categoría.'}</span>
    </div>
  )
}

function Field({ f, form, set, base }) {
  const v = form[f.key]
  let input
  if (f.type === 'bool') return (
    <div className="adm-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <label className="adm-toggle"><input type="checkbox" checked={!!v} onChange={e => set(f.key, e.target.checked)} /><span className="adm-toggle-slider" /></label>
      <span className="adm-label" style={{ margin: 0 }}>{f.label}</span>
    </div>)
  if (f.type === 'file') return <FileField f={f} v={v} set={set} />
  if (f.type === 'image') return <div className="adm-field"><label className="adm-label">{f.label}</label><ImageUploader value={v || ''} onChange={u => set(f.key, u)} slotKey={'campo-' + f.key + '-' + (form.id || 'nuevo')} contain /></div>
  if (f.type === 'editions') return <div className="adm-field"><label className="adm-label">{f.label}</label><EditionsEditor value={v || []} onChange={x => set(f.key, x)} /></div>
  if (f.type === 'select') return (
    <div className="adm-field"><label className="adm-label">{f.label}</label>
      <select className="adm-input" value={v || ''} onChange={e => set(f.key, e.target.value)}>
        <option value="">Sin definir</option>
        {f.options.map(([val, l]) => <option key={val} value={val}>{l}</option>)}
      </select>
    </div>)
  if (f.type === 'refs') return <div className="adm-field"><label className="adm-label">{f.label}</label><RefsPicker f={f} v={v} self={form.id} set={set} /></div>
  if (f.type === 'gallery') return <div className="adm-field"><label className="adm-label">{f.label}</label><GalleryEditor value={v || []} onChange={x => set(f.key, x)} /></div>
  if (f.type === 'textarea') input = <textarea className="adm-input adm-textarea" rows={3} value={v || ''} placeholder={f.placeholder || ''} onChange={e => set(f.key, e.target.value)} />
  else if (f.type === 'rich') input = <WysiwygEditor value={v || ''} onChange={x => set(f.key, x)} minHeight={300} />
  else if (f.type === 'specs') input = <SpecsEditor value={v || []} onChange={x => set(f.key, x)} />
  else if (f.type === 'slug') input = (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ fontSize: 12, color: 'var(--adm-muted)', flexShrink: 0 }}>{base}</span>
      <input className="adm-input" value={v || ''} onChange={e => set(f.key, slugify(e.target.value))} style={{ flex: 1 }} />
    </div>)
  else if (f.type === 'date') input = <input className="adm-input" type="date" value={(v || '').slice(0, 10)} onChange={e => set(f.key, e.target.value ? new Date(e.target.value + 'T12:00:00Z').toISOString() : '')} />
  else if (f.type === 'number') input = <input className="adm-input" type="number" value={v ?? ''} onChange={e => set(f.key, e.target.value === '' ? undefined : Number(e.target.value))} />
  else input = <>
    <input className="adm-input" list={f.options ? `opt-${f.key}` : undefined} value={v || ''} placeholder={f.placeholder || ''} onChange={e => set(f.key, e.target.value)} required={f.required} />
    {f.options && <datalist id={`opt-${f.key}`}>{f.options.map(o => <option key={o} value={o} />)}</datalist>}
  </>
  return <div className="adm-field"><label className="adm-label">{f.label}</label>{input}</div>
}

export function CollectionEdit({ name }) {
  const C = CONFIG[name]
  const { id } = useParams()
  const router = useRouter()
  const isNew = id === 'nuevo'
  const [form, setForm] = useState(isNew ? { published: false } : null)
  const [state, setState] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { if (!isNew) fetch(api(name, id)).then(r => r.json()).then(setForm) }, [name, id, isNew])
  const set = (k, v) => setForm(p => {
    const next = { ...p, [k]: v }
    // El slug se propone a partir del título mientras no se haya escrito a mano
    if (k === C.titleKey && (!p.slug || p.slug === slugify(p[C.titleKey] || ''))) next.slug = slugify(v)
    return next
  })

  async function save(e) {
    e.preventDefault()
    setState('saving'); setError('')
    const res = await fetch(isNew ? api(name) : api(name, id), { method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const out = await res.json().catch(() => ({}))
    if (!res.ok) { setState(''); setError(out.error || 'No se pudo guardar'); return }
    setState('saved')
    if (isNew) router.replace(`/admin/${name}/${out.id}/`)
    setTimeout(() => setState(''), 2500)
  }

  if (!form) return <AdminShell title="Cargando…"><div className="adm-empty">Cargando…</div></AdminShell>
  const url = name === 'vacancies' ? `${C.base}#${form.slug || ''}` : `${C.base}${form.slug || ''}/`

  return (
    <AdminShell title={isNew ? C.nuevo : `Editar ${C.singular}`}>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">{isNew ? C.nuevo : `Editar ${C.singular}`}</div>
          <div className="adm-page-subtitle">{form[C.titleKey] || ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {!isNew && form.slug && <a href={url} target="_blank" className="adm-btn adm-btn-secondary adm-btn-sm">Ver en sitio ↗</a>}
          <a href={`/admin/${name}/`} className="adm-btn adm-btn-secondary">← Volver</a>
        </div>
      </div>
      <form onSubmit={save}>
        <div className="adm-edit-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 20, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Contenido</span></div>
              <div className="adm-card-body adm-form">{C.main.map(f => <Field key={f.key} f={f} form={form} set={set} base={C.base} />)}</div>
            </div>
            {C.seo && (
              <div className="adm-card">
                <div className="adm-card-header"><span className="adm-card-title">SEO</span></div>
                <div className="adm-card-body adm-form">
                  <div className="adm-field"><label className="adm-label">Título SEO ({(form.seoTitle || '').length}/60)</label><input className="adm-input" value={form.seoTitle || ''} onChange={e => set('seoTitle', e.target.value)} placeholder={`${form[C.titleKey] || ''} | MPC México`} /></div>
                  <div className="adm-field"><label className="adm-label">Descripción SEO ({(form.seoDesc || '').length}/160)</label><textarea className="adm-input adm-textarea" rows={3} value={form.seoDesc || ''} onChange={e => set('seoDesc', e.target.value)} /></div>
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="submit" className="adm-btn adm-btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={state === 'saving'}>
                {state === 'saving' ? 'Guardando…' : isNew ? `Crear ${C.singular}` : 'Guardar cambios'}
              </button>
              {state === 'saved' && <span style={{ fontSize: 13, color: '#10b981' }}>✓ Guardado</span>}
            </div>
            {error && <div style={{ color: '#dc2626', fontSize: 13 }}>{error}</div>}
            <div className="adm-card">
              <div className="adm-card-header"><span className="adm-card-title">Publicación</span></div>
              <div className="adm-card-body adm-form">
                <div className="adm-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <label className="adm-toggle"><input type="checkbox" checked={!!form.published} onChange={e => set('published', e.target.checked)} /><span className="adm-toggle-slider" /></label>
                  <span className="adm-label" style={{ margin: 0 }}>Publicado</span>
                </div>
                {C.side.map(f => <Field key={f.key} f={f} form={form} set={set} base={C.base} />)}
              </div>
            </div>
            {C.image && (
              <div className="adm-card">
                <div className="adm-card-header"><span className="adm-card-title">{C.image.label}</span></div>
                <div className="adm-card-body adm-form"><ImageUploader value={form[C.image.key] || ''} onChange={u => set(C.image.key, u)} slotKey={`${name}-${id}`} /></div>
              </div>
            )}
          </div>
        </div>
      </form>
    </AdminShell>
  )
}
