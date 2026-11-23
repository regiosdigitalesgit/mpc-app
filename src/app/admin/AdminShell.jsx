'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MODULES, SITE } from '@/site.config'
import { canAccess } from '@/lib/roles'

const B = ''

// Se recuerdan entre secciones (navegación interna) y entre recargas (sessionStorage):
// así el menú y el contador de prospectos aparecen al instante en cada página.
let ME_CACHE = null, UNREAD_CACHE = 0
const readCache = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null') } catch { return null } }
const writeCache = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch {} }

/* ── ICONS ─────────────────────────── */
function Svg({ size = 20, children }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
}
function IconDashboard({ size }) { return <Svg size={size}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></Svg> }
function IconDoc({ size }) { return <Svg size={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></Svg> }
function IconCase({ size }) { return <Svg size={size}><path d="M22 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M6 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/><line x1="12" y1="12" x2="12" y2="12"/></Svg> }
function IconBriefcase({ size }) { return <Svg size={size}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></Svg> }
function IconImage({ size }) { return <Svg size={size}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></Svg> }
function IconSeo({ size }) { return <Svg size={size}><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M8 11h6M11 8v6"/></Svg> }
function IconForm({ size }) { return <Svg size={size}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></Svg> }
function IconInbox({ size }) { return <Svg size={size}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></Svg> }
function IconMail({ size }) { return <Svg size={size}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></Svg> }
function IconLock({ size }) { return <Svg size={size}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Svg> }
function IconLogout({ size }) { return <Svg size={size}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></Svg> }
function IconUser({ size }) { return <Svg size={size}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></Svg> }
function IconEdit({ size }) { return <Svg size={size}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></Svg> }
function IconMenu({ size }) { return <Svg size={size}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></Svg> }
function IconFooter({ size }) { return <Svg size={size}><rect x="3" y="17" width="18" height="4" rx="1"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="7" y1="7" x2="17" y2="7"/></Svg> }
function IconChatbot({ size }) { return <Svg size={size}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="9" y1="10" x2="9" y2="10"/><line x1="12" y1="10" x2="12" y2="10"/><line x1="15" y1="10" x2="15" y2="10"/></Svg> }
function IconGlobe({ size }) { return <Svg size={size}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></Svg> }

function IconDownload({ size }) { return <Svg size={size}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Svg> }
function IconCap({ size }) { return <Svg size={size}><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></Svg> }
function IconQuote({ size }) { return <Svg size={size}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/></Svg> }
function IconSend({ size }) { return <Svg size={size}><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></Svg> }
function IconUsers({ size }) { return <Svg size={size}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></Svg> }
function IconPlug({ size }) { return <Svg size={size}><path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/></Svg> }
function IconLogin({ size }) { return <Svg size={size}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></Svg> }

// El menú lateral se arma según los módulos activos en src/site.config.js
// Orden pensado para el día a día: primero el negocio (CRM), luego el sitio y al final la configuración.
const NAV_ALL = [
  { href: `${B}/admin`, label: 'Dashboard', icon: IconDashboard },
  { section: 'CRM' },
  { href: `${B}/admin/contacts`, label: 'Prospectos', icon: IconInbox, badge: 'contacts', module: 'contacts' },
  { href: `${B}/admin/quotes`, label: 'Cotizaciones', icon: IconQuote, module: 'contacts' },
  { section: 'Contenido' },
  { href: `${B}/admin/articles`, label: 'Artículos', icon: IconDoc, module: 'articles' },
  { href: `${B}/admin/cases`, label: 'Casos de estudio', icon: IconCase, module: 'cases' },
  { href: `${B}/admin/courses`, label: 'Cursos', icon: IconCap, module: 'courses' },
  { href: `${B}/admin/downloads`, label: 'Descargables', icon: IconDownload, module: 'downloads' },
  { href: `${B}/admin/products`, label: 'Productos', icon: IconGlobe, module: 'products' },
  { href: `${B}/admin/vacancies`, label: 'Vacantes', icon: IconBriefcase, module: 'vacancies' },
  { href: `${B}/admin/newsletter`, label: 'Newsletter', icon: IconSend, module: 'contacts' },
  { section: 'Sitio' },
  { href: `${B}/admin/texts`, label: 'Páginas', icon: IconEdit, module: 'pages' },
  { href: `${B}/admin/media`, label: 'Imágenes', icon: IconImage, module: 'media' },
  { href: `${B}/admin/menu`, label: 'Menú de navegación', icon: IconMenu, module: 'menu' },
  { href: `${B}/admin/footer`, label: 'Footer', icon: IconFooter, module: 'footer' },
  { href: `${B}/admin/seo`, label: 'SEO', icon: IconSeo, module: 'seo' },
  { href: `${B}/admin/integrations`, label: 'Integraciones', icon: IconPlug },
  { href: `${B}/admin/chatbot`, label: 'Chatbot', icon: IconChatbot, module: 'chatbot' },
  { section: 'Configuración' },
  { href: `${B}/admin/forms`, label: 'Formularios', icon: IconForm, module: 'forms' },
  { href: `${B}/admin/email-config`, label: 'Correo electrónico', icon: IconMail, module: 'email' },
  { href: `${B}/admin/login-screen`, label: 'Pantalla de acceso', icon: IconLogin },
  { href: `${B}/admin/users`, label: 'Usuarios', icon: IconUsers },
  { href: `${B}/admin/account`, label: 'Mi cuenta', icon: IconLock },
]

// Quita módulos apagados, lo que el perfil no puede ver y las secciones que se quedan vacías
const navFor = (role) => NAV_ALL
  .filter(it => !it.module || MODULES[it.module])
  .filter(it => it.section || !role || canAccess(role, it.href))
  .filter((it, i, arr) => !it.section || (arr[i + 1] && !arr[i + 1].section))

export default function AdminShell({ children, title }) {
  const pathname = usePathname()
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)
  const [unreadContacts, setUnreadContacts] = useState(UNREAD_CACHE)
  const [me, setMe] = useState(ME_CACHE)   // quién está usando el panel y con qué perfil
  const [navOpen, setNavOpen] = useState(false)   // menú lateral en celular

  // En celular el menú se cierra al cambiar de página o con Escape
  useEffect(() => { setNavOpen(false) }, [pathname])
  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setNavOpen(false) }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [navOpen])

  useEffect(() => {
    if (!ME_CACHE) { const c = readCache('mpc-admin-me'); if (c) { ME_CACHE = c; setMe(c) } }
    fetch(`${B}/api/admin/me`).then(r => (r.ok ? r.json() : null)).then(m => { ME_CACHE = m; writeCache('mpc-admin-me', m); setMe(m) }).catch(() => {})
  }, [])
  // Mientras carga el perfil solo se muestra el Dashboard (nunca opciones que el usuario no tenga)
  const NAV = me ? navFor(me.role) : NAV_ALL.slice(0, 1)

  useEffect(() => {
    function fetchUnread() {
      fetch(`${B}/api/admin/contacts`)
        .then(r => r.ok ? r.json() : [])
        .then(list => { UNREAD_CACHE = Array.isArray(list) ? list.filter(c => !c.read).length : 0; setUnreadContacts(UNREAD_CACHE) })
        .catch(() => {})
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  const badges = { contacts: unreadContacts }

  async function handleLogout() {
    setLoggingOut(true)
    ME_CACHE = null; UNREAD_CACHE = 0; try { sessionStorage.removeItem('mpc-admin-me') } catch {}
    await fetch(`${B}/api/admin/auth/logout`, { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <div className={`adm-root${navOpen ? ' nav-open' : ''}`}>
      {/* Sidebar (en celular es un panel que se abre con el botón de menú) */}
      <div className="adm-scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />
      <aside className="adm-sidebar" id="adm-sidebar">
        <div className="adm-sidebar-logo">
          <img src={SITE.logo} alt={SITE.name} style={{ filter: "brightness(0) invert(1)" }} />
          <span className="adm-sidebar-badge">{me?.role === 'ventas' ? 'Panel de ventas' : 'Panel Admin'}</span>
        </div>
        <nav className="adm-nav">
          {NAV.map((item, i) =>
            item.section ? (
              <div key={i} className="adm-nav-section">{item.section}</div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={`adm-nav-link${pathname.replace(/\/$/, '') === item.href || (item.href !== `${B}/admin` && pathname.startsWith(item.href)) ? ' active' : ''}`}
              >
                <item.icon size={16} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && badges[item.badge] > 0 && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    minWidth: 18, height: 18, padding: '0 5px',
                    background: '#ef4444', color: '#fff',
                    borderRadius: 9, fontSize: 10, fontWeight: 700,
                    lineHeight: 1, flexShrink: 0,
                  }}>
                    {badges[item.badge] > 99 ? '99+' : badges[item.badge]}
                  </span>
                )}
              </Link>
            )
          )}
        </nav>
        <div className="adm-sidebar-footer">
          <button className="adm-nav-link" onClick={handleLogout} disabled={loggingOut} style={{ color: '#f87171' }}>
            <IconLogout size={16} />
            {loggingOut ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="adm-main">
        <header className="adm-topbar">
          <button type="button" className="adm-burger" onClick={() => setNavOpen(v => !v)} aria-label={navOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={navOpen} aria-controls="adm-sidebar"><IconMenu size={20} /></button>
          <span className="adm-topbar-title">{title}</span>
          <span className="adm-topbar-user">
            <IconUser size={14} />
            <a href={`${B}/admin/account`} style={{ color: 'inherit', textDecoration: 'none' }} title="Mi cuenta"><span className="adm-topbar-name">{me ? me.name : '…'}</span><span className="adm-topbar-role">{me ? ` · ${me.roleLabel}` : ''}</span></a>
          </span>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </div>
  )
}
