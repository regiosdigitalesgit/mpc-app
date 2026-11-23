'use client'
import './quote-doc.css'
import { useLayoutEffect, useRef, useState } from 'react'
import { calcQuote, money, validUntil, fmtDate, CURRENCIES, unitLabel, ivaRateOf, quoteTheme, validColors, themeVars } from '@/lib/quotes'

// Documento de cotización (vista previa en el editor, página para imprimir y PDF).
// Recibe la cotización y el contacto comercial del footer. El contenido se arma en
// bloques que se miden y se acomodan en hojas carta: ningún bloque se corta entre dos hojas y
// cada hoja lleva su encabezado y su pie con el número de página.
const L = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  headset: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
}
const Ic = ({ n, s = 16 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: L[n] }} />

const INCLUDES = [
  ['check', 'Analistas certificados', 'Cada diagnóstico lo firma un analista certificado por el Vibration Institute (ISO 18436-2).'],
  ['monitor', 'Plataforma ORIOS', 'Condición de cada activo, prioridades P1/P2, reportes e historial en un solo lugar.'],
  ['bell', 'Prioridades claras', 'Cada hallazgo indica su severidad y la acción recomendada para que tu equipo decida.'],
  ['headset', 'Más de 35 años', 'Experiencia en plantas acereras, cementeras, papeleras, mineras, automotrices y de alimentos.'],
]
const KIND_LABEL = { servicio: 'Servicio', producto: 'Producto', curso: 'Curso', otro: 'Concepto' }

const PAGE_H = 1056              // 11 in a 96 px/in
const PAD_T = 22, PAD_B = 20     // aire arriba y abajo del contenido de cada hoja
const CONT_H = 24                // «… (continuación)» cuando una sección del desglose sigue en otra hoja
const GROUPS = { d: 'Desglose' }

export default function QuoteDocument({ quote, contact = {} }) {
  const t = calcQuote(quote)
  const cur = t.currency
  const m = (n, dec = 2) => money(n, dec, cur)
  const client = quote.client || {}
  const who = client.company || client.name || 'tu empresa'
  const created = quote.createdAt || new Date().toISOString()
  const rate = ivaRateOf(quote)
  const until = fmtDate(validUntil({ ...quote, createdAt: created }))
  const qtyTxt = (l) => `${Number(l.qty).toLocaleString('es-MX')} ${unitLabel(l.qty, l.unit || '')}`.trim()

  // ── Bloques en orden. keep: va en la misma hoja que el siguiente; group: sección que se intenta dejar junta ──
  const blocks = []
  const add = (key, el, o = {}) => blocks.push({ key, el, ...o })
  const row = (key, label, sub, amount, cls, group) => add(key, <div className={`qd-break__row${cls ? ' ' + cls : ''}`}><span>{label}{sub && <small>{sub}</small>}</span><b>{amount}</b></div>, { group })

  add('parties', (
    <div className="qd-parties">
      <div className="qd-card">
        <p className="qd-label">Preparada para</p>
        <p className="qd-strong">{client.name || 'Nombre del cliente'}</p>
        {client.company && <p>{client.company}</p>}
        {(client.site || client.city) && <p>{[client.site, client.city].filter(Boolean).join(' · ')}</p>}
        {client.reference && <p>Referencia: {client.reference}</p>}
        <p className="qd-muted">{[client.email, client.phone].filter(Boolean).join(' · ')}</p>
      </div>
      <div className="qd-card">
        <p className="qd-label">Tu asesor</p>
        <p className="qd-strong">{quote.advisor?.name || 'Equipo comercial MPC México'}</p>
        {quote.advisor?.role && <p>{quote.advisor.role}</p>}
        {/* Datos del vendedor que cotiza; si no los tiene, los generales de MPC */}
        <p className="qd-muted">{[quote.advisor?.email || contact.email, quote.advisor?.whatsapp || contact.whatsapp].filter(Boolean).join(' · ')}</p>
      </div>
    </div>
  ))
  add('kpis', (
    <>
      <h2 className="qd-h2">Resumen de inversión</h2>
      <div className="qd-kpis">
        <div className="qd-kpi qd-kpi--main">
          <p className="qd-label">Total</p>
          <p className="qd-kpi__value">{m(t.total)}</p>
          <p className="qd-kpi__foot">{quote.addIva ? `IVA incluido (${rate}%)` : 'IVA no incluido'}{t.discount > 0 ? ` · ${t.discountPct}% de descuento` : ''}</p>
        </div>
        <div className="qd-kpi">
          <p className="qd-label">Subtotal</p>
          <p className="qd-kpi__value">{m(t.base)}</p>
          <p className="qd-kpi__foot">antes de IVA</p>
        </div>
        <div className="qd-kpi">
          <p className="qd-label">Conceptos</p>
          <p className="qd-kpi__value">{t.count}</p>
          <p className="qd-kpi__foot">{[...new Set(t.lines.map(l => KIND_LABEL[l.kind] || 'Concepto'))].join(', ').toLowerCase() || 'por definir'}</p>
        </div>
      </div>
    </>
  ))

  // Alcance: un bloque por concepto con su descripción
  add('sol', <h2 className="qd-h2">Alcance de la propuesta</h2>, { keep: true })
  t.lines.forEach((l, i) => add(`it${i}`, (
    <article className="qd-plan">
      <div className="qd-plan__head">
        <div>
          <p className="qd-label">{KIND_LABEL[l.kind] || 'Concepto'}</p>
          <p className="qd-plan__name">{l.concept || 'Concepto'}</p>
        </div>
        <div className="qd-plan__price">
          <b>{m(l.price, l.price % 1 ? 2 : 0)}</b><span>por {l.unit || 'unidad'}</span>
        </div>
      </div>
      {l.description && <p className="qd-desc">{l.description}</p>}
      <div className="qd-plan__row">
        <span><Ic n="check" s={15} /> {qtyTxt(l)}{l.discPct ? ` · ${l.discPct}% de descuento` : ''}</span>
        <b>{m(l.total)}</b>
      </div>
    </article>
  ), { cls: i ? 'qd-blk--gap' : '' }))
  if (!t.lines.length) add('noitems', <p className="qd-muted">Agrega al menos un concepto a la cotización.</p>)

  // Desglose: cada renglón es un bloque, así una lista larga continúa en la hoja siguiente sin cortarse
  add('des', <h2 className="qd-h2">Desglose</h2>, { keep: true, group: 'd' })
  t.lines.forEach((l, i) => row(`d${i}`, l.concept || 'Concepto', `${qtyTxt(l)} × ${m(l.price)}${l.discPct ? ` − ${l.discPct}%` : ''}`, m(l.total), '', 'd'))
  row('sub', 'Subtotal', '', m(t.subtotal), 'qd-break__row--sub', 'd')
  if (t.discount > 0) row('disc', `Descuento ${t.discountPct}%`, '', `−${m(t.discount)}`, 'qd-break__row--disc', 'd')
  if (quote.addIva) row('iva', `IVA ${rate}%`, '', m(t.iva), 'qd-break__row--sub', 'd')
  blocks[blocks.length - 1].keep = true   // el total nunca queda solo al inicio de una hoja
  add('tot', <div className="qd-break__total"><span>Total</span><b>{m(t.total)}</b></div>, { group: 'd' })

  add('inc', (
    <>
      <h2 className="qd-h2">Por qué MPC</h2>
      <div className="qd-includes">
        {INCLUDES.map(([ic, ti, d]) => <div key={ti}><span className="qd-includes__ic"><Ic n={ic} s={18} /></span><b>{ti}</b><small>{d}</small></div>)}
      </div>
    </>
  ))
  add('terms', (
    <div className="qd-terms">
      <h2 className="qd-h2">Condiciones</h2>
      <ul>
        <li>Precios en {CURRENCIES[cur]}{quote.addIva ? `, más IVA (${rate}%)` : ', IVA no incluido en esta propuesta'}.</li>
        <li>Cotización válida hasta el {until}.</li>
        {quote.payment && <li>Condiciones de pago: {quote.payment}</li>}
        {quote.delivery && <li>Tiempo de entrega: {quote.delivery}</li>}
        {quote.term && <li>Vigencia del contrato: {quote.term}</li>}
      </ul>
    </div>
  ))
  ;(quote.notes || '').split('\n').filter(n => n.trim()).forEach((n, i) => add(`note${i}`, <div className="qd-terms"><ul><li>{n}</li></ul></div>, { cls: 'qd-blk--note' }))
  add('sign', (
    <div className="qd-sign">
      <div><span /><p>Acepto · {client.name || 'Cliente'}</p></div>
      <div><span /><p>{quote.advisor?.name || 'MPC México'}</p></div>
    </div>
  ))

  // ── Encabezados y pie ──
  const cover = (
    <header className="qd-cover">
      <span className="qd-glow qd-glow--a" /><span className="qd-glow qd-glow--b" />
      <div className="qd-cover__top">
        <img src="/assets/logo-blanco-mpc.png" alt="MPC México" className="qd-cover__logo" />
        <span className="qd-chip">{quote.folio || 'Borrador'}</span>
      </div>
      <div className="qd-cover__body">
        <p className="qd-eyebrow">Propuesta comercial</p>
        <h1 className="qd-cover__title">Confiabilidad para <b>{who}</b>.</h1>
        <p className="qd-cover__lead">{quote.intro || 'Monitoreo de condición, diagnóstico especializado y el criterio de analistas certificados para anticipar fallas y proteger la continuidad de tu operación.'}</p>
      </div>
      <dl className="qd-meta">
        <div><dt>Fecha</dt><dd>{fmtDate(created)}</dd></div>
        <div><dt>Vigencia</dt><dd>Hasta el {until}</dd></div>
        {client.reference ? <div><dt>Referencia</dt><dd>{client.reference}</dd></div> : <div><dt>Moneda</dt><dd>{cur}</dd></div>}
      </dl>
    </header>
  )
  const strip = (
    <div className="qd-strip">
      <img src="/assets/logo-color-mpc.png" alt="MPC México" />
      <span>{quote.folio || 'Borrador'} · {who}</span>
    </div>
  )
  const foot = (n, total) => (
    <footer className="qd-foot">
      {contact.email && <span><Ic n="mail" s={13} />{contact.email}</span>}
      {contact.whatsapp && <span><Ic n="phone" s={13} />{contact.whatsapp}</span>}
      <span><Ic n="globe" s={13} />mpc.mx</span>
      {total > 1 && <span className="qd-foot__page">{n} / {total}</span>}
    </footer>
  )
  const blk = (b) => <div className={`qd-blk${b.cls ? ' ' + b.cls : ''}`} key={b.key}>{b.el}</div>

  // ── Paginación: se mide cada bloque en una copia oculta y se reparten en hojas ──
  const measureRef = useRef(null)
  const [pages, setPages] = useState(null)   // [[índices de bloque], …]
  useLayoutEffect(() => {
    const run = () => {
      const m = measureRef.current
      if (!m) return
      const heights = [...m.querySelectorAll(':scope > .qd-measure__body > .qd-blk')].map(el => el.offsetHeight)
      if (heights.length !== blocks.length) return
      const hOf = (sel) => m.querySelector(sel)?.offsetHeight || 0
      const coverH = hOf(':scope > .qd-cover'), stripH = hOf(':scope > .qd-strip'), footH = hOf(':scope > .qd-foot')
      const room = (p) => PAGE_H - (p === 0 ? coverH : stripH) - footH - PAD_T - PAD_B
      const groupH = (i) => { let s = 0; for (let j = i; j < blocks.length && blocks[j].group === blocks[i].group; j++) s += heights[j]; return s }
      const out = [[]]
      let used = 0
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i], cur = out.length - 1, left = room(cur) - used
        let need = heights[i]
        for (let j = i; blocks[j].keep && j + 1 < blocks.length; j++) need += heights[j + 1]   // títulos pegados a lo que sigue
        // Una sección que no cabe en lo poco que queda de la hoja pero sí completa en la siguiente, pasa entera
        if (b.group && blocks[i - 1]?.group !== b.group && groupH(i) > left && left < room(cur) * 0.4 && groupH(i) <= room(cur + 1)) need = left + 1
        if (out[cur].length && need > left) { out.push([]); used = b.group && blocks[i - 1]?.group === b.group ? CONT_H : 0 }
        out[out.length - 1].push(i)
        used += heights[i]
      }
      const sig = JSON.stringify(out)
      setPages(p => (JSON.stringify(p) === sig ? p : out))
    }
    run()
    // Al terminar de cargar la tipografía cambian las medidas: se vuelve a acomodar
    let alive = true
    document.fonts?.ready.then(() => { if (alive) run() })
    return () => { alive = false }
  })

  const own = validColors(quote.themeColors)   // color propio guardado por el cliente
  const pageList = pages && pages.flat().length === blocks.length ? pages : [blocks.map((_, i) => i)]
  return (
    <div className={`qd qd--${own ? 'propio' : quoteTheme(quote.theme)}`} style={own ? themeVars(quote.themeColors) : undefined}>
      <div className="qd-measure" ref={measureRef} aria-hidden="true">
        {cover}{strip}{foot(1, 2)}
        <div className="qd-measure__body">{blocks.map(blk)}</div>
      </div>
      {pageList.map((idx, p) => (
        <section className="qd-page" key={p}>
          {p === 0 ? cover : strip}
          <div className="qd-body">
            {p > 0 && blocks[idx[0]]?.group && blocks[idx[0] - 1]?.group === blocks[idx[0]].group && <p className="qd-break__title qd-break__title--cont">{GROUPS[blocks[idx[0]].group]} · continuación</p>}
            {idx.map(i => blk(blocks[i]))}
          </div>
          {foot(p + 1, pageList.length)}
        </section>
      ))}
    </div>
  )
}
