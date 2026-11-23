// =========================================================
// ANÁLISIS SEO — al estilo de Yoast: revisa una página contra su frase clave y
// devuelve recomendaciones con semáforo (bien / mejorable / mal) y una calificación.
// Corre en el navegador (panel): `extractPage` usa DOMParser sobre el HTML de la página.
// =========================================================

// Minúsculas y sin acentos, para comparar "Vibración" con "vibracion"
export const norm = (s = '') => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s-]/g, ' ').replace(/\s+/g, ' ').trim()
const STOP = new Set('de del la las el los y o en para con por un una unos unas a al tu tus su sus que se es lo'.split(' '))
const words = (s) => norm(s).split(/[\s-]+/).filter(Boolean)
const contentWords = (s) => words(s).filter(w => !STOP.has(w))

// ¿La frase aparece? 'full' = completa en ese orden · 'partial' = todas sus palabras clave, en cualquier orden
export function match(text, phrase) {
  const t = ` ${norm(text)} `, p = norm(phrase)
  if (!p) return 'none'
  if (t.includes(` ${p} `)) return 'full'
  const cw = contentWords(phrase)
  return cw.length && cw.every(w => t.includes(` ${w}`)) ? 'partial' : 'none'
}
const countPhrase = (text, phrase) => {
  const p = norm(phrase)
  if (!p) return 0
  return (` ${norm(text)} `.split(` ${p} `).length - 1)
}

// Contenido visible y útil de la página (sin pantallas de ejemplo, SVG ni scripts)
export function extractPage(html) {
  const doc = new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html')
  doc.querySelectorAll('script, style, svg, template, [aria-hidden="true"], .viz, .nx, .iq, .mv, .tr').forEach(el => el.remove())
  const main = doc.querySelector('main')
  const text = main.textContent.replace(/\s+/g, ' ').trim()
  // Etiquetas pequeñas (eyebrow, píldoras, notas) no son párrafos de contenido
  const paragraphs = [...main.querySelectorAll('p')].filter(p => !p.closest('.eyebrow, .pill, [class*="pill"], .note, small, .pp-note, .pv-note')).map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.split(' ').length >= 6)
  return {
    text,
    h1: [...main.querySelectorAll('h1')].map(h => h.textContent.replace(/\s+/g, ' ').trim()),
    subheads: [...main.querySelectorAll('h2, h3')].map(h => h.textContent.replace(/\s+/g, ' ').trim()),
    intro: paragraphs[0] || '',
    paragraphs,
    links: [...main.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
    images: [...main.querySelectorAll('img')].map(i => i.getAttribute('alt') || ''),
  }
}

// Calificación: bien = 2, mejorable = 1, mal = 0
const LEVEL = { good: 2, ok: 1, bad: 0 }

export function analyzeSeo({ keyphrase = '', title = '', description = '', path = '/', ogImage = '', page, otherTitles = [], otherKeyphrases = [] }) {
  const kp = keyphrase.trim()
  const checks = []
  const add = (id, level, text, group = 'seo') => checks.push({ id, level, text, group })
  const wc = page ? words(page.text).length : 0

  // ── Frase clave ──
  if (!kp) {
    add('kp', 'bad', 'Define una frase clave: la búsqueda principal con la que quieres que encuentren esta página.')
  } else {
    const n = contentWords(kp).length
    add('kp', n >= 1 && n <= 5 ? 'good' : 'ok', n > 5 ? 'La frase clave es muy larga; usa de 2 a 4 palabras importantes.' : 'Frase clave definida.')
    if (otherKeyphrases.map(norm).includes(norm(kp))) add('kp-unique', 'bad', 'Otra página ya usa esta frase clave. Usa una distinta para que no compitan entre sí.')
    else add('kp-unique', 'good', 'Ninguna otra página usa esta frase clave.')

    const mt = match(title, kp)
    const atStart = norm(title).startsWith(norm(kp).split(' ').slice(0, 2).join(' '))
    add('kp-title', mt === 'full' ? 'good' : mt === 'partial' ? 'ok' : 'bad',
      mt === 'full' ? (atStart ? 'La frase clave está al inicio del título. ¡Bien!' : 'La frase clave está en el título; mejor aún si va al inicio.')
        : mt === 'partial' ? 'El título contiene las palabras de la frase clave, pero no la frase exacta.' : 'Agrega la frase clave al título SEO.')

    const md = match(description, kp)
    add('kp-desc', md === 'full' ? 'good' : md === 'partial' ? 'ok' : 'bad',
      md === 'full' ? 'La meta descripción contiene la frase clave.' : md === 'partial' ? 'La meta descripción tiene las palabras clave, pero no la frase exacta.' : 'Agrega la frase clave a la meta descripción.')

    const slugWords = norm(path.replace(/[/-]/g, ' '))
    const ms = contentWords(kp).filter(w => ` ${slugWords} `.includes(` ${w}`)).length
    add('kp-url', path === '/' || ms === contentWords(kp).length ? 'good' : ms ? 'ok' : 'bad',
      path === '/' ? 'Página de inicio: la URL no necesita frase clave.' : ms === contentWords(kp).length ? 'La URL contiene la frase clave.' : ms ? 'La URL contiene parte de la frase clave.' : 'La URL no contiene la frase clave.')

    if (page) {
      const mh = page.h1.length ? match(page.h1.join(' '), kp) : 'none'
      add('kp-h1', mh === 'full' ? 'good' : mh === 'partial' ? 'ok' : 'bad',
        mh === 'full' ? 'El encabezado principal (H1) contiene la frase clave.' : mh === 'partial' ? 'El H1 contiene parte de la frase clave.' : 'El encabezado principal (H1) no menciona la frase clave.')

      const mi = match(page.intro, kp)
      add('kp-intro', mi === 'full' ? 'good' : mi === 'partial' ? 'ok' : 'bad',
        mi === 'full' ? 'La frase clave aparece en el primer párrafo.' : mi === 'partial' ? 'El primer párrafo contiene parte de la frase clave.' : 'Menciona la frase clave en el primer párrafo.')

      const subs = page.subheads.filter(h => match(h, kp) !== 'none').length
      add('kp-subheads', subs >= 1 ? 'good' : 'ok', subs >= 1 ? `La frase clave aparece en ${subs} subtítulo${subs > 1 ? 's' : ''} (H2/H3).` : 'Usa la frase clave (o sus palabras) en algún subtítulo H2 o H3.')

      const times = countPhrase(page.text, kp)
      const density = wc ? (times * words(kp).length) / wc * 100 : 0
      add('kp-density', times === 0 ? 'bad' : density > 3.5 ? 'bad' : times >= 2 ? 'good' : 'ok',
        times === 0 ? 'La frase clave exacta no aparece en el contenido.'
          : density > 3.5 ? `La frase clave aparece demasiadas veces (${density.toFixed(1)} %). Puede parecer relleno.`
            : `La frase clave aparece ${times} ${times === 1 ? 'vez' : 'veces'} en el contenido (${density.toFixed(1)} %).${times === 1 ? ' Úsala al menos 2 veces.' : ''}`)

      const altHit = page.images.some(a => match(a, kp) !== 'none')
      if (page.images.length) add('kp-alt', altHit ? 'good' : 'ok', altHit ? 'Alguna imagen tiene la frase clave en su texto alternativo.' : 'Pon la frase clave en el texto alternativo de alguna imagen.')
    }
  }

  // ── Título y descripción ──
  const tl = title.trim().length
  add('title-len', !tl ? 'bad' : tl >= 30 && tl <= 60 ? 'good' : tl < 30 ? 'ok' : tl <= 70 ? 'ok' : 'bad',
    !tl ? 'Escribe un título SEO.' : tl < 30 ? `El título es corto (${tl} caracteres); aprovecha hasta 60.` : tl > 60 ? `El título es largo (${tl} caracteres); Google lo cortará después de ~60.` : `Longitud del título adecuada (${tl} caracteres).`)
  if (tl && otherTitles.map(norm).includes(norm(title))) add('title-unique', 'bad', 'Otra página tiene el mismo título. Cada página necesita uno propio.')
  const dl = description.trim().length
  add('desc-len', !dl ? 'bad' : dl >= 120 && dl <= 160 ? 'good' : dl < 120 ? 'ok' : 'bad',
    !dl ? 'Escribe una meta descripción: es el texto que aparece bajo el título en Google.' : dl < 120 ? `La meta descripción es corta (${dl}); usa entre 120 y 160 caracteres.` : dl > 160 ? `La meta descripción es larga (${dl}); Google la cortará después de 160.` : `Longitud de la meta descripción adecuada (${dl} caracteres).`)
  add('og', ogImage ? 'good' : 'ok', ogImage ? 'Tiene imagen para redes sociales.' : 'Sin imagen propia para redes: se usará el logo de MPC.')

  // ── Contenido ──
  if (page) {
    add('h1', page.h1.length === 1 ? 'good' : 'bad', page.h1.length === 1 ? 'La página tiene un solo H1.' : page.h1.length ? `La página tiene ${page.h1.length} H1; debe haber solo uno.` : 'La página no tiene encabezado H1.')
    add('length', wc >= 300 ? 'good' : wc >= 200 ? 'ok' : 'bad', wc >= 300 ? `Buena cantidad de texto (${wc} palabras).` : `Poco texto (${wc} palabras); 300 o más ayudan a posicionar.`, 'content')
    const internal = page.links.filter(h => h && (h.startsWith('/') || h.includes('mpc.mx')) && !h.startsWith('//')).length
    add('internal', internal >= 2 ? 'good' : internal ? 'ok' : 'bad', internal ? `${internal} enlaces internos a otras páginas del sitio.` : 'Agrega enlaces a otras páginas del sitio.', 'content')
    const noAlt = page.images.filter(a => !a.trim()).length
    if (page.images.length) add('alt', noAlt ? 'ok' : 'good', noAlt ? `${noAlt} imagen${noAlt > 1 ? 'es' : ''} sin texto alternativo.` : 'Todas las imágenes tienen texto alternativo.', 'content')

    // Legibilidad
    const sentences = page.text.split(/(?<=[.!?¿¡])\s+/).filter(s => s.split(' ').length > 3)
    const long = sentences.filter(s => s.split(' ').length > 25).length
    const pct = sentences.length ? long / sentences.length * 100 : 0
    add('sentences', pct <= 25 ? 'good' : pct <= 35 ? 'ok' : 'bad', pct <= 25 ? 'Las oraciones tienen una longitud cómoda de leer.' : `${Math.round(pct)} % de las oraciones pasan de 25 palabras; divide algunas.`, 'readability')
    const longP = page.paragraphs.filter(p => p.split(' ').length > 150).length
    add('paragraphs', longP ? 'ok' : 'good', longP ? `${longP} párrafo${longP > 1 ? 's' : ''} muy largo${longP > 1 ? 's' : ''}; divídelos.` : 'Los párrafos tienen buena extensión.', 'readability')
    const subsEvery = page.subheads.length ? wc / page.subheads.length : wc
    add('subheads', subsEvery <= 300 ? 'good' : 'ok', subsEvery <= 300 ? 'El texto está bien dividido con subtítulos.' : 'Agrega subtítulos para dividir el texto.', 'readability')
  }

  const points = checks.reduce((t, c) => t + LEVEL[c.level], 0)
  const score = Math.round(points / (checks.length * 2) * 100)
  return { score, rating: score >= 75 ? 'good' : score >= 50 ? 'ok' : 'bad', checks, words: wc }
}

export const RATING = {
  good: { label: 'Bien', color: '#16a34a', bg: '#f0fdf4' },
  ok: { label: 'Mejorable', color: '#d97706', bg: '#fffbeb' },
  bad: { label: 'Necesita trabajo', color: '#dc2626', bg: '#fef2f2' },
}
