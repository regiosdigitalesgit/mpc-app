'use client'
// Genera el PDF de la cotización en el navegador del panel, con el mismo diseño del documento:
// cada hoja (.qd-page) se dibuja como imagen y se arma un PDF tamaño carta.
// (El hosting no puede correr Chrome en el servidor, por eso se hace aquí.)

const LETTER = { w: 612, h: 792 }   // puntos PDF (8.5 × 11 in)

export async function quotePdfBlob(root) {
  const [{ toJpeg }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
  if (!root.querySelector('.qd-page')) throw new Error('No se encontró el documento')
  // Espera a que carguen la fuente y el logo antes de dibujar
  await document.fonts?.ready
  await Promise.all([...root.querySelectorAll('img')].map(img => (img.complete ? null : new Promise(r => { img.onload = img.onerror = r }))))
  // El documento se reacomoda en hojas al cargar la tipografía: se esperan dos cuadros para tomar la versión final
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))

  const pdf = new jsPDF({ unit: 'pt', format: 'letter', compress: true })
  const pages = [...root.querySelectorAll('.qd-page')]
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    const opts = { pixelRatio: 2, quality: 0.92, backgroundColor: '#ffffff', width: page.offsetWidth, height: page.scrollHeight, cacheBust: true }
    let data
    try { data = await toJpeg(page, opts) } catch { data = await toJpeg(page, { ...opts, skipFonts: true }) }
    // Si una hoja es más larga que carta (cotización con muchos planes), se reduce para que quepa
    const ratio = page.scrollHeight / page.offsetWidth
    const h = Math.min(LETTER.h, LETTER.w * ratio), w = h / ratio
    if (i > 0) pdf.addPage('letter')
    pdf.addImage(data, 'JPEG', (LETTER.w - w) / 2, 0, w, h, undefined, 'FAST')
  }
  return pdf.output('blob')
}

export const pdfFileName = (q) => `Cotizacion-${q.folio || 'MPC'}${q.client?.company ? '-' + q.client.company.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') : ''}.pdf`

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
