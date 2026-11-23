'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const B = ''

// Íconos de Lucide (lucide.dev · licencia ISC)
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />
)
const I = {
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  settings: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
}

// El texto entre asteriscos del título lleva el degradado: "Todo tu sitio, *en un solo lugar*."
const titleParts = (t) => String(t || '').split(/(\*[^*]+\*)/g).filter(Boolean).map((p, i) => (p.startsWith('*') && p.endsWith('*') ? <b key={i}>{p.slice(1, -1)}</b> : <span key={i}>{p}</span>))

// Fondo del panel de marca: degradado con los colores elegidos o imagen subida con oscurecido
const brandStyle = (bg) => bg.mode === 'image' && bg.image
  ? { backgroundImage: `linear-gradient(rgba(10, 12, 36, ${bg.overlay / 100}), rgba(10, 12, 36, ${bg.overlay / 100})), url("${bg.image}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
  : { background: `linear-gradient(150deg, ${bg.from} 0%, ${bg.via} 60%, ${bg.to} 100%)` }

// Panel de marca (también se usa como vista previa en Panel → Pantalla de acceso)
export function BrandPanel({ C }) {
  return (
  <aside className="lg-brand" aria-hidden="true" style={brandStyle(C.background)}>
    {C.background.glows && C.background.mode !== 'image' && <><span className="lg-glow lg-glow--a" /><span className="lg-glow lg-glow--b" /><span className="lg-glow lg-glow--c" /></>}
    <img className="lg-brand__logo" src="/assets/logo-blanco-mpc.png" alt="" />
    <div className="lg-brand__body">
      {C.eyebrow && <p className="lg-eyebrow">{C.eyebrow}</p>}
      <h2 className="lg-brand__title">{titleParts(C.title)}</h2>
      {C.modules.length > 0 && <ul className="lg-mods">
        {C.modules.map((m, i) => (
          <li key={i}><span className="lg-mods__ic"><Icon d={I[m.icon] || I.layout} /></span><span><b>{m.title}</b>{m.desc && <small>{m.desc}</small>}</span></li>
        ))}
      </ul>}
    </div>
    {C.footer && <p className="lg-brand__foot">{C.footer}</p>}
  </aside>
  )
}

export default function LoginView({ config }) {
  const C = config
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${B}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (res.ok) {
        router.push('/admin')
        return
      }
      const d = await res.json().catch(() => ({}))
      setError(d.error || 'Usuario o contraseña incorrectos')
    } catch {
      setError('No hay conexión con el servidor. Intenta de nuevo.')
    }
    setLoading(false)
  }

  return (
    <div className="lg-page">
      <BrandPanel C={C} />

      {/* Formulario */}
      <main className="lg-main">
        <div className="lg-card">
          <img className="lg-card__logo" src="/assets/logo-color-mpc.png" alt="MPC México" onError={e => { e.target.style.display = 'none' }} />
          <h1 className="lg-title">{C.formTitle}</h1>
          {C.formSubtitle && <p className="lg-sub">{C.formSubtitle}</p>}

          {error && (
            <div className="lg-error" role="alert"><Icon d={I.alert} size={17} />{error}</div>
          )}

          <form onSubmit={handleSubmit} className="lg-form" noValidate>
            <label className="lg-field" htmlFor="login-user">
              <span className="lg-label">Usuario</span>
              <span className="lg-input">
                <Icon d={I.user} />
                <input id="login-user" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false}
                  value={username} onChange={e => setUsername(e.target.value)} required placeholder="Tu usuario" />
              </span>
            </label>
            <label className="lg-field" htmlFor="login-pass">
              <span className="lg-label">Contraseña</span>
              <span className="lg-input">
                <Icon d={I.lock} />
                <input id="login-pass" type={showPass ? 'text' : 'password'} autoComplete="current-password"
                  value={password} onChange={e => setPassword(e.target.value)} required placeholder="Tu contraseña" />
                <button type="button" className="lg-eye" onClick={() => setShowPass(v => !v)} aria-pressed={showPass}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} title={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  <Icon d={showPass ? I.eyeOff : I.eye} />
                </button>
              </span>
            </label>
            <button type="submit" className="lg-submit" disabled={loading || !username || !password}>
              {loading ? 'Ingresando…' : <>Ingresar al panel <Icon d={I.arrowRight} size={17} /></>}
            </button>
          </form>

          <a className="lg-back" href="/"><Icon d={I.arrowLeft} size={15} />Volver al sitio</a>
        </div>
      </main>
    </div>
  )
}
