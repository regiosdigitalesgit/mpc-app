// Cotizaciones del CRM: cálculo de importes (lo usan el editor, el PDF y la API para que
// los números siempre coincidan). MPC cotiza por conceptos: servicios (pólizas, análisis,
// termografía), productos, cursos y otros, cada uno con cantidad, unidad, precio y descuento.

export const QUOTE_STATUSES = [
  { value: 'borrador', label: 'Borrador', color: '#64748b', bg: '#f1f5f9' },
  { value: 'enviada', label: 'Enviada', color: '#2563eb', bg: '#eff6ff' },
  { value: 'aceptada', label: 'Aceptada', color: '#15803d', bg: '#f0fdf4' },
  { value: 'rechazada', label: 'Rechazada', color: '#b91c1c', bg: '#fef2f2' },
]
export const quoteStatus = (v) => QUOTE_STATUSES.find(s => s.value === v) || QUOTE_STATUSES[0]

// Plantillas de color del PDF (las variables de cada una están en quote-doc.css → .qd--<value>)
export const QUOTE_THEMES = [
  { value: 'mpc', label: 'Azul MPC', swatch: ['#050e2b', '#0057ff', '#c8ff00'] },
  { value: 'azul', label: 'Azul corporativo', swatch: ['#071a33', '#1d5fd1', '#38bdf8'] },
  { value: 'grafito', label: 'Grafito', swatch: ['#121417', '#3f4650', '#0f9f8f'] },
]
export const quoteTheme = (v) => QUOTE_THEMES.find(t => t.value === v)?.value || QUOTE_THEMES[0].value

// Colores propios: el cliente elige 3 (base oscura, principal y acento) y de ahí salen todos los tonos del PDF
export const HEX = /^#[0-9a-f]{6}$/i
export const validColors = (c) => Array.isArray(c) && c.length === 3 && c.every(x => HEX.test(x))
const mix = (a, b, w) => {   // w = cuánto de b
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16))
  return '#' + pa.map((x, i) => Math.round(x + (pb[i] - x) * w).toString(16).padStart(2, '0')).join('')
}
export function themeVars([base, main, accent]) {
  const W = '#ffffff'
  return {
    '--deep': base, '--deep2': mix(base, main, 0.2), '--mid': mix(base, main, 0.5), '--warm': mix(main, accent, 0.5),
    '--brand': main, '--brand2': mix(main, accent, 0.55), '--glow2': accent, '--kpi': mix(base, main, 0.3),
    '--soft': mix(main, W, 0.93), '--soft2': mix(main, W, 0.86), '--hi': mix(main, W, 0.7), '--hibg': mix(main, W, 0.95),
    '--t1': mix(main, W, 0.62), '--t2': mix(accent, W, 0.55), '--t3': mix(accent, W, 0.72), '--t4': mix(accent, W, 0.86),
  }
}

export const IVA_DEFAULT = 16   // % — se configura en Panel → Cotizaciones → Configuración
export const ivaRateOf = (q) => { const r = parseFloat(q?.ivaRate); return Number.isFinite(r) ? r : IVA_DEFAULT }

// Tipos de concepto y unidades de cobro
export const KINDS = { servicio: 'Servicio', producto: 'Producto', curso: 'Curso', otro: 'Otro' }
export const UNITS = ['servicio', 'equipo', 'punto de medición', 'visita', 'mes', 'año', 'pieza', 'juego', 'participante', 'hora', 'lote']
// «12 mes» → «12 meses» · «1 punto de medición» → igual
const PLURAL = { servicio: 'servicios', equipo: 'equipos', 'punto de medición': 'puntos de medición', visita: 'visitas', mes: 'meses', 'año': 'años', pieza: 'piezas', juego: 'juegos', participante: 'participantes', hora: 'horas', lote: 'lotes', unidad: 'unidades' }
export const unitLabel = (qty, unit = '') => (Number(qty) === 1 ? unit : PLURAL[unit] || (unit && !/s$/.test(unit) ? (/[aeiouáéó]$/.test(unit) ? unit + 's' : unit + 'es') : unit))
export const CURRENCIES = { MXN: 'pesos mexicanos', USD: 'dólares estadounidenses' }

// Servicios de MPC para elegir rápido (los productos y cursos salen de su sección del panel)
export const SERVICES = [
  { name: 'Póliza de monitoreo de condición', description: 'Monitoreo periódico de activos críticos: rutas de medición, análisis por un analista certificado, prioridades P1/P2 y reportes en ORIOS.', unit: 'mes' },
  { name: 'Análisis avanzado de vibración', description: 'Diagnóstico de problemas complejos: ODS, análisis modal, transitorios y amplificación de movimiento para encontrar la causa raíz.', unit: 'servicio' },
  { name: 'Análisis de circuitos de motores eléctricos', description: 'Evaluación del estado eléctrico de motores (estático y dinámico) para anticipar fallas de aislamiento, rotor y alimentación.', unit: 'equipo' },
  { name: 'Termografía infrarroja', description: 'Inspección termográfica de equipos e instalaciones eléctricas y mecánicas con reporte de hallazgos y severidad.', unit: 'servicio' },
  { name: 'Plataforma ORIOS', description: 'Acceso a la plataforma ORIOS: condición de cada activo, prioridades, reportes e historial.', unit: 'año' },
  { name: 'Balanceo dinámico en campo', description: 'Corrección de desbalance en sitio, con reporte de vibración antes y después.', unit: 'equipo' },
  { name: 'Alineación láser de ejes', description: 'Alineación de ejes con equipo láser y reporte de tolerancias.', unit: 'equipo' },
]

// "$1,500" → 1500
export const toNumber = (v) => { const n = parseFloat(String(v ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : 0 }

export const money = (n, dec = 2, cur = '') => `$${Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${cur && cur !== 'MXN' ? ' ' + cur : ''}`

export const blankItem = (kind = 'servicio') => ({ kind, concept: '', description: '', qty: 1, unit: kind === 'curso' ? 'participante' : kind === 'producto' ? 'pieza' : 'servicio', price: '', discountPct: 0 })

// Cotización nueva, opcionalmente con los datos de un prospecto del CRM
export const newQuote = (contact, _catalog = [], settings = {}) => {
  // Si el prospecto llegó desde un curso o un producto, ese concepto ya aparece en la cotización
  const first = contact?.curso ? { ...blankItem('curso'), concept: String(contact.curso).split(' · ')[0] }
    : contact?.producto ? { ...blankItem('producto'), concept: contact.producto, qty: parseInt(contact.cantidad, 10) || 1 }
    : (() => { const sv = SERVICES.find(s => s.name === contact?.interes || (contact?.interes && s.name.toLowerCase().includes(String(contact.interes).toLowerCase().split(' ')[0]))); return { ...blankItem('servicio'), ...(sv ? { concept: sv.name, description: sv.description, unit: sv.unit } : {}) } })()
  return {
    status: 'borrador',
    contactId: contact?.id || '',
    client: { name: contact?.name || '', company: contact?.company || '', email: contact?.email || '', phone: contact?.phone || contact?.whatsapp || '', city: contact?.ubicacion || contact?.ciudad || '' },
    intro: '',
    items: [first],
    currency: settings.currency === 'USD' ? 'USD' : 'MXN',
    discountPct: 0,
    addIva: settings.addIvaDefault !== false,
    ivaRate: Number.isFinite(parseFloat(settings.ivaRate)) ? parseFloat(settings.ivaRate) : IVA_DEFAULT,
    validDays: settings.validDays || 15,
    payment: settings.payment || '50% de anticipo y 50% contra entrega del reporte.',
    delivery: settings.delivery || '',
    term: settings.term || '',
    notes: '',
    ...(() => {   // color con el que arranca: uno de los de MPC o uno propio guardado
      const own = (settings.customThemes || []).find(t => t.value === settings.theme)
      return own ? { theme: own.value, themeColors: own.colors } : { theme: quoteTheme(settings.theme) }
    })(),
  }
}

// Desglose y totales
export function calcQuote(q) {
  const lines = (q.items || []).filter(it => it && (it.concept || toNumber(it.price))).map(it => {
    const qty = Math.max(0, parseFloat(it.qty) || 0)
    const price = toNumber(it.price)
    const gross = qty * price
    const discPct = Math.min(100, Math.max(0, parseFloat(it.discountPct) || 0))
    const disc = gross * discPct / 100
    return { ...it, qty, price, gross, discPct, disc, total: gross - disc }
  })
  const subtotal = lines.reduce((s, l) => s + l.total, 0)
  const discountPct = Math.min(100, Math.max(0, parseFloat(q.discountPct) || 0))
  const discount = subtotal * discountPct / 100
  const base = subtotal - discount
  const iva = q.addIva ? base * ivaRateOf(q) / 100 : 0
  const lineDiscounts = lines.reduce((s, l) => s + l.disc, 0)
  return { lines, subtotal, discountPct, discount, base, iva, total: base + iva, lineDiscounts, currency: q.currency === 'USD' ? 'USD' : 'MXN', count: lines.length }
}

export const validUntil = (q) => { const d = new Date(q.createdAt || Date.now()); d.setDate(d.getDate() + (parseInt(q.validDays, 10) || 15)); return d }
export const fmtDate = (d) => new Date(d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
