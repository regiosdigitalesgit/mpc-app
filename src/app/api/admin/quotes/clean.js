import { QUOTE_STATUSES, QUOTE_THEMES, KINDS, validColors } from '@/lib/quotes'

// Solo se guardan campos conocidos, con su formato
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const num = (v, min = 0, max = 1e9) => Math.min(max, Math.max(min, parseFloat(v) || 0))

export function cleanQuote(b = {}) {
  const c = b.client || {}
  return {
    status: QUOTE_STATUSES.some(s => s.value === b.status) ? b.status : 'borrador',
    contactId: str(b.contactId, 60),
    client: { name: str(c.name, 120), company: str(c.company, 120), email: str(c.email, 120), phone: str(c.phone, 40), city: str(c.city, 80), site: str(c.site, 160), reference: str(c.reference, 80) },
    intro: str(b.intro, 1200),
    // Conceptos: servicio, producto, curso u otro, con cantidad, unidad, precio y descuento propios
    items: (Array.isArray(b.items) ? b.items : []).slice(0, 60).map(i => ({
      kind: KINDS[i?.kind] ? i.kind : 'otro',
      concept: str(i?.concept, 200), description: str(i?.description, 1200),
      qty: num(i?.qty, 0, 1e6), unit: str(i?.unit, 40) || 'servicio',
      price: i?.price === '' || i?.price === undefined || i?.price === null ? '' : num(i.price),
      discountPct: num(i?.discountPct, 0, 100),
    })),
    currency: b.currency === 'USD' ? 'USD' : 'MXN',
    discountPct: num(b.discountPct, 0, 100),
    addIva: b.addIva !== false,
    ivaRate: num(b.ivaRate ?? 16, 0, 100),
    validDays: parseFloat(b.validDays) > 0 ? Math.round(num(b.validDays, 1, 365)) : 15,
    payment: str(b.payment, 300),
    delivery: str(b.delivery, 200),
    term: str(b.term, 120),
    notes: str(b.notes, 2000),
    // Color del PDF: uno de MPC, o uno propio (se guarda copia de sus colores por si después se borra)
    ...(validColors(b.themeColors) && /^c-[a-z0-9]+$/.test(b.theme || '')
      ? { theme: b.theme, themeColors: b.themeColors.map(c => c.toLowerCase()) }
      : { theme: QUOTE_THEMES.some(t => t.value === b.theme) ? b.theme : QUOTE_THEMES[0].value, themeColors: null }),
    advisor: { sellerId: str(b.advisor?.sellerId, 40), name: str(b.advisor?.name, 80), role: str(b.advisor?.role, 80), email: str(b.advisor?.email, 120), whatsapp: str(b.advisor?.whatsapp, 40) },
  }
}
