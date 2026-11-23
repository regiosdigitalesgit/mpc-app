// Layout y componentes compartidos del sitio MPC México.
// Cada función devuelve HTML como string. Los textos vienen de src/site/content/*.json
// (plantillas) y de data/*.json (lo que se administra desde el panel).

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Para títulos que traen <em> (resaltado) o <strong> del contenido original
export const rich = (s) => String(s ?? '');

// ---------- Íconos de línea (24x24) ----------
const ICON_PATHS = {
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  items: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  cap: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
  dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',
  trend: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  wave: '<path d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  thermo: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
  nut: '<path d="M12 2 3.5 7v10L12 22l8.5-5V7z"/><circle cx="12" cy="12" r="3.5"/>',
  bricks: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v6M15 9v6M9 15v6"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  pick: '<path d="M14.5 6.5 3 18l3 3 11.5-11.5"/><path d="M12 4c4 0 7 2 8 5-3-1-6-1-8 1M20 12c0-4-2-7-5-8 1 3 1 6-1 8"/>',
  car: '<path d="M5 17h14v-4l-2-5H7l-2 5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  apple: '<path d="M12 7c-2-2-6-1.5-7 2s0 9 3 11c1.5 1 2.5 0 4 0s2.5 1 4 0c3-2 4-8 3-11s-5-4-7-2z"/><path d="M12 7c0-2 1-4 3-4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="m9 9 2 2 4-4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M12 22s7-7.6 7-13a7 7 0 0 0-14 0c0 5.4 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
};
export const ICON_NAMES = Object.keys(ICON_PATHS);
export const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.check}</svg>`;
// Íconos SVG que vienen del contenido original (tarjetas de valor, beneficios…)
export const svg = (raw) => raw ? raw.replace(/<svg[^>]*>/, (t) => t.replace(/\s(width|height)="\d+"/g, '').replace(/\sid="[^"]*"/, '').replace('<svg', '<svg aria-hidden="true"')) : icon('check');
const CHEV = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
export const ARR = '<span class="arr" aria-hidden="true">→</span>';

// ---------- Átomos ----------
export const btn = (b, kind = '', arrow = true) => b && b.label ? `<a class="btn${kind ? ' btn--' + kind : ''}" href="${esc(b.href || '#')}">${esc(b.label)}${arrow ? ' ' + ARR : ''}</a>` : '';
export const eyebrow = (t, cls = '') => t ? `<p class="eyebrow${cls ? ' ' + cls : ''}">${rich(t)}</p>` : '';
export const img = (src, alt = '', cls = 'fill') => src ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : `<div class="${cls} ph" aria-hidden="true"></div>`;
const paras = (list = []) => list.map(p => p.startsWith('<') ? p : `<p>${p}</p>`).join('');

// Encabezado de sección: eyebrow + título + texto, con botón a la derecha
export const shead = ({ eyebrow: eb, title, lead, button, center = false, size = 'md', kind = '', light = false }) => `
      <div class="shead${center ? ' shead--center' : ''}">
        <div class="shead__main">
          ${eyebrow(eb, center ? 'eyebrow--center' : '')}
          ${title ? `<h2 class="h-${size}${light ? ' light' : ''}">${rich(title)}</h2>` : ''}
          ${lead ? `<div class="lead">${paras([lead])}</div>` : ''}
        </div>
        ${button ? btn(button, kind) : ''}
      </div>`;

// ---------- Menú (data/menu.json) ----------
export const DEFAULT_MENU = {
  items: [
    { type: 'soluciones', label: 'Soluciones', href: '/soluciones/' },
    { type: 'industrias', label: 'Industrias', href: '/industrias/' },
    { type: 'link', label: 'Productos', href: '/productos/' },
    { type: 'link', label: 'ORIOS', href: '/orios/' },
    { type: 'link', label: 'Cursos', href: '/cursos/' },
    { type: 'link', label: 'Nosotros', href: '/nosotros/' },
    { type: 'recursos', label: 'Recursos', href: '/recursos/' },
    { type: 'link', label: 'Carreras', href: '/carreras/' },
  ],
  cta: { label: 'Cotizar', href: '/contacto/' },
  soluciones: { items: [], moreLabel: 'Ver todas las soluciones', moreHref: '/soluciones/', image: '/assets/analisis-de-vibraciones-mpc-mexico.png', sideText: '', sideButton: { label: 'Agendar llamada', href: '/contacto/' } },
  industrias: { items: [], moreLabel: 'Ver todos los sectores', moreHref: '/industrias/' },
  recursos: { items: [] },
};
const withDefaults = (data, def) => {
  const d = data && typeof data === 'object' ? data : {};
  const out = { ...def, ...d };
  for (const k of Object.keys(def)) if (def[k] && typeof def[k] === 'object' && !Array.isArray(def[k])) out[k] = { ...def[k], ...(d[k] || {}) };
  return out;
};

const mitem = (it, solid = false) => `<a class="mitem" href="${esc(it.href || '#')}"><span class="mitem__ico${solid ? ' mitem__ico--solid' : ''}">${icon(it.icon)}</span><span><strong>${esc(it.name)}</strong>${it.desc ? `<small>${esc(it.desc)}</small>` : ''}</span></a>`;

export const header = (current, data) => {
  const M = withDefaults(data, DEFAULT_MENU);
  const isCur = (href) => href && href !== '#' && (current === href || (href !== '/' && current.startsWith(href)));
  // Panel compacto: encabezado (etiqueta, título, descripción) + filas con ícono + tarjeta con imagen y CTA
  const panel = (type, label) => {
    const P = M[type] || {};
    const items = type === 'cursos' ? [...courseItems(), ...(P.items || [])] : (P.items || []);
    const two = type === 'industrias';
    const row = (it) => `<a class="mrow" href="${esc(it.href || '#')}"><span class="mrow__ico">${icon(it.icon)}</span><span class="mrow__txt"><strong>${esc(it.name)}</strong>${it.desc && !two ? `<small>${esc(it.desc)}</small>` : ''}</span><span class="mrow__go" aria-hidden="true">→</span></a>`;
    return `
          <div class="mega mega--${type}" id="mega-${type}"><div class="mega__box">
            <div class="mega__main">
              <p class="mega__label">${esc(P.eyebrow || label)}</p>
              ${P.title ? `<p class="mega__title">${esc(P.title)}</p>` : ''}
              ${P.subtitle ? `<p class="mega__desc">${esc(P.subtitle)}</p>` : ''}
              ${items.some(it => it.group) ? `<div class="mega__groups">${[...new Set(items.map(it => it.group || ''))].map(g => `<div class="mega__group">${g ? `<p class="mega__glabel">${esc(g)}</p>` : ''}<div class="mega__list">${items.filter(it => (it.group || '') === g).map(row).join('')}</div></div>`).join('')}</div>` : `<div class="mega__list${two ? ' mega__list--2' : ''}">${items.map(row).join('')}</div>`}
              ${P.moreLabel ? `<div class="mega__foot"><a class="mega__more" href="${esc(P.moreHref || '#')}">${esc(P.moreLabel)} ${ARR}</a></div>` : ''}
            </div>
            ${type === 'recursos' && C.posts.length ? (() => { const p = C.posts.find(x => x.featured) || C.posts[0]; return `<a class="mega__side mega__post" href="/blog/${esc(p.slug)}/"><div class="mega__img">${img(p.img, '')}</div><div class="mega__side-foot"><span><small class="mega__kicker">Lo más reciente · ${esc(p.cat || 'Blog')}</small><strong>${esc(p.title)}</strong></span><span class="mega__read">Leer artículo ${ARR}</span></div></a>`; })() : `
            <div class="mega__side">
              <div class="mega__img">${img(P.image, '')}</div>
              ${P.sideButton?.label ? `<div class="mega__side-foot"><span>${P.sideTitle ? `<strong>${esc(P.sideTitle)}</strong>` : ''}${P.sideText ? `<small>${esc(P.sideText)}</small>` : ''}</span>${btn(P.sideButton, 'white')}</div>` : ''}
            </div>`}
          </div></div>`;
  };
  // Cursos del panel con su próxima fecha (o "Próximamente")
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const today = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
  const courseItems = () => (C.courses || []).map(c => {
    const e = (c.closed ? [] : c.editions || []).filter(x => x && x.active !== false && x.start && String(x.end || x.start).slice(0, 10) >= today).sort((a, b) => String(a.start).localeCompare(String(b.start)))[0];
    const [y, m, d] = e ? String(e.start).slice(0, 10).split('-').map(Number) : [];
    return { icon: 'cap', name: c.title, desc: e ? `Próxima fecha: ${d} ${MES3[m - 1]} ${y}` : 'Próximamente', href: `/cursos/${c.slug}/` };
  });
  const items = (M.items || []).map(it => {
    if (it.type === 'link') return `<li class="nav__item"><a class="nav__link" href="${esc(it.href)}"${isCur(it.href) ? ' aria-current="page"' : ''}>${esc(it.label)}</a></li>`;
    return `<li class="nav__item has-mega"><button class="nav__link" type="button" aria-expanded="false" aria-controls="mega-${it.type}"${isCur(it.href) ? ' aria-current="page"' : ''}>${esc(it.label)} ${CHEV}</button>${panel(it.type, it.label)}</li>`;
  }).join('\n          ');
  const mob = (M.items || []).map(it => {
    if (it.type === 'link') return `<a href="${esc(it.href)}"${isCur(it.href) ? ' aria-current="page"' : ''}>${esc(it.label)}</a>`;
    const P = M[it.type] || {};
    const subs = (it.type === 'cursos' ? [...courseItems(), ...(P.items || [])] : (P.items || [])).map(s => `<a href="${esc(s.href || '#')}">${esc(s.name)}</a>`).join('');
    const all = P.moreHref || it.href;
    return `<details><summary>${esc(it.label)}</summary><div>${subs}${all && all !== '#' && it.type !== 'recursos' ? `<a href="${esc(all)}">${esc(P.moreLabel || 'Ver todo')}</a>` : ''}</div></details>`;
  }).join('\n      ');
  return `
  <header class="site-header">
    <div class="nav">
      <a class="nav__logo" href="/" aria-label="MPC México, inicio"><img class="logo--light" src="${esc(M.logoLight || '/assets/logo-blanco-mpc.png')}" alt="" width="113" height="33"><img class="logo--dark" src="${esc(M.logoDark || '/assets/logo-color-mpc.png')}" alt="" width="113" height="33"></a>
      <nav class="nav__menu" aria-label="Principal">
        <ul>
          ${items}
        </ul>
      </nav>
      <div class="nav__cta">${btn(M.cta, 'primary')}</div>
      <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Abrir menú"><span></span><span></span><span></span></button>
    </div>
    <nav class="mobile-menu" id="mobile-menu" aria-label="Menú móvil" hidden>
      ${mob}
      ${btn(M.cta)}
    </nav>
  </header>`;
};

// ---------- Footer (data/footer.json) ----------
export const DEFAULT_FOOTER = {
  tagline: 'Más de 35 años de criterio acumulado | <b>Tu aliado en confiabilidad.</b>',
  newsletter: { on: true, title: 'Recibe lo nuevo de MPC', text: 'Artículos de nuestros analistas, casos reales y las fechas de los próximos cursos. Sin saturar tu bandeja.' },
  columns: [],
  copyright: '© 2026 MPC — Mantenimiento Predictivo Computarizado.',
  legal: { label: 'Aviso de Privacidad', href: '/aviso-de-privacidad/' },
  email: 'contacto@mpc.mx',
  phone: '+52 (81) 8357 3488',
  social: { facebook: '#', linkedin: '#', instagram: '#', tiktok: '#', youtube: '#' },
};
const SOCIAL = {
  facebook: ['Facebook', '<path d="M279.1 288l14.2-92.7h-88.9v-60.1c0-25.4 12.4-50.1 52.2-50.1H297V6.3S260.4 0 225.4 0C152.3 0 104.5 44.4 104.5 124.7v70.6H23.1V288h81.4v224h100.2V288z"/>', '0 0 320 512'],
  linkedin: ['LinkedIn', '<path d="M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-39.3 87.9-39.3 94 0 111.3 61.9 111.3 142.3V448z"/>', '0 0 448 512'],
  instagram: ['Instagram', '<path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 5.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/>', '0 0 24 24'],
  tiktok: ['TikTok', '<path d="M448 209.9a210.1 210.1 0 0 1-122.8-39.3v178.8A162.6 162.6 0 1 1 185 188.3v89.9a74.6 74.6 0 1 0 52.2 71.2V0h88a121.2 121.2 0 0 0 1.9 22.2A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z"/>', '0 0 448 512'],
  youtube: ['YouTube', '<path d="M549.7 124.1c-6.3-23.7-24.8-42.3-48.3-48.6C458.8 64 288 64 288 64S117.2 64 74.6 75.5c-23.5 6.3-42 24.9-48.3 48.6C14.9 167 14.9 256.4 14.9 256.4s0 89.4 11.4 132.3c6.3 23.6 24.8 41.5 48.3 47.8C117.2 448 288 448 288 448s170.8 0 213.4-11.5c23.5-6.3 42-24.2 48.3-47.8 11.4-42.9 11.4-132.3 11.4-132.3s0-89.4-11.4-132.3zM232.2 337.6V175.2l142.7 81.2z"/>', '0 0 576 512'],
};
export const SOCIAL_KEYS = Object.keys(SOCIAL);

export const footer = (data) => {
  const F = withDefaults(data, DEFAULT_FOOTER);
  const social = SOCIAL_KEYS.filter(k => F.social?.[k]).map(k => {
    const [label, path, vb] = SOCIAL[k]; const url = F.social[k];
    return `<a href="${esc(url)}" aria-label="${label}"${url !== '#' ? ' target="_blank" rel="noopener"' : ''}><svg viewBox="${vb}">${path}</svg></a>`;
  }).join('');
  return `
  <footer class="footer">
    <div class="footer__top">
      <a class="footer__logo" href="/" aria-label="MPC México, inicio"><img src="${esc(F.logo || '/assets/logo-color-mpc.png')}" alt="MPC" width="115" height="34" loading="lazy"></a>
      <p class="footer__tag">${F.tagline || ''}</p>
    </div>
    ${F.newsletter?.on === false ? '' : `<div class="footer__nl">
      <div class="footer__nl-txt"><p class="footer__nl-t">${esc(F.newsletter?.title || 'Recibe lo nuevo de MPC')}</p>${F.newsletter?.text ? `<p>${esc(F.newsletter.text)}</p>` : ''}</div>
      <form class="nl" data-newsletter data-source="footer" novalidate>
        <div class="nl__row">
          <label class="sr-only" for="nl-email">Tu correo</label>
          <input id="nl-email" type="email" name="email" placeholder="tu@empresa.com" autocomplete="email" required>
          <input class="form__hp" type="text" name="hp_nx" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn btn--primary nl__btn" type="submit">Suscribirme</button>
        </div>
        <p class="nl__msg" role="status" aria-live="polite"></p>
        <p class="nl__legal">Puedes darte de baja cuando quieras. Consulta el <a href="/aviso-de-privacidad/">aviso de privacidad</a>.</p>
      </form>
    </div>`}
    <div class="footer__cols">
      ${(F.columns || []).map(c => `<div class="fcol"><h4>${esc(c.title)}</h4><ul>${(c.items || []).map(it => `<li><a href="${esc(it.href || '#')}">${esc(it.label)}</a></li>`).join('')}</ul></div>`).join('\n      ')}
    </div>
    <div class="footer__bottom">
      <div class="footer__legal"><p>${esc(F.copyright)}</p>${F.legal?.label ? `<p><a href="${esc(F.legal.href || '#')}">${esc(F.legal.label)}</a></p>` : ''}</div>
      <div class="footer__contact">
        ${F.email ? `<a href="mailto:${esc(F.email)}">${icon('mail')}${esc(F.email)}</a>` : ''}
        ${F.phone ? `<a href="tel:${esc(F.phone.replace(/[^\d+]/g, ''))}">${icon('phone')}${esc(F.phone)}</a>` : ''}
        <div class="social">${social}</div>
      </div>
    </div>
  </footer>`;
};

// ---------- Colecciones (artículos, casos, productos, vacantes) ----------
let C = { posts: [], cases: [], products: [], vacancies: [] };
export const setCollections = (c) => { C = { ...C, ...c }; };
export const getCollections = () => C;
export const catSlug = (c = '') => c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// Fecha y hora en la zona del sitio original (WordPress configurado en UTC)
const TZ = 'UTC';
const parts = (d) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date(d)).map(p => [p.type, p.value]));
export const fecha = (d) => { if (isNaN(new Date(d))) return ''; const p = parts(d); return `${p.day} de ${MESES[+p.month - 1]} de ${p.year}`; };

// Hora como en el original (p. ej. "12:29 am"), en horario del centro de México
export const hora = (d) => { if (isNaN(new Date(d))) return ''; const p = parts(d); return `${p.hour}:${p.minute} ${p.dayPeriod.toLowerCase()}`; };
export const postCard = (p) => `<a class="pcard" href="/blog/${esc(p.slug)}/">
          <div class="pcard__media">${img(p.img, p.title)}</div>
          <div class="pcard__body">
            <div class="pcard__top"><span class="tag">${esc(p.cat || '')}</span></div>
            <h3>${esc(p.title)}</h3>
            <div class="pcard__foot"><span>${fecha(p.date)}</span><span class="link">Ver artículo ${ARR}</span></div>
          </div></a>`;
// variant 'home' (Inicio: servicio, resumen y resultado) · 'list' (listado: fecha, como el original)
export const caseCard = (c, variant = 'home') => variant === 'list' ? `<a class="pcard" href="/casos-de-estudio/${esc(c.slug)}/">
          <div class="pcard__media">${img(c.cover, c.title)}</div>
          <div class="pcard__body">
            <div class="pcard__top"><span class="tag">${esc(c.sector || '')}</span></div>
            <h3>${esc(c.title)}</h3>
            <div class="pcard__foot"><span>${fecha(c.date)}</span><span class="link">Ver artículo ${ARR}</span></div>
          </div></a>` : `<a class="pcard" href="/casos-de-estudio/${esc(c.slug)}/">
          <div class="pcard__media">${img(c.cover, c.title)}</div>
          <div class="pcard__body">
            <div class="pcard__top"><span class="tag">${esc(c.sector || '')}</span>${c.service ? `<span class="pcard__svc">${esc(c.service)}</span>` : ''}</div>
            <h3>${esc(c.title)}</h3>
            ${c.summary ? `<p class="txt">${esc(c.summary)}</p>` : ''}
            <div class="pcard__foot"><span>${esc(c.metric || '')}</span><span class="link">Ver caso ${ARR}</span></div>
          </div></a>`;
export const productCard = (p) => `<a class="pcard pcard--product" href="/productos/${esc(p.slug)}/">
          <div class="pcard__media">${img(p.image, p.name, 'fill fill--contain')}</div>
          <div class="pcard__body">
            <div class="pcard__top"><span class="tag">${esc(p.category || '')}</span></div>
            <h3>${esc(p.name)}</h3>
            ${p.excerpt ? `<p class="txt">${esc(p.excerpt)}</p>` : ''}
            <div class="pcard__foot"><span class="pcard__brand">${p.brand ? 'Fabricante: ' + esc(p.brand) : ''}</span><span class="link">Ver detalle ${ARR}</span></div>
          </div></a>`;
const grid = (list, card, empty) => list.length ? `<div class="cards">${list.map(card).join('')}</div>` : `<p class="empty">${empty}</p>`;
export const postGrid = (list = C.posts) => grid(list, postCard, 'Pronto publicaremos nuevos artículos.');
export const caseGrid = (list = C.cases) => grid(list, caseCard, 'Pronto publicaremos nuevos casos de estudio.');
export const productGrid = (list = C.products) => grid(list, productCard, 'Pronto agregaremos productos.');

// ---------- Secciones ----------
export const pageHero = ({ eyebrow: eb, title, lead, crumbs = [], small = false }) => `
  <section class="hero hero--page">
    <div class="container hero__inner${small ? ' hero__inner--sm' : ''}">
      <div class="hero__text">
        ${eyebrow(eb)}
        <h1 class="h-xl">${rich(title)}</h1>
        ${lead ? `<p class="hero__lead lead">${esc(lead)}</p>` : ''}
      </div>
      <nav class="crumbs" aria-label="Ruta"><a href="/">Inicio</a>${crumbs.map((c, i) => ` &gt; ${i < crumbs.length - 1 && c.href ? `<a href="${esc(c.href)}">${esc(c.label)}</a>` : `<span title="${esc(c.label)}">${esc(c.label)}</span>`}`).join('')}</nav>
    </div>
  </section>`;

export const ctaFinal = ({ pill, title, text, buttons = [] }) => `
  <section class="container cta-wrap">
    <div class="cta-box">
      ${pill ? `<p class="pill">${rich(pill)}</p>` : ''}
      <h2 class="h-md">${rich(title)}</h2>
      ${text ? `<div class="lead">${paras([text])}</div>` : ''}
      <div class="btns">${btn(buttons[0], 'lime')}${btn(buttons[1], 'ghost', false)}</div>
    </div>
  </section>`;

export const splitSection = ({ eyebrow: eb, title, paras: ps = [], buttons = [], image }, { reverse = false, sec = '' } = {}) => `
  <section class="sec ${sec}">
    <div class="container split${reverse ? ' split--rev' : ''}">
      <div>
        ${eyebrow(eb)}
        <h2 class="h-md">${rich(title)}</h2>
        <div class="lead">${paras(ps)}</div>
        ${buttons.length ? `<div class="btns">${buttons.map(b => btn(b)).join('')}</div>` : ''}
      </div>
      <div class="split__img">${img(image, String(title || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())}</div>
    </div>
  </section>`;

export const valueCards = (cards = [], cls = 'vcard') => cards.map(c => `
        <div class="${cls}"><span class="vcard__ico">${svg(c.icon)}</span><h3>${rich(c.title)}</h3><div class="txt">${paras([c.text])}</div></div>`).join('');

export const tabsBlock = (id, tabs = []) => `
      <div class="tabs" data-tabs>
        <div class="tabs__list" role="tablist">${tabs.map((t, i) => `<button class="tabs__btn" type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}">${esc(t.title)}</button>`).join('')}</div>
        ${tabs.map((t, i) => `<div class="tabs__panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}"${i ? ' hidden' : ''}><div class="lead">${t.html}</div></div>`).join('\n        ')}
      </div>`;

export const faqSection = ({ eyebrow: eb, title, items = [], tone = 'soft' }) => items.length ? `
  <section class="sec${tone === 'soft' ? ' sec--soft' : ''}">
    <div class="container">
      ${shead({ eyebrow: eb, title, center: true })}
      <div class="faq">${items.map(i => `
        <details><summary>${esc(i.q)}</summary><div class="faq__a lead">${i.a}</div></details>`).join('')}
      </div>
    </div>
  </section>` : '';
