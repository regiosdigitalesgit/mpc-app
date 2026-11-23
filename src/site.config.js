// ─────────────────────────────────────────────────────────────
// Configuración del sitio — lo único que cambia entre clientes.
// El panel, la API y el router leen de aquí: para agregar una página
// nueva (p. ej. la de una industria) se registra aquí y se crea su plantilla.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'MPC México',
  // Dominio público: se toma de SITE_URL en el servidor (.env.production). Pruebas: https://nuevo.mpc.mx · producción: https://mpc.mx
  url: ((typeof process !== 'undefined' && process.env.SITE_URL) || 'https://mpc.mx').replace(/\/$/, ''),
  get domain() { return this.url.replace(/^https?:\/\//, '') },
  // SITE_NOINDEX=1 oculta el sitio de buscadores (versión de pruebas). Al lanzar en mpc.mx se quita.
  noindex: typeof process !== 'undefined' && process.env.SITE_NOINDEX === '1',
  logo: '/assets/logo-color-mpc.png',
  locale: 'es-MX',
  defaultDescription: 'MPC México: más de 35 años de experiencia en monitoreo de condición, análisis de vibraciones, termografía y confiabilidad industrial.',
}

// Módulos del panel. Apagar uno lo quita del menú lateral y del dashboard.
export const MODULES = {
  articles: true,   // Artículos / blog
  products: true,   // Productos (cotización, sin carrito)
  cases: true,      // Casos de estudio
  downloads: true,  // Descargables (guías y PDF)
  courses: true,    // Cursos y sus fechas
  vacancies: true,  // Vacantes (página Carreras)
  plans: false,     // Planes y precios (MPC no publica precios)
  contacts: true,   // CRM de contactos
  pages: true,      // Editar páginas (texto, imágenes y SEO)
  media: true,      // Imágenes del sitio
  menu: true,       // Menú de navegación
  footer: true,     // Footer
  seo: true,        // SEO por página
  chatbot: true,    // Asistente del sitio (apagado por defecto desde el panel)
  forms: true,      // Formularios
  email: true,      // Correo electrónico (SMTP)
}

// Páginas del sitio agrupadas como en el panel.
// key = identificador para textos, imágenes y SEO · path = URL pública
export const PAGE_GROUPS = [
  {
    label: 'Páginas principales',
    pages: [
      { key: 'home', label: 'Inicio', path: '/' },
      { key: 'nosotros', label: 'Nosotros', path: '/nosotros/' },
      { key: 'orios', label: 'ORIOS', path: '/orios/' },
      { key: 'carreras', label: 'Carreras', path: '/carreras/' },
      { key: 'contacto', label: 'Contacto', path: '/contacto/' },
      { key: 'aviso-de-privacidad', label: 'Aviso de privacidad', path: '/aviso-de-privacidad/' },
    ],
  },
  {
    label: 'Cursos',
    note: 'Cada curso, sus fechas y su temario se editan en Panel → Cursos. El formulario se edita en Panel → Formularios → Inscripción a cursos.',
    pages: [
      { key: 'cursos', label: 'Cursos (listado)', path: '/cursos/' },
    ],
  },
  {
    label: 'Soluciones',
    pages: [
      { key: 'soluciones', label: 'Soluciones (listado)', path: '/soluciones/' },
      { key: 'polizas-de-monitoreo-de-condicion', label: 'Pólizas de monitoreo de condición', path: '/polizas-de-monitoreo-de-condicion/' },
      { key: 'analisis-avanzado-de-vibracion', label: 'Análisis avanzado de vibración', path: '/analisis-avanzado-de-vibracion/' },
      { key: 'analisis-de-circuitos-de-motores-electricos', label: 'Análisis de circuitos de motores eléctricos', path: '/analisis-de-circuitos-de-motores-electricos/' },
      { key: 'termografia-infrarroja', label: 'Termografía infrarroja', path: '/termografia-infrarroja/' },
    ],
  },
  {
    label: 'Industrias',
    note: 'Contenido de cada industria en src/site/content/industrias-detalle.json; se puede ajustar desde Editar páginas.',
    pages: [
      { key: 'industrias', label: 'Industrias (listado)', path: '/industrias/' },
      { key: 'industria-acerera', label: 'Acerera', path: '/industria-acerera/' },
      { key: 'industria-cementera', label: 'Cemento', path: '/industria-cementera/' },
      { key: 'industria-papelera', label: 'Papelera', path: '/industria-papelera/' },
      { key: 'industria-minera', label: 'Minería', path: '/industria-minera/' },
      { key: 'industria-automotriz', label: 'Automotriz', path: '/industria-automotriz/' },
      { key: 'industria-alimentos', label: 'Alimentos', path: '/industria-alimentos/' },
      { key: 'industria-quimica', label: 'Química', path: '/industria-quimica/' },
    ],
  },
  {
    label: 'Contenido dinámico (gestionado por separado)',
    note: 'Artículos, casos, productos y vacantes se editan desde su propia sección del panel. Aquí solo se edita la portada de cada listado.',
    pages: [
      { key: 'productos', label: 'Productos (listado)', path: '/productos/' },
      { key: 'blog', label: 'Blog (listado)', path: '/blog/' },
      { key: 'casos-de-estudio', label: 'Casos de estudio (listado)', path: '/casos-de-estudio/' },
      { key: 'descargables', label: 'Descargables (listado)', path: '/descargables/' },
      { key: 'recursos', label: 'Recursos', path: '/recursos/' },
    ],
  },
]

// Fichas: la plantilla que comparten todos los elementos de una colección. En el panel se abre
// una ficha publicada como ejemplo; los textos fijos que cambies se aplican a todas las de su tipo.
export const TEMPLATE_GROUP = {
  label: 'Fichas (textos fijos)',
  note: 'Botones, pasos y títulos que se repiten en todas las fichas de un tipo. El contenido propio de cada una se edita en su sección del panel.',
  pages: [
    { key: 'ficha-curso', label: 'Ficha de curso', path: '/cursos/', collection: 'courses' },
    { key: 'ficha-vacante', label: 'Ficha de vacante', path: '/carreras/', collection: 'vacancies' },
    { key: 'ficha-articulo', label: 'Ficha de artículo', path: '/blog/', collection: 'articles' },
    { key: 'ficha-caso', label: 'Ficha de caso de estudio', path: '/casos-de-estudio/', collection: 'cases' },
    { key: 'ficha-producto', label: 'Ficha de producto', path: '/productos/', collection: 'products' },
    { key: 'ficha-descargable', label: 'Ficha de descargable', path: '/descargables/', collection: 'downloads' },
  ],
}
export const TEMPLATE_BY_KEY = Object.fromEntries(TEMPLATE_GROUP.pages.map(p => [p.key, p]))

export const PAGES = PAGE_GROUPS.flatMap(g => g.pages)
export const PAGE_BY_KEY = Object.fromEntries(PAGES.map(p => [p.key, p]))
export const PAGE_BY_PATH = Object.fromEntries(PAGES.map(p => [p.path, p]))
