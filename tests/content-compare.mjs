// Compara el texto de cada URL del sitio original contra la versión nueva.
// Uso (con el servidor encendido): node tests/content-compare.mjs [--detalle]
// · Toma el contenido principal (sin header ni footer) de ambos lados.
// · Divide el original en fragmentos (títulos, párrafos, botones…) y busca cada uno en la página nueva.
// · Coincidencia = caracteres de fragmentos encontrados / caracteres totales del original.
const ORIGIN = 'https://mpcmx.regiosdigitales.com'
const LOCAL = process.env.LOCAL || 'http://localhost:3006'
const DETAIL = process.argv.includes('--detalle')

// original → nueva (las URLs que cambian)
const PAGES = [
  ['/', '/'],
  ['/soluciones/', '/soluciones/'],
  ['/polizas-de-monitoreo-de-condicion/', '/polizas-de-monitoreo-de-condicion/'],
  ['/analisis-avanzado-de-vibracion/', '/analisis-avanzado-de-vibracion/'],
  ['/analisis-de-circuitos-de-motores-electricos/', '/analisis-de-circuitos-de-motores-electricos/'],
  ['/termografia-infrarroja/', '/termografia-infrarroja/'],
  ['/industrias/', '/industrias/'],
  ['/productos/', '/productos/'],
  ['/producto/trea331-acelerometro-triaxial-industrial/', '/productos/trea331-acelerometro-triaxial-industrial/'],
  ['/orios/', '/orios/'],
  ['/cursos/', '/cursos/'],
  ['/nosotros/', '/nosotros/'],
  ['/blog/', '/blog/'],
  ['/2026/09/29/monitoreo-de-condicion-detectar-antes-de-intervenir/', '/blog/monitoreo-de-condicion-detectar-antes-de-intervenir/'],
  ['/2026/08/18/rcm-vs-mantenimiento-preventivo-cuando-aplicar-cada-estrategia/', '/blog/rcm-vs-mantenimiento-preventivo-cuando-aplicar-cada-estrategia/'],
  ['/casos-de-estudio/', '/casos-de-estudio/'],
  ['/caso-de-estudio/reduccion-del-68-en-fallas-de-motores-en-linea-de-estampado/', '/casos-de-estudio/reduccion-del-68-en-fallas-de-motores-en-linea-de-estampado/'],
  ['/carreras/', '/carreras/'],
  ['/contacto/', '/contacto/'],
  ['/aviso-de-privacidad/', '/aviso-de-privacidad/'],
]

// Erratas corregidas a propósito (aprobadas): se normalizan para no contarlas como faltantes
const FIXES = [[/prrofesional/g, 'profesional'], [/herrmientas/g, 'herramientas'], [/infrarrorja/g, 'infrarroja'], [/\bprecision\b/g, 'precisión'], [/\belectricos\b/g, 'eléctricos'], [/\bpolizas\b/g, 'pólizas']]
// Textos de la plantilla de WordPress que no son contenido (migas, datos de lectura, compartir)
const IGNORE = [/^inicio$/, /^tienda$/, /^> /, /^\d{1,2}:\d{2} (am|pm)$/, /^tiempo de lectura/, /^(facebook|linkedin|whatsapp|correo)$/, /^todos$/]

const decode = (s) => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;|&#038;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&#8217;|&#8216;/g, '’').replace(/&#8211;/g, '–').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
const norm = (s) => {
  let t = decode(s).toLowerCase()
  for (const [re, to] of FIXES) t = t.replace(re, to)
  return t.replace(/[“”"«»]/g, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim()
}
const BLOCK = /<\/(p|h[1-6]|li|a|button|summary|td|th|span|div|label|small|strong)>|<br\s*\/?>/gi
const segments = (html) => html
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<noscript[\s\S]*?<\/noscript>/gi, ' ')
  .replace(BLOCK, '\n').replace(/<[^>]+>/g, ' ')
  .split('\n').map(norm).filter(s => s.length > 1)

function originalMain(html) {
  // Corta en la etiqueta completa (no a la mitad) para no contar atributos como texto
  const at = html.search(/data-elementor-type="(wp-page|product|single-post)"/)
  const start = html.lastIndexOf('<', at)
  const endAt = html.indexOf('data-elementor-type="footer"')
  const end = endAt > -1 ? html.lastIndexOf('<', endAt) : -1
  if (at > -1) return html.slice(start, end > start ? end : undefined)
  // Plantillas sin Elementor (caso de estudio, páginas vacías)
  const m = html.match(/<main[\s\S]*?<\/main>/)
  return m ? m[0] : ''
}
const localMain = (html) => (html.match(/<main[^>]*data-page-content="true"[^>]*>([\s\S]*?)<\/main>/) || ['', ''])[1]

const rows = []
for (const [o, n] of PAGES) {
  const [oh, nh] = await Promise.all([fetch(ORIGIN + o).then(r => r.text()), fetch(LOCAL + n).then(r => r.text())])
  const segs = [...new Set(segments(originalMain(oh)))].filter(s => !IGNORE.some(re => re.test(s)))
  const target = norm(segments(localMain(nh)).join(' '))
  let total = 0, found = 0
  const missing = []
  for (const s of segs) {
    total += s.length
    if (target.includes(s)) found += s.length
    else missing.push(s)
  }
  const pct = total ? Math.round(found / total * 1000) / 10 : null
  rows.push({ o, n, pct, total, missing })
}

const pad = (s, w) => String(s).padEnd(w)
console.log(`\nCoincidencia de contenido — original (${ORIGIN}) vs nuevo (${LOCAL})\n`)
console.log(pad('Página nueva', 92), pad('Coincidencia', 13), 'Faltan')
for (const r of rows) console.log(pad(r.n, 92), pad(r.pct === null ? 'sin texto' : r.pct + ' %', 13), r.missing.length)
const all = rows.filter(r => r.total)
const avg = Math.round(all.reduce((a, r) => a + r.pct * r.total, 0) / all.reduce((a, r) => a + r.total, 0) * 10) / 10
console.log(`\nPromedio ponderado: ${avg} %  ·  páginas con texto en el original: ${all.length} de ${rows.length}`)
if (DETAIL) for (const r of rows.filter(r => r.missing.length)) {
  console.log(`\n── ${r.n}`)
  for (const m of r.missing) console.log('   · ' + m.slice(0, 160))
}
