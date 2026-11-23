// Revisa desbordes horizontales en todas las páginas a 7 anchos (1680 → 390 px).
// Uso (con el servidor encendido): node tests/overflow.mjs
// Requiere puppeteer-core y Chrome instalado (CHROME=ruta para cambiarlo).
import puppeteer from 'puppeteer-core'

const LOCAL = process.env.LOCAL || 'http://localhost:3006'
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const WIDTHS = [1680, 1440, 1280, 1024, 768, 480, 390]
const pages = (await (await fetch(LOCAL + '/sitemap.xml')).text()).match(/<loc>[^<]+<\/loc>/g).map(l => new URL(l.slice(5, -6)).pathname)

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
const page = await browser.newPage()
let problems = 0
for (const w of WIDTHS) {
  await page.setViewport({ width: w, height: 900 })
  const bad = []
  for (const p of pages) {
    await page.goto(LOCAL + p, { waitUntil: 'networkidle2', timeout: 90000 })
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth
      const over = document.documentElement.scrollWidth > vw
      // Elementos visibles que se salen del ancho (ignora los que recorta un contenedor con overflow:hidden)
      const out = []
      for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect()
        if (!b.width || b.right <= vw + 1) continue
        let clipped = false
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a)
          if (s.overflowX !== 'visible' || s.overflow === 'hidden') { clipped = true; break }
        }
        const st = getComputedStyle(el)
        if (!clipped && st.visibility !== 'hidden' && st.display !== 'none' && !el.closest('[hidden]')) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} (+${Math.round(b.right - vw)}px)`)
      }
      return { over, out: [...new Set(out)].slice(0, 4) }
    })
    if (r.over || r.out.length) bad.push(`${p} → ${r.out.join(', ') || 'scroll horizontal'}`)
  }
  problems += bad.length
  console.log(`${String(w).padStart(4)} px: ${bad.length ? bad.length + ' con desborde' : 'sin desbordes'} (${pages.length} páginas)`)
  bad.forEach(b => console.log('        ' + b))
}
await browser.close()
console.log(problems ? `\n${problems} casos con desborde` : '\nSin desbordes en ningún ancho.')
process.exit(problems ? 1 : 0)
