// Pantalla de acceso al panel (/admin/login): textos, módulos y fondo, editables en
// Panel → Configuración → Pantalla de acceso. Se guarda en data/login.json; lo que falte usa estos valores.
export const LOGIN_ICONS = {
  inbox: 'Bandeja (prospectos)', layout: 'Páginas', image: 'Imágenes', search: 'Búsqueda (SEO)',
  menu: 'Menú', chart: 'Gráfica', users: 'Usuarios', settings: 'Ajustes', mail: 'Correo', shield: 'Escudo',
}

export const LOGIN_DEFAULTS = {
  eyebrow: 'Panel de administración',
  title: 'Todo tu sitio, *en un solo lugar*.',
  modules: [
    { icon: 'inbox', title: 'Prospectos', desc: 'Formularios, cursos, cotizaciones y candidatos en un solo CRM' },
    { icon: 'layout', title: 'Páginas y contenido', desc: 'Textos, cursos, casos, productos y vacantes' },
    { icon: 'image', title: 'Imágenes', desc: 'Reemplaza cualquier ilustración o foto' },
    { icon: 'search', title: 'SEO', desc: 'Título, descripción y frase clave por página' },
  ],
  footer: 'MPC México · Confiabilidad industrial',
  formTitle: 'Hola de nuevo',
  formSubtitle: 'Ingresa con tu usuario para administrar el sitio.',
  background: { mode: 'gradient', from: '#050e2b', via: '#0a3fb0', to: '#0057ff', glows: true, image: '', overlay: 55 },
}

// Mezcla lo guardado con los valores por defecto (los campos vacíos usan el valor por defecto)
export function withLoginDefaults(saved) {
  const s = saved && typeof saved === 'object' ? saved : {}
  const pick = (k) => (typeof s[k] === 'string' && s[k].trim() ? s[k] : LOGIN_DEFAULTS[k])
  const savedBg = Object.fromEntries(Object.entries(s.background || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  const bg = { ...LOGIN_DEFAULTS.background, image: '', ...savedBg }
  const modules = Array.isArray(s.modules) ? s.modules.filter(m => m && (m.title || m.desc)).slice(0, 6) : LOGIN_DEFAULTS.modules
  return { eyebrow: pick('eyebrow'), title: pick('title'), footer: pick('footer'), formTitle: pick('formTitle'), formSubtitle: pick('formSubtitle'), modules, background: bg }
}
