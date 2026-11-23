import { header, footer } from '@/site/site.mjs'
import { Menu, Footer } from '@/lib/data'

export const metadata = { title: 'Página no encontrada | MPC México', robots: { index: false } }

const ARR = '<span class="arr">→</span>'
// Accesos rápidos para que la visita no termine aquí
const LINKS = [
  ['Soluciones', 'Monitoreo y diagnóstico', '/soluciones/'],
  ['Productos', 'Sensores y analizadores', '/productos/'],
  ['Cursos', 'Certificación ISO 18436-2', '/cursos/'],
  ['ORIOS', 'Monitoreo en línea', '/orios/'],
]


export default function NotFound() {
  const html = `${header('', Menu.get())}<main id="contenido">
  <section class="hero e404">
    <div class="container e404__in">
      <p class="eyebrow">Error 404</p>
      <p class="e404__num" aria-hidden="true"><span>4</span><span>0</span><span>4</span></p>
      <h1 class="e404__t">Página no <em>encontrada</em>.</h1>
      <p class="e404__lead">La página que buscas no existe o cambió de dirección. Desde aquí puedes llegar a lo que necesitas.</p>
      <div class="btns e404__btns"><a class="btn btn--white" href="/">Ir al inicio ${ARR}</a><a class="btn btn--ghost" href="/contacto/">Contactar a MPC</a></div>
      <nav class="e404__links" aria-label="Secciones principales">${LINKS.map(([t, d, h], i) => `<a href="${h}" style="--i:${i}"><b>${t}</b><small>${d}</small></a>`).join('')}</nav>
    </div>
  </section>
  </main>${footer(Footer.get())}`
  return <div className="site" dangerouslySetInnerHTML={{ __html: html }} />
}
