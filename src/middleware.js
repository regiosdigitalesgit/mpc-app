import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session'
import { canAccess } from '@/lib/roles'

// Protege el panel (/admin) y su API (/api/admin): exige sesión y, además, que el perfil del
// usuario tenga permiso para esa sección (src/lib/roles.js). Corre en Node para poder revisar
// en cada solicitud que el usuario siga activo.
export async function middleware(request) {
  const { pathname } = request.nextUrl
  const isApi = pathname.startsWith('/api/admin')

  if (pathname.replace(/\/$/, '') === '/admin/login') return NextResponse.next()
  if (pathname.replace(/\/$/, '') === '/api/admin/auth/login') return NextResponse.next()

  const session = await sessionFromRequest(request)
  if (!session) {
    if (isApi) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login/'
    return NextResponse.redirect(url)
  }
  if (!canAccess(session.role, pathname, request.method)) {
    if (isApi) return NextResponse.json({ error: 'Tu perfil no tiene acceso a esta sección.' }, { status: 403 })
    const url = request.nextUrl.clone()
    url.pathname = '/admin/'
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  // Las rutas que reciben archivos (subir imágenes y enviar la cotización con su PDF) quedan fuera:
  // con el middleware en Node, Next.js 15 a veces deja su cuerpo bloqueado y la subida falla con 500.
  // Esas rutas revisan la sesión y los permisos ellas mismas con guard() de src/lib/session.js.
  matcher: ['/admin/:path*', '/api/admin/((?!upload(?:/|$)|quotes/[^/]+/send(?:/|$)).*)'],
  runtime: 'nodejs',
}
