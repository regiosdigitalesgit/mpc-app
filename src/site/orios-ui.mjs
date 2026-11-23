// Pantallas de ORIOS recreadas en HTML. Estructura y etiquetas de la plataforma real;
// los números son ilustrativos. main.js las anima al entrar en pantalla:
// [data-count] cuenta hasta su valor · .ui-donut__seg dibuja la dona · [style*=--v] crece
// barras · [data-spectrum] dibuja un espectro de vibración en vivo · [data-seq] aparece en secuencia.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dot = (t) => `<i class="ui-dot ui-dot--${t}"></i>`;
const num = (v, dec = 0, suf = '') => `<span data-count="${v}" data-dec="${dec}">${Number(v).toFixed(dec)}</span>${suf}`;
const NAV = [['Dashboard', 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z'], ['Calendario', 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4'], ['Equipos', 'M4 7h16M4 12h16M4 17h10'], ['Reportes', 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h7M9 17h5']];

const shell = (active, body, sub = '') => `
<div class="ui" aria-hidden="true">
  <aside class="ui__side">
    <div class="ui__brand"><img src="/assets/orios/logo-orios-color.png" alt=""></div>
    ${NAV.map(([n, d]) => `<span class="ui__nav${n === active ? ' is-on' : ''}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</span>`).join('')}
    <span class="ui__plant"><small>Cliente</small>Cliente S.A. de C.V.</span>
  </aside>
  <div class="ui__main">
    <div class="ui__top"><div><strong>${esc(active)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</div><span class="ui-live"><i></i><span data-ago>En vivo · actualizado hace 2 min</span></span></div>
    ${body}
  </div>
</div>`;

// Dona: 34 equipos → DL 27 (79.4 %), P2 5 (14.7 %), P1 2 (5.9 %)
const donut = () => `
      <div class="ui-donut">
        <svg viewBox="0 0 42 42">
          <circle class="ui-donut__track" cx="21" cy="21" r="15.9"/>
          <circle class="ui-donut__seg" data-seg="dl" style="--len:79.4;--off:0;--c:#30A46C" cx="21" cy="21" r="15.9"/>
          <circle class="ui-donut__seg" data-seg="p2" style="--len:14.7;--off:79.4;--c:#F5A524" cx="21" cy="21" r="15.9"/>
          <circle class="ui-donut__seg" data-seg="p1" style="--len:5.9;--off:94.1;--c:#E5484D" cx="21" cy="21" r="15.9"/>
        </svg>
        <div class="ui-donut__c"><strong data-k="pct">${num(79.4, 1, '%')}</strong><small>Dentro de límites</small></div>
      </div>`;

const kpi = (label, v) => `<li><span>${label}</span><b>${num(v, 1, '%')}</b><i class="ui-bar"><i style="--v:${v}%"></i></i></li>`;
const BARS = [72, 78, 81, 76, 84, 88, 86, 90, 89, 93, 91, 95];
const MONTHS = ['N', 'D', 'E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O'];

export const uiDashboard = () => shell('Dashboard', `
    <div class="ui-tiles">
      <div class="ui-tile ui-tile--p1" data-tile="p1"><b>P1</b><em data-k="p1">${num(2)}</em><small>Situación de emergencia</small></div>
      <div class="ui-tile ui-tile--p2" data-tile="p2"><b>P2</b><em data-k="p2">${num(5)}</em><small>Fuera de límites permisibles</small></div>
      <div class="ui-tile ui-tile--dl" data-tile="dl"><b>DL</b><em data-k="dl">${num(27)}</em><small>Dentro de límites</small></div>
    </div>
    <div class="ui-grid ui-grid--dash">
      <div class="ui-card"><div class="ui-card__h"><p class="ui-card__t">Condición de activos</p><span class="ui-chips"><i class="is-on">Planta MTY</i><i>Apodaca</i></span></div>${donut()}
        <ul class="ui-legend"><li>${dot('dl')}DL <b data-k="dl">${num(27)}</b></li><li>${dot('p2')}P2 <b data-k="p2">${num(5)}</b></li><li>${dot('p1')}P1 <b data-k="p1">${num(2)}</b></li></ul></div>
      <div class="ui-card"><p class="ui-card__t">Indicadores · octubre 2026</p>
        <ul class="ui-kpis">${kpi('Cumplimiento real', 92.4)}${kpi('Cumplimiento operación', 95.1)}${kpi('Cumplimiento standby', 88.0)}</ul>
        <div class="ui-mini"><span><b>${num(3)}</b> de 34<small>No monitoreados</small></span><span><b>${num(2)}</b><small>Rutas pendientes</small></span><span><b>${num(0)}</b><small>Sin reporte</small></span></div></div>
    </div>
    <div class="ui-grid ui-grid--dash">
      <div class="ui-card"><p class="ui-card__t">Cumplimiento del programa · 12 meses</p>
        <div class="ui-chart" data-chart>${BARS.map((v, i) => `<span style="--v:${v}%;--i:${i}"><b class="ui-chart__tip">${v}%</b><i></i><small>${MONTHS[i]}</small></span>`).join('')}</div></div>
      <div class="ui-card"><p class="ui-card__t">Historial P1</p>
        <div class="ui-spark__wrap"><i class="ui-spark__dot"></i><svg class="ui-spark" viewBox="0 0 120 40" preserveAspectRatio="none"><path class="ui-spark__area" d="M0 10 L11 14 L22 12 L33 22 L44 18 L55 26 L66 20 L77 28 L88 24 L99 31 L110 28 L120 34 L120 40 L0 40Z"/><path class="ui-spark__line" pathLength="1" d="M0 10 L11 14 L22 12 L33 22 L44 18 L55 26 L66 20 L77 28 L88 24 L99 31 L110 28 L120 34"/></svg></div>
        <p class="ui-trend">▼ <b>${num(38, 0, '%')}</b> equipos en P1 vs. año anterior</p></div>
    </div>
    <div class="ui-toast" data-toast></div>`, 'Cliente S.A. de C.V.');

export const uiReporte = () => shell('Reportes', `
    <div class="ui-route"><div><small>Planta MTY › Mantenimiento › Calderas</small><strong>Ruta Customer Calderas N</strong><span>22/01/2026 10:45 · Analista certificado CAT III</span></div>
      <div class="ui-counts"><span>${dot('dl')}${num(8)}</span><span>${dot('p2')}${num(2)}</span><span>${dot('p1')}${num(1)}</span></div></div>
    <div class="ui-grid ui-grid--report">
      <div class="ui-card ui-list"><p class="ui-card__t">Equipos (11/13)</p>
        ${[['p1', 'Bomba Ósmosis', 1], ['p2', 'Ventilador de Caldera #1'], ['p2', 'Bomba Condensado #1'], ['dl', 'Bomba Condensado #2'], ['dl', 'Bomba Deareador #1'], ['dl', 'Ventilador de Caldera #2'], ['dl', 'Bomba Agua a Proceso #2']].map(([t, n, on], i) => `<span class="${on ? 'is-on' : ''}" data-seq style="--i:${i}">${dot(t)}${esc(n)}</span>`).join('')}
      </div>
      <div class="ui-card ui-finding">
        <div class="ui-card__h"><p class="ui-card__t">Bomba Ósmosis · Diagnóstico</p><span class="ui-badge ui-badge--p1">P1 · Crítico</span></div>
        <div class="ui-comp ui-comp--p1" data-seq style="--i:0">${dot('p1')}<div><strong>Motor C. A. · Rodamiento lado libre</strong><span>Daño en componentes, etapa terminal</span><em>Cambiar rodamientos inmediatamente.</em></div></div>
        <div class="ui-comp" data-seq style="--i:1">${dot('dl')}<div><strong>Bomba centrífuga</strong><span>Dentro de límites.</span></div></div>
        <div class="ui-spectrum">
          <div class="ui-spectrum__h"><span>Espectro de vibración · velocidad</span><b>${num(7.8, 1)} <small>mm/s RMS</small></b></div>
          <svg viewBox="0 0 300 80" preserveAspectRatio="none" data-spectrum><defs><linearGradient id="spg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0057FF" stop-opacity=".28"/><stop offset="1" stop-color="#0057FF" stop-opacity="0"/></linearGradient></defs>
            <path class="ui-spectrum__fill" fill="url(#spg)" d="M0 80 L300 80Z"/><path class="ui-spectrum__line" d="M0 78 L300 78"/></svg>
          <div class="ui-spectrum__x"><span>1X</span><span>2X</span><span>BPFO</span><span>3X</span><span>Hz</span></div>
        </div>
      </div>
    </div>`, 'Último reporte de la ruta');

const HIST = [
  [['dl', 'dl', 'p2', 'p2', 'p1'], 'p1', 'Bomba Ósmosis', 'Rodamientos', 'OT-2381'],
  [['dl', 'dl', 'dl', 'p2', 'p2'], 'p2', 'Ventilador de Caldera #1', 'Desbalance', 'OT-2377'],
  [['dl', 'p2', 'dl', 'dl', 'p2'], 'p2', 'Bomba Condensado #1', 'Desalineamiento', 'OT-2379'],
  [['dl', 'dl', 'dl', 'dl', 'dl'], 'dl', 'Bomba Condensado #2', '—', '—'],
  [['p2', 'dl', 'dl', 'dl', 'dl'], 'dl', 'Bomba Deareador #1', '—', '—'],
  [['dl', 'dl', 'dl', 'dl', 'dl'], 'dl', 'Ventilador de Caldera #2', '—', '—'],
]
const LBL = { p1: 'P1', p2: 'P2', dl: 'DL' }
export const uiEquipos = () => shell('Equipos', `
    <div class="ui-route"><div><small>Planta MTY › Mantenimiento</small><strong>Calderas</strong><span>13 equipos en ruta · 5 monitoreos</span></div>
      <span class="ui-chips"><i class="is-on">Todos</i><i>P1</i><i>P2</i><i>DL</i></span></div>
    <div class="ui-card ui-eq">
      <div class="ui-eq__row ui-eq__head"><span>Historial (5 monitoreos)</span><span>Estatus</span><span>Equipo</span><span>Síntoma</span><span>Orden de mtto.</span></div>
      ${HIST.map(([h, s, n, sy, ot], i) => `<div class="ui-eq__row" data-seq style="--i:${i}"><span class="ui-hist">${h.map(dot).join('')}</span><span><b class="ui-pill ui-pill--${s}">${LBL[s]}</b></span><span class="ui-eq__name">${esc(n)}</span><span class="ui-muted">${esc(sy)}</span><span class="ui-muted">${esc(ot)}</span></div>`).join('')}
    </div>`, '13 equipos · Calderas');

export const uiSeguimiento = () => shell('Calendario', `
    <div class="ui-cal">
      <div class="ui-cal__head"><strong>12 – 16 oct. 2026</strong><span class="ui-seg"><i>Mes</i><i class="is-on">Semana</i><i>Día</i></span></div>
      <div class="ui-cal__grid">
        ${['lun 12', 'mar 13', 'mié 14', 'jue 15', 'vie 16'].map((d, n) => `<div class="ui-cal__col"><small>${d}</small>${n === 1 ? '<span class="ui-ev" data-seq style="--i:1">Ruta Calderas N<em>Vibración</em></span>' : ''}${n === 3 ? '<span class="ui-ev ui-ev--alt" data-seq style="--i:2">Ruta Bandas<em>Termografía</em></span>' : ''}${n === 4 ? '<span class="ui-ev ui-ev--p" data-seq style="--i:3">Facilities<em>Motores eléctricos</em></span>' : ''}</div>`).join('')}
      </div>
    </div>
    <div class="ui-card ui-notif" data-seq style="--i:4"><span class="ui-notif__ico"><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM4 7l8 6 8-6"/></svg></span><div><strong>Nuevo reporte disponible</strong><span>Ruta Customer Calderas N · 1 equipo en P1</span></div><b class="ui-badge ui-badge--p1">Nuevo</b></div>
    <div class="ui-card"><p class="ui-card__t">Registro de intervenciones</p>
      <div class="ui-eq">${[['dl', 'Bomba Condensado #2', 'Alineación láser realizada', 'Cerrada'], ['p2', 'Ventilador de Caldera #1', 'Balanceo en sitio', 'Programada'], ['p1', 'Bomba Ósmosis', 'Cambio de rodamientos', 'En proceso']].map(([s, n, a, st], i) => `<div class="ui-eq__row ui-eq__row--int" data-seq style="--i:${i + 5}"><span><b class="ui-pill ui-pill--${s}">${LBL[s]}</b></span><span class="ui-eq__name">${esc(n)}</span><span class="ui-muted">${esc(a)}</span><span class="ui-state">${st}</span></div>`).join('')}</div>
    </div>`, 'Rutas e intervenciones');

export const ORIOS_UI = { dashboard: uiDashboard, reportes: uiReporte, equipos: uiEquipos, seguimiento: uiSeguimiento };

// Gráfica de decisión: la condición cae con el tiempo (curva P-F) y el costo de intervenir sube.
// Las etapas usan el mismo código de ORIOS (DL, P2, P1) para leerse como una decisión.
export const pfCurve = (c) => {
  const W = 640, H = 330, x0 = 30, y0 = 28, w = 600, h = 250
  const cy = (x) => y0 + h * (0.08 + 0.88 * Math.pow(x, 2.3))
  const cost = (x) => y0 + h * (0.92 - 0.82 * Math.pow(x, 2.6))
  const px = (x) => x0 + x * w
  const path = (f) => Array.from({ length: 49 }, (_, i) => { const x = i / 48; return `${px(x).toFixed(1)} ${f(x).toFixed(1)}` }).join(' L')
  const C = { dl: '#30A46C', p2: '#F5A524', p1: '#E5484D' }
  return `
      <figure class="pf" aria-label="${esc(c.title)}">
        <figcaption><strong>${esc(c.title)}</strong><span>${esc(c.subtitle)}</span></figcaption>
        <svg viewBox="0 0 ${W} ${H}" class="pf__svg" role="img" aria-hidden="true">
          <defs><linearGradient id="pfg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#30A46C"/><stop offset=".5" stop-color="#F5A524"/><stop offset="1" stop-color="#E5484D"/></linearGradient></defs>
          ${c.stages.map((s, i) => `<g class="pf__band" style="--i:${i}"><rect x="${px(s.from)}" y="${y0}" width="${px(s.to) - px(s.from)}" height="${h}" fill="${C[s.tone]}" fill-opacity=".07"/><text x="${(px(s.from) + px(s.to)) / 2}" y="${y0 - 10}" text-anchor="middle" fill="${C[s.tone]}">${s.code}</text></g>`).join('')}
          <line class="pf__axis" x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + h}"/><line class="pf__axis" x1="${x0}" y1="${y0 + h}" x2="${x0 + w}" y2="${y0 + h}"/>
          <text class="pf__ax" transform="translate(${x0 - 14} ${y0 + h / 2}) rotate(-90)" text-anchor="middle">Condición del activo</text>
          <text class="pf__ax" x="${x0 + w}" y="${y0 + h + 20}" text-anchor="end">Tiempo</text>
          <path class="pf__cost" pathLength="1" d="M${path(cost)}"/>
          <text class="pf__costl" x="${px(0.4)}" y="${cost(0.4) - 10}" text-anchor="middle">Costo de intervenir</text>
          <path class="pf__line" pathLength="1" d="M${path(cy)}"/>
          ${c.points.map((p, i) => `<g class="pf__pt${p.late ? ' pf__pt--late' : ''}" style="--i:${i}"><circle cx="${px(p.x)}" cy="${cy(p.x)}" r="${p.late ? 5 : 6.5}"/><line class="pf__tick" x1="${px(p.x)}" y1="${cy(p.x) + 8}" x2="${px(p.x)}" y2="${cy(p.x) + (p.late ? 22 : 30 + i * 22)}"/><text x="${px(p.x)}" y="${cy(p.x) + (p.late ? 36 : 44 + i * 22)}" text-anchor="middle">${esc(p.label)}</text></g>`).join('')}
          <g class="pf__mark"><circle cx="${px(0.08)}" cy="${cy(0.08)}" r="12"/><text x="${px(0.08)}" y="${cy(0.08) + 4}" text-anchor="middle">P</text></g>
          <g class="pf__mark pf__mark--f"><circle cx="${px(0.96)}" cy="${cy(0.96)}" r="12"/><text x="${px(0.96)}" y="${cy(0.96) + 4}" text-anchor="middle">F</text></g>
        </svg>
        <div class="pf__legend"><span><i class="pf__dot pf__dot--blue"></i>${esc(c.legend[0])}</span><span><i class="pf__dot pf__dot--grey"></i>${esc(c.legend[1])}</span><span><i class="pf__dash"></i>${esc(c.legend[2])}</span></div>
        <ol class="pf__stages">${c.stages.map(s => `<li class="pf__stage pf__stage--${s.tone}"><b>${s.code}</b><div><strong>${esc(s.title)}</strong><p>${esc(s.text)}</p></div></li>`).join('')}</ol>
      </figure>`;
};
