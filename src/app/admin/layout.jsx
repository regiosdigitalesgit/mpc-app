import './admin.css'
import { SITE } from '@/site.config'

// El panel se arma en cada visita (nunca páginas pregeneradas): así no queda en el servidor ni en la
// caché del hosting una copia vieja del panel después de una actualización, y cada usuario ve solo lo suyo.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: `Admin – ${SITE.name}`,
}

// El panel carga su propia tipografía (Inter), igual que el sitio: sin esto, en computadoras que no
// tienen Inter instalada el panel, el login y los PDF de cotización salían con la letra del sistema.
export default function AdminLayout({ children }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Inter:300,400,500,600,700,800&display=swap" precedence="default" crossOrigin="anonymous" />
      {children}
    </>
  )
}
