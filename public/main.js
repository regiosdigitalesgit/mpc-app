/* MPC México — menú, mega menús, pestañas, filtros y formulario */

// ---------- Header de cristal: se vuelve sólido al bajar ----------
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  // Liquid Glass no tiene color propio: el texto pasa a oscuro sobre contenido claro y a claro
  // sobre contenido oscuro (azul, secciones profundas, CTA), según lo que hay debajo de la cápsula.
  const DARK = '.hero, .e404, .sec--deep, .sec--blue, .cta-box, .banner, .indcard, .photo';
  const nav = siteHeader.querySelector('.nav');
  const sample = () => {
    const r = nav.getBoundingClientRect();
    const y = r.top + r.height / 2;
    let dark = 0, n = 0, media = 0;
    for (const x of [r.left + 40, r.left + r.width / 2, r.right - 40]) {
      const under = document.elementsFromPoint(x, y).find(el => !siteHeader.contains(el));
      if (!under) continue; n++;
      if (under.closest(DARK)) dark++;
      if (under.closest('.indcard, .photo, .icard__media, .pcard__media, .split__img, .orios__img, .tech__img')) media++;
    }
    siteHeader.classList.toggle('on-light', n > 0 && dark < n / 2);
    siteHeader.classList.toggle('on-media', media > 0);
  };
  let ticking = false;
  const onScroll = () => {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    if (!ticking) { ticking = true; requestAnimationFrame(() => { sample(); ticking = false; }); }
  };
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ---------- Movimiento: título del hero palabra por palabra + apariciones al hacer scroll ----------
// Solo si <html> tiene .motion (sin "reducir movimiento"). Se divide en el navegador, nunca en la
// plantilla, para que el editor de páginas y el SEO reciban el texto intacto.
if (document.documentElement.classList.contains('motion')) {
  const splitWords = (el) => {
    let i = 0
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment()
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return
            if (/^\s+$/.test(part)) { frag.append(part); return }
            const w = document.createElement('span'); w.className = 'w'
            const inner = document.createElement('span'); inner.className = 'w__i'; inner.style.setProperty('--i', i++); inner.textContent = part
            w.append(inner); frag.append(w)
          })
          child.replaceWith(frag)
        } else if (child.nodeType === 1) walk(child)
      }
    }
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim())
    walk(el)
    el.querySelectorAll('.w').forEach(w => w.setAttribute('aria-hidden', 'true'))
    el.classList.add('is-split')
  }
  const heroTitle = document.querySelector('.hero h1')
  if (heroTitle) { splitWords(heroTitle); requestAnimationFrame(() => requestAnimationFrame(() => heroTitle.classList.add('is-in'))) }

  // Apariciones: encabezados de sección y elementos de cada rejilla, escalonados.
  // Lo que ya está en pantalla al cargar no se oculta (sin parpadeo).
  const targets = []
  document.querySelectorAll('main .shead, main .split > *, main .orios > *, main .criterio > *, main .cta-box, main .product > *, main .specs, main .contact > *, main .orios-shot').forEach(el => targets.push([el, 0]))
  document.querySelectorAll('main .grid3, main .grid4, main .cards, main .stats, main .steps, main .feats, main .techs, main .faq, main .jobs').forEach(g => [...g.children].forEach((el, n) => targets.push([el, n % 4])))
  const fold = window.innerHeight
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
  for (const [el, d] of targets) {
    if (el.getBoundingClientRect().top < fold) continue
    el.setAttribute('data-reveal', ''); el.style.setProperty('--d', d); io.observe(el)
  }
}

// ---------- Parallax sutil de la onda del isotipo ----------
// --wy va de -1 (sección abajo de la pantalla) a 1 (arriba); el CSS lo convierte en pocos px.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const waves = [...document.querySelectorAll('.sec--deep, .sec--blue, .banner, .cta-box')]
  let raf = 0
  const update = () => {
    raf = 0
    const vh = innerHeight
    for (const el of waves) {
      const r = el.getBoundingClientRect()
      if (r.bottom < -200 || r.top > vh + 200) continue
      const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)))
      el.style.setProperty('--wy', p.toFixed(3))
    }
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update) }, { passive: true })
  addEventListener('resize', update, { passive: true })
  update()
}

// ---------- ORIOS: pantallas vivas ----------
// Al entrar en pantalla (o al cambiar de pestaña del recorrido): cuenta los números, dibuja
// la dona, barras y tendencia (CSS con .is-live) y mueve el espectro de vibración en vivo.
{
  const uis = [...document.querySelectorAll('.ui')]
  const still = !document.documentElement.classList.contains('motion')
  const ease = (t) => 1 - Math.pow(1 - t, 3)
  const count = (ui) => ui.querySelectorAll('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0
    if (still) { el.textContent = to.toFixed(dec); return }
    const t0 = performance.now(), dur = 1400
    const step = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = (to * ease(p)).toFixed(dec); if (p < 1) requestAnimationFrame(step) }
    el.textContent = (0).toFixed(dec); requestAnimationFrame(step)
  })
  // Espectro: picos en 1X, 2X, BPFO (falla de rodamiento, crece) y 3X sobre un piso de ruido
  const spectra = new Map()
  const PEAKS = [[0.18, 48, 0.012], [0.34, 22, 0.01], [0.52, 58, 0.008], [0.66, 14, 0.01], [0.82, 9, 0.012]]
  const drawSpectrum = (svg, t) => {
    const W = 300, H = 80, n = 150
    let d = ''
    for (let i = 0; i <= n; i++) {
      const x = i / n
      let y = 2 + 2.2 * Math.abs(Math.sin(i * 1.7 + t * 3.1) * Math.cos(i * 0.6 - t * 1.3))
      for (const [px, amp, w] of PEAKS) { const a = amp * (1 + 0.12 * Math.sin(t * 2.4 + px * 20)); y += a * Math.exp(-((x - px) ** 2) / (2 * w * w)) }
      d += (i ? ' L' : 'M') + (x * W).toFixed(1) + ' ' + (H - Math.min(y, H - 2)).toFixed(1)
    }
    svg.querySelector('.ui-spectrum__line').setAttribute('d', d)
    svg.querySelector('.ui-spectrum__fill').setAttribute('d', d + ' L' + W + ' ' + H + ' L0 ' + H + ' Z')
  }
  const loop = (now) => {
    for (const [svg, st] of spectra) if (st.on) drawSpectrum(svg, now / 1000)
    if ([...spectra.values()].some(s => s.on)) requestAnimationFrame(loop)
  }
  const start = (ui) => {
    ui.classList.remove('is-live'); void ui.offsetWidth; ui.classList.add('is-live')
    count(ui)
    ui.querySelectorAll('[data-spectrum]').forEach(svg => {
      if (still) { drawSpectrum(svg, 0); return }
      const was = [...spectra.values()].some(s => s.on)
      spectra.set(svg, { on: true }); if (!was) requestAnimationFrame(loop)
    })
  }
  const stop = (ui) => ui.querySelectorAll('[data-spectrum]').forEach(svg => { const st = spectra.get(svg); if (st) st.on = false })
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!e.target.dataset.seen) { e.target.dataset.seen = '1'; start(e.target) } else e.target.querySelectorAll('[data-spectrum]').forEach(svg => start.call(null, e.target)) }
    else stop(e.target)
  }), { threshold: 0.25 })
  uis.forEach(ui => { ui.querySelectorAll('[data-spectrum]').forEach(svg => drawSpectrum(svg, 0)); io.observe(ui) })
  // Recorrido: cada cambio de pestaña reproduce la pantalla
  document.querySelectorAll('.tour [role="tab"]').forEach(tab => tab.addEventListener('click', () => {
    const ui = document.getElementById(tab.getAttribute('aria-controls'))?.querySelector('.ui')
    if (ui) requestAnimationFrame(() => { ui.dataset.seen = '1'; start(ui) })
  }))
  // Escena del héroe
  // La escena del héroe la activa un script en línea (sin esperar a main.js)
}

// ---------- Señales de prioridad y curva P-F (ORIOS) ----------
// Cada tarjeta dibuja una forma de onda distinta: DL estable, P2 desbalance (1X alto y
// modulado), P1 rodamiento dañado (impactos periódicos que resuenan). Solo mientras se ve.
{
  const still = !document.documentElement.classList.contains('motion')
  const W = 300, H = 90, M = H / 2, N = 160
  const wave = {
    dl: (x, t) => 7 * Math.sin(x * 26 + t * 5) + 1.5 * Math.sin(x * 83 - t * 9),
    p2: (x, t) => (22 + 5 * Math.sin(t * 1.3)) * Math.sin(x * 26 + t * 5) + 3 * Math.sin(x * 52 + t * 3),
    p1: (x, t) => {
      let y = 9 * Math.sin(x * 26 + t * 5)
      const ph = (x * 6 + t * 1.4) % 1
      y += 34 * Math.exp(-ph * 14) * Math.sin(ph * 90)
      return y + 3 * Math.sin(x * 140 + t * 20)
    },
  }
  const draw = (svg, t) => {
    const f = wave[svg.dataset.wave]; if (!f) return
    let d = ''
    for (let i = 0; i <= N; i++) { const x = i / N; d += (i ? ' L' : 'M') + (x * W).toFixed(1) + ' ' + Math.max(2, Math.min(H - 2, M - f(x, t))).toFixed(1) }
    svg.querySelector('path').setAttribute('d', d)
  }
  const waves = [...document.querySelectorAll('[data-wave]')]
  const visible = new Set()
  let running = false
  const loop = (now) => { if (!visible.size) { running = false; return } visible.forEach(s => draw(s, now / 1000)); requestAnimationFrame(loop) }
  waves.forEach(s => draw(s, 0.6))
  const run = (el) => {
    el.classList.add('is-live')
    el.querySelectorAll('[data-count]').forEach(n => {
      const to = parseFloat(n.dataset.count), dec = +n.dataset.dec || 0
      if (still) return
      const t0 = performance.now()
      const step = (now) => { const p = Math.min(1, (now - t0) / 1400); n.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step) }
      requestAnimationFrame(step)
    })
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target
    if (e.isIntersecting && !el.classList.contains('is-live')) run(el)
    el.querySelectorAll('[data-wave]').forEach(s => { if (e.isIntersecting && !still) visible.add(s); else visible.delete(s) })
    if (visible.size && !running) { running = true; requestAnimationFrame(loop) }
  }), { threshold: 0.2 })
  document.querySelectorAll('.prio__card, .pf, .manifest__signal, .years').forEach(el => io.observe(el))
}

// ---------- Mega menús (escritorio): hover con retardo + clic/teclado ----------
const items = document.querySelectorAll('.nav__item.has-mega');
const placeMega = (item) => {
  const mega = item.querySelector(':scope > .mega'); const nav = item.closest('.nav');
  if (!mega || !nav) return;
  const n = nav.getBoundingClientRect(), t = item.getBoundingClientRect();
  const w = mega.offsetWidth;
  const left = Math.max(0, Math.min(t.left - n.left - 24, n.width - w));
  mega.style.left = left + 'px';
};
const setOpen = (item, open) => {
  if (open) placeMega(item);
  item.classList.toggle('is-open', open);
  item.querySelector(':scope > .nav__link').setAttribute('aria-expanded', String(open));
};
const closeAll = (except) => items.forEach(i => i !== except && setOpen(i, false));
const canHover = window.matchMedia('(hover: hover)').matches;
items.forEach(item => {
  const trigger = item.querySelector(':scope > .nav__link');
  let t;
  if (canHover) {
    item.addEventListener('mouseenter', () => { clearTimeout(t); closeAll(item); setOpen(item, true); });
    item.addEventListener('mouseleave', () => { t = setTimeout(() => setOpen(item, false), 160); });
  }
  trigger.addEventListener('click', () => { const open = !item.classList.contains('is-open'); closeAll(item); setOpen(item, open); });
});
document.addEventListener('click', e => { if (!e.target.closest('.nav__item.has-mega')) closeAll(); });

// ---------- Menú móvil ----------
const toggle = document.querySelector('.nav__toggle');
const mobile = document.getElementById('mobile-menu');
const closeMobile = () => {
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menú');
  mobile.hidden = true;
};
if (toggle && mobile) {
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') return closeMobile();
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    mobile.hidden = false;
  });
  mobile.addEventListener('click', e => { if (e.target.matches('a')) closeMobile(); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); closeMobile(); } });

// ---------- Pestañas ----------
document.querySelectorAll('[data-tabs]').forEach(box => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const show = (tab) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n); n.focus();
    });
  });
});

// ---------- Filtro de productos por categoría ----------
const filters = document.querySelectorAll('[data-filters] [data-filter]');
const cards = document.querySelectorAll('[data-filter-list] [data-cat]');
if (filters.length && cards.length) {
  const apply = (f) => {
    cards.forEach(c => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
    filters.forEach(a => a.setAttribute('aria-current', String(a.dataset.filter === f)));
  };
  filters.forEach(a => a.addEventListener('click', e => { e.preventDefault(); apply(a.dataset.filter); history.replaceState(null, '', a.dataset.filter === 'all' ? '/productos/' : '#' + a.dataset.filter); }));
  if (location.hash) apply(location.hash.slice(1));
}

// ---------- Formulario de contacto ----------
// Los campos los define el panel (Formularios); se envía a /api/contact,
// que guarda el mensaje en la bandeja (CRM) y notifica por correo.
document.querySelectorAll('[data-contact-form]').forEach(form => {
  const status = form.querySelector('.form__msg');
  const button = form.querySelector('button[type="submit"]');
  const label = button.innerHTML;
  // Origen desde otra página: /contacto/?producto=… o ?vacante=…
  const q = new URLSearchParams(location.search);
  const ctx = q.get('producto') ? `Producto: ${q.get('producto')}` : q.get('vacante') ? `Vacante: ${q.get('vacante')}` : q.get('tema') ? `Tema: ${q.get('tema')}` : '';
  const msg = form.querySelector('[name="message"]');
  if (ctx && msg && !msg.value) msg.value = ctx + '\n';
  if (form.hasAttribute('data-steps')) initSteps(form, q);
  // Campos condicionales (p. ej. Estado solo si País = México)
  const conds = [...form.querySelectorAll('[data-show-if]')]
  const sync = () => conds.forEach(w => { const src = form.querySelector('[name="' + w.dataset.showIf + '"]'); const on = !!src && src.value === w.dataset.showValue; w.hidden = !on; w.querySelectorAll('input,select,textarea').forEach(i => { i.disabled = !on }) })
  form.addEventListener('change', sync); sync()
  // Zona para soltar el CV: muestra el nombre del archivo elegido
  form.querySelectorAll('.drop').forEach(z => {
    const inp = z.querySelector('input[type=file]'), name = z.querySelector('[data-drop-name]'), def = name.textContent
    const show = () => { const f = inp.files && inp.files[0]; name.textContent = f ? f.name : def; z.classList.toggle('has-file', !!f) }
    inp.addEventListener('change', show)
    ;['dragenter', 'dragover'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add('is-over') }))
    ;['dragleave', 'drop'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.remove('is-over') }))
    z.addEventListener('drop', e => { if (e.dataTransfer.files.length) { inp.files = e.dataTransfer.files; show() } })
    form.addEventListener('steps:reset', show)
  })
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let firstBad = null;
    form.querySelectorAll('[required]').forEach(f => {
      if (f.closest('[hidden]')) return;
      const bad = (f.type === 'file' ? !(f.files && f.files.length) : !f.value.trim()) || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = f;
    });
    status.className = 'form__msg';
    if (firstBad) {
      status.textContent = 'Revisa los campos marcados con * para continuar.';
      status.classList.add('err');
      firstBad.focus();
      return;
    }
    const fd = new FormData(form), data = {};
    for (const k of new Set(fd.keys())) { if (form.querySelector('[name="' + k + '"][type=file]')) continue; data[k] = fd.getAll(k).filter(v => typeof v === 'string' && v).join(', '); }
    // CV adjunto: se sube primero y se envía su enlace privado
    for (const fi of form.querySelectorAll('input[type=file][data-upload]')) {
      const file = fi.files && fi.files[0]; if (!file) continue
      button.disabled = true; button.textContent = 'Subiendo CV…'
      const up = new FormData(); up.append('file', file)
      const r = await fetch('/api/contact/upload', { method: 'POST', body: up }).then(x => x.json()).catch(() => ({ error: 'No se pudo subir el archivo' }))
      if (!r.path) { status.textContent = r.error || 'No se pudo subir el archivo'; status.classList.add('err'); button.disabled = false; button.innerHTML = label; return }
      data[fi.name] = r.path
    }
    data.formType = form.dataset.formType || 'contacto';
    if (ctx) data.source = ctx;
    if (form.dataset.source) data.source = form.dataset.source;
    data.page = location.pathname;
    button.disabled = true;
    button.textContent = 'Enviando…';
    status.textContent = '';
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'No se pudo enviar');
      status.textContent = out.successMessage || 'Gracias, recibimos tu mensaje. Te contactaremos en breve.';
      status.classList.add('ok');
      // Conversión para Analytics, Ads, Meta, TikTok y Clarity (Panel → Integraciones)
      window.mpcTrack?.('lead', { form: data.formType || 'contacto' });
      form.reset();
      form.dispatchEvent(new Event('steps:reset'));
      form.dispatchEvent(new Event('change'));
      // Descargables: tras registrarse se muestra el botón y se intenta abrir el PDF
      if (form.dataset.download) { const ready = form.parentElement.querySelector('[data-dl-ready]'); if (ready) { ready.hidden = false; form.hidden = true; } window.open(form.dataset.download, '_blank', 'noopener'); }
    } catch (err) {
      status.textContent = err.message + '. Intenta de nuevo o escríbenos a contacto@mpc.mx.';
      status.classList.add('err');
    } finally {
      button.disabled = false;
      button.innerHTML = label;
    }
  });
});

// ---------- Formulario por pasos (cotización) ----------
function initSteps(form, q) {
  const steps = [...form.querySelectorAll('[data-step]')];
  const prev = form.querySelector('[data-step-prev]'), next = form.querySelector('[data-step-next]'), send = form.querySelector('[data-step-submit]');
  const nEl = form.querySelector('[data-step-n]'), bar = form.querySelector('[data-step-bar]'), summary = form.querySelector('[data-step-summary]');
  let cur = 0;
  // Preselección desde otras páginas: ?producto=… → instrumentos; ?tema=… si coincide con una opción
  const pre = (q.get('producto') ? 'instrumentos' : (q.get('tema') || '')).toLowerCase();
  if (pre) form.querySelectorAll('.choice input').forEach(i => { const v = i.value.toLowerCase(); if (pre.includes(v) || v.includes(pre.split(':')[0])) i.checked = true; });
  const answered = (st) => !st.dataset.key || !!st.querySelector('input:checked');
  const show = (i, focus = true) => {
    cur = Math.max(0, Math.min(i, steps.length - 1));
    steps.forEach((st, k) => st.classList.toggle('is-active', k === cur));
    const last = cur === steps.length - 1;
    prev.hidden = cur === 0; next.hidden = last; send.hidden = !last;
    nEl.textContent = cur + 1;
    bar.style.width = Math.round((cur + 1) / steps.length * 100) + '%';
    if (last && summary) summary.innerHTML = steps.filter(st => st.dataset.key).map(st => [...st.querySelectorAll('input:checked')].map(i => '<button type="button" data-go="' + steps.indexOf(st) + '">' + i.value.replace(/</g, '&lt;') + '</button>').join('')).join('');
    if (focus) { const t = steps[cur].querySelector('input:checked, input, textarea'); if (t) t.focus({ preventScroll: true }); const top = form.getBoundingClientRect().top; if (top < 80) scrollBy({ top: top - 110, behavior: 'smooth' }); }
  };
  const go = (d) => {
    if (d > 0 && !answered(steps[cur])) { const e = steps[cur].querySelector('.qstep__err'); if (e) e.hidden = false; return; }
    show(cur + d);
  };
  form.classList.add('is-steps');
  next.addEventListener('click', () => go(1));
  prev.addEventListener('click', () => go(-1));
  form.addEventListener('change', e => {
    const st = e.target.closest('[data-step]'); if (!st) return;
    const err = st.querySelector('.qstep__err'); if (err) err.hidden = true;
    // Una sola opción: avanza solo; varias: espera "Continuar"
    if (e.target.type === 'radio' && !st.hasAttribute('data-multi')) setTimeout(() => { if (steps[cur] === st) go(1); }, 260);
  });
  form.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(+b.dataset.go); });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && cur < steps.length - 1) { e.preventDefault(); go(1); } });
  form.addEventListener('steps:reset', () => show(0, false));
  show(0, false);
}

// ---------- Biblioteca: búsqueda, temas y selectores en vivo ----------
const norm = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
document.querySelectorAll('[data-lib]').forEach(lib => {
  const items = [...lib.querySelectorAll('[data-lib-list] > *')];
  const qIn = lib.querySelector('[data-lib-q]'), sels = [...lib.querySelectorAll('[data-lib-sel]')];
  const KEYS = ['cat', 'kind', 'type'];
  const chips = [...lib.querySelectorAll(KEYS.map(k => '[data-lib-' + k + ']').join(','))].map(el => ({ el, key: KEYS.find(k => el.hasAttribute('data-lib-' + k)) }));
  const more = lib.querySelector('[data-lib-more]'), empty = lib.querySelector('[data-lib-empty]'), count = lib.querySelector('[data-lib-count]');
  const page = +lib.dataset.libPage || 9;
  const state = {}; let limit = page;
  const url = new URLSearchParams(location.search);
  if (url.get('tema')) state.cat = url.get('tema');
  if (url.get('tipo')) state.kind = url.get('tipo');
  if (url.get('q') && qIn) qIn.value = url.get('q');
  const run = () => {
    const words = norm(qIn?.value).split(/s+/).filter(Boolean);
    const match = items.filter(el => KEYS.every(k => !state[k] || el.dataset[k] === state[k]) && sels.every(s => !s.value || el.dataset[s.dataset.libSel] === s.value) && words.every(w => norm(el.dataset.q).includes(w)));
    items.forEach(el => { el.hidden = true; });
    match.slice(0, limit).forEach(el => { el.hidden = false; });
    chips.forEach(c => c.el.setAttribute('aria-pressed', String((state[c.key] || '') === c.el.getAttribute('data-lib-' + c.key))));
    if (empty) empty.hidden = match.length > 0;
    if (more) more.hidden = match.length <= limit;
    const filtering = KEYS.some(k => state[k]) || words.length || sels.some(s => s.value);
    if (count) count.textContent = filtering ? match.length + (match.length === 1 ? ' resultado' : ' resultados') : '';
  };
  qIn?.addEventListener('input', () => { limit = page; run(); });
  sels.forEach(s => s.addEventListener('change', () => { limit = page; run(); }));
  chips.forEach(c => c.el.addEventListener('click', () => { state[c.key] = c.el.getAttribute('data-lib-' + c.key); limit = page; run(); }));
  more?.addEventListener('click', () => { limit += page; run(); });
  run();
});

// ---------- Búsqueda del centro de recursos ----------
const hub = document.querySelector('[data-hub]');
if (hub) {
  const input = hub.querySelector('[data-hub-q]'), box = hub.querySelector('[data-hub-results]'), empty = hub.querySelector('[data-hub-empty]');
  const rows = [...box.querySelectorAll('li')];
  input.addEventListener('input', () => {
    const words = norm(input.value).split(/s+/).filter(Boolean);
    box.hidden = !words.length;
    let n = 0;
    rows.forEach(r => { const ok = words.length && words.every(w => norm(r.dataset.q).includes(w)); r.hidden = !ok; if (ok) n++; });
    empty.hidden = n > 0;
  });
}

// ---------- Índice del artículo: resalta la sección en pantalla ----------
const toc = document.querySelector('.toc');
if (toc && 'IntersectionObserver' in window) {
  const links = new Map([...toc.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    links.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-20% 0px -70% 0px' });
  links.forEach((a, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
}

// ---------- ORIOS: dashboard en vivo ----------
// Mientras el dashboard está en pantalla llegan "eventos" como en la plataforma real:
// mediciones, alertas P1/P2, diagnósticos publicados y equipos atendidos. Cada uno
// actualiza conteos, dona y porcentaje, y muestra un aviso. El cursor recorre la gráfica.
{
  const dashes = [...document.querySelectorAll('.ui')].filter(u => u.querySelector('[data-toast]'))
  if (dashes.length && document.documentElement.classList.contains('motion')) {
    const TOTAL = 34
    const EVENTS = [
      { k: 'dl', t: 'Nueva medición recibida', d: 'Compresor C-02 · dentro de límites', s: { p1: 2, p2: 5, dl: 27 } },
      { k: 'p2', t: 'Alerta P2', d: 'Bomba B-07 · 1X elevado, posible desbalance', s: { p1: 2, p2: 6, dl: 26 } },
      { k: 'info', t: 'Diagnóstico publicado', d: 'Reductor R-03 · recomendación: corregir alineación', s: { p1: 2, p2: 6, dl: 26 } },
      { k: 'dl', t: 'Equipo atendido', d: 'Bomba B-07 regresa a dentro de límites', s: { p1: 2, p2: 5, dl: 27 } },
      { k: 'p1', t: 'Alerta P1', d: 'Motor M-12 · daño en pista externa (BPFO)', s: { p1: 3, p2: 5, dl: 26 } },
      { k: 'dl', t: 'Orden de trabajo cerrada', d: 'Motor M-12 · rodamiento sustituido', s: { p1: 2, p2: 5, dl: 27 } },
    ]
    const tween = (el, to, dec = 0, suf = '') => {
      const from = parseFloat(el.textContent) || 0, t0 = performance.now()
      const step = (n) => { const p = Math.min(1, (n - t0) / 700); el.textContent = (from + (to - from) * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step) }
      requestAnimationFrame(step)
    }
    dashes.forEach(ui => {
      let i = 0, bar = 0, ago = 120, on = false, timers = []
      const bars = [...ui.querySelectorAll('[data-chart] > span')]
      const toast = ui.querySelector('[data-toast]'), agoEl = ui.querySelector('[data-ago]')
      const apply = (ev) => {
        const s = ev.s
        for (const k of ['p1', 'p2', 'dl']) ui.querySelectorAll('[data-k="' + k + '"]').forEach(el => { const n = el.querySelector('[data-count]') || el; if (+n.textContent !== s[k]) tween(n, s[k]) })
        const pct = ui.querySelector('[data-k="pct"] [data-count]'); if (pct) tween(pct, s.dl / TOTAL * 100, 1)
        const len = { dl: s.dl / TOTAL * 100, p2: s.p2 / TOTAL * 100, p1: s.p1 / TOTAL * 100 }
        const off = { dl: 0, p2: len.dl, p1: len.dl + len.p2 }
        for (const k of ['dl', 'p2', 'p1']) { const c = ui.querySelector('[data-seg="' + k + '"]'); if (c) { c.style.setProperty('--len', len[k].toFixed(1)); c.style.setProperty('--off', off[k].toFixed(1)) } }
        if (ev.k !== 'info') { const tile = ui.querySelector('[data-tile="' + ev.k + '"]'); if (tile) { tile.classList.remove('is-bump'); void tile.offsetWidth; tile.classList.add('is-bump') } }
        toast.innerHTML = '<i class="ui-toast__dot ui-toast__dot--' + ev.k + '"></i><span><b>' + ev.t + '</b>' + ev.d + '</span>'
        toast.classList.remove('is-on'); void toast.offsetWidth; toast.classList.add('is-on')
        ago = 0
      }
      const tick = () => {
        ago++
        if (agoEl) agoEl.textContent = ago < 3 ? 'En vivo · actualizado justo ahora' : 'En vivo · actualizado hace ' + ago + ' s'
      }
      const moveBar = () => { bars.forEach((b, k) => b.classList.toggle('is-hot', k === bar)); bar = (bar + 1) % bars.length }
      const start = () => {
        if (on) return; on = true
        timers = [setInterval(() => { apply(EVENTS[i]); i = (i + 1) % EVENTS.length }, 4200), setInterval(tick, 1000), setInterval(moveBar, 1300)]
        setTimeout(() => { if (on) { apply(EVENTS[i]); i = (i + 1) % EVENTS.length } }, 1800)
      }
      const stop = () => { on = false; timers.forEach(clearInterval); timers = [] }
      new IntersectionObserver(es => es.forEach(e => (e.isIntersecting && !document.hidden ? start() : stop())), { threshold: 0.3 }).observe(ui)
      document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
    })
  }
  // Escena del héroe: inclinación sutil con el cursor (solo con puntero fino)
  const stage = document.querySelector('[data-stage]')
  if (stage && matchMedia('(pointer: fine)').matches && document.documentElement.classList.contains('motion')) {
    const frame = stage.querySelector('.orios-stage__frame')
    let raf = 0
    stage.addEventListener('pointermove', (e) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
        frame.style.setProperty('--ry', (x * 4).toFixed(2) + 'deg'); frame.style.setProperty('--rx', (-y * 3).toFixed(2) + 'deg')
      })
    })
    stage.addEventListener('pointerleave', () => { frame.style.setProperty('--ry', '0deg'); frame.style.setProperty('--rx', '0deg') })
  }
}

// ---------- Ventanas emergentes (p. ej. "Cotizar este producto") ----------
document.querySelectorAll('[data-open-dialog]').forEach(b => b.addEventListener('click', () => {
  const d = document.getElementById(b.dataset.openDialog); if (!d) return
  d.showModal(); document.documentElement.classList.add('has-dialog')
  setTimeout(() => d.querySelector('input:not([type=hidden]):not(.form__hp)')?.focus(), 60)
}))
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close-dialog]')) d.close() })
  d.addEventListener('close', () => document.documentElement.classList.remove('has-dialog'))
})

// ---------- Curso: barra fija de inscripción (aparece tras el encabezado, se oculta en el formulario) ----------
{
  const bar = document.querySelector('[data-cbar]'), top = document.querySelector('[data-chero]'), reg = document.getElementById('registro')
  if (bar && top && reg && 'IntersectionObserver' in window) {
    let past = false, atForm = false
    const sync = () => { bar.hidden = !(past && !atForm); bar.classList.toggle('is-on', !bar.hidden) }
    new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.top < 0; sync() }).observe(top)
    new IntersectionObserver(([e]) => { atForm = e.isIntersecting; sync() }, { threshold: 0.15 }).observe(reg)
  }
}

// ---------- Cards proporcionales: mismo alto de título dentro de cada fila ----------
// Si en una fila un título ocupa dos renglones, los demás reservan el mismo alto para que
// los textos empiecen a la misma altura. Se recalcula al cambiar el tamaño o el zoom.
{
  const GRIDS = '.grid3, .grid4, .feats, .hubs, .stats, .sol-grid, .cards, .flow, .orios-show__feats, .years__facts, .reqs'
  const fit = () => document.querySelectorAll(GRIDS).forEach(g => {
    const hs = [...g.children].map(c => c.querySelector('h3')).filter(Boolean)
    hs.forEach(h => { h.style.minHeight = '' })
    const rows = new Map()
    hs.forEach(h => { const top = Math.round(h.closest(GRIDS + ' > *').getBoundingClientRect().top); (rows.get(top) || rows.set(top, []).get(top)).push(h) })
    rows.forEach(list => { if (list.length < 2) return; const max = Math.max(...list.map(h => h.getBoundingClientRect().height)); list.forEach(h => { h.style.minHeight = max + 'px' }) })
  })
  let raf = 0
  const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit) }
  addEventListener('resize', run, { passive: true })
  if (document.fonts) document.fonts.ready.then(run)
  addEventListener('load', run)
  run()
}

// ---------- Curso: al elegir una fecha de la lista, queda seleccionada en el formulario ----------
document.querySelectorAll('[data-pick-edition]').forEach(a => a.addEventListener('click', () => {
  const sel = document.querySelector('#registro select[name="curso"]'); if (sel) sel.value = a.dataset.pickEdition
}))

// Enlaces que abren una ventana: href="#dlg-<id del dialog>" (p. ej. "Enviar mi CV")
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#dlg-"]'); if (!a) return
  const d = document.getElementById(a.getAttribute('href').slice(5)); if (!d || !d.showModal) return
  e.preventDefault(); d.showModal(); document.documentElement.classList.add('has-dialog')
  setTimeout(() => d.querySelector('input:not([type=hidden]):not(.form__hp)')?.focus(), 60)
})

// ══════════ Movimiento ampliado ══════════
// Fase 1: títulos de sección palabra por palabra · Fase 2: todos los bloques, imágenes y cifras
// aparecen al hacer scroll · Fase 3: tarjetas que se inclinan y brillan bajo el cursor.
// Solo con .motion (sin "reducir movimiento"); lo visible al cargar nunca se oculta.
if (document.documentElement.classList.contains('motion')) {
  const fold = innerHeight
  const SKIP = '.ui, dialog, .orios-stage, .cbar, .site-header, .site-footer, .chat, .hero, [data-no-motion], .e404'
  const skip = (el) => el.closest(SKIP)
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < fold && r.bottom > 0 }
  const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })

  // ── Fase 1: títulos de sección ──
  const split = (el) => {
    let i = 0
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment()
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return
            if (/^\s+$/.test(part)) { frag.append(part); return }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true')
            const inner = document.createElement('span'); inner.className = 'w__i'; inner.style.setProperty('--i', i++); inner.textContent = part
            w.append(inner); frag.append(w)
          })
          child.replaceWith(frag)
        } else if (child.nodeType === 1 && !child.matches('svg, img, br')) walk(child)
      }
    }
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim())
    walk(el); el.classList.add('is-split')
  }
  document.querySelectorAll('main h2').forEach(h => {
    if (skip(h) || h.closest('[data-contact-form], summary') || h.querySelector('.w') || !h.textContent.trim()) return
    if (inView(h)) return // ya se ve al abrir la página: no se vuelve a animar
    split(h); reveal.observe(h)
  })

  // ── Fase 2: apariciones en cada bloque (escalonadas en rejillas y listas) ──
  const listed = []
  const mark = (el, d) => {
    if (el.hasAttribute('data-reveal') || el.closest('[data-reveal]') || skip(el)) return
    if (el.matches('h2, script, style, template, input, select, textarea, [hidden]') || el.offsetHeight < 24 || inView(el)) return
    if (el.querySelector('dialog, .cbar, [data-reveal]')) return
    const cs = getComputedStyle(el); if (/fixed|sticky/.test(cs.position) || cs.display === 'contents') return
    el.setAttribute('data-reveal', ''); el.style.setProperty('--d', d); reveal.observe(el)
  }
  const isList = (el) => {
    if (el.matches('form, .btns, p, h1, h2, h3, h4, table')) return false
    const k = [...el.children].filter(c => c.offsetHeight > 0); if (k.length < 2) return false
    const t = k[0].tagName, same = k.filter(c => c.tagName === t).length >= k.length * .75
    return same && (/grid|flex/.test(getComputedStyle(el).display) || /^(UL|OL)$/.test(el.tagName) || k.length >= 3)
  }
  const visit = (el, depth) => {
    for (const ch of el.children) {
      if (skip(ch) || ch.hasAttribute('data-reveal')) continue
      if (ch.classList.contains('dyn')) { visit(ch, depth); continue }
      if (isList(ch)) { [...ch.children].forEach((c, n) => { if (c.querySelector('[data-reveal]') && depth < 4) visit(c, depth + 1); else { mark(c, n % 6); listed.push(c) } }); continue }
      if ((ch.querySelector('[data-reveal], h2') || ch.offsetHeight > innerHeight * .7) && depth < 4 && ch.children.length) { visit(ch, depth + 1); continue }
      mark(ch, 0)
    }
  }
  document.querySelectorAll('main section > .container, main section.container').forEach(box => visit(box, 0))

  // Imágenes: se descubren con un recorte suave y un ligero zoom; al terminar se quita la clase
  // para no estorbar los efectos que ya tenga cada tarjeta al pasar el cursor
  document.querySelectorAll('main img').forEach(im => {
    if (skip(im) || im.getBoundingClientRect().width < 220 || inView(im)) return
    if (im.hasAttribute('data-reveal')) im.removeAttribute('data-reveal')
    else if (im.closest('[data-reveal]')) return
    im.classList.add('img-reveal'); reveal.observe(im)
    im.addEventListener('transitionend', (e) => { if (e.propertyName === 'transform' && im.classList.contains('is-in')) im.classList.remove('img-reveal', 'is-in') })
  })

  // Cifras grandes: cuentan desde cero al aparecer (el texto final queda idéntico)
  const NUM = /^(\D{0,3}?)(\d{1,3}(?:,\d{3})+|\d+)([.,]\d+)?(\s?[^\d\s]{0,4})$/
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; counter.unobserve(e.target)
    const el = e.target, { pre, n, dec, post, final } = el._count, t0 = performance.now(), dur = 1300
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur), v = n * (1 - Math.pow(1 - p, 3))
      el.textContent = p < 1 ? pre + v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post : final
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }), { threshold: 0.5 })
  document.querySelectorAll('main strong, main b, main span, main em, main p, main div').forEach(el => {
    if (el.children.length || skip(el) || el.closest('form, time, a.btn')) return
    const txt = el.textContent.trim(), m = txt.match(NUM); if (!m || inView(el)) return
    const n = parseFloat((m[2] + (m[3] || '')).replace(/,(?=\d{3})/g, '').replace(',', '.'))
    if (!(n > 0) || (n >= 1900 && n <= 2100 && !m[3]) || parseFloat(getComputedStyle(el).fontSize) < 26) return
    el._count = { pre: m[1], n, dec: m[3] ? m[3].length - 1 : 0, post: m[4], final: txt }
    el.classList.add('num-count'); el.textContent = m[1] + '0' + m[4]; counter.observe(el)
  })

  // ── Fase 3: tarjetas con inclinación y brillo bajo el cursor ──
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cards = new Set(listed)
    document.querySelectorAll('main :is(.grid3, .grid4, .cards, .feats, .stats, .techs, .hubs, .sol-grid, .flow, .values2) > *').forEach(c => cards.add(c))
    for (const c of cards) {
      if (skip(c) || c.querySelector('form, input, details, iframe, video') || c.matches('details, li.vrow')) continue
      const r = c.getBoundingClientRect(), cs = getComputedStyle(c)
      if (r.width < 150 || r.width > 760 || r.height < 110 || parseFloat(cs.borderTopLeftRadius) < 10) continue
      const bg = cs.backgroundColor.match(/[\d.]+/g) || [], hasBg = bg.length && (bg[3] === undefined || +bg[3] > .05)
      if (!hasBg && cs.borderTopWidth === '0px') continue
      const dark = hasBg && (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]) < 110
      if (cs.position === 'static') c.style.position = 'relative'
      const glow = document.createElement('span'); glow.className = 'tilt-glow' + (dark ? ' tilt-glow--dark' : ''); glow.setAttribute('aria-hidden', 'true'); c.append(glow)
      c.classList.add('tilt')
      let raf = 0, ev = null
      const paint = () => {
        raf = 0; const b = c.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%')
        c.style.transform = 'perspective(1000px) rotateX(' + ((.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 6).toFixed(2) + 'deg) translateY(-5px)'
      }
      c.addEventListener('pointerenter', () => { if (c.hasAttribute('data-reveal') && !c.classList.contains('is-in')) return; c.style.transition = 'transform .2s ease-out, box-shadow .35s ease, border-color .3s ease'; c.classList.add('is-tilt') })
      c.addEventListener('pointermove', e => { if (!c.classList.contains('is-tilt')) return; ev = e; if (!raf) raf = requestAnimationFrame(paint) })
      c.addEventListener('pointerleave', () => { c.classList.remove('is-tilt'); c.style.transition = 'transform .7s var(--ease), box-shadow .45s ease, border-color .3s ease'; c.style.transform = '' })
    }
  }
}

// Respaldo: al llegar al final de la página se muestra cualquier bloque que siga pendiente
if (document.documentElement.classList.contains('motion')) addEventListener('scroll', () => {
  if (innerHeight + scrollY < document.documentElement.scrollHeight - 8) return
  document.querySelectorAll('[data-reveal]:not(.is-in), img.img-reveal:not(.is-in), main h2.is-split:not(.is-in)').forEach(e => e.classList.add('is-in'))
}, { passive: true })

// Newsletter (pie de página): alta en /api/newsletter → Panel → Newsletter
document.querySelectorAll('form[data-newsletter]').forEach((form) => {
  const msg = form.querySelector('.nl__msg'), btn = form.querySelector('.nl__btn'), input = form.querySelector('input[type=email]');
  const say = (text, state) => { msg.textContent = text; form.dataset.state = state; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(input.value.trim())) { say('Escribe un correo válido, por ejemplo nombre@empresa.com.', 'error'); input.focus(); return; }
    btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: input.value.trim(), hp_nx: form.hp_nx?.value || '', source: form.dataset.source }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'No pudimos registrar tu correo.');
      say(data.message || 'Listo, ya estás suscrito.', 'ok'); form.reset();
      window.mpcTrack?.('lead', { form: 'newsletter' });
    } catch (err) {
      say(err.message + ' Intenta de nuevo en un momento.', 'error');
    } finally { btn.disabled = false; btn.textContent = 'Suscribirme'; }
  });
});

// Galería de la ficha de producto: las miniaturas cambian la imagen principal
document.querySelectorAll('[data-pgal]').forEach((g) => {
  const main = g.querySelector('[data-pgal-main]'); if (!main) return;
  g.querySelectorAll('[data-pgal-src]').forEach((b) => b.addEventListener('click', () => {
    main.style.opacity = '0';
    setTimeout(() => { main.src = b.dataset.pgalSrc; main.alt = b.dataset.pgalAlt || ''; main.style.opacity = '1'; }, 150);
    g.querySelectorAll('[data-pgal-src]').forEach((x) => x.classList.toggle('is-on', x === b));
  }));
});
