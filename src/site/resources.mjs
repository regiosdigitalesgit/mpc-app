// Centro de recursos de MPC: hub /recursos/, blog, casos de estudio y sus fichas.
// Estructura inspirada en los centros de recursos de Tractian y Fracttal: destacado,
// lo más reciente, temas, filtros en vivo (main.js → [data-lib]) y búsqueda.
import { esc, rich, btn, eyebrow, img, icon, pageHero, ctaFinal, ARR, getCollections, fecha, catSlug } from './site.mjs';
import BLOG from './content/blog.json';
import CASOS from './content/casos-de-estudio.json';
// Importación circular segura: contactForm solo se usa al renderizar
import { contactForm } from './pages.mjs';

// Temas del blog: el panel los sugiere al elegir la categoría de un artículo
export const TOPICS = [
  { name: 'Monitoreo de condición', icon: 'calendar', text: 'Programas, rutas y frecuencias de medición.' },
  { name: 'Análisis de vibraciones', icon: 'wave', text: 'Espectros, fallas típicas y diagnóstico.' },
  { name: 'Termografía infrarroja', icon: 'thermo', text: 'Inspección térmica eléctrica y mecánica.' },
  { name: 'Motores eléctricos', icon: 'bolt', text: 'Aislamiento, rotor, estator y energía.' },
  { name: 'Confiabilidad', icon: 'gauge', text: 'Estrategia, RCM e indicadores de mantenimiento.' },
  { name: 'Plataforma ORIOS', icon: 'layers', text: 'Seguimiento de activos y reportes.' },
];
const topicOf = (name) => TOPICS.find(t => catSlug(t.name) === catSlug(name || '')) || { name, icon: 'news', text: '' };

const plain = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const minutes = (p) => p.readTime ? String(p.readTime).replace(/\s*min\.?(utos)?$/i, '') + ' min de lectura' : '';
const q = (...parts) => esc(plain(parts.filter(Boolean).join(' ')).toLowerCase());
const metaLine = (...parts) => parts.filter(Boolean).map(esc).join('<span aria-hidden="true">·</span>');

// Resultados de un caso: "68% | menos fallas" por línea; si no hay, el resultado destacado
export const caseResults = (c) => {
  // Cada línea: "qué es | valor | descripción" (o "valor | descripción"). Devuelve [valor, descripción, qué es]
  const list = String(c.results || '').split('\n').map(l => l.split('|').map(s => s.trim())).filter(p => p[0])
    .map(p => p.length >= 3 ? [p[1], p.slice(2).join(' | '), p[0]] : [p[0], p[1] || '', '']);
  return list.length ? list : (c.metric ? [[c.metric, c.service ? `con ${c.service.toLowerCase()}` : '', 'Resultado']] : []);
};

// ---------- Tarjetas ----------
export const articleCard = (p) => `<a class="pcard rcard" href="/blog/${esc(p.slug)}/" data-cat="${catSlug(p.cat || '')}" data-type="${catSlug(p.type || '')}" data-q="${q(p.title, p.excerpt, p.cat, p.type)}">
          <div class="pcard__media">${img(p.img, p.title)}</div>
          <div class="pcard__body">
            <div class="rcard__tags"><span class="tag">${esc(p.cat || 'Artículo')}</span>${p.type && p.type !== 'Artículo' ? `<span class="rcard__type">${esc(p.type)}</span>` : ''}</div>
            <h3>${esc(p.title)}</h3>
            ${p.excerpt ? `<p class="rcard__txt">${esc(p.excerpt)}</p>` : ''}
            <div class="pcard__foot"><span class="rcard__meta">${metaLine(fecha(p.date), minutes(p))}</span><span class="link">Leer ${ARR}</span></div>
          </div></a>`;

export const caseListCard = (c) => {
  const [top] = caseResults(c);
  return `<a class="pcard rcard" href="/casos-de-estudio/${esc(c.slug)}/" data-sector="${catSlug(c.sector || '')}" data-service="${catSlug(c.service || '')}" data-q="${q(c.title, c.summary, c.sector, c.service, c.company)}">
          <div class="pcard__media">${img(c.cover, c.title)}</div>
          <div class="pcard__body">
            ${c.company ? `<p class="rcard__company">${esc(c.company)}</p>` : ''}
            <h3>${esc(c.title)}</h3>
            ${top ? `<p class="rcard__result">${top[2] ? `<small>${esc(top[2])}</small>` : ''}<b>${esc(top[0])}</b><span>${esc(top[1] || '')}</span></p>` : ''}
            <div class="rcard__chips">${[c.service, c.sector].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</div>
          </div></a>`;
};

// Destacado (imagen + texto), como el artículo principal de Tractian
const featureBlock = (x, kind) => {
  const isCase = kind === 'case';
  const href = isCase ? `/casos-de-estudio/${x.slug}/` : `/blog/${x.slug}/`;
  const res = isCase ? caseResults(x).slice(0, 2) : [];
  return `
      <article class="feature">
        <a class="feature__media" href="${esc(href)}" tabindex="-1" aria-hidden="true">${img(isCase ? x.cover : x.img, '')}</a>
        <div class="feature__body">
          <div class="rcard__tags"><span class="tag">${esc(isCase ? (x.sector || 'Caso de estudio') : (x.cat || 'Artículo'))}</span>${isCase && x.service ? `<span class="rcard__type">${esc(x.service)}</span>` : (!isCase && x.type && x.type !== 'Artículo' ? `<span class="rcard__type">${esc(x.type)}</span>` : '')}</div>
          <h2 class="feature__title"><a href="${esc(href)}">${esc(x.title)}</a></h2>
          <p class="feature__txt">${esc(isCase ? (x.summary || '') : (x.excerpt || ''))}</p>
          ${res.length ? `<div class="feature__res">${res.map(([v, l, k]) => `<p>${k ? `<small>${esc(k)}</small>` : ''}<b>${esc(v)}</b><span>${esc(l || '')}</span></p>`).join('')}</div>` : ''}
          ${!isCase ? `<p class="feature__meta">${metaLine(x.author || 'Equipo MPC', fecha(x.date), minutes(x))}</p>` : ''}
          <div class="btns">${btn({ label: isCase ? 'Conoce la historia' : 'Continúa leyendo', href }, 'primary')}</div>
        </div>
      </article>`;
};

const pickFeatured = (list) => list.find(x => x.featured) || list[0];

// Barra de filtros en vivo: búsqueda, chips y selectores
const toolbar = ({ placeholder, chips = [], selects = [], label }) => `
      <div class="lib__bar" role="search" aria-label="${esc(label)}">
        <label class="lib__search">${icon('search')}<span class="sr-only">${esc(placeholder)}</span><input type="search" data-lib-q placeholder="${esc(placeholder)}" autocomplete="off"></label>
        ${selects.map(s => `<label class="lib__select"><span class="sr-only">${esc(s.label)}</span><select data-lib-sel="${s.key}"><option value="">${esc(s.label)}</option>${s.options.map(o => `<option value="${catSlug(o)}">${esc(o)}</option>`).join('')}</select></label>`).join('')}
      </div>
      ${chips.length > 1 ? `<div class="lib__chips" role="group" aria-label="Temas"><button type="button" data-lib-cat="" aria-pressed="true">Todos</button>${chips.map(c => `<button type="button" data-lib-cat="${catSlug(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>` : ''}`;
const libList = (items, card, empty, cls = 'cards') => `
      <p class="lib__count" data-lib-count aria-live="polite"></p>
      <div class="${cls}" data-lib-list>${items.map(card).join('')}</div>
      <p class="empty lib__empty" data-lib-empty hidden>${empty}</p>
      <div class="lib__more"><button class="btn btn--soft" type="button" data-lib-more hidden>Ver más</button></div>`;

// Temas con su número de artículos (solo los que tienen contenido)
const topicTiles = (posts, href = (t) => `/blog/?tema=${catSlug(t.name)}#articulos`) => {
  const counts = {};
  for (const p of posts) counts[catSlug(p.cat || '')] = (counts[catSlug(p.cat || '')] || 0) + 1;
  const list = [...TOPICS, ...Object.keys(counts).filter(k => k && !TOPICS.some(t => catSlug(t.name) === k)).map(k => topicOf(posts.find(p => catSlug(p.cat || '') === k).cat))]
    .filter(t => counts[catSlug(t.name)]);
  if (!list.length) return '';
  return `<div class="topics">${list.map(t => `<a class="topic" href="${href(t)}"><span class="vcard__ico">${icon(t.icon)}</span><span class="topic__t"><strong>${esc(t.name)}</strong><small>${counts[catSlug(t.name)]} ${counts[catSlug(t.name)] === 1 ? 'artículo' : 'artículos'}</small></span><span class="topic__go" aria-hidden="true">→</span></a>`).join('')}</div>`;
};

// Banner de formación (equivalente al material descargable de Tractian)
const learnBanner = () => `
  <section class="sec sec--tight">
    <div class="container">
      <div class="rbanner">
        <div class="rbanner__body">
          ${eyebrow('Aprende con MPC')}
          <h2 class="h-md">Certifícate en <em>análisis de vibraciones</em>.</h2>
          <p>Cursos categoría I, II y III con instructores certificados por el Vibration Institute.</p>
          <div class="btns">${btn({ label: 'Ver cursos y fechas', href: '/cursos/' }, 'lime')}</div>
        </div>
        <div class="rbanner__img">${img('/assets/analisis-de-vibraciones-en-monterrey.png', 'Analista de MPC realizando análisis de vibraciones en planta')}</div>
      </div>
    </div>
  </section>`;

const askCta = (pill) => ctaFinal({ pill, title: '¿Tienes una pregunta sobre <em>tus equipos</em>?', text: 'Cuéntanos qué estás observando en tu planta. Un analista de MPC te orienta sobre el diagnóstico adecuado.', buttons: [{ label: 'Preguntar a un analista', href: `/contacto/?tema=${encodeURIComponent('Pregunta técnica')}` }, { label: 'Ver casos de estudio', href: '/casos-de-estudio/' }] });

const sectionHead = (eb, title, more) => `
      <div class="rhead">
        <div>${eyebrow(eb)}<h2 class="h-md">${rich(title)}</h2></div>
        ${more ? btn(more, 'soft') : ''}
      </div>`;

// =========================================================
// /recursos/ — centro de recursos (estructura de Augury/Tractian):
// héroe → destacados en mosaico → biblioteca única con pestañas por tipo → un CTA
// =========================================================
const KIND = { post: 'Artículo', case: 'Caso de estudio', download: 'Descargable' };
const toItem = {
  post: (p) => ({ kind: 'post', label: p.type && p.type !== 'Artículo' ? p.type : 'Artículo', title: p.title, text: p.excerpt, img: p.img, href: `/blog/${p.slug}/`, topic: p.cat, meta: [fecha(p.date), minutes(p)], date: p.date, featured: p.featured }),
  case: (c) => ({ kind: 'case', label: 'Caso de estudio', title: c.title, text: c.summary, img: c.cover, href: `/casos-de-estudio/${c.slug}/`, topic: c.service, meta: [c.sector, c.service], date: c.date, featured: c.featured, result: caseResults(c)[0] }),
  download: (d) => ({ kind: 'download', label: d.type || 'Descargable', title: d.title, text: d.summary, img: d.cover, href: `/descargables/${d.slug}/`, topic: d.topic, meta: ['PDF', d.pages ? `${d.pages} págs.` : ''], date: d.date, featured: d.featured }),
};
const allItems = () => {
  const { posts, cases, downloads = [] } = getCollections();
  return [...posts.map(toItem.post), ...cases.map(toItem.case), ...downloads.map(toItem.download)]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
};
const kindIcon = { post: 'news', case: 'book', download: 'download' };

// Tarjeta única de la biblioteca: imagen con el tipo encima, tema, título, texto y datos
const libCard = (x) => `<a class="pcard rcard lcard lcard--${x.kind}" href="${esc(x.href)}" data-kind="${x.kind}" data-type="${catSlug(x.label)}" data-cat="${catSlug(x.topic || '')}" data-q="${q(x.title, x.text, x.topic, x.label)}">
          <div class="pcard__media">${x.img ? img(x.img, x.title) : `<div class="fill lcard__ph">${icon(kindIcon[x.kind])}</div>`}<span class="lcard__kind">${icon(kindIcon[x.kind])}${esc(x.label)}</span></div>
          <div class="pcard__body">
            ${x.topic ? `<p class="lcard__topic">${esc(x.topic)}</p>` : ''}
            <h3>${esc(x.title)}</h3>
            ${x.result ? `<p class="rcard__result">${x.result[2] ? `<small>${esc(x.result[2])}</small>` : ''}<b>${esc(x.result[0])}</b><span>${esc(x.result[1] || '')}</span></p>` : (x.text ? `<p class="rcard__txt">${esc(x.text)}</p>` : '')}
            <div class="pcard__foot"><span class="rcard__meta">${metaLine(...x.meta.filter(Boolean))}</span><span class="link">${x.kind === 'download' ? 'Descargar' : x.kind === 'case' ? 'Ver caso' : 'Leer'} ${ARR}</span></div>
          </div></a>`;

// Mosaico de destacados: uno grande con la foto completa y hasta tres en columna
const bento = (items) => {
  if (!items.length) return '';
  const [main, ...side] = items;
  return `
      <div class="bento${side.length ? '' : ' bento--solo'}">
        <a class="bento__main" href="${esc(main.href)}">
          ${img(main.img, main.title, 'bento__img')}
          <div class="bento__body">
            <span class="lcard__kind lcard__kind--glass">${icon(kindIcon[main.kind])}${esc(main.label)}</span>
            <h2>${esc(main.title)}</h2>
            ${main.text ? `<p>${esc(main.text)}</p>` : ''}
            <span class="bento__go">${main.kind === 'download' ? 'Descargar' : main.kind === 'case' ? 'Conoce la historia' : 'Continúa leyendo'} ${ARR}</span>
          </div>
        </a>
        ${side.length ? `<div class="bento__side">${side.map(x => `<a class="bento__item" href="${esc(x.href)}">
          <span class="bento__thumb">${x.img ? img(x.img, '') : `<span class="lcard__ph">${icon(kindIcon[x.kind])}</span>`}</span>
          <span class="bento__txt"><small>${esc(x.label)}${x.topic ? ` · ${esc(x.topic)}` : ''}</small><strong>${esc(x.title)}</strong></span>
        </a>`).join('')}</div>` : ''}
      </div>`;
};

export const recursosPage = () => {
  const items = allItems();
  const counts = { post: 0, case: 0, download: 0 };
  items.forEach(x => { counts[x.kind]++; });
  // Destacados: lo marcado como destacado primero; luego lo más reciente de cada tipo
  const pick = [];
  const add = (x) => { if (x && !pick.includes(x) && pick.length < 4) pick.push(x); };
  items.filter(x => x.featured).forEach(add);
  ['post', 'case', 'download'].forEach(k => add(items.find(x => x.kind === k)));
  items.forEach(add);
  const topics = [...new Set(items.map(x => x.topic).filter(Boolean))];
  const tabs = [['', 'Todo', items.length], ['post', 'Artículos', counts.post], ['case', 'Casos de estudio', counts.case], ['download', 'Descargables', counts.download]];
  return `
  <section class="hero hero--page hero--hub">
    <div class="container hero__inner hero__inner--sm">
      <div class="hero__text">
        ${eyebrow('Centro de recursos')}
        <h1 class="h-xl">Conocimiento para decidir con <em>certeza</em>.</h1>
        <p class="hero__lead lead">Recursos de mantenimiento predictivo: artículos, casos reales y guías descargables sobre monitoreo de condición, análisis de vibraciones y confiabilidad, de los analistas de MPC.</p>
      </div>
      <nav class="crumbs" aria-label="Ruta"><a href="/">Inicio</a> &gt; <span>Recursos</span></nav>
    </div>
  </section>

  <section class="hub-top">
    <div class="container"><div class="dyn" data-dyn="recursos-top">${bento(pick)}</div></div>
  </section>

  <section class="sec" id="biblioteca">
    <div class="container" data-lib data-lib-page="9">
      <div class="rhead rhead--lib">
        <div>${eyebrow('Biblioteca técnica')}<h2 class="h-md">Todo el contenido, <em>en un lugar</em>.</h2></div>
        <label class="lib__search lib__search--head">${icon('search')}<span class="sr-only">Buscar en recursos</span><input type="search" data-lib-q placeholder="Buscar: rodamientos, termografía, motores…" autocomplete="off"></label>
      </div>
      <div class="dyn" data-dyn="recursos-lib"><div class="lib__tabs" role="group" aria-label="Tipo de contenido">${tabs.map(([k, l, n]) => `<button type="button" data-lib-kind="${k}" aria-pressed="${k ? 'false' : 'true'}"${n || !k ? '' : ' disabled'}>${esc(l)}<span>${n}</span></button>`).join('')}
        ${topics.length > 1 ? `<label class="lib__select lib__select--tabs"><span class="sr-only">Tema</span><select data-lib-sel="cat"><option value="">Todos los temas</option>${topics.map(t => `<option value="${catSlug(t)}">${esc(t)}</option>`).join('')}</select></label>` : ''}
      </div>
      ${items.length ? libList(items, libCard, 'No encontramos contenido con ese criterio. <a href="/contacto/?tema=Pregunta%20t%C3%A9cnica">Pregunta directamente a un analista</a>.') : '<p class="empty">Pronto publicaremos artículos, casos y guías.</p>'}</div>
    </div>
  </section>

  ${ctaFinal({ pill: 'Hablemos', title: '¿No encuentras lo que <em>buscas</em>?', text: 'Cuéntanos qué estás observando en tus equipos. Un analista de MPC te orienta sobre el diagnóstico adecuado.', buttons: [{ label: 'Preguntar a un analista', href: `/contacto/?tema=${encodeURIComponent('Pregunta técnica')}` }, { label: 'Ver cursos con certificación', href: '/cursos/' }] })}`;
};


// =========================================================
// /blog/
// =========================================================
export const blogPage = () => {
  const { posts } = getCollections();
  const featured = pickFeatured(posts);
  const rest = posts.filter(p => p !== featured);
  const cats = [...new Set(posts.map(p => p.cat).filter(Boolean))];
  const types = [...new Set(posts.map(p => p.type).filter(Boolean))];
  // Filas por tema solo cuando el tema ya tiene contenido suficiente
  const rows = cats.filter(c => posts.filter(p => p.cat === c).length >= 3);
  return `
  ${pageHero({ ...BLOG.hero, lead: 'El blog de mantenimiento predictivo de MPC: artículos y guías de nuestros analistas sobre monitoreo de condición, análisis de vibraciones y confiabilidad industrial.', crumbs: [{ label: 'Recursos', href: '/recursos/' }, { label: 'Blog' }], small: true })}

  <div class="dyn" data-dyn="blog-top">${featured ? `
  <section class="sec sec--tight">
    <div class="container">
      ${featureBlock(featured, 'post')}
      ${rest.length >= 4 ? `
      <div class="latest">
        <h2 class="latest__t">Últimos artículos</h2>
        <div class="latest__list">${rest.slice(0, 3).map(p => `<a href="/blog/${esc(p.slug)}/"><span class="latest__cat">${esc(p.cat || '')}</span><strong>${esc(p.title)}</strong><small>${metaLine(p.author || 'Equipo MPC', fecha(p.date))}</small></a>`).join('')}</div>
      </div>` : ''}
    </div>
  </section>` : ''}

  ${posts.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${sectionHead('Temas', 'Explorar por <em>tema</em>')}
      ${topicTiles(posts)}
    </div>
  </section>` : ''}

  ${rows.map(c => `
  <section class="sec">
    <div class="container">
      ${sectionHead('', esc(c), { label: `Explorar más en ${c}`, href: `/blog/?tema=${catSlug(c)}#articulos` })}
      <div class="cards rgrid">${posts.filter(p => p.cat === c).slice(0, 3).map(articleCard).join('')}</div>
    </div>
  </section>`).join('')}</div>

  <section class="sec" id="articulos">
    <div class="container" data-lib data-lib-page="9">
      ${sectionHead('Biblioteca', 'Todos los <em>artículos</em>')}
      <div class="dyn" data-dyn="blog-lib">${toolbar({ label: 'Buscar artículos', placeholder: 'Buscar por tema, equipo o falla…', chips: cats, selects: types.length > 1 ? [{ key: 'type', label: 'Tipo de contenido', options: types }] : [] })}
      ${posts.length ? libList(posts, articleCard, 'No encontramos artículos con ese criterio. Prueba con otra palabra o <a href="/contacto/?tema=Pregunta%20t%C3%A9cnica">pregunta a un analista</a>.') : '<p class="empty">Pronto publicaremos nuevos artículos.</p>'}</div>
    </div>
  </section>

  ${learnBanner()}
  ${askCta('Blog de MPC')}`;
};

// =========================================================
// /casos-de-estudio/
// =========================================================
export const casosPage = () => {
  const { cases } = getCollections();
  const featured = pickFeatured(cases);
  const sectors = [...new Set(cases.map(c => c.sector).filter(Boolean))];
  const services = [...new Set(cases.map(c => c.service).filter(Boolean))];
  return `
  ${pageHero({ ...CASOS.hero, lead: 'Casos de estudio de mantenimiento predictivo: cómo plantas de distintos sectores redujeron fallas y paros no programados con monitoreo de condición y el criterio de nuestros analistas.', crumbs: [{ label: 'Recursos', href: '/recursos/' }, { label: 'Casos de estudio' }], small: true })}

  <div class="dyn" data-dyn="casos-top">${featured ? `
  <section class="sec sec--tight">
    <div class="container">${featureBlock(featured, 'case')}</div>
  </section>` : ''}</div>

  <section class="sec sec--soft" id="casos">
    <div class="container" data-lib data-lib-page="9">
      ${sectionHead('Historias de éxito', 'Encuentra un caso como <em>el tuyo</em>')}
      <div class="dyn" data-dyn="casos-lib">${toolbar({ label: 'Filtrar casos', placeholder: 'Buscar por equipo, falla o resultado…', selects: [{ key: 'sector', label: 'Todos los sectores', options: sectors }, { key: 'service', label: 'Todas las soluciones', options: services }] })}
      ${cases.length ? libList(cases, caseListCard, 'No hay casos con esos filtros todavía. <a href="/contacto/?tema=Caso%20similar">Cuéntanos tu reto</a> y te compartimos experiencias similares.') : '<p class="empty">Pronto publicaremos nuevos casos de estudio.</p>'}</div>
    </div>
  </section>

  ${ctaFinal({ pill: 'Casos de estudio', title: '¿Un reto similar en <em>tu planta</em>?', text: 'Cuéntanos qué equipo o qué falla quieres resolver. Un analista de MPC te propone el diagnóstico adecuado.', buttons: [{ label: 'Contar mi caso', href: `/contacto/?tema=${encodeURIComponent('Caso similar')}` }, { label: 'Ver soluciones', href: '/soluciones/' }] })}`;
};

// =========================================================
// Fichas: artículo y caso
// =========================================================
const SHARE = [
  ['Facebook', 'fb', (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`, 'M279.1 288l14.2-92.7h-88.9v-60.1c0-25.4 12.4-50.1 52.2-50.1H297V6.3S260.4 0 225.4 0C152.3 0 104.5 44.4 104.5 124.7v70.6H23.1V288h81.4v224h100.2V288z', '0 0 320 512'],
  ['LinkedIn', 'li', (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, 'M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-39.3 87.9-39.3 94 0 111.3 61.9 111.3 142.3V448z', '0 0 448 512'],
  ['WhatsApp', 'wa', (u, t) => `https://wa.me/?text=${t}%20${u}`, 'M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157z', '0 0 448 512'],
  ['Correo', 'em', (u, t) => `mailto:?subject=${t}&body=${u}`, 'M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4l217.6 163.2c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4 0-26.5-21.5-48-48-48H48zM0 176v208c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64V176L294.4 339.2a63.9 63.9 0 0 1-76.8 0L0 176z', '0 0 512 512'],
];
export const share = (path, title, site) => {
  const u = encodeURIComponent(site + path), t = encodeURIComponent(title);
  return `
        <div class="share share--side">
          <p class="aside__t">Compartir</p>
          <div class="share__list">${SHARE.map(([name, cls, href, d, vb]) => `<a class="share__${cls}" href="${href(u, t)}" target="_blank" rel="noopener" aria-label="${name === 'Correo' ? 'Compartir por correo' : 'Compartir en ' + name}"><svg viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg><span>${name}</span></a>`).join('')}</div>
        </div>`;
};

// Índice del artículo a partir de sus subtítulos <h2>
const withToc = (body = '') => {
  const toc = [];
  const html = body.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (m, attrs, inner) => {
    const id = (attrs.match(/id="([^"]+)"/) || [])[1] || catSlug(plain(inner)).slice(0, 60);
    toc.push([id, plain(inner)]);
    return `<h2 id="${id}"${attrs.replace(/\s*id="[^"]*"/, '')}>${inner}</h2>`;
  });
  return { html, toc };
};

export const postPage = (p, site = 'https://mpc.mx') => {
  const all = getCollections().posts.filter(x => x.slug !== p.slug);
  const others = [...all.filter(x => x.cat === p.cat), ...all.filter(x => x.cat !== p.cat)].slice(0, 3);
  const { html, toc } = withToc(p.body || '');
  return `
  ${pageHero({ eyebrow: p.cat || 'Blog', title: esc(p.title), crumbs: [{ label: 'Blog', href: '/blog/' }, { label: p.title }], small: true })}
  <section class="sec">
    <div class="container read">
      <aside class="read__aside">
        ${toc.length > 1 ? `<nav class="toc" aria-label="En este artículo"><p class="aside__t">En este artículo</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
        ${share(`/blog/${p.slug}/`, p.title, site)}
        <div class="aside__cta"><p><strong>¿Aplica esto a tu planta?</strong>Un analista te ayuda a definir qué equipos monitorear.</p>${btn({ label: 'Hablar con un analista', href: `/contacto/?tema=${encodeURIComponent('Artículo: ' + p.title)}` }, 'primary')}</div>
      </aside>
      <article class="read__main">
        <p class="post-meta">${[p.type || 'Artículo', p.author || 'Equipo MPC', fecha(p.date), minutes(p)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</p>
        ${p.excerpt ? `<p class="read__lead">${esc(p.excerpt)}</p>` : ''}
        ${p.img ? `<img class="post-cover" src="${esc(p.img)}" alt="" width="1140" height="450">` : ''}
        <div class="prose">${html}</div>
      </article>
    </div>
  </section>
  ${others.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${sectionHead('Sigue leyendo', 'Artículos <em>relacionados</em>', { label: 'Ver todo el blog', href: '/blog/' })}
      <div class="cards rgrid">${others.map(articleCard).join('')}</div>
    </div>
  </section>` : ''}
  ${ctaFinal({ pill: p.cat || 'Recursos técnicos', title: '¿Quieres aplicar esto en <em>tu planta</em>?', text: 'Un analista de MPC te ayuda a definir qué equipos monitorear y qué análisis necesita tu operación.', buttons: [{ label: 'Hablar con un especialista', href: `/contacto/?tema=${encodeURIComponent('Artículo: ' + p.title)}` }, { label: 'Ver más artículos', href: '/blog/' }] })}`;
};

// Ficha de caso: estructura propia de MPC (reto → antecedentes → hallazgos → diagnóstico →
// acciones → lecciones). Si un caso solo tiene "contenido libre", se muestra ese texto.
const listLines = (t = '') => String(t).split('\n').map(l => l.trim()).filter(Boolean);
const caseData = (rows = []) => rows.filter((r, i) => r && r[0] && r[1] && !(i === 0 && /^caracter|^dato$/i.test(r[0])));
export const casePage = (c, site = 'https://mpc.mx') => {
  const all = getCollections().cases.filter(x => x.slug !== c.slug);
  const others = [...all.filter(x => x.sector === c.sector || x.service === c.service), ...all.filter(x => x.sector !== c.sector && x.service !== c.service)].slice(0, 3);
  const results = caseResults(c);
  const facts = [['factory', 'Cliente', c.company], ['items', 'Industria', c.sector], ['cpu', 'Activo', c.assets], ['nut', 'Componente', c.component], ['wave', 'Solución', c.service], ['users', 'Analista', c.analyst], ['calendar', 'Fecha', fecha(c.date)]].filter(f => f[2]);
  const ev = (Array.isArray(c.evidence) ? c.evidence : []).filter(e => e && e.image);
  const data = caseData(c.data);
  const lessons = listLines(c.lessons);
  const sections = [
    c.challenge && ['reto', 'El reto', c.challenge],
    c.context && ['antecedentes', 'Antecedentes', c.context],
    (c.findings || ev.length || data.length) && ['hallazgos', 'Mediciones y hallazgos', `${c.findings || ''}
          ${data.length ? `<div class="cdata"><p class="aside__t">Datos del equipo</p><dl>${data.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>` : ''}
          ${ev.map((e, i) => `<figure class="cfig"><a href="${esc(e.image)}" target="_blank" rel="noopener"><img src="${esc(e.image)}" alt="${esc(e.caption || 'Evidencia ' + (i + 1))}" loading="lazy"></a>${e.caption ? `<figcaption><b>Figura ${i + 1}.</b> ${esc(e.caption)}</figcaption>` : ''}</figure>`).join('')}`],
    c.diagnosis && ['diagnostico', 'Diagnóstico', `<div class="cdiag"><span class="vcard__ico">${icon('search')}</span><p>${esc(c.diagnosis)}</p></div>`],
    c.actions && ['acciones', 'Acciones y resultado', c.actions],
    lessons.length && ['lecciones', 'Lecciones', `<ul class="pfeats">${lessons.map(l => `<li>${icon('check')}<span>${esc(l)}</span></li>`).join('')}</ul>`],
  ].filter(Boolean);
  const structured = sections.length > 0;
  return `
  ${pageHero({ eyebrow: c.sector ? `Caso de estudio · ${c.sector}` : 'Caso de estudio', title: esc(c.title), lead: c.summary || '', crumbs: [{ label: 'Casos de estudio', href: '/casos-de-estudio/' }, { label: c.title }], small: true })}
  <section class="sec">
    <div class="container read read--case3">
      <aside class="read__aside read__aside--case">
        ${facts.length ? `<div class="facts2"><p class="aside__t">Resumen del caso</p><dl>${facts.map(([ic, k, v]) => `<div><span class="facts2__ico">${icon(ic)}</span><span><dt>${k}</dt><dd>${esc(v)}</dd></span></div>`).join("")}</dl></div>` : ""}
        <div class="aside-sticky">
          ${structured ? `<nav class="toc" aria-label="Secciones del caso"><p class="aside__t">En este caso</p><ol>${sections.map(([id, t], i) => `<li><a href="#${id}">${String(i + 1).padStart(2, "0")} · ${esc(t)}</a></li>`).join("")}</ol></nav>` : ""}
          <div class="aside__cta"><p><strong>¿Un reto similar?</strong>Cuéntanos qué equipo quieres proteger.</p>${btn({ label: "Quiero un diagnóstico así", href: `/contacto/?tema=${encodeURIComponent("Caso similar: " + c.title)}` }, "primary")}</div>
          ${share(`/casos-de-estudio/${c.slug}/`, c.title, site)}
        </div>
      </aside>
      <article class="read__main">
        ${results.length ? `<div class="kpis" aria-label="Resultados clave">${results.map(([v, l, k]) => `<div class="kpi">${k ? `<small>${esc(k)}</small>` : ""}<b>${esc(v)}</b><span>${esc(l || "")}</span></div>`).join("")}</div>` : ""}
        ${c.cover ? `<img class="post-cover" src="${esc(c.cover)}" alt="" width="1140" height="450">` : ''}
        ${sections.map(([id, t, html], i) => `
        <section class="csec" id="${id}">
          <h2 class="csec__h"><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</h2>
          <div class="prose">${html}</div>
        </section>`).join('')}
        ${c.quote ? `<blockquote class="cquote"><p>“${esc(c.quote)}”</p>${c.quoteAuthor ? `<cite>${esc(c.quoteAuthor)}</cite>` : ''}</blockquote>` : ''}
        ${c.body ? `<div class="prose${structured ? ' csec' : ''}">${c.body}</div>` : ''}
        ${c.analyst ? `<div class="cauthor"><span class="vcard__ico">${icon('users')}</span><p><small>Caso documentado por</small><strong>${esc(c.analyst)}</strong>${c.analystRole ? `<span>${esc(c.analystRole)} · MPC México</span>` : ''}</p></div>` : ''}
      </article>
    </div>
  </section>
  ${others.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${sectionHead('Más historias', 'Otros <em>casos de estudio</em>', { label: 'Ver todos los casos', href: '/casos-de-estudio/' })}
      <div class="cards rgrid">${others.map(caseListCard).join('')}</div>
    </div>
  </section>` : ''}
  ${ctaFinal({ pill: 'Casos de estudio', title: '¿Un reto similar en <em>tu planta</em>?', text: 'Cuéntanos qué equipo o qué falla quieres resolver. Un analista de MPC te propone el diagnóstico adecuado.', buttons: [{ label: 'Contar mi caso', href: `/contacto/?tema=${encodeURIComponent('Caso similar: ' + c.title)}` }, { label: 'Ver más casos', href: '/casos-de-estudio/' }] })}`;
};

// =========================================================
// /descargables/ — guías y documentos en PDF
// =========================================================
const DL_ICON = 'download';
export const downloadCard = (d) => libCard(toItem.download(d));

export const descargablesPage = () => {
  const { downloads = [] } = getCollections();
  const types = [...new Set(downloads.map(d => d.type).filter(Boolean))];
  const topics = [...new Set(downloads.map(d => d.topic).filter(Boolean))];
  return `
  ${pageHero({ eyebrow: 'Descargables', title: 'Guías y documentos <em>técnicos</em>.', lead: 'Guías de mantenimiento predictivo en PDF sobre monitoreo de condición, análisis de vibraciones y confiabilidad, para consultar y compartir con tu equipo.', crumbs: [{ label: 'Recursos', href: '/recursos/' }, { label: 'Descargables' }], small: true })}
  <section class="sec">
    <div class="container" data-lib data-lib-page="9">
      <div class="dyn" data-dyn="desc-lib">${downloads.length ? `
      ${toolbar({ label: 'Buscar descargables', placeholder: 'Buscar guías y documentos…', chips: types.length > 1 ? types : [], selects: topics.length > 1 ? [{ key: 'cat', label: 'Todos los temas', options: topics }] : [] }).replace(/data-lib-cat="/g, 'data-lib-type="')}
      ${libList(downloads, downloadCard, 'No encontramos documentos con ese criterio.')}` : `
      <div class="dl-empty">
        <span class="vcard__ico">${icon(DL_ICON)}</span>
        <h2 class="h-md">Estamos preparando nuevas <em>guías técnicas</em>.</h2>
        <p>Mientras tanto, consulta los artículos de nuestros analistas o pregúntanos directamente.</p>
        <div class="btns">${btn({ label: 'Ver artículos', href: '/blog/' }, 'primary')}${btn({ label: 'Preguntar a un analista', href: `/contacto/?tema=${encodeURIComponent('Pregunta técnica')}` }, 'soft', false)}</div>
      </div>`}</div>
    </div>
  </section>
  ${askCta('Descargables')}`;
};

// Página de un descargable: qué incluye y, al lado, la descarga (directa o con registro)
export const downloadPage = (d, site = 'https://mpc.mx', form) => {
  const facts = [['Tipo', d.type], ['Tema', d.topic], ['Formato', 'PDF'], ['Páginas', d.pages]].filter(f => f[1]);
  const others = (getCollections().downloads || []).filter(x => x.slug !== d.slug).slice(0, 3);
  const file = d.file || '';
  const action = !file
    ? `<p class="dl-box__soon">Este documento estará disponible muy pronto.</p>${btn({ label: 'Avisarme cuando esté listo', href: `/contacto/?tema=${encodeURIComponent('Descargable: ' + d.title)}` }, 'primary')}`
    : d.gated
      ? `<p class="dl-box__lead">Déjanos tus datos y descarga el documento de inmediato.</p>
        ${contactForm(form, { type: 'descarga', submit: 'Descargar PDF', attrs: ` data-download="${esc(file)}" data-source="${esc('Descarga: ' + d.title)}"` })}
        <div class="dl-ready" data-dl-ready hidden><p><strong>¡Listo!</strong>Si la descarga no comenzó, use el botón.</p><a class="btn btn--primary" href="${esc(file)}" target="_blank" rel="noopener" download>${icon(DL_ICON)} Descargar PDF</a></div>`
      : `<p class="dl-box__lead">Descarga directa, sin registro.</p><a class="btn btn--primary dl-box__btn" href="${esc(file)}" target="_blank" rel="noopener" download>${icon(DL_ICON)} Descargar PDF</a>`;
  return `
  ${pageHero({ eyebrow: d.type || 'Descargable', title: esc(d.title), crumbs: [{ label: 'Descargables', href: '/descargables/' }, { label: d.title }], small: true })}
  <section class="sec">
    <div class="container dl">
      <div class="dl__main">
        <div class="dl__cover">${d.cover ? img(d.cover, d.title) : `<div class="dl__paper"><span>${icon(DL_ICON)}</span><strong>${esc(d.title)}</strong><small>MPC México</small></div>`}</div>
        ${d.summary ? `<p class="read__lead">${esc(d.summary)}</p>` : ''}
        <div class="dl__facts">${facts.map(([k, v]) => `<span><small>${k}</small>${esc(String(v))}</span>`).join('')}</div>
        ${d.body ? `<h2 class="dl__h">Qué incluye</h2><div class="prose">${d.body}</div>` : ''}
      </div>
      <aside class="dl-box">
        <p class="aside__t">${d.gated && file ? 'Descarga gratuita' : 'Descarga'}</p>
        ${action}
      </aside>
    </div>
  </section>
  ${others.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${sectionHead('Más material', 'Otros <em>descargables</em>', { label: 'Ver todos', href: '/descargables/' })}
      <div class="cards rgrid">${others.map(downloadCard).join('')}</div>
    </div>
  </section>` : ''}
  ${askCta(d.topic || 'Descargables')}`;
};
