// Perfiles del panel y lo que cada uno puede ver. Lo usan el middleware (protege páginas y API)
// y el menú lateral (solo muestra lo permitido), así ambos siempre coinciden.

export const ROLES = {
  admin: { label: 'Administrador', description: 'Acceso total: sitio, CRM, blog, configuración y usuarios.' },
  ventas: { label: 'Ventas', description: 'Dashboard de ventas, prospectos, cotizaciones, artículos y newsletter.' },
}

// Ventas: páginas del panel permitidas (por prefijo; "/admin" exacto es el dashboard)
const SALES_PAGES = ['/admin/contacts', '/admin/quotes', '/admin/articles', '/admin/newsletter', '/admin/account']

// Ventas: API permitida y con qué métodos ('*' = todos)
const SALES_API = [
  ['/api/admin/me', ['GET']],
  ['/api/admin/auth/logout', '*'],
  ['/api/admin/account', '*'],                 // su propia contraseña
  ['/api/admin/contacts', '*'],
  ['/api/admin/quotes/settings', ['GET']],     // los ajustes de cotizaciones los cambia el administrador
  ['/api/admin/quotes/themes', ['GET', 'POST']], // puede crear colores del PDF; borrarlos es del administrador
  ['/api/admin/quotes', '*'],
  ['/api/admin/sellers', ['GET', 'POST']],     // puede elegir y agregar vendedores; editar la lista es del administrador
  ['/api/admin/articles', '*'],
  ['/api/admin/cv', ['GET']],                  // CV de candidatos adjuntos a prospectos
  ['/api/admin/collections/products', ['GET']], // catálogo para cotizar
  ['/api/admin/collections/courses', ['GET']],  // cursos para cotizar
  ['/api/admin/newsletter', '*'],
  ['/api/admin/upload', ['GET', 'POST']],      // imágenes de artículos
  ['/api/admin/footer', ['GET']],              // contacto general para el PDF de cotización
]

const clean = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)
const under = (path, prefix) => path === prefix || path.startsWith(prefix + '/')

export function canAccess(role, pathname, method = 'GET') {
  if (role === 'admin') return true
  if (role !== 'ventas') return false
  const p = clean(pathname)
  if (p.startsWith('/api/')) {
    const rule = SALES_API.find(([prefix]) => under(p, prefix))
    return !!rule && (rule[1] === '*' || rule[1].includes(method.toUpperCase()))
  }
  return p === '/admin' || SALES_PAGES.some(prefix => under(p, prefix))
}
