// Espacios de imagen detectados automáticamente en el contenido de cada página.
// · Placeholders (.ph) → se reemplazan por la imagen subida como fondo.
// · <img src="/assets/..."> → se reemplaza su src.
// La clave del espacio es `${pagina}-${n}` en orden de aparición, así que una
// página nueva (p. ej. un producto) tiene imágenes editables sin configurar nada.

export const PLACEHOLDER = '/assets/placeholder-img.png'

const LABELS = [
  ['hero__img', 'Imagen principal'],
  ['fill', 'Imagen'],
]

const labelFor = (cls, alt) => {
  if (alt) return `Logo / imagen: ${alt}`
  const hit = LABELS.find(([c]) => new RegExp(`(^|\s)${c}(\s|$)`).test(cls))
  return hit ? hit[1] : 'Imagen'
}

const esc = (s) => String(s).replace(/"/g, '&quot;')

export function applyMedia(html, pageKey, media = {}) {
  const slots = []
  let n = 0

  // 1) Placeholders con clase .ph (divs de imagen pendiente)
  html = html.replace(/<(div|span|article)\b([^>]*?\sclass="([^"]*\bph\b[^"]*)"[^>]*)>/g, (tag, el, attrs, cls) => {
    const key = `${pageKey}-${++n}`
    const m = media[key]
    attrs = attrs.replace(/\sdata-slot="[^"]*"/, '').replace(/\sstyle="--slot-img:[^"]*"/, '')
    slots.push({ key, label: `${labelFor(cls)} ${n}`, def: PLACEHOLDER, file: m?.file || null })
    const style = m?.file ? ` style="--slot-img:url('${esc(m.file)}')"` : ''
    return `<${el}${attrs} data-slot="${key}"${style}>`
  })

  // 2) Imágenes reales del contenido
  html = html.replace(/<img\b([^>]*?)\ssrc="([^"]+)"([^>]*)>/g, (tag, a, src, b) => {
    const all = a + b
    const prevDef = (all.match(/\sdata-def="([^"]*)"/) || [])[1]
    const def = prevDef || src
    if (!def.startsWith('/assets/')) return tag
    const key = `${pageKey}-${++n}`
    const m = media[key]
    const alt = (all.match(/\salt="([^"]*)"/) || [])[1] || ''
    const clean = (s) => s.replace(/\sdata-slot="[^"]*"/, '').replace(/\sdata-def="[^"]*"/, '')
    slots.push({ key, label: labelFor('', alt), def, file: m?.file || null })
    return `<img${clean(a)} src="${esc(m?.file || def)}"${clean(b)} data-slot="${key}" data-def="${esc(def)}">`
  })

  return { html, slots }
}
