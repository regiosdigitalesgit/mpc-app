// Herramientas de medición y marketing que se pueden conectar desde el panel (Integraciones).
// Lo usan el panel (formulario) y el servidor (validación e inserción en el sitio público),
// así que no importa nada de Node.

export const TOOLS = [
  {
    key: 'ga4', name: 'Google Analytics 4', group: 'Analítica',
    what: 'Visitas, origen del tráfico, páginas más vistas y conversiones.',
    field: 'ID de medición', placeholder: 'G-XXXXXXXXXX', pattern: /^G-[A-Z0-9]{4,15}$/,
    where: 'Analytics → Administrar → Flujos de datos → tu sitio → «ID de medición».',
    hint: 'Si mpc.mx ya tiene una propiedad de Analytics, usa ese mismo ID para conservar el historial.',
  },
  {
    key: 'gtm', name: 'Google Tag Manager', group: 'Analítica',
    what: 'Contenedor para manejar etiquetas sin tocar el código. Úsalo si tu agencia ya trabaja con GTM.',
    field: 'ID del contenedor', placeholder: 'GTM-XXXXXXX', pattern: /^GTM-[A-Z0-9]{4,10}$/,
    where: 'Tag Manager → arriba a la derecha, junto al nombre del contenedor.',
    hint: 'Si usas GTM para Analytics o el Pixel, no los actives también aquí para no contar doble.',
  },
  {
    key: 'clarity', name: 'Microsoft Clarity', group: 'Analítica',
    what: 'Mapas de calor y grabaciones de sesión: cómo navegan y dónde se atoran los visitantes. Gratis.',
    field: 'ID del proyecto', placeholder: 'abcd1234ef', pattern: /^[a-z0-9]{6,20}$/,
    where: 'clarity.microsoft.com → tu proyecto → Settings → Overview → «Project ID».',
  },
  {
    key: 'metaPixel', name: 'Meta Pixel (Facebook e Instagram)', group: 'Publicidad',
    what: 'Mide resultados de anuncios en Facebook e Instagram y arma audiencias de remarketing.',
    field: 'ID del pixel', placeholder: '123456789012345', pattern: /^\d{10,20}$/,
    where: 'Meta Business Suite → Administrador de eventos → Orígenes de datos → tu pixel.',
    hint: 'Si ya tienes un pixel en tus campañas actuales, usa ese mismo ID.',
  },
  {
    key: 'googleAds', name: 'Google Ads', group: 'Publicidad',
    what: 'Conversiones de campañas de Google Ads (se registra cada formulario enviado).',
    field: 'ID de conversión', placeholder: 'AW-123456789', pattern: /^AW-\d{6,15}$/,
    extra: { key: 'googleAdsLabel', field: 'Etiqueta de conversión (opcional)', placeholder: 'AbC-D_efG-h12', pattern: /^[A-Za-z0-9_-]{4,40}$/ },
    where: 'Google Ads → Objetivos → Conversiones → tu acción → Configuración de etiqueta.',
  },
  {
    key: 'tiktok', name: 'TikTok Pixel', group: 'Publicidad',
    what: 'Mide resultados de anuncios en TikTok.',
    field: 'ID del pixel', placeholder: 'CXXXXXXXXXXXXXXXXXXX', pattern: /^[A-Z0-9]{10,30}$/,
    where: 'TikTok Ads Manager → Herramientas → Eventos → Eventos web → tu pixel.',
  },
  {
    key: 'linkedin', name: 'LinkedIn Insight Tag', group: 'Publicidad',
    what: 'Conversiones y audiencias de anuncios en LinkedIn (útil para B2B).',
    field: 'Partner ID', placeholder: '1234567', pattern: /^\d{4,12}$/,
    where: 'LinkedIn Campaign Manager → Activos de la cuenta → Insight Tag.',
  },
  {
    key: 'googleVerify', name: 'Google Search Console', group: 'Verificación',
    what: 'Verifica que el sitio es tuyo para ver búsquedas, posiciones y errores de indexación.',
    field: 'Código de verificación (etiqueta HTML)', placeholder: 'aBcDeF123…', pattern: /^[A-Za-z0-9_-]{20,100}$/,
    where: 'Search Console → Agregar propiedad → Prefijo de URL → Etiqueta HTML. Copia solo el valor de content="…".',
  },
  {
    key: 'bingVerify', name: 'Bing Webmaster Tools', group: 'Verificación',
    what: 'Lo mismo que Search Console pero para Bing, que también alimenta a ChatGPT y Copilot.',
    field: 'Código de verificación', placeholder: '0123456789ABCDEF…', pattern: /^[A-Za-z0-9]{16,64}$/,
    where: 'Bing Webmaster → Agregar sitio → Metaetiqueta HTML. Copia el valor de content="…". También puedes importar desde Search Console.',
  },
  {
    key: 'metaVerify', name: 'Verificación de dominio de Meta', group: 'Verificación',
    what: 'Necesaria para configurar eventos del pixel y editar vistas previas de enlaces.',
    field: 'Código de verificación', placeholder: 'abcdef123456…', pattern: /^[a-z0-9]{20,40}$/,
    where: 'Business Suite → Configuración → Seguridad de la marca → Dominios → Metaetiqueta.',
  },
]

// Código propio (chat de terceros, otras etiquetas). Lo usa solo el administrador.
export const CUSTOM = [
  { key: 'customHead', name: 'Código en <head>', hint: 'Se agrega en todas las páginas públicas. Úsalo solo con código de proveedores confiables.' },
  { key: 'customBody', name: 'Código al final de <body>', hint: 'Para widgets o etiquetas que piden ir antes de </body>.' },
]

// Limpia y valida lo que llega del panel. Devuelve { data } o { error }.
export function cleanIntegrations(input = {}) {
  const data = {}
  for (const t of TOOLS) {
    const ids = [[t.key, t.pattern, t.field], ...(t.extra ? [[t.extra.key, t.extra.pattern, t.extra.field]] : [])]
    for (const [k, re, label] of ids) {
      let v = typeof input[k] === 'string' ? input[k].trim() : ''
      // Si pegan la etiqueta completa, nos quedamos con el valor de content="…"
      const m = v.match(/content=["']([^"']+)["']/); if (m) v = m[1].trim()
      if (k === 'ga4' || k === 'gtm' || k === 'googleAds' || k === 'tiktok') v = v.toUpperCase()
      if (v && !re.test(v)) return { error: `${t.name}: «${v}» no parece un ${label} válido.` }
      data[k] = v
    }
    data[`${t.key}On`] = input[`${t.key}On`] !== false
  }
  for (const c of CUSTOM) data[c.key] = typeof input[c.key] === 'string' ? input[c.key].slice(0, 20000) : ''
  return { data }
}
