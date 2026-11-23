// Plantillas de página de MPC México.
// Los textos de cada plantilla viven en src/site/content/*.json (migrados del sitio
// original con un script); lo que se edita en el panel se guarda en data/texts.json.
import {
  esc, rich, btn, eyebrow, img, icon, svg, shead, pageHero, ctaFinal, splitSection, valueCards,
  tabsBlock, faqSection, ARR, getCollections, postGrid, caseGrid, productGrid, postCard, caseCard, productCard, fecha, hora, catSlug,
} from './site.mjs';
import HOME from './content/home.json';
import CURSOS from './content/cursos.json';
import S_POLIZAS from './content/service-polizas-de-monitoreo-de-condicion.json';
import S_VIBRACION from './content/service-analisis-avanzado-de-vibracion.json';
import S_MOTORES from './content/service-analisis-de-circuitos-de-motores-electricos.json';
import S_TERMO from './content/service-termografia-infrarroja.json';
import NOSOTROS from './content/nosotros.json';
import CONTACTO from './content/contacto.json';
import SOLUCIONES from './content/soluciones.json';
import INDUSTRIAS from './content/industrias.json';
import CARRERAS from './content/carreras.json';
import BLOG from './content/blog.json';
import CASOS from './content/casos-de-estudio.json';
import PRODUCTOS from './content/productos.json';
import EXTRA from './content/extra.json';
import COURSES from './content/cursos-detalle.json';
import IND from './content/industrias-detalle.json';
const IND_LEAD = Object.fromEntries(IND.industries.map(i => [i.slug, i.lead]));
import ORIOS from './content/orios.json';
import NOS from './content/nosotros-detalle.json';
import { ORIOS_UI, pfCurve } from './orios-ui.mjs';
import { recursosPage, blogPage, casosPage, postPage, casePage, descargablesPage, downloadPage, share } from './resources.mjs';
export { postPage, casePage, downloadPage };

const paras = (list = []) => list.map(p => p.startsWith('<') ? p : `<p>${p}</p>`).join('');

// Tarjeta con imagen (servicios, cursos): misma estructura en todo el sitio
// Card con ícono (estándar): ícono, título y texto; `tag` opcional bajo el título
const iconCard = (ic, title, text, { tag = '', raw = false } = {}) => `
        <div class="vcard"><span class="vcard__ico">${raw ? svg(ic) : icon(ic)}</span><h3>${rich(title)}</h3>${tag ? `<span class="vcard__tag">${esc(tag)}</span>` : ''}<div class="txt"><p>${text}</p></div></div>`;

// Ícono según el tipo de activo
const assetIcon = (a) => [[/motor|eléctr|generador|transformador|variador/i, 'bolt'], [/horno|secador|calder|enfri|térm|esteriliz|pasteuriz|refrigera/i, 'thermo'], [/ventilador|compresor|soplador|bomba|agitador|turbina/i, 'wave'], [/reductor|caja|engran|piñon|chumacera|rodill|rodamiento|transmis/i, 'nut'], [/molino|trituradora|quebradora|banda|transportador|grúa|criba/i, 'pick']].find(([r]) => r.test(a))?.[1] || 'box';

// Card visual de industria: foto completa, degradado, nombre, una línea y activos críticos
const IND_BY_SLUG = Object.fromEntries(IND.industries.map(i => [i.slug, i]));
const shortAsset = (a) => a.split(/\s(?:de|del|para|en)\s/)[0].split(' ').slice(0, 3).join(' ').replace(/\s(y|e)$/, '');
const indCard = ({ image, name, href }) => {
  const d = IND_BY_SLUG[href.replace(/\//g, '')] || {};
  return `<a class="indcard" href="${esc(href)}">
          ${img(image, name, 'indcard__img')}
          <div class="indcard__body">
            <h3>${esc(name)}</h3>
            ${d.lead ? `<p>${esc(d.lead)}</p>` : ''}
            ${d.assets?.length ? `<div class="indcard__chips">${d.assets.slice(0, 3).map(([a]) => `<span>${icon(assetIcon(a))}${esc(shortAsset(a))}</span>`).join('')}</div>` : ''}
          </div>
          <span class="indcard__go" aria-hidden="true">${ARR}</span>
        </a>`;
};

// ORIOS en cualquier página: encabezado, la misma pantalla viva de /orios/ y sus funciones
const oriosShowcase = ({ eyebrow: eb, title, lead, features = [], buttons = [] }) => `
  <section class="sec sec--deep orios-show">
    <div class="container">
      ${shead({ eyebrow: eb, title, lead, center: true, light: true })}
      <div class="orios-shot"><div class="orios-stage__frame orios-shot__frame"><div class="tour__bar" aria-hidden="true"><i></i><i></i><i></i><span>orios.mpc.com.mx</span></div>${ORIOS_UI.dashboard()}</div></div>
      ${features.length ? `<div class="grid${features.length === 4 ? 4 : 3} orios-show__feats">${features.map(f => iconCard(f.icon, esc(f.title), esc(f.text), { raw: String(f.icon).startsWith('<') })).join('')}</div>` : ''}
      ${buttons.length ? `<div class="btns btns--center">${btn(buttons[0], 'lime')}${btn(buttons[1], 'ghost', false)}</div>` : ''}
    </div>
  </section>`;

const mediaCard = (c, href) => `
        <a class="icard" href="${esc(href)}">
          <div class="icard__media">${img(c.image, c.title)}</div>
          <div class="icard__body"><h3>${rich(c.title)}</h3><div class="txt">${paras([c.text])}</div><span class="link">${esc(c.button.label)} ${ARR}</span></div>
        </a>`;

// =========================================================
// INICIO
// =========================================================
const homePage = () => {
  const H = HOME; const { posts, cases } = getCollections();
  return `
  <section class="hero hero--home">
    <div class="container hero__inner">
      <div class="hero__copy">
        ${eyebrow(H.hero.eyebrow)}
        <h1 class="h-lg">${rich(H.hero.title)}</h1>
        <div class="lead">${paras([H.hero.text])}</div>
        <div class="btns">${btn(H.hero.buttons[0], 'white')}${btn(H.hero.buttons[1], 'ghost', false)}</div>
      </div>
      <div class="hero__media">${img(H.hero.image, 'Especialistas de MPC con equipo de análisis de vibraciones', 'hero__img')}</div>
    </div>
  </section>

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: H.solutions.eyebrow, title: H.solutions.title, lead: H.solutions.lead, button: H.solutions.button })}
      <div class="grid3">${H.solutions.cards.map(c => mediaCard(c, c.button.href)).join('')}</div>
    </div>
  </section>

  <section class="sec sec--deep">
    <div class="container">
      ${shead({ eyebrow: H.criterio.eyebrow, title: H.criterio.title, center: true, light: true })}
      <div class="criterio">
        <div class="photo photo--list">${img(H.criterio.image, 'Analista de MPC')}<ul class="checks">${H.criterio.list.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>
        <div class="stats">${valueCards(H.criterio.stats, 'vcard vcard--stat')}</div>
      </div>
    </div>
  </section>

  ${splitSection(H.trayectoria, { sec: 'sec--soft' })}

  <section class="sec sec--deep">
    <div class="container">
      ${shead({ eyebrow: H.industries.eyebrow, title: H.industries.title, lead: H.industries.lead, button: H.industries.button, kind: 'ghost' })}
      <div class="grid3">${H.industries.items.map(i => `
${indCard({ image: i.image, name: i.name, href: i.href })}`).join('')}
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: H.cases.eyebrow, title: H.cases.title, button: H.cases.button })}
      <div class="dyn" data-dyn="home-cases">${caseGrid(cases.slice(0, 3))}</div>
    </div>
  </section>

  ${oriosShowcase({ eyebrow: H.orios.eyebrow, title: H.orios.title, lead: H.orios.lead.replace(/<\/?p>/g, ''), features: H.orios.features.map(f => ({ ...f, text: f.text.replace(/<\/?p>/g, '') })), buttons: [{ label: 'Conocer ORIOS', href: '/orios/' }, { label: 'Solicitar una demo', href: `/contacto/?tema=${encodeURIComponent('Demostración de ORIOS')}` }] })}

  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: H.posts.eyebrow, title: H.posts.title, button: H.posts.button })}
      <div class="dyn" data-dyn="home-posts">${postGrid(posts.slice(0, 3))}</div>
    </div>
  </section>

  ${ctaFinal(H.cta)}`;
};

// =========================================================
// SERVICIOS — una plantilla, cuatro páginas
// =========================================================
const SERVICES = {
  'polizas-de-monitoreo-de-condicion': { name: 'Pólizas de monitoreo de condición', data: S_POLIZAS },
  'analisis-avanzado-de-vibracion': { name: 'Análisis avanzado de vibración', data: S_VIBRACION },
  'analisis-de-circuitos-de-motores-electricos': { name: 'Análisis de circuitos de motores eléctricos', data: S_MOTORES },
  'termografia-infrarroja': { name: 'Termografía infrarroja', data: S_TERMO },
};

const servicePage = (slug) => {
  const { name, data: S } = SERVICES[slug];
  const P = S.process;
  const steps = P.steps.length ? `
      <div class="steps${P.steps.length === 4 ? ' steps--4' : ''}">${P.steps.map(s => `
        <div class="vcard step"><span class="vcard__ico vcard__ico--num">${esc(s.n.replace('.', ''))}</span><h3>${rich(s.title)}</h3><div class="txt">${paras([s.text])}</div></div>`).join('')}
      </div>` : '';
  const benefits = P.benefits.length ? `<div class="grid4 benefits">${valueCards(P.benefits)}</div>` : '';
  const T = S.techniques;
  const techniques = T ? `
      <hr class="divider">
      ${shead({ eyebrow: T.eyebrow, title: T.title, lead: T.lead })}
      <div class="techs">${T.items.map(t => `
        <article class="tech">
          <div class="tech__body">
            <h3>${esc(t.name)}</h3>
            <p class="tech__sub">${rich(t.subtitle)}</p>
            <div class="txt">${paras([t.text])}</div>
            <div class="tech__lists">${t.lists.map(l => `<div><h4>${esc(l.title)}</h4><ul class="dots">${l.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
            ${t.how ? `<div class="txt tech__how">${paras([t.how])}</div>` : ''}
          </div>
          <div class="tech__img">${img(t.image, t.name)}</div>
        </article>`).join('')}
      </div>` : '';
  const I = S.industries;
  const industries = I ? `
      <hr class="divider">
      ${shead({ title: I.title, lead: I.lead, button: I.button, size: 'sm' })}
      ${tabsBlock(`ind-${slug.slice(0, 8)}`, I.tabs)}` : '';
  return `
  ${pageHero({ eyebrow: S.hero.eyebrow, title: S.hero.title, crumbs: [{ label: name }] })}
  ${splitSection(S.intro)}
  <section class="sec sec--deep value">
    <div class="container">
      ${shead({ eyebrow: S.value.eyebrow, title: S.value.title, center: true, light: true })}
      <div class="grid4">${valueCards(S.value.cards)}</div>
    </div>
  </section>
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: P.eyebrow, title: P.title, lead: P.lead, button: P.button })}
      ${steps}${benefits}${techniques}${industries}
    </div>
  </section>
  ${S.banner ? `<section class="banner"><h2 class="h-md">${rich(S.banner)}</h2></section>` : ''}
  ${faqSection(S.faq)}
  ${ctaFinal(S.cta)}`;
};

// =========================================================
// PÁGINAS SIN CONTENIDO EN EL ORIGINAL (segunda fase): solo el encabezado.
// Soluciones, Industrias, Nosotros, Orios, Recursos, las 7 industrias y el aviso
// de privacidad se completan después desde Panel → Editar páginas.
// =========================================================
const bannerOnly = (hero, crumbs) => () => pageHero({ ...hero, crumbs });

// Soluciones: el centro de la oferta de MPC
const SOL_VALUE = [
  { icon: 'wave', title: 'Detección temprana', text: 'Identificamos fallas en etapas iniciales, cuando todavía hay margen para planear la intervención.' },
  { icon: 'users', title: 'Analistas certificados', text: 'Cada medición la interpreta un analista certificado por el Vibration Institute, categorías I a IV.' },
  { icon: 'alert', title: 'Prioridades claras', text: 'Cada activo se clasifica en P1, P2 o DL para que tu equipo sepa qué atender primero.' },
  { icon: 'gauge', title: 'Menos paros no programados', text: 'Las intervenciones se planean en ventanas controladas, no como emergencias.' },
  { icon: 'calendar', title: 'Programas a la medida', text: 'Rutas, frecuencias y tecnologías definidas según la criticidad de tus equipos.' },
  { icon: 'shield', title: 'Más de 35 años de criterio', text: 'Experiencia acumulada en plantas acereras, mineras, cementeras, automotrices y de alimentos.' },
];
const SOL_STEPS = [
  { n: '01', title: 'Diagnóstico inicial', text: 'Identificamos tus activos críticos, sus modos de falla y el estado actual de tu programa.' },
  { n: '02', title: 'Programa de monitoreo', text: 'Definimos rutas, frecuencias y la combinación de soluciones que necesita cada equipo.' },
  { n: '03', title: 'Análisis y diagnóstico', text: 'Un analista certificado interpreta cada medición y recomienda la acción adecuada.' },
  { n: '04', title: 'Seguimiento en ORIOS', text: 'Prioridades, reportes e historial de cada equipo disponibles en línea para tu equipo.' },
];
const solucionesPage = () => {
  const SERV = new Set(Object.keys(SERVICES).map(k => `/${k}/`));
  const cards = HOME.solutions.cards.filter(c => SERV.has(c.button?.href));
  return `
  ${pageHero({ ...SOLUCIONES.hero, lead: 'Servicios de mantenimiento predictivo —monitoreo de condición, análisis especializado y una plataforma de seguimiento—: lo que tu planta necesita para anticipar fallas y proteger la continuidad de tu operación.', crumbs: [{ label: 'Soluciones' }] })}

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: 'Nuestras soluciones', title: 'Cuatro soluciones, un mismo objetivo: <em>confiabilidad</em>.', lead: 'Cada solución puede contratarse por separado o integrarse en un programa de monitoreo de condición a la medida de tu planta.' })}
      <div class="sol-grid">${cards.map(c => mediaCard(c, c.button.href)).join('')}</div>
    </div>
  </section>

  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: 'Lo que MPC aporta', title: 'Más que mediciones: <em>decisiones</em> para tu operación.' })}
      <div class="grid3">${SOL_VALUE.map(v => iconCard(v.icon, esc(v.title), esc(v.text))).join('')}</div>
    </div>
  </section>

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: 'Cómo trabajamos', title: 'De la primera medición a la <em>decisión</em>.' })}
      <div class="grid4">${SOL_STEPS.map(st => `<div class="vcard step"><span class="vcard__ico vcard__ico--num">${st.n}</span><h3>${esc(st.title)}</h3><div class="txt"><p>${esc(st.text)}</p></div></div>`).join('')}</div>
    </div>
  </section>

  ${oriosShowcase({ eyebrow: 'Plataforma ORIOS', title: 'Los resultados de cada solución, en <em>una sola pantalla</em>.', lead: ORIOS.pillars.lead, features: ORIOS.pillars.items, buttons: [{ label: 'Conocer ORIOS', href: '/orios/' }, { label: 'Solicitar una demo', href: `/contacto/?tema=${encodeURIComponent('Demostración de ORIOS')}` }] })}

  ${ctaFinal({ pill: 'Soluciones MPC', title: '¿Qué necesitas proteger en <em>tu planta</em>?', text: 'Cuéntanos qué equipos son críticos para tu operación y te proponemos la combinación de soluciones adecuada.', buttons: [{ label: 'Solicitar propuesta', href: '/contacto/' }, { label: 'Ver casos de estudio', href: '/casos-de-estudio/' }] })}`;
};
export const INDUSTRY_PAGES = IND.industries;

// Listado: encabezado + tarjetas de cada industria
const industriasPage = () => `
  ${pageHero({ ...INDUSTRIAS.hero, crumbs: [{ label: 'Industrias' }] })}
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: HOME.industries.eyebrow, title: HOME.industries.title, lead: HOME.industries.lead })}
      <div class="grid3">${INDUSTRY_PAGES.map(i => `
${indCard({ image: i.image, name: i.name, href: `/${i.slug}/` })}`).join('')}
      </div>
    </div>
  </section>
  ${ctaFinal({ pill: 'Industrias', title: 'Diseñemos el monitoreo de condición para <em>tu planta</em>.', text: 'Cada sector tiene activos y riesgos distintos. Un especialista de MPC te ayuda a definir qué equipos monitorear, con qué periodicidad y con qué análisis.', buttons: [{ label: 'Agendar una llamada', href: '/contacto/' }, { label: 'Ver soluciones', href: '/soluciones/' }] })}`;

// Industria: reto → activos críticos → fallas que detectamos → cómo ayuda cada servicio →
// beneficios → casos del sector → preguntas → CTA. Misma estructura para las 7 industrias.
// Adjetivo de cada industria: "Industria minera", "tu operación de alimentos"
const IND_ADJ = { Acerera: 'acerera', Cemento: 'cementera', Cementera: 'cementera', Papelera: 'papelera', Minería: 'minera', Automotriz: 'automotriz', Alimentos: 'de alimentos', Química: 'química' };
const industryPage = (i) => {
  const S = IND.shared;
  const n = i.name.toLowerCase();
  const adj = IND_ADJ[i.name] || n;
  const cases = getCollections().cases.filter(c => (c.sector || '').toLowerCase() === n);
  return `
  ${pageHero({ eyebrow: `Industria ${adj}`, title: i.title, lead: i.lead, crumbs: [{ label: 'Industrias', href: '/industrias/' }, { label: i.name }] })}
  <section class="sec">
    <div class="container split">
      <div>
        ${eyebrow(i.challenge.eyebrow)}
        <h2 class="h-md">${rich(i.challenge.title)}</h2>
        <div class="lead">${paras(i.intro)}</div>
        <div class="btns">${btn({ label: 'Agendar llamada', href: '/contacto/' }, 'primary')}${btn({ label: 'Ver soluciones', href: '#soluciones' }, '', false)}</div>
      </div>
      <div class="split__img">${img(i.image, `Industria ${adj}`)}</div>
    </div>
  </section>

  <section class="sec sec--soft">
    <div class="container ind-assets">
      ${shead({ ...i.assetsHead })}
      <div class="grid3">${i.assets.map(([a, d]) => iconCard(assetIcon(a), esc(a), esc(d || ''))).join('')}</div>
    </div>
  </section>

  <section class="sec sec--deep">
    <div class="container">
      ${shead({ ...i.failuresHead, center: true, light: true })}
      <div class="grid4">${i.failures.map(([ic, t, d]) => `
        <div class="vcard"><span class="vcard__ico">${icon(ic)}</span><h3>${esc(t)}</h3><div class="txt"><p>${esc(d)}</p></div></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="sec" id="soluciones">
    <div class="container">
      ${shead({ ...i.servicesHead, button: { label: 'Ver todas las soluciones', href: '/soluciones/' } })}
      <div class="grid4">${S.services.map(sv => mediaCard({ image: sv.image, title: sv.name, text: i.serviceText[sv.key], button: { label: 'Conocer servicio' } }, sv.href)).join('')}</div>
    </div>
  </section>

  <section class="sec sec--soft">
    <div class="container">
      ${shead({ ...i.benefitsHead, center: true })}
      <div class="grid4">${(i.benefits || S.benefits).map(([ic, t, d]) => `
        <div class="vcard"><span class="vcard__ico">${icon(ic)}</span><h3>${esc(t)}</h3><div class="txt"><p>${esc(d)}</p></div></div>`).join('')}
      </div>
    </div>
  </section>

  <div class="dyn" data-dyn="ind-cases">${cases.length ? `
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: 'Casos de estudio', title: 'La confiabilidad llevada a la <em>práctica</em>.', button: { label: 'Ver todos los casos', href: '/casos-de-estudio/' } })}
      <div class="cards">${cases.slice(0, 3).map(c => caseCard(c)).join('')}</div>
    </div>
  </section>` : ''}</div>

  ${faqSection({ eyebrow: 'Preguntas frecuentes', title: 'Lo que necesitas saber.', tone: cases.length ? 'soft' : 'white', items: i.faq.map(([q, a]) => ({ q, a: `<p>${esc(a)}</p>` })) })}
  ${ctaFinal({ pill: `Industria ${adj}`, title: i.ctaTitle, text: `Un especialista de MPC revisa contigo los equipos críticos de tu operación ${adj} y te propone un programa de monitoreo de condición a la medida.`, buttons: [{ label: 'Agendar evaluación', href: `/contacto/?tema=${encodeURIComponent('Industria ' + n)}` }, { label: 'Ver casos de estudio', href: '/casos-de-estudio/' }] })}`;
};
// NOSOTROS: esencia → 35 años → propuesta de valor → autoridad técnica → misión y visión →
// valores → tecnología → CTA. Contenido de la presentación corporativa y del sitio actual de MPC.
const nosotrosPage = () => {
  const N = NOS;
  const pill = ['Tecnología', 'Criterio', 'Resultado', 'Experiencia'];
  return `
  ${pageHero({ eyebrow: N.hero.eyebrow, title: N.hero.title, lead: N.hero.lead, crumbs: [{ label: 'Nosotros' }] })}

  <section class="sec manifest">
    <div class="container">
      ${eyebrow(N.manifesto.eyebrow, 'eyebrow--center')}
      <blockquote class="manifest__quote">${rich(N.manifesto.quote)}</blockquote>
      <div class="manifest__signal" aria-hidden="true">
        <div class="manifest__panel manifest__panel--alert"><span>Alerta</span><svg viewBox="0 0 300 90" preserveAspectRatio="none" data-wave="p1"><path class="prio__wave" d="M0 45 L300 45"/></svg></div>
        <div class="manifest__arrow"><span>Criterio del analista</span><i></i></div>
        <div class="manifest__panel manifest__panel--diag"><span>Diagnóstico</span><p><b>Falla en rodamiento</b> · pista exterior<br>Severidad zona C · Programar cambio en el próximo paro</p></div>
      </div>
      <p class="manifest__text lead">${esc(N.manifesto.text)}</p>
    </div>
  </section>

  <!-- Trayectoria: una cifra, una frase y tres datos -->
  <section class="sec sec--deep story">
    <div class="container story__grid">
      <div class="story__text">
        ${eyebrow('Trayectoria')}
        <p class="story__num" aria-label="Más de ${N.years.number} años"><small>Más de</small><b><span data-count="${N.years.number}">${N.years.number}</span></b><em>años</em></p>
        <h2 class="story__title">${esc(N.years.label.charAt(0).toUpperCase() + N.years.label.slice(1))}.</h2>
        <dl class="story__facts">${N.years.facts.map(f => `<div><dt>${esc(f.big)}</dt><dd>${esc(f.text)}</dd></div>`).join('')}</dl>
      </div>
      <div class="story__img">${img(N.years.image, 'Especialista de MPC con analizador de vibraciones')}</div>
    </div>
  </section>

  <!-- Propuesta de valor: una secuencia, no cuatro tarjetas sueltas -->
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: N.pillars.eyebrow, title: N.pillars.title, center: true })}
      <ol class="flow">${N.pillars.items.map((p, i) => `
        <li class="flow__i"><span class="flow__n">${String(i + 1).padStart(2, '0')}</span><span class="flow__ico">${icon(p.icon)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: N.expertise.eyebrow, title: N.expertise.title, lead: N.expertise.lead })}
      <div class="grid4 expertise">${N.expertise.items.map(e => `
${iconCard({ vib: 'wave', ter: 'thermo', mot: 'bolt', ult: 'pin' }[e.tone], esc(e.title), esc(e.text), { tag: e.cert })}`).join('')}
      </div>
      <p class="expertise__note"><img class="vi-logo" src="/assets/partners/vibration-institute.png" alt="Vibration Institute" width="360" height="34" loading="lazy">${esc(N.expertise.note)}</p>
    </div>
  </section>

  <!-- Misión y visión: dos declaraciones grandes -->
  <section class="sec purpose2">
    <div class="container">
      ${shead({ eyebrow: 'Propósito', title: 'Lo que nos <em>mueve</em>.', center: true })}
      <div class="purpose2__grid">
        <article class="pstate pstate--mission"><span class="pstate__k">${icon('play')}Misión</span><p>${esc(N.purpose.mission)}</p></article>
        <article class="pstate pstate--vision"><span class="pstate__k">${icon('search')}Visión</span><p>${esc(N.purpose.vision)}</p></article>
      </div>
    </div>
  </section>

  <!-- Valores: lista editorial numerada -->
  <section class="sec sec--soft">
    <div class="container values2">
      <div class="values2__head">${eyebrow(N.values.eyebrow)}<h2 class="h-md">${rich(N.values.title)}</h2><p class="lead">Siete principios que aplicamos en cada medición, cada reporte y cada recomendación.</p></div>
      <ol class="values2__list">${N.values.items.map((v, k) => `<li><span class="values2__n">${String(k + 1).padStart(2, '0')}</span><div><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></div></li>`).join('')}</ol>
    </div>
  </section>

  <section class="sec sec--tight">
    <div class="container partners">
      ${eyebrow(N.partners.eyebrow, 'eyebrow--center')}
      <ul class="partners__logos">${N.partners.items.map(p => `<li>${img(p.logo, p.name, 'partners__img')}</li>`).join('')}</ul>
    </div>
  </section>

  ${ctaFinal(N.cta)}`;
};
// ORIOS: héroe con la plataforma → pilares → recorrido interactivo por pestañas →
// prioridades P1/P2/DL → funciones → aliado en confiabilidad → CTA
const oriosPage = () => {
  const O = ORIOS;
  const T = O.tour;
  return `
  <section class="hero hero--page hero--orios">
    <div class="container hero__inner">
      <div class="hero__text">
        ${eyebrow(O.hero.eyebrow)}
        <h1 class="h-xl">${rich(O.hero.title)}</h1>
        <p class="hero__lead lead">${esc(O.hero.lead)}</p>
        <div class="btns">${btn(O.hero.buttons[0], 'white')}${btn(O.hero.buttons[1], 'ghost', false)}</div>
      </div>
    </div>
    <div class="container orios-stage" data-stage><div class="orios-stage__frame"><div class="tour__bar" aria-hidden="true"><i></i><i></i><i></i><span>orios.mpc.com.mx</span></div>${ORIOS_UI.dashboard()}</div><script>(function(){var st=document.currentScript.parentNode,ui=st.querySelector('.ui');if(!document.documentElement.classList.contains('motion')){st.classList.add('is-in');ui.classList.add('is-live');ui.dataset.seen='1';return}ui.dataset.seen='1';requestAnimationFrame(function(){requestAnimationFrame(function(){st.classList.add('is-in');ui.classList.add('is-live');var t0=performance.now();ui.querySelectorAll('[data-count]').forEach(function(el){var to=parseFloat(el.dataset.count),d=+el.dataset.dec||0;(function step(n){var p=Math.min(1,(n-t0)/900);el.textContent=(to*(1-Math.pow(1-p,3))).toFixed(d);if(p<1)requestAnimationFrame(step)})(t0)})})})})()</script></div>
  </section>

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: O.pillars.eyebrow, title: O.pillars.title, lead: O.pillars.lead })}
      <div class="grid3">${O.pillars.items.map(p => `
        <div class="vcard"><span class="vcard__ico">${icon(p.icon)}</span><h3>${esc(p.title)}</h3><div class="txt"><p>${esc(p.text)}</p></div></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="sec sec--soft" id="recorrido">
    <div class="container">
      ${shead({ eyebrow: T.eyebrow, title: T.title, center: true })}
      <div class="tour" data-tabs>
        <div class="tabs__list tour__list" role="tablist">${T.steps.map((st, n) => `<button class="tabs__btn" type="button" role="tab" id="tour-t${n}" aria-controls="tour-p${n}" aria-selected="${n === 0}">${esc(st.label)}</button>`).join('')}</div>
        ${T.steps.map((st, n) => `
        <div class="tour__panel" role="tabpanel" id="tour-p${n}" aria-labelledby="tour-t${n}"${n ? ' hidden' : ''}>
          <div class="tour__text">
            <p class="tour__step">Paso ${n + 1} de ${T.steps.length}</p>
            <h3>${esc(st.title)}</h3>
            <p class="lead">${esc(st.text)}</p>
            <ul class="dots">${st.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>
          </div>
          <div class="tour__screen"><div class="tour__bar" aria-hidden="true"><i></i><i></i><i></i><span>orios.mpc.com.mx</span></div><div class="tour__img">${ORIOS_UI[st.key] ? ORIOS_UI[st.key]() : img(st.image, st.title)}</div></div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="sec sec--deep">
    <div class="container">
      ${shead({ eyebrow: O.priorities.eyebrow, title: O.priorities.title, lead: O.priorities.lead, center: true, light: true })}
      <div class="grid3 prio">${O.priorities.items.map(p => `
        <article class="prio__card prio__card--${p.tone}">
          <div class="prio__top"><span class="prio__code">${esc(p.code)}</span><span class="prio__status"><i></i>${esc(p.status)}</span></div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.text)}</p>
          <div class="prio__scope" aria-hidden="true">
            <div class="prio__scope-h"><span>Forma de onda</span><b><span data-count="${p.value}" data-dec="1">${p.value.toFixed(1)}</span> mm/s</b></div>
            <svg viewBox="0 0 300 90" preserveAspectRatio="none" data-wave="${p.tone}"><path class="prio__wave" d="M0 45 L300 45"/></svg>
          </div>
          <div class="prio__diag"><span class="prio__chip">${esc(p.diag)}</span><small>${esc(p.detail)}</small></div>
          <div class="prio__zone" aria-label="Severidad">
            <div class="prio__zone-bar"><i style="--z:${p.zone}%"></i></div>
            <div class="prio__zone-l"><span>A</span><span>B</span><span>C</span><span>D</span></div>
          </div>
          <p class="prio__action">${esc(p.action)} →</p>
        </article>`).join('')}
      </div>
      <p class="prio__note">${esc(O.priorities.note)}</p>
    </div>
  </section>

  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: O.features.eyebrow, title: O.features.title })}
      <div class="grid4">${O.features.items.map(f => `
        <div class="vcard"><span class="vcard__ico">${icon(f.icon)}</span><h3>${esc(f.title)}</h3><div class="txt"><p>${esc(f.text)}</p></div></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="sec sec--soft">
    <div class="container split pf-split">
      <div>
        ${eyebrow(O.ally.eyebrow)}
        <h2 class="h-md">${rich(O.ally.title)}</h2>
        <div class="lead">${O.ally.paras.map(t => `<p>${esc(t)}</p>`).join('')}</div>
        <div class="btns">${btn({ label: 'Solicitar una demo', href: '/contacto/' }, 'primary')}</div>
      </div>
      ${pfCurve(O.ally.chart)}
    </div>
  </section>
  ${ctaFinal(O.cta)}`;
};

const cursosPage = () => {
  const K = CURSOS;
  return `
  ${pageHero({ ...K.hero, crumbs: [{ label: 'Cursos' }] })}
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: K.intro.eyebrow, title: K.intro.title, lead: K.intro.lead, button: K.intro.button })}
      <div class="grid4 benefits4">${valueCards(K.intro.benefits)}</div>
      <hr class="divider">
      ${shead({ title: K.levels.title, lead: K.levels.lead, size: 'sm' })}
      <div class="dyn" data-dyn="cursos"><div class="grid3" id="niveles">${(getCollections().courses || []).map(c => { const n = courseEditions(c)[0]; return mediaCard({ image: c.image, title: c.title, text: c.description, button: { label: 'Ver curso' } }, `/cursos/${c.slug}/`).replace('<div class="icard__media">', `<div class="icard__media"><span class="course-next">${n ? esc(n.range) : 'Próximamente'}</span>`); }).join('')}</div></div>
    </div>
  </section>
  <section class="sec sec--deep">
    <div class="container">
      ${shead({ eyebrow: K.audience.eyebrow, title: K.audience.title, center: true, light: true })}
      <div class="audience">${K.audience.items.map(a => `<span class="chip">${svg(a.icon)}${esc(a.title || a.text.replace(/<[^>]+>/g, ''))}</span>`).join('')}</div>
    </div>
  </section>
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: K.skills.eyebrow, title: K.skills.title, lead: K.skills.lead, button: K.skills.button })}
      ${tabsBlock('skills', K.skills.tabs)}
    </div>
  </section>
  ${ctaFinal(K.cta)}`;
};

const WHY_MPC = [
  { icon: 'cap', title: 'Formación certificada', text: 'Capacitación constante conforme a estándares internacionales y certificación del Vibration Institute.' },
  { icon: 'factory', title: 'Proyectos en toda la industria', text: 'Plantas acereras, mineras, cementeras, automotrices, de alimentos y químicas en todo México.' },
  { icon: 'users', title: 'Aprende con expertos', text: 'Trabaja junto a analistas con años de criterio acumulado en diagnóstico de maquinaria.' },
];
// Fila de vacante (lista estilo tabla, cada fila lleva a su página)
// Ventana "Enviar mi CV" (formulario "cv", editable en Panel → Formularios)
const cvDialog = (form) => `
  <dialog class="qmodal" id="enviar-cv" aria-labelledby="enviar-cv-t">
    <div class="qmodal__head">
      <span class="vcard__ico" style="margin:0">${icon('briefcase')}</span>
      <div><p class="qmodal__kicker">Carreras en MPC</p><h2 id="enviar-cv-t">Envíanos tu CV</h2></div>
      <button class="qmodal__x" type="button" data-close-dialog aria-label="Cerrar">×</button>
    </div>
    ${contactForm(form, { type: 'cv', submit: 'Enviar mi CV', attrs: ' data-source="Envío de CV (Carreras)"' })}
  </dialog>`;
const vacRow = (v) => `<a class="vrow" href="/carreras/${esc(v.slug)}/"><span class="vrow__type">${esc(v.type || 'Vacante')}</span><span class="vrow__main"><strong>${esc(v.title)}</strong><small>${[v.location, v.area].filter(Boolean).map(esc).join(' · ')}</small></span><span class="vrow__go" aria-hidden="true">${ARR}</span></a>`;
const carrerasPage = (cvForm) => {
  const { vacancies } = getCollections();
  return `
  ${pageHero({ ...CARRERAS.hero, lead: 'Si eres analista de vibraciones o quieres llegar a serlo, únete a un equipo que convierte datos de condición en decisiones para la industria.', crumbs: [{ label: 'Carreras' }] })}
  <section class="sec">
    <div class="container">
      ${shead({ eyebrow: 'Vacantes', title: 'Únete al equipo de <em>MPC</em>.', button: { label: 'Enviar mi CV', href: '#dlg-enviar-cv' } })}
      <div class="dyn" data-dyn="vacantes">${vacancies.length ? `<div class="vlist">${vacancies.map(vacRow).join('')}</div>` : `
      <div class="dl-empty"><span class="vcard__ico">${icon('briefcase')}</span><h2 class="h-md">Por ahora no tenemos <em>vacantes abiertas</em>.</h2><p>Envíanos tu CV y te contactaremos cuando haya una posición para tu perfil.</p><div class="btns">${btn({ label: 'Enviar mi CV', href: '#dlg-enviar-cv' }, 'primary')}</div></div>`}</div>
    </div>
  </section>
  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: 'Por qué MPC', title: 'Desarrolla tu <em>criterio</em> con nosotros.', center: true })}
      <div class="grid3">${WHY_MPC.map(w => iconCard(w.icon, esc(w.title), esc(w.text))).join('')}</div>
    </div>
  </section>
  ${ctaFinal({ pill: 'Carreras en MPC', title: '¿Listo para desarrollar tu <em>criterio</em>?', text: 'Envíanos tu CV aunque hoy no veas una vacante para tu perfil. Te contactaremos cuando se abra una posición.', buttons: [{ label: 'Enviar mi CV', href: '#dlg-enviar-cv' }, { label: 'Conocer MPC', href: '/nosotros/' }] })}
  ${cvDialog(cvForm)}`;
};

// Página de vacante: misma estructura que artículos y casos (resumen a la izquierda)
export const vacancyPage = (v, site = 'https://mpc.mx', form, cvForm) => {
  const others = getCollections().vacancies.filter(x => x.slug !== v.slug);
  const summary = v.summary || ((String(v.description || '').match(/<p>([\s\S]*?)<\/p>/) || [])[1] || '').replace(/<[^>]+>/g, '');
  const facts = [['pin', 'Ubicación', v.location], ['calendar', 'Tipo', v.type], ['briefcase', 'Área', v.area], ['items', 'Publicada', v.date ? fecha(v.date) : '']].filter(f => f[2]);
  return `
  ${pageHero({ eyebrow: v.area ? `Vacante · ${v.area}` : 'Vacante', title: esc(v.title), lead: summary, crumbs: [{ label: 'Carreras', href: '/carreras/' }, { label: v.title }], small: true })}
  <section class="sec">
    <div class="container read read--case3 read--job">
      <aside class="read__aside read__aside--case">
        <div class="facts2"><p class="aside__t">Resumen de la vacante</p><dl>${facts.map(([ic, k, val]) => `<div><span class="facts2__ico">${icon(ic)}</span><span><dt>${k}</dt><dd>${esc(val)}</dd></span></div>`).join('')}</dl></div>
        <div class="aside-sticky">
          <div class="aside__cta"><p><strong>¿Te interesa?</strong>Postúlate en menos de dos minutos.</p>${btn({ label: 'Postularme', href: '#postular' }, 'primary')}</div>
          ${share(`/carreras/${v.slug}/`, v.title, site)}
        </div>
      </aside>
      <article class="read__main">
        <div class="prose">${v.description || ''}</div>
      </article>
    </div>
  </section>
  <section class="sec apply2" id="postular">
    <div class="container apply2__grid">
      <div class="apply2__intro">
        ${eyebrow('Postulación')}
        <h2 class="h-md">Postúlate a <em>${esc(v.title)}</em>.</h2>
        <p class="lead">Completa tus datos y adjunta tu CV. Revisamos cada postulación con atención.</p>
        <ol class="apply2__steps">
          <li><span>1</span><p><strong>Revisamos tu perfil</strong>Un responsable del área evalúa tu experiencia.</p></li>
          <li><span>2</span><p><strong>Te contactamos</strong>Si tu perfil avanza, agendamos una entrevista.</p></li>
          <li><span>3</span><p><strong>Conoces al equipo</strong>Platicamos sobre el puesto, el proyecto y tu crecimiento.</p></li>
        </ol>
      </div>
      <div class="apply2__card">${contactForm(form, { type: 'postulacion', submit: 'Enviar postulación', attrs: ` data-source="${esc('Vacante: ' + v.title)}"` })}</div>
    </div>
  </section>
  ${others.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: 'Más oportunidades', title: 'Otras <em>vacantes</em>.', button: { label: 'Ver todas', href: '/carreras/' } })}
      <div class="vlist">${others.map(vacRow).join('')}</div>
    </div>
  </section>` : ''}
  ${ctaFinal({ pill: 'Carreras', title: '¿No encuentras tu <em>vacante</em>?', text: 'Envíanos tu CV y te contactaremos cuando haya una posición para tu perfil.', buttons: [{ label: 'Enviar mi CV', href: '#dlg-enviar-cv' }, { label: 'Conocer MPC', href: '/nosotros/' }] })}
  ${cvDialog(cvForm)}`;
};

// Texto de ejemplo por defecto en cada campo (el panel puede cambiarlo por formulario)
const PLACEHOLDER = { name: 'Tu nombre completo', email: 'tu@empresa.com', phone: '81 1234 5678', whatsapp: '81 1234 5678', company: 'Nombre de tu empresa', puesto: 'Ej. Jefe de mantenimiento', cantidad: 'Ej. 4 piezas', ciudad: 'Ej. Monterrey', linkedin: 'https://www.linkedin.com/in/tu-perfil', message: 'Escribe aquí…' };
const AUTOCOMPLETE = { name: 'name', company: 'organization', email: 'email', phone: 'tel', whatsapp: 'tel', ciudad: 'address-level2' };
const CHOICE = ['choice', 'multichoice'];
// Ícono de cada opción según su texto (perfil, industria, necesidad o situación)
const OPT_ICONS = [[/manten/i, 'wrench'], [/confiab|ingenier/i, 'gauge'], [/compra|abasto/i, 'cart'], [/direcci|gerencia|operaci/i, 'factory'], [/acer/i, 'nut'], [/cement/i, 'bricks'], [/papel/i, 'box'], [/miner/i, 'pick'], [/automotri/i, 'car'], [/aliment|bebida/i, 'apple'], [/quím/i, 'flask'], [/póliza|monitoreo de condición/i, 'calendar'], [/avanzad/i, 'search'], [/vibraci/i, 'wave'], [/motor/i, 'bolt'], [/termo/i, 'thermo'], [/instrument|sensor|producto/i, 'cpu'], [/orios|plataforma/i, 'layers'], [/curso|capacita/i, 'cap'], [/falla|síntoma|urgen/i, 'alert'], [/iniciar|empezar/i, 'play'], [/mejorar|optimizar/i, 'trend'], [/compar|explor/i, 'scale']];
const optIcon = (o) => (OPT_ICONS.find(([r]) => r.test(o)) || [0, 'dots'])[1];

export const contactForm = (...a) => `<div class="dyn" data-dyn="form">${contactFormRaw(...a)}</div>`;
const contactFormRaw = (form = {}, { type = 'contacto', preset = {}, submit = 'Enviar mensaje', attrs = '' } = {}) => {
  const fid = type; // prefijo de ids: una página puede tener dos formularios (p. ej. postulación y CV)
  const fields = (Array.isArray(form.fields) ? form.fields : []).filter(f => f.active !== false);
  if (form.active === false || !fields.length) return '<p class="empty">El formulario no está disponible en este momento. Escríbenos a <a href="mailto:contacto@mpc.mx">contacto@mpc.mx</a>.</p>';
  const input = (f) => {
    const req = f.required ? ' required' : '';
    const ac = AUTOCOMPLETE[f.key] ? ` autocomplete="${AUTOCOMPLETE[f.key]}"` : '';
    const ph = f.placeholder || PLACEHOLDER[f.key] || '';
    if (f.type === 'textarea') return `<textarea id="f-${fid}-${f.key}" name="${f.key}" rows="4"${ph ? ` placeholder="${esc(ph)}"` : ''}${req}></textarea>`;
    if (f.type === 'select') return `<select id="f-${fid}-${f.key}" name="${f.key}"${req}><option value="">Selecciona</option>${(f.options || []).map(o => `<option${preset[f.key] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    if (f.type === 'file') return `<label class="drop" for="f-${fid}-${f.key}"><input id="f-${fid}-${f.key}" name="${f.key}" type="file" accept=".pdf,.doc,.docx" data-upload${req}><span class="drop__ico">${icon('download')}</span><span class="drop__t"><strong data-drop-name>Arrastra tu CV o haz clic para elegirlo</strong><small>PDF o Word · máximo 5 MB</small></span></label>`;
    const itype = ['email', 'tel', 'url'].includes(f.type) ? f.type : 'text';
    return `<input id="f-${fid}-${f.key}" name="${f.key}" type="${itype}"${ac}${ph ? ` placeholder="${esc(ph)}"` : ''}${req}>`;
  };
  const plainField = f => `<div class="form__f${f.type === 'textarea' || f.type === 'file' || f.full ? ' form__f--full' : ''}"${f.showIf ? ` data-show-if="${esc(f.showIf.field)}" data-show-value="${esc(f.showIf.equals)}" hidden` : ''}><label for="f-${fid}-${f.key}">${esc(f.label)}${f.required ? ' <span aria-hidden="true">*</span>' : ''}</label>${input(f)}</div>`;
  const asks = fields.filter(f => CHOICE.includes(f.type) && (f.options || []).length);
  const rest = fields.filter(f => !asks.includes(f));
  if (!asks.length) return `<form class="form" data-contact-form data-form-type="${esc(type)}"${attrs} novalidate>
          <input class="form__hp" type="text" name="hp_nx" tabindex="-1" autocomplete="off" aria-hidden="true">
          ${rest.map(plainField).join('')}
          <button class="btn" type="submit">${esc(submit)} ${ARR}</button>
          <p class="form__legal">Al enviar aceptas el <a href="/aviso-de-privacidad/" target="_blank" rel="noopener">aviso de privacidad</a> de MPC.</p>
          <p class="form__msg" role="status" aria-live="polite"></p>
        </form>`;
  // Una pregunta por paso y, al final, los datos de contacto
  const total = asks.length + 1;
  const step = (f, i) => {
    const multi = f.type === 'multichoice';
    return `
          <fieldset class="qstep" data-step data-key="${esc(f.key)}"${multi ? ' data-multi' : ''}>
            <legend class="qstep__q"><span class="qstep__n">${String(i + 1).padStart(2, '0')}</span>${esc(f.label)}</legend>
            ${f.hint || multi ? `<p class="qstep__hint">${esc(f.hint || 'Puedes elegir varias opciones.')}</p>` : ''}
            <div class="choices">${f.options.map(o => `<label class="choice"><input type="${multi ? 'checkbox' : 'radio'}" name="${esc(f.key)}" value="${esc(o)}"${preset[f.key] === o ? ' checked' : ''}><span class="choice__ico">${icon(optIcon(o))}</span><span class="choice__t">${esc(o)}</span><span class="choice__tick" aria-hidden="true">${icon('check')}</span></label>`).join('')}</div>
            <p class="qstep__err" role="alert" hidden>Elige una opción para continuar.</p>
          </fieldset>`;
  };
  return `<form class="form qform" data-contact-form data-steps data-form-type="${esc(type)}"${attrs} novalidate>
          <input class="form__hp" type="text" name="hp_nx" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="qform__top" aria-hidden="true"><p class="qform__count">Paso <b data-step-n>1</b> de ${total}</p><div class="qform__track"><i data-step-bar style="width:${Math.round(100 / total)}%"></i></div></div>
          ${asks.map(step).join('')}
          <fieldset class="qstep" data-step>
            <legend class="qstep__q"><span class="qstep__n">${String(total).padStart(2, '0')}</span>¿A quién le enviamos la propuesta?</legend>
            <div class="qstep__summary" data-step-summary></div>
            <div class="form__grid">${rest.map(plainField).join('')}</div>
          </fieldset>
          <div class="qform__nav">
            <button class="btn btn--soft" type="button" data-step-prev hidden>Atrás</button>
            <button class="btn" type="button" data-step-next>Continuar ${ARR}</button>
            <button class="btn" type="submit" data-step-submit>${esc(submit)} ${ARR}</button>
          </div>
          <p class="form__legal">Al enviar aceptas el <a href="/aviso-de-privacidad/" target="_blank" rel="noopener">aviso de privacidad</a> de MPC.</p>
          <p class="form__msg" role="status" aria-live="polite"></p>
        </form>`;
};

// =========================================================
// CURSO (Categoría I, II, III): ficha, temario, certificación, sede e inscripción
// Contenido de cursos.mpc.mx en src/site/content/cursos-detalle.json
// =========================================================
// Curso desde el panel (Panel → Cursos): texto, temario y fechas. Las fechas pasadas se ocultan solas.
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ymd = (d) => { const [y, m, dd] = String(d || '').slice(0, 10).split('-').map(Number); return y ? { y, m, d: dd } : null; };
const dayLabel = (d) => { const p = ymd(d); return p ? `${p.d} de ${MES[p.m - 1]} de ${p.y}` : ''; };
const rangeLabel = (e) => {
  const a = ymd(e.start), b = ymd(e.end || e.start); if (!a) return '';
  if (a.y === b.y && a.m === b.m) return a.d === b.d ? dayLabel(e.start) : `${a.d} al ${b.d} de ${MES[a.m - 1]} de ${a.y}`;
  return `${a.d} de ${MES[a.m - 1]}${a.y !== b.y ? ' de ' + a.y : ''} al ${b.d} de ${MES[b.m - 1]} de ${b.y}`;
};
const todayYmd = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); // hora del centro de México
export const courseEditions = (c) => (c.closed ? [] : Array.isArray(c.editions) ? c.editions : [])
  .filter(e => e && e.active !== false && e.start && String(e.end || e.start).slice(0, 10) >= todayYmd())
  .sort((x, y) => String(x.start).localeCompare(String(y.start)))
  .map(e => ({ ...e, range: rangeLabel(e), open: !e.deadline || String(e.deadline).slice(0, 10) >= todayYmd(), option: `${c.code || c.title} · ${rangeLabel(e)}${e.city ? ' · ' + e.city : ''}` }));
const courseData = (c) => ({
  ...c,
  skills: lines(c.skills).map((l, i) => { const [t, ...x] = l.split('|'); return { icon: ['wave', 'alert', 'search', 'check'][i % 4], title: t.trim(), text: x.join('|').trim() }; }),
  requirements: (Array.isArray(c.requirements) ? c.requirements : []).filter((r, i) => r && r[0] && r[1] && !(i === 0 && /^caracter/i.test(r[0]))),
  modules: lines(c.syllabus).map(l => { const [t, h, topics] = l.split('|').map(x => (x || '').trim()); return { title: t, hours: +h || 0, topics: topics ? topics.split(';').map(x => x.trim()).filter(Boolean) : [] }; }),
});

const CAT_LADDER = [['I', 1], ['II', 2], ['III', 3], ['IV', 4]];
export const coursePage = (raw, form) => {
  const c = courseData(raw);
  const S = COURSES.shared, V = { ...(S.vi || {}), logo: raw.certLogo || (S.vi || {}).logo };
  const eds = courseEditions(raw), next = eds[0];
  const all = getCollections().courses || [];
  // Franja de datos: un dato corto y su detalle debajo, para que las cinco columnas queden parejas
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const shortRange = (e) => { const a = ymd(e.start), b = ymd(e.end || e.start); if (!a) return ['', '']; if (a.m === b.m && a.y === b.y) return [a.d === b.d ? `${a.d} ${MES3[a.m - 1]}` : `${a.d} al ${b.d} ${MES3[a.m - 1]}`, `${MES[a.m - 1]} de ${a.y}`]; return [`${a.d} ${MES3[a.m - 1]} – ${b.d} ${MES3[b.m - 1]}`, a.y === b.y ? String(a.y) : `${a.y}–${b.y}`]; };
  const split = (t = '') => { const i = String(t).indexOf(','); return i < 0 ? [t, ''] : [t.slice(0, i).trim(), t.slice(i + 1).trim()]; };
  const dl = next && ymd(next.deadline);
  const facts = next
    ? [['calendar', 'Fechas del curso', ...shortRange(next)], ['items', 'Duración', next.duration || '', next.schedule || ''], ['check', 'Examen', ...split(next.exam)], ['pin', 'Sede', next.venue || '', next.city || ''], ['alert', 'Fecha límite', dl ? `${dl.d} de ${MES[dl.m - 1]}` : '', dl ? `${dl.y} · ${next.open ? 'Inscripciones abiertas' : 'Registro cerrado'}` : '', next.open ? '' : 'closed']].filter(f => f[2])
    : [['calendar', 'Próximas fechas', 'Por confirmar', 'Te avisamos cuando haya fecha'], ['items', 'Modalidad', 'Presencial', 'Con examen de certificación']];
  const ladder = CAT_LADDER.map(([n, lvl]) => {
    const target = all.find(x => +x.level === lvl), on = +c.level === lvl;
    const done = lvl < +c.level, inner = `<span class="path2__n">${done ? icon('check') : n}</span><span class="path2__t"><strong>Categoría ${n}</strong><small>${on ? 'Estás aquí' : target ? 'Ver curso →' : 'Próximamente'}</small></span>`;
    return `<li class="path2__i${on ? ' is-on' : ''}${done ? ' is-done' : ''}${!target && !on ? ' is-soon' : ''}">${target && !on ? `<a href="/cursos/${esc(target.slug)}/">${inner}</a>` : `<div>${inner}</div>`}</li>`;
  }).join('');
  // Formulario: el campo "curso" ofrece las fechas disponibles (o el aviso de la próxima)
  const options = eds.length ? eds.map(e => e.option) : [`${c.code || c.title} · Avísame de la próxima fecha`];
  const f2 = form && Array.isArray(form.fields) ? { ...form, fields: form.fields.map(f => f.key === 'curso' ? { ...f, options, label: eds.length ? 'Fecha en la que deseas inscribirte' : 'Curso de interés' } : f) } : form;
  const regTitle = eds.length ? S.register.title : 'Sé el primero en conocer la <em>próxima fecha</em>.';
  const regText = eds.length ? S.register.text : 'Por ahora no hay fechas programadas para este curso. Déjanos tus datos y te avisaremos en cuanto abramos la siguiente convocatoria.';
  return `
  ${pageHero({ eyebrow: `${c.code || 'Curso'}${c.level ? ` · Nivel ${c.level}` : ''} · ISO 18436-2`, title: esc(c.title), lead: c.description, crumbs: [{ label: 'Cursos', href: '/cursos/' }, { label: c.code || c.title }] })}
  <section class="cfacts-wrap" data-chero>
    <div class="container"><div class="cfacts cfacts--course" style="--n:${facts.length}">${facts.map(([ic, k, v, sub, tone]) => `<div class="cfact"><span class="cfact__ico">${icon(ic)}</span><span><small>${k}</small><strong>${esc(v)}</strong>${sub ? `<em class="cfact__sub${tone ? ' cfact__sub--' + tone : ''}">${esc(sub)}</em>` : ''}</span></div>`).join('')}</div></div>
  </section>

  <section class="sec">
    <div class="container course2">
      <div>
        ${eyebrow('Perfil del analista')}
        <h2 class="h-md">Qué podrás hacer al <em>certificarte</em>.</h2>
        <div class="lead"><p>${esc(c.profile || '')}</p></div>
        <div class="btns">${btn({ label: eds.length ? 'Inscribirme' : 'Avísame de la próxima fecha', href: '#registro' }, 'primary')}${c.brochure ? btn({ label: 'Descargar brochure', href: c.brochure }, '', false) : ''}</div>
      </div>
      <div class="course2__media">${img(c.image, c.title)}<span class="course__badge">${esc(c.code || '')}</span>${V.logo ? `<span class="course2__vi"><img src="${esc(V.logo)}" alt="Vibration Institute" width="200" height="19" loading="lazy"></span>` : ''}</div>
    </div>
    ${c.skills.length ? `<div class="container grid3 course2__skills">${c.skills.map(k => iconCard(k.icon, esc(k.title), esc(k.text))).join('')}</div>` : ''}
  </section>

  ${eds.length > 1 ? `
  <section class="sec sec--tight" id="fechas">
    <div class="container">
      ${shead({ eyebrow: 'Próximas fechas', title: 'Elige la fecha que te <em>conviene</em>.' })}
      <div class="vlist">${eds.map(e => `<a class="vrow" href="#registro" data-pick-edition="${esc(e.option)}"><span class="vrow__type">${e.open ? 'Inscripciones abiertas' : 'Registro cerrado'}</span><span class="vrow__main"><strong>${esc(e.range)}</strong><small>${[e.venue, e.city, e.deadline ? 'Fecha límite: ' + dayLabel(e.deadline) : ''].filter(Boolean).map(esc).join(' · ')}</small></span><span class="vrow__go" aria-hidden="true">${ARR}</span></a>`).join('')}</div>
    </div>
  </section>` : ''}

  ${c.requirements.length ? `
  <section class="sec sec--soft">
    <div class="container">
      ${shead({ eyebrow: 'Requisitos', title: 'Lo que necesitas para <em>certificarte</em>.', lead: 'Requisitos del Vibration Institute para presentar el examen de esta categoría.' })}
      <div class="reqs2">${c.requirements.map(([k, v], i) => `<div class="reqs2__i"><span class="reqs2__ico">${icon(['calendar', 'items', 'play', 'book'][i] || 'check')}</span><div><small>${esc(k)}</small><strong>${esc(v)}</strong></div></div>`).join('')}</div>
      ${c.level ? `<div class="path2" aria-label="Ruta de certificación"><div class="path2__head"><p class="aside__t">Tu ruta de certificación</p><p>Cada categoría amplía lo que puedes diagnosticar y las decisiones que puedes respaldar.</p></div><ol class="path2__list">${ladder}</ol></div>` : ''}
    </div>
  </section>` : ''}

  ${c.modules.length ? `
  <section class="sec" id="temario">
    <div class="container">
      ${shead({ eyebrow: 'Temario oficial', title: `Cuerpo de conocimiento <em>${esc(c.code || '')}</em>.`, lead: `Contenido definido por el Vibration Institute conforme a ISO 18436-2${c.trainingHours ? ` · ${c.trainingHours} horas mínimas de capacitación` : ''}. Cada módulo indica sus horas de referencia.` })}
      <div class="syllabus">${c.modules.map((m, i) => m.topics.length > 1 ? `
        <details${i === 0 ? ' open' : ''}>
          <summary><span class="syllabus__n">${String(i + 1).padStart(2, '0')}</span><span class="syllabus__t">${esc(m.title)}</span>${m.hours ? `<span class="syllabus__h">${m.hours} h</span>` : ''}<span class="syllabus__c">${m.topics.length} temas</span></summary>
          <ul>${m.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        </details>` : `
        <div class="syllabus__one"><span class="syllabus__n">${String(i + 1).padStart(2, '0')}</span><span class="syllabus__t">${esc(m.title)}${m.topics[0] ? `<small>${esc(m.topics[0])}</small>` : ''}</span>${m.hours ? `<span class="syllabus__h">${m.hours} h</span>` : ''}</div>`).join('')}</div>
    </div>
  </section>` : ''}

  <section class="sec sec--deep">
    <div class="container vicert">
      <div class="vicert__logo">${V.logo ? `<img src="${esc(V.logo)}" alt="Vibration Institute" width="420" height="40" loading="lazy">` : ''}</div>
      <div>
        ${eyebrow(S.certTitle)}
        <h2 class="h-md">${esc(V.title || 'Certificación')}</h2>
        <div class="lead"><p>${esc(V.text || '')}</p></div>
        ${V.points ? `<ul class="vicert__pts">${V.points.map(p => `<li>${icon('check')}${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>
  </section>

  ${faqSection({ eyebrow: 'Preguntas frecuentes', title: 'Antes de <em>inscribirte</em>.', items: (S.faq || []).map(f => ({ q: f.q, a: `<p>${esc(f.a)}</p>` })) })}

  <section class="sec" id="registro">
    <div class="container contact">
      <div>
        ${eyebrow(eds.length ? S.register.eyebrow : 'Próxima fecha')}
        <h2 class="h-md">${rich(regTitle)}</h2>
        <div class="lead"><p>${esc(regText)}</p></div>
        <ul class="course__perks">${(eds.length ? [...S.register.perks, next.deadline ? `Fecha límite: ${dayLabel(next.deadline)}${next.open ? '' : ' (consulta disponibilidad)'}` : ''] : ['Aviso en cuanto abramos fecha', 'Opciones para grupos empresariales']).filter(Boolean).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        ${next && next.venue ? `<div class="venue"><span class="vcard__ico">${icon('pin')}</span><p><small>Sede</small><strong>${esc(next.venue)}</strong>${esc(next.city || '')}${next.map ? `<a class="link" href="${esc(next.map)}" target="_blank" rel="noopener">Abrir en Google Maps ${ARR}</a>` : ''}</p></div>` : ''}
      </div>
      ${contactForm(f2, { type: 'inscripcion', preset: { curso: options[0] }, submit: eds.length ? 'Inscribirme ahora' : 'Avísame de la próxima fecha' })}
    </div>
  </section>

  <div class="cbar" data-cbar hidden>
    <div class="container cbar__in">
      <span class="cbar__code">${esc(c.code || '')}</span>
      <span class="cbar__t"><strong>${esc(c.title)}</strong><small>${next ? esc(next.range) + (next.deadline && next.open ? ' · Inscripción hasta ' + esc(dayLabel(next.deadline)) : '') : 'Fechas por confirmar'}</small></span>
      ${btn({ label: eds.length ? 'Inscribirme' : 'Avísame', href: '#registro' }, 'lime')}
    </div>
  </div>`;
};

const contactoPage = (form) => `
  ${pageHero({ ...CONTACTO.hero, lead: 'Cotiza tu servicio de mantenimiento predictivo: responde unas preguntas rápidas y un especialista de MPC te contactará con una propuesta para tu operación.', crumbs: [{ label: 'Cotizar' }] })}
  <section class="sec">
    <div class="container quote">
      <aside class="quote__aside">
        ${eyebrow('Cómo funciona')}
        <h2 class="h-md">Una propuesta pensada para <em>tu operación</em>.</h2>
        <ol class="quote__steps">
          <li><span>1</span><p><strong>Nos cuentas tu necesidad</strong>Perfil, industria y lo que quieres resolver.</p></li>
          <li><span>2</span><p><strong>Un analista revisa tu caso</strong>Te contactamos para entender tus equipos críticos.</p></li>
          <li><span>3</span><p><strong>Recibe tu propuesta</strong>Alcance, equipos a monitorear y frecuencia.</p></li>
        </ol>
        <div class="quote__contact">
          <p>¿Prefieres hablar directamente?</p>
          <a href="tel:+528183573488">${icon('phone')}+52 (81) 8357 3488</a>
          <a href="mailto:contacto@mpc.mx">${icon('mail')}contacto@mpc.mx</a>
        </div>
      </aside>
      <div class="quote__card">${contactForm(form, { submit: 'Solicitar propuesta' })}</div>
    </div>
  </section>`;

// Aviso de privacidad integral (LFPDPPP). Cada texto se puede ajustar en Panel → Editar páginas.
const AVISO = [
  ['responsable', 'Quién es responsable de tus datos', `<p><strong>Mantenimiento Predictivo Computarizado (MPC México)</strong>, con domicilio en Blvd. Antonio L. Rodríguez #3000, Monterrey, Nuevo León, México, es responsable del uso y protección de los datos personales que nos compartes en este sitio, por correo, por teléfono o en persona.</p><p>Para cualquier tema relacionado con tus datos personales escríbenos a <a href="mailto:contacto@mpc.mx">contacto@mpc.mx</a> o llámanos al <a href="tel:+528183573488">+52 (81) 8357 3488</a>.</p>`],
  ['datos', 'Qué datos recabamos', `<p>Según el formulario o servicio que uses, podemos recabar:</p><ul><li><strong>Identificación y contacto:</strong> nombre, correo electrónico, teléfono, WhatsApp, ciudad, estado y país.</li><li><strong>Datos laborales y de tu empresa:</strong> empresa, puesto, industria, rol en la planta y la información que nos compartas sobre tus equipos y necesidades.</li><li><strong>Datos para cursos:</strong> los necesarios para inscribirte y registrarte al examen de certificación.</li><li><strong>Datos de candidatos:</strong> tu CV, perfil de LinkedIn, experiencia y área de interés cuando te postulas a una vacante o nos envías tu CV.</li><li><strong>Datos de navegación:</strong> páginas visitadas, tipo de dispositivo y datos técnicos que recaban las cookies y herramientas de analítica del sitio.</li></ul><p>No solicitamos datos personales sensibles. Te pedimos no incluirlos en tu CV ni en los mensajes que nos envíes (por ejemplo, estado de salud, religión u opiniones políticas).</p>`],
  ['finalidades', 'Para qué usamos tus datos', `<p><strong>Finalidades necesarias</strong> para la relación que tienes con nosotros:</p><ul><li>Responder tus solicitudes de información, cotizaciones y llamadas.</li><li>Preparar, enviar y dar seguimiento a cotizaciones y propuestas.</li><li>Prestar los servicios contratados: monitoreo de condición, análisis, reportes y acceso a la plataforma ORIOS.</li><li>Inscribirte a cursos, registrarte al examen de certificación y emitir constancias.</li><li>Enviarte las guías que descargas en el sitio.</li><li>Evaluar tu perfil en procesos de reclutamiento.</li><li>Facturar y cumplir obligaciones legales.</li></ul><p><strong>Finalidades adicionales</strong>, que no son necesarias para la relación:</p><ul><li>Enviarte nuestro boletín con artículos, casos y fechas de cursos.</li><li>Invitarte a eventos y enviarte información comercial de MPC.</li><li>Medir y mejorar el sitio y nuestros servicios.</li></ul><p>Si no quieres que usemos tus datos para las finalidades adicionales, escríbenos a <a href="mailto:contacto@mpc.mx">contacto@mpc.mx</a> en cualquier momento. Negarte no afecta los servicios que contrataste con nosotros.</p>`],
  ['transferencias', 'Con quién compartimos tus datos', `<p>No vendemos ni rentamos tus datos personales. Solo los compartimos en estos casos:</p><ul><li><strong>Vibration Institute:</strong> para registrarte al examen y emitir tu certificación cuando te inscribes a un curso. Es necesario para cumplir lo que solicitaste.</li><li><strong>Proveedores que trabajan para MPC:</strong> alojamiento del sitio, correo electrónico y herramientas de analítica. Los usan solo para prestarnos su servicio y con obligaciones de confidencialidad.</li><li><strong>Autoridades competentes:</strong> cuando una ley o una orden de autoridad lo requiera.</li></ul><p>Las transferencias anteriores no requieren tu consentimiento conforme a la ley. Si en el futuro necesitáramos compartir tus datos para otro fin, te pediremos tu consentimiento antes.</p>`],
  ['arco', 'Tus derechos ARCO', `<p>Tienes derecho a <strong>acceder</strong> a tus datos personales, <strong>rectificarlos</strong> si son inexactos, <strong>cancelarlos</strong> cuando consideres que no se requieren y <strong>oponerte</strong> a su uso para fines específicos. También puedes <strong>revocar</strong> el consentimiento que nos diste.</p><p>Para ejercerlos envía un correo a <a href="mailto:contacto@mpc.mx">contacto@mpc.mx</a> con:</p><ol><li>Tu nombre y un correo para responderte.</li><li>Una identificación oficial, o la de tu representante y el documento que lo acredite.</li><li>La descripción clara de los datos y del derecho que quieres ejercer.</li><li>Cualquier documento que ayude a localizar tus datos.</li></ol><p>Te responderemos en un máximo de <strong>20 días hábiles</strong>. Si tu solicitud procede, la haremos efectiva dentro de los <strong>15 días hábiles</strong> siguientes.</p>`],
  ['limitar', 'Cómo limitar el uso de tus datos', `<ul><li>Para dejar de recibir el boletín, usa el enlace para darte de baja de cualquier correo o escríbenos.</li><li>Para dejar de recibir llamadas o mensajes comerciales, escríbenos a <a href="mailto:contacto@mpc.mx">contacto@mpc.mx</a>.</li><li>También puedes inscribirte en el Registro Público para Evitar Publicidad (REPEP) de la Profeco.</li></ul>`],
  ['cookies', 'Cookies y herramientas de analítica', `<p>Este sitio usa cookies y tecnologías similares para recordar tus preferencias, medir las visitas y saber qué contenido es útil. Según la configuración vigente, pueden incluir Google Analytics, Microsoft Clarity y pixeles de publicidad como el de Meta.</p><p>Estas herramientas recaban datos de navegación como páginas visitadas, tiempo en el sitio, tipo de dispositivo y ubicación aproximada. Puedes desactivar o borrar las cookies desde la configuración de tu navegador; algunas funciones del sitio podrían no funcionar igual.</p>`],
  ['cambios', 'Cambios a este aviso', `<p>Podemos actualizar este aviso por cambios en la ley, en nuestros servicios o en nuestras prácticas. Siempre publicaremos la versión vigente en esta página, con su fecha de actualización.</p><p>Si consideras que tus derechos fueron vulnerados, puedes acudir a la autoridad de protección de datos personales.</p><p class="legal__date">Última actualización: 6 de noviembre de 2026.</p>`],
];
const avisoPage = () => `
  ${pageHero({ eyebrow: 'Legal', title: 'Aviso de <em>privacidad</em>.', lead: 'Cómo recabamos, usamos y protegemos los datos personales que nos compartes, y cómo puedes ejercer tus derechos.', crumbs: [{ label: 'Aviso de privacidad' }], small: true })}
  <section class="sec">
    <div class="container read">
      <aside class="read__aside">
        <nav class="toc" aria-label="En este aviso"><p class="aside__t">En este aviso</p><ol>${AVISO.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>
        <div class="aside__cta"><p><strong>¿Dudas sobre tus datos?</strong>Escríbenos y te respondemos.</p>${btn({ label: 'contacto@mpc.mx', href: 'mailto:contacto@mpc.mx' }, 'primary')}</div>
      </aside>
      <article class="read__main">
        <p class="read__lead">En MPC México cuidamos tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Este aviso te explica, de forma clara, qué datos usamos, para qué y cómo puedes decidir sobre ellos.</p>
        <div class="prose">${AVISO.map(([id, t, body]) => `<h2 id="${id}">${esc(t)}</h2>${body}`).join('')}</div>
      </article>
    </div>
  </section>`;

// =========================================================
// BLOG, CASOS Y PRODUCTOS (listados y fichas)
// =========================================================
// Filtro por categoría (en vivo con main.js; el enlace #categoría queda como respaldo)
const filters = (base, cats, allLabel, allFirst) => {
  const all = `<a href="${base}" data-filter="all" aria-current="true">${esc(allLabel)}</a>`;
  const list = cats.map(c => `<a href="${base}#${catSlug(c)}" data-filter="${catSlug(c)}">${esc(c)}</a>`).join('');
  return `<nav class="filters" aria-label="Categorías" data-filters>${allFirst ? all + list : list + all}</nav>`;
};
const filtered = (items, catOf, card, empty) => items.length
  ? `<div class="cards" data-filter-list>${items.map(x => card(x).replace('<a ', `<a data-cat="${catSlug(catOf(x) || '')}" `)).join('')}</div>`
  : `<p class="empty">${empty}</p>`;

const productosPage = () => {
  const { products } = getCollections();
  return `
  ${pageHero({ ...PRODUCTOS.hero, crumbs: [{ label: 'Productos' }] })}
  <section class="sec">
    <div class="container">
      ${shead({ ...PRODUCTOS.list })}
      <hr class="divider" style="margin-top:0">
      <div class="dyn" data-dyn="productos">${filters('/productos/', [...new Set(products.map(p => p.category).filter(Boolean))], 'Todos', true)}
      ${filtered(products, p => p.category, productCard, 'Pronto agregaremos productos.')}</div>
    </div>
  </section>`;
};

const lines = (t = '') => String(t || '').split('\n').map(l => l.trim()).filter(Boolean);
const specGroups = (rows = []) => {
  const groups = [];
  rows.forEach((r, i) => {
    const [k, v] = [String(r[0] || '').trim(), String(r[1] || '').trim()];
    if (!k) return;
    if (i === 0 && /^caracter/i.test(k) && /^especific|^valor/i.test(v)) return; // encabezado antiguo
    if (!v) groups.push({ title: k, rows: [] });
    else (groups.at(-1) || groups[groups.push({ title: 'Especificaciones', rows: [] }) - 1]).rows.push([k, v]);
  });
  return groups.filter(g => g.rows.length);
};
// Ficha de producto genérica (catálogo industrial, sin carrito). Sirve para sensores, analizadores,
// sistemas en línea, software o accesorios; cada bloque aparece solo si el producto tiene esa información.
// Esqueleto tomado de catálogos industriales (Fluke, SKF, Grainger, Erbessd): galería y datos de compra
// arriba; luego descripción, especificaciones, aplicaciones, qué incluye, documentos, preguntas y relacionados.
const SPEC_ICON = [[/desempe|rendim|medici|canal|entrada|frecuen|análisis|analisis/i, 'gauge'], [/eléctr|electr|bater|energ|alimenta/i, 'bolt'], [/software|comunic|conectiv|datos|memoria|interfaz|pantalla/i, 'cpu'], [/constru|físic|fisic|mecán|mecan|materia|dimens|peso|montaje/i, 'box'], [/ambient|certific|temperat|protecc|norma/i, 'thermo']];
const KIND = {
  sensor: { noun: 'sensor', cta: 'Te ayudamos a elegir el sensor, el montaje y el cableado según el equipo, la velocidad y las condiciones de tu planta.' },
  instrumento: { noun: 'instrumento', cta: 'Te ayudamos a elegir el equipo según tu programa de monitoreo, el número de activos y el nivel de análisis que necesitas.' },
  sistema: { noun: 'sistema', cta: 'Te ayudamos a dimensionar el sistema según tus activos críticos, los puntos de medición y la integración con tu planta.' },
  software: { noun: 'plataforma', cta: 'Te mostramos cómo funciona con datos de una planta real y te ayudamos a elegir la licencia adecuada.' },
  accesorio: { noun: 'accesorio', cta: 'Te confirmamos la compatibilidad con tu sensor o equipo antes de cotizar.' },
  otro: { noun: 'equipo', cta: 'Un especialista de MPC te ayuda a elegir la opción correcta para tu planta.' },
};
const SENSOR_QUESTIONS = ['montaje', 'ambiente', 'cableado'];
const ytId = (u = '') => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
const pairs = (t) => lines(t).map(l => { const i = l.indexOf('|'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });

export const productPage = (p, form) => {
  const kind = KIND[p.kind] || KIND[p.kind === undefined && /aceler|sensor/i.test(p.category || '') ? 'sensor' : 'otro'];
  const isSensor = p.kind ? p.kind === 'sensor' : /aceler|sensor/i.test(p.category || '');
  const hl = lines(p.highlights).map(l => l.split('|').map(x => x.trim()));
  const groups = specGroups(p.specs);
  const apps = lines(p.applications), feats = lines(p.features), incl = lines(p.includes), faq = pairs(p.faq).filter(([q, a]) => q && a);
  const pics = [p.image ? { image: p.image, caption: p.name } : null, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(x => x && x.image);
  const docs = [
    p.datasheet && ['Ficha técnica', p.datasheet, 'PDF'],
    p.manual && ['Manual', p.manual, 'PDF'],
    ...(Array.isArray(p.docs) ? p.docs : []).filter(r => r && r[0] && r[1]).map(r => [r[0], r[1], /\.pdf($|\?)/i.test(r[1]) ? 'PDF' : 'Enlace']),
  ].filter(Boolean);
  const vid = ytId(p.video);
  const all = getCollections().products || [];
  // Recomendados: los elegidos en el panel; si no hay, los de la misma categoría y luego el resto del catálogo
  const picked = Array.isArray(p.related) && p.related.length;
  const others = all.filter(x => x.slug && x.slug !== p.slug);
  const rel = [...new Set([...(picked ? p.related.map(s => others.find(x => x.slug === s)) : []), ...others.filter(x => x.category && x.category === p.category), ...others])].filter(Boolean).slice(0, 4);
  const quote = `/contacto/?producto=${encodeURIComponent(p.name)}`;
  // Cotización: las preguntas de instalación (montaje, cableado, condiciones) solo aplican a sensores
  const qForm = isSensor ? form : { ...form, fields: (form?.fields || []).filter(f => !SENSOR_QUESTIONS.includes(f.key)) };
  const intro = p.excerpt || '';
  const nav = [
    (p.body || feats.length) && ['descripcion', 'Descripción'],
    groups.length && ['especificaciones', 'Especificaciones'],
    (apps.length || vid) && ['aplicaciones', 'Aplicaciones'],
    incl.length && ['incluye', 'Qué incluye'],
    docs.length && ['documentos', 'Documentos'],
    faq.length && ['preguntas', 'Preguntas'],
  ].filter(Boolean);
  return `
  ${pageHero({ eyebrow: p.category || 'Productos', title: esc(p.name), crumbs: [{ label: 'Productos', href: '/productos/' }, ...(p.category ? [{ label: p.category, href: `/productos/#${catSlug(p.category)}` }] : []), { label: p.name }], small: true })}
  <section class="sec product-sec">
    <div class="container">
      <div class="product product--v2">
        <div class="pgal" data-pgal>
          <div class="pgal__main">${pics[0] ? `<img src="${esc(pics[0].image)}" alt="${esc(pics[0].caption || p.name)}" data-pgal-main>` : `<span class="pgal__ph">${icon('box')}</span>`}</div>
          ${pics.length > 1 ? `<div class="pgal__thumbs">${pics.map((g, i) => `<button type="button" class="${i ? '' : 'is-on'}" data-pgal-src="${esc(g.image)}" data-pgal-alt="${esc(g.caption || p.name)}" aria-label="Ver imagen ${i + 1}"><img src="${esc(g.image)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        </div>
        <div class="pbuy">
          <div class="product__tags">${[p.category, p.brand].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</div>
          <h2 class="pbuy__name">${esc(p.name)}</h2>
          ${p.model || p.brand ? `<p class="pbuy__model">${[p.brand && `Fabricante: <b>${esc(p.brand)}</b>`, p.model && `Modelo: <b>${esc(p.model)}</b>`].filter(Boolean).join('<span>·</span>')}</p>` : ''}
          ${intro ? `<p class="pbuy__lead">${esc(intro)}</p>` : ''}
          ${feats.length ? `<ul class="pbuy__feats">${feats.slice(0, 4).map(f => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>` : ''}
          <div class="pbuy__box">
            ${p.availability ? `<p class="pbuy__avail"><i></i>${esc(p.availability)}</p>` : ''}
            <div class="btns">
              <button class="btn btn--primary" type="button" data-open-dialog="cotizar">Cotizar este producto ${ARR}</button>
              ${p.datasheet ? btn({ label: 'Ficha técnica', href: p.datasheet }, 'sheet', false) : btn({ label: 'Solicitar ficha técnica', href: `/contacto/?producto=${encodeURIComponent(p.name + ' (ficha técnica)')}` }, 'sheet', false)}
            </div>
            <a class="link product__talk" href="${esc(quote)}">¿Tienes dudas? Habla con un especialista ${ARR}</a>
          </div>
        </div>
      </div>
      ${hl.length || nav.length > 1 ? `
      <div class="pglance">
        ${hl.length ? `<div class="pglance__data">
          <p class="pglance__t">${icon('gauge')}Datos clave</p>
          <dl class="pglance__grid">${hl.map(([v, l]) => `<div>${l ? `<dt>${esc(l)}</dt>` : ''}<dd>${esc(v)}</dd></div>`).join('')}</dl>
        </div>` : ''}
        ${nav.length > 1 ? `<nav class="pjump" aria-label="Contenido de la ficha"><p class="pglance__t">En esta ficha</p><ol>${nav.map(([id, l], i) => `<li><a href="#${id}"><small>${String(i + 1).padStart(2, '0')}</small>${l}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a></li>`).join('')}</ol></nav>` : ''}
      </div>` : ''}
    </div>
  </section>
  ${p.body || feats.length ? `
  <section class="sec" id="descripcion">
    <div class="container pdesc">
      <div>${eyebrow('Descripción')}<h2 class="h-md">Conoce el <em>${esc(kind.noun)}</em>.</h2>${p.body ? `<div class="prose pdesc__body">${p.body}</div>` : ''}</div>
      ${feats.length ? `<div class="pdesc__aside"><p class="aside__t">Beneficios</p><ul class="pfeats">${feats.map(f => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul></div>` : ''}
    </div>
  </section>` : ''}
  ${groups.length ? `
  <section class="sec sec--soft" id="especificaciones">
    <div class="container">
      ${shead({ eyebrow: 'Especificaciones', title: 'Ficha técnica <em>completa</em>.', button: p.datasheet ? { label: 'Descargar ficha técnica', href: p.datasheet } : undefined })}
      <div class="specs2">${groups.map(g => `
        <div class="specs2__card">
          <h3><span class="vcard__ico">${icon((SPEC_ICON.find(([r]) => r.test(g.title)) || [0, 'check'])[1])}</span>${esc(g.title)}</h3>
          <dl>${g.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </div>`).join('')}</div>
    </div>
  </section>` : ''}
  ${apps.length || vid ? `
  <section class="sec sec--deep papps-sec" id="aplicaciones">
    <div class="container">
      ${shead({ eyebrow: 'Aplicaciones', title: `¿Dónde se <em>utiliza</em>?`, center: true, light: true })}
      ${apps.length ? `<ul class="audience papps-list">${apps.map(a => `<li class="chip">${icon(assetIcon(a))}${esc(a)}</li>`).join('')}</ul>` : ''}
      ${vid ? `<div class="pvideo"><iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="Video: ${esc(p.name)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ''}
    </div>
  </section>` : ''}
  ${incl.length || docs.length ? `
  <section class="sec sec--soft">
    <div class="container pkit">
      ${incl.length ? `<div id="incluye">${eyebrow('En la caja')}<h2 class="h-md">Qué <em>incluye</em>.</h2><ul class="pkit__list">${incl.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div>` : ''}
      ${docs.length ? `<div id="documentos">${eyebrow('Documentos')}<h2 class="h-md">Descargas y <em>recursos</em>.</h2><ul class="pdocs">${docs.map(([l, u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><span class="pdocs__ic">${icon('download')}</span><span><b>${esc(l)}</b><small>${t}</small></span>${ARR}</a></li>`).join('')}</ul></div>` : ''}
    </div>
  </section>` : ''}
  ${faq.length ? `<div id="preguntas">${faqSection({ eyebrow: 'Preguntas frecuentes', title: `Lo que necesitas saber del <em>${esc(kind.noun)}</em>.`, tone: incl.length || docs.length ? 'white' : 'soft', items: faq.map(([q, a]) => ({ q, a: `<p>${esc(a)}</p>` })) })}</div>` : ''}
  <section class="sec prel">
    <div class="container">
      ${shead({ eyebrow: picked ? 'Accesorios y relacionados' : 'Recomendados', title: rel.length ? 'También te puede <em>interesar</em>.' : 'Sigue <em>explorando</em>.', lead: rel.length ? '' : kind.cta, button: { label: 'Ver todos los productos', href: '/productos/' } })}
      ${rel.length ? `<div class="cards rgrid">${rel.map(productCard).join('')}</div>` : `<div class="pnext">${[
        ['box', 'Catálogo de productos', 'Sensores, analizadores y accesorios', '/productos/'],
        ['gauge', 'Monitoreo con ORIOS', 'Tus equipos vigilados en línea', '/orios/'],
        ['users', 'Habla con un especialista', 'Te ayudamos a elegir', quote],
      ].map(([ic, t, d, h]) => `<a class="pnext__i" href="${esc(h)}"><span class="pnext__ic">${icon(ic)}</span><span><b>${t}</b><small>${d}</small></span>${ARR}</a>`).join('')}</div>`}
    </div>
  </section>
  <dialog class="qmodal" id="cotizar" aria-labelledby="cotizar-t">
    <div class="qmodal__head">
      ${p.image ? `<img src="${esc(p.image)}" alt="" width="64" height="64">` : ''}
      <div><p class="qmodal__kicker">Cotizar producto</p><h2 id="cotizar-t">${esc(p.name)}</h2></div>
      <button class="qmodal__x" type="button" data-close-dialog aria-label="Cerrar">×</button>
    </div>
    ${contactForm(qForm, { type: 'cotizacion-producto', submit: 'Solicitar cotización', attrs: ` data-source="${esc('Producto: ' + p.name + (p.model ? ' (' + p.model + ')' : ''))}"` })}
  </dialog>`;
};

// =========================================================
// RUTAS — key = identificador de textos, imágenes y SEO en el panel
// =========================================================
export const STATIC_PAGES = {
  '/': { key: 'home', title: 'Inicio', render: homePage },
  '/soluciones/': { key: 'soluciones', title: 'Soluciones', render: solucionesPage },
  ...Object.fromEntries(Object.entries(SERVICES).map(([slug, s]) => [`/${slug}/`, { key: slug, title: s.name, render: () => servicePage(slug) }])),
  '/industrias/': { key: 'industrias', title: 'Industrias', render: industriasPage },
  ...Object.fromEntries(INDUSTRY_PAGES.map(i => [`/${i.slug}/`, { key: i.slug, title: `Industria ${i.name.toLowerCase()}`, render: () => industryPage(i) }])),
  '/productos/': { key: 'productos', title: 'Productos', render: productosPage },
  '/orios/': { key: 'orios', title: 'Orios', render: oriosPage },
  '/cursos/': { key: 'cursos', title: 'Cursos', render: cursosPage },
  '/nosotros/': { key: 'nosotros', title: 'Nosotros', render: nosotrosPage },
  '/recursos/': { key: 'recursos', title: 'Recursos', render: recursosPage },
  '/blog/': { key: 'blog', title: 'Blog', render: blogPage },
  '/descargables/': { key: 'descargables', title: 'Descargables', render: descargablesPage },
  '/casos-de-estudio/': { key: 'casos-de-estudio', title: 'Casos de estudio', render: casosPage },
  '/carreras/': { key: 'carreras', title: 'Carreras', render: ({ forms }) => carrerasPage(forms?.cv) },
  '/contacto/': { key: 'contacto', title: 'Cotizar', render: ({ form }) => contactoPage(form) },
  '/aviso-de-privacidad/': { key: 'aviso-de-privacidad', title: 'Aviso de privacidad', render: avisoPage },
};
