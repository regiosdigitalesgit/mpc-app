'use client'
import { useEffect, useState } from 'react'
import AdminShell from './AdminShell'
import { canAccess } from '@/lib/roles'

const B = ''

function Svg({ size = 20, children }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
}

// Indicadores del CRM primero: es lo que el equipo revisa a diario
const STATS = [
  {
    key: 'unread', label: 'Prospectos', sub: 'sin atender', href: `${B}/admin/contacts`,
    color: '#8b5cf6', bg: 'linear-gradient(135deg,#f5f3ff 0%,#ede9fe 100%)', border: '#c4b5fd',
    icon: <Svg size={22}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></Svg>,
  },
  {
    key: 'month', label: 'Prospectos', sub: 'este mes', href: `${B}/admin/contacts`,
    color: '#f59e0b', bg: 'linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%)', border: '#fde68a',
    icon: <Svg size={22}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Svg>,
  },
  {
    key: 'sent', label: 'Cotizaciones', sub: 'enviadas', href: `${B}/admin/quotes`,
    color: '#3b82f6', bg: 'linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)', border: '#bfdbfe',
    icon: <Svg size={22}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/></Svg>,
  },
  {
    key: 'won', label: 'Cotizaciones', sub: 'aceptadas', href: `${B}/admin/quotes`,
    color: '#10b981', bg: 'linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%)', border: '#a7f3d0',
    icon: <Svg size={22}><path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/></Svg>,
  },
]

const ACTIONS = [
  { label: 'Nueva cotización', href: `${B}/admin/quotes/new`, color: '#3b82f6', bg: '#eff6ff',
    icon: <Svg size={18}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M12 8v8M8 12h8"/></Svg> },
  { label: 'Prospectos', href: `${B}/admin/contacts`, color: '#8b5cf6', bg: '#f5f3ff',
    icon: <Svg size={18}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></Svg> },
  { label: 'Cursos y fechas', href: `${B}/admin/courses`, color: '#0ea5e9', bg: '#f0f9ff',
    icon: <Svg size={18}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></Svg> },
  { label: 'Páginas', href: `${B}/admin/texts`, color: '#6366f1', bg: '#eef2ff',
    icon: <Svg size={18}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></Svg> },
  { label: 'Nuevo artículo', href: `${B}/admin/articles/nuevo`, color: '#ec4899', bg: '#fdf2f8',
    icon: <Svg size={18}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></Svg> },
  { label: 'SEO', href: `${B}/admin/seo`, color: '#10b981', bg: '#ecfdf5',
    icon: <Svg size={18}><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M8 11h6M11 8v6"/></Svg> },
]

function StatCard({ stat, value }) {
  return (
    <a
      href={stat.href}
      style={{
        display: 'flex', flexDirection: 'column',
        padding: '22px 24px',
        background: stat.bg,
        border: `1px solid ${stat.border}`,
        borderRadius: 14,
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform .18s, box-shadow .18s',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${stat.color}22` }}
      onMouseOut={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
    >
      {/* Decorative circle */}
      <div style={{
        position: 'absolute', right: -16, top: -16,
        width: 80, height: 80, borderRadius: '50%',
        background: stat.color, opacity: .08,
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: stat.color,
          boxShadow: `0 2px 8px ${stat.color}30`,
        }}>
          {stat.icon}
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: stat.color, background: '#fff', padding: '3px 8px', borderRadius: 20, letterSpacing: '.02em' }}>
          Ver todos →
        </span>
      </div>

      <div style={{ fontSize: 38, fontWeight: 800, color: stat.color, lineHeight: 1, marginBottom: 4, letterSpacing: '-0.02em' }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: 13, color: stat.color, fontWeight: 600, opacity: .75 }}>
        {stat.label} <span style={{ fontWeight: 400, opacity: .8 }}>{stat.sub}</span>
      </div>
    </a>
  )
}

function ActionCard({ action }) {
  return (
    <a
      href={action.href}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 16px',
        background: '#fff',
        border: '1px solid var(--adm-border)',
        borderRadius: 10,
        textDecoration: 'none',
        color: 'var(--adm-text)',
        fontWeight: 500, fontSize: 13.5,
        transition: 'border-color .15s, box-shadow .15s, background .15s',
        cursor: 'pointer',
      }}
      onMouseOver={e => {
        e.currentTarget.style.borderColor = action.color
        e.currentTarget.style.background = action.bg
        e.currentTarget.style.boxShadow = `0 4px 12px ${action.color}22`
      }}
      onMouseOut={e => {
        e.currentTarget.style.borderColor = 'var(--adm-border)'
        e.currentTarget.style.background = '#fff'
        e.currentTarget.style.boxShadow = ''
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 9,
        background: action.bg, color: action.color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, border: `1px solid ${action.color}30`,
      }}>
        {action.icon}
      </div>
      {action.label}
    </a>
  )
}

function formatDate() {
  return new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

export default function DashboardPage() {
  const [stats, setStats] = useState({ unread: null, month: null, sent: null, won: null })
  const [articles, setArticles] = useState([])
  const [contacts, setContacts] = useState([])
  const [today] = useState(formatDate)
  const [me, setMe] = useState(null)
  useEffect(() => { fetch(`${B}/api/admin/me`).then(r => (r.ok ? r.json() : null)).then(setMe).catch(() => {}) }, [])
  const actions = ACTIONS.filter(a => !me || canAccess(me.role, a.href))

  useEffect(() => {
    Promise.all([
      fetch(`${B}/api/admin/articles`).then(r => r.json()),
      fetch(`${B}/api/admin/contacts`).then(r => r.json()),
      fetch(`${B}/api/admin/quotes`).then(r => r.json()).catch(() => []),
    ]).then(([arts, cons, quotes]) => {
      const now = new Date()
      setStats({
        unread: cons.filter(c => !c.read).length,
        month:  cons.filter(c => { const d = new Date(c.createdAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() }).length,
        sent:   quotes.filter(q => q.status === 'enviada').length,
        won:    quotes.filter(q => q.status === 'aceptada').length,
      })
      setArticles(arts.slice(0, 4))
      setContacts(cons.slice(0, 4))
    })
  }, [])

  return (
    <AdminShell title="Dashboard">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--adm-text)', letterSpacing: '-.02em' }}>
            {me?.role === 'ventas' ? `Hola, ${me.name.split(' ')[0]}` : 'Panel de control'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--adm-muted)', marginTop: 3, textTransform: 'capitalize' }}>
            {today}
          </div>
        </div>
        <a
          href={`${B}/`}
          target="_blank"
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '8px 16px', borderRadius: 8,
            background: '#fff', border: '1px solid var(--adm-border)',
            color: 'var(--adm-text)', textDecoration: 'none',
            fontSize: 13, fontWeight: 500,
            boxShadow: '0 1px 2px rgba(0,0,0,.05)',
          }}
        >
          <Svg size={14}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></Svg>
          Ver sitio
        </a>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {STATS.map(s => <StatCard key={s.key} stat={s} value={stats[s.key]} />)}
      </div>

      {/* Quick actions */}
      <div style={{ background: '#fff', border: '1px solid var(--adm-border)', borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,.06)', marginBottom: 28 }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--adm-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--adm-muted)' }}>
            <Svg size={14}><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></Svg>
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--adm-text)' }}>Acciones rápidas</span>
        </div>
        <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {actions.map(a => <ActionCard key={a.href} action={a} />)}
        </div>
      </div>

      {/* Recent content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Artículos recientes */}
        <div style={{ background: '#fff', border: '1px solid var(--adm-border)', borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,.06)', overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--adm-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, background: '#eff6ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                <Svg size={14}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></Svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Artículos recientes</span>
            </div>
            <a href={`${B}/admin/articles`} style={{ fontSize: 12, color: '#3b82f6', textDecoration: 'none', fontWeight: 500 }}>Ver todos</a>
          </div>
          {articles.length === 0 ? (
            <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--adm-muted)', fontSize: 13 }}>
              Sin artículos aún
            </div>
          ) : articles.map((a, i) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: i < articles.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <div style={{
                width: 36, height: 36, borderRadius: 9, flexShrink: 0,
                background: `hsl(${(i * 60 + 210)}, 70%, 93%)`,
                color: `hsl(${(i * 60 + 210)}, 60%, 45%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
              }}>
                {(a.title || 'A').charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--adm-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--adm-muted)', marginTop: 1 }}>{a.category || 'Sin categoría'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: a.published ? '#dcfce7' : '#f1f5f9', color: a.published ? '#16a34a' : '#64748b' }}>
                  {a.published ? 'Publicado' : 'Borrador'}
                </span>
                <a href={`${B}/admin/articles/${a.id}`} style={{ fontSize: 11.5, color: '#3b82f6', textDecoration: 'none', fontWeight: 500 }}>Editar</a>
              </div>
            </div>
          ))}
        </div>

        {/* Mensajes recientes */}
        <div style={{ background: '#fff', border: '1px solid var(--adm-border)', borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,.06)', overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--adm-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, background: '#f5f3ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                <Svg size={14}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></Svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Mensajes recientes</span>
              {stats.contacts > 0 && (
                <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 20, background: '#8b5cf6', color: '#fff', marginLeft: 2 }}>
                  {stats.contacts} nuevos
                </span>
              )}
            </div>
            <a href={`${B}/admin/contacts`} style={{ fontSize: 12, color: '#8b5cf6', textDecoration: 'none', fontWeight: 500 }}>Ver todos</a>
          </div>
          {contacts.length === 0 ? (
            <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--adm-muted)', fontSize: 13 }}>
              Sin mensajes aún
            </div>
          ) : contacts.map((c, i) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: i < contacts.length - 1 ? '1px solid #f1f5f9' : 'none', background: !c.read ? '#fafaf9' : '#fff' }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: !c.read ? '#ede9fe' : '#f1f5f9',
                color: !c.read ? '#7c3aed' : '#94a3b8',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, position: 'relative',
              }}>
                {(c.name || '?').charAt(0).toUpperCase()}
                {!c.read && (
                  <span style={{ position: 'absolute', top: 0, right: 0, width: 9, height: 9, background: '#8b5cf6', borderRadius: '50%', border: '2px solid #fff' }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: !c.read ? 600 : 500, color: 'var(--adm-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--adm-muted)', marginTop: 1 }}>{c.email}</div>
              </div>
              <div style={{ flexShrink: 0 }}>
                <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: '#ede9fe', color: '#5b21b6' }}>
                  {c.formType === 'contacto' ? 'Contacto' : (c.formType || 'Contacto')}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </AdminShell>
  )
}
