// Genera los datos iniciales del panel (menú, footer, formularios, SEO, chatbot, correo).
// Uso: node scripts/seed-data.mjs   (no toca artículos, casos, productos ni contactos)
import fs from 'fs'
import path from 'path'

const D = path.join(process.cwd(), 'data')
const C = path.join(process.cwd(), 'src/site/content')
const read = (f) => JSON.parse(fs.readFileSync(path.join(C, f), 'utf8'))
const save = (f, v) => fs.writeFileSync(path.join(D, f), JSON.stringify(v, null, 2))
const plain = (h = '') => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const cut = (s, n = 155) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '') + '…'

// ── Menú (igual al original) ──
save('menu.json', {
  "items": [
    {
      "type": "soluciones",
      "label": "Soluciones",
      "href": "/soluciones/"
    },
    {
      "type": "industrias",
      "label": "Industrias",
      "href": "/industrias/"
    },
    {
      "type": "link",
      "label": "Productos",
      "href": "/productos/"
    },
    {
      "type": "link",
      "label": "ORIOS",
      "href": "/orios/"
    },
    {
      "type": "cursos",
      "label": "Cursos",
      "href": "/cursos/"
    },
    {
      "type": "link",
      "label": "Nosotros",
      "href": "/nosotros/"
    },
    {
      "type": "recursos",
      "label": "Recursos",
      "href": "/recursos/"
    },
    {
      "type": "link",
      "label": "Carreras",
      "href": "/carreras/"
    }
  ],
  "cta": {
    "label": "Cotizar",
    "href": "/contacto/"
  },
  "soluciones": {
    "items": [
      {
        "icon": "calendar",
        "name": "Pólizas de monitoreo de condición",
        "desc": "Monitoreo periódico de activos críticos.",
        "href": "/polizas-de-monitoreo-de-condicion/"
      },
      {
        "icon": "wave",
        "name": "Análisis avanzado de vibración",
        "desc": "Análisis especializado de problemas complejos.",
        "href": "/analisis-avanzado-de-vibracion/"
      },
      {
        "icon": "bolt",
        "name": "Análisis de motores eléctricos",
        "desc": "Diagnóstico integral de motores eléctricos.",
        "href": "/analisis-de-circuitos-de-motores-electricos/"
      },
      {
        "icon": "thermo",
        "name": "Termografía infrarroja",
        "desc": "Análisis y evaluación del comportamiento térmico.",
        "href": "/termografia-infrarroja/"
      }
    ],
    "moreLabel": "Ver todas las soluciones",
    "moreHref": "/soluciones/",
    "image": "/assets/analisis-de-vibraciones-mpc-mexico.png",
    "sideText": "Agenda una llamada de 15 minutos con el equipo de MPC.",
    "sideButton": {
      "label": "Agendar llamada",
      "href": "/contacto/"
    },
    "eyebrow": "Soluciones integrales de confiabilidad",
    "title": "Confiabilidad que protege la continuidad de tu operación.",
    "subtitle": "",
    "sideTitle": "¿Listo para dar el siguiente paso?"
  },
  "industrias": {
    "items": [
      {
        "icon": "nut",
        "name": "Acerera",
        "href": "/industria-acerera/"
      },
      {
        "icon": "bricks",
        "name": "Cemento",
        "href": "/industria-cementera/"
      },
      {
        "icon": "box",
        "name": "Papelera",
        "href": "/industria-papelera/"
      },
      {
        "icon": "pick",
        "name": "Minería",
        "href": "/industria-minera/"
      },
      {
        "icon": "car",
        "name": "Automotriz",
        "href": "/industria-automotriz/"
      },
      {
        "icon": "apple",
        "name": "Alimentos",
        "href": "/industria-alimentos/"
      },
      {
        "icon": "flask",
        "name": "Química",
        "href": "/industria-quimica/"
      }
    ],
    "moreLabel": "Ver todos los sectores",
    "moreHref": "/industrias/",
    "eyebrow": "Las industrias que atendemos",
    "title": "Soluciones adaptadas a la realidad de cada sector.",
    "subtitle": "",
    "image": "/assets/industria-mina.jpg",
    "sideTitle": "Cada sector, retos distintos",
    "sideText": "Estrategias alineadas a tus activos y procesos.",
    "sideButton": {
      "label": "Ver industrias",
      "href": "/industrias/"
    }
  },
  "cursos": {
    "eyebrow": "Cursos con certificación",
    "title": "Certifícate en análisis de vibraciones.",
    "subtitle": "",
    "items": [],
    "moreLabel": "Ver todos los cursos",
    "moreHref": "/cursos/",
    "image": "/assets/categoriai.png",
    "sideTitle": "Vibration Institute · ISO 18436-2",
    "sideText": "Certificación con validez internacional.",
    "sideButton": {
      "label": "Ver cursos",
      "href": "/cursos/"
    }
  },
  "recursos": {
    "items": [
      {
        "icon": "items",
        "name": "Todos los recursos",
        "desc": "Artículos, casos y descargables en un solo lugar.",
        "href": "/recursos/"
      },
      {
        "icon": "news",
        "name": "Blog y artículos",
        "desc": "Guías y análisis de nuestros especialistas.",
        "href": "/blog/"
      },
      {
        "icon": "book",
        "name": "Casos de estudio",
        "desc": "Resultados reales en planta.",
        "href": "/casos-de-estudio/"
      },
      {
        "icon": "download",
        "name": "Descargables",
        "desc": "Guías y documentos técnicos en PDF.",
        "href": "/descargables/"
      }
    ],
    "eyebrow": "Recursos técnicos",
    "title": "Conocimiento que fortalece tu criterio.",
    "subtitle": "",
    "image": "/assets/articulo-mtto.jpg",
    "sideTitle": "Artículos y noticias",
    "sideText": "Confiabilidad y mantenimiento predictivo.",
    "sideButton": {
      "label": "Ver blog",
      "href": "/blog/"
    },
    "moreLabel": "",
    "moreHref": ""
  }
})

// ── Footer (igual al original; erratas "Recuros" e "infrarrorja" corregidas) ──
save('footer.json', {
  tagline: 'Más de 35 años de criterio acumulado | <b>Tu aliado en confiabilidad.</b>',
  columns: [
    { title: 'Soluciones', items: [
      { label: 'Pólizas de monitoreo', href: '/polizas-de-monitoreo-de-condicion/' },
      { label: 'Análisis de vibraciones', href: '/analisis-avanzado-de-vibracion/' },
      { label: 'Motores eléctricos', href: '/analisis-de-circuitos-de-motores-electricos/' },
      { label: 'Termografía infrarroja', href: '/termografia-infrarroja/' },
    ] },
    { title: 'ORIOS', items: [
      { label: 'Conoce la plataforma', href: '/orios/' },
      { label: 'Recorrido por la plataforma', href: '/orios/#recorrido' },
      { label: 'Solicita una demostración', href: '/contacto/' },
    ] },
    { title: 'Oferta comercial', items: [
      { label: 'Industrias y aplicaciones', href: '/industrias/' },
      { label: 'Productos y tecnología', href: '/productos/' },
      { label: 'Cursos con certificación', href: '/cursos/' },
    ] },
    { title: 'Recursos', items: [
      { label: 'Artículos y noticias', href: '/blog/' },
      { label: 'Casos de estudio', href: '/casos-de-estudio/' },
      { label: 'Descargables', href: '/descargables/' },
    ] },
    { title: 'Compañía', items: [
      { label: 'Nosotros', href: '/nosotros/' },
      { label: 'Carreras', href: '/carreras/' },
      { label: 'Contacto', href: '/contacto/' },
    ] },
  ],
  copyright: '© 2026 MPC — Mantenimiento Predictivo Computarizado.',
  legal: { label: 'Aviso de Privacidad', href: '/aviso-de-privacidad/' },
  email: 'contacto@mpc.mx',
  phone: '+52 (81) 8357 3488',
  social: { facebook: '#', linkedin: '#', instagram: '#', tiktok: '#', youtube: '#' },
})

// ── Formulario de contacto ──
save('forms-config.json', {
  // Ventana "Enviar mi CV" en Carreras y vacantes
  cv: {
    "label": "Envío de CV",
    "recipientEmail": "contacto@mpc.mx",
    "ccEmail": "",
    "subject": "Nuevo CV recibido – MPC México",
    "successMessage": "Gracias, recibimos tu CV. Te contactaremos cuando haya una posición para tu perfil.",
    "active": true,
    "usage": "Ventana «Enviar mi CV» en Carreras y en cada vacante. Candidatos sin una vacante específica.",
    "fields": [
      {
        "key": "name",
        "label": "Nombre completo",
        "type": "text",
        "required": true,
        "active": true
      },
      {
        "key": "email",
        "label": "Correo",
        "type": "email",
        "required": true,
        "active": true
      },
      {
        "key": "phone",
        "label": "Teléfono",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "whatsapp",
        "label": "WhatsApp",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "linkedin",
        "label": "Perfil de LinkedIn",
        "type": "url",
        "required": false,
        "active": true,
        "full": true,
        "placeholder": "https://www.linkedin.com/in/tu-perfil"
      },
      {
        "key": "cv",
        "label": "CV",
        "type": "file",
        "required": true,
        "active": true
      },
      {
        "key": "pais",
        "label": "País",
        "type": "select",
        "required": true,
        "active": true,
        "options": [
          "México",
          "Estados Unidos",
          "Canadá",
          "Guatemala",
          "Colombia",
          "Perú",
          "Chile",
          "Argentina",
          "España",
          "Otro"
        ]
      },
      {
        "key": "estado",
        "label": "Estado",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Aguascalientes",
          "Baja California",
          "Baja California Sur",
          "Campeche",
          "Chiapas",
          "Chihuahua",
          "Ciudad de México",
          "Coahuila",
          "Colima",
          "Durango",
          "Estado de México",
          "Guanajuato",
          "Guerrero",
          "Hidalgo",
          "Jalisco",
          "Michoacán",
          "Morelos",
          "Nayarit",
          "Nuevo León",
          "Oaxaca",
          "Puebla",
          "Querétaro",
          "Quintana Roo",
          "San Luis Potosí",
          "Sinaloa",
          "Sonora",
          "Tabasco",
          "Tamaulipas",
          "Tlaxcala",
          "Veracruz",
          "Yucatán",
          "Zacatecas"
        ],
        "showIf": {
          "field": "pais",
          "equals": "México"
        }
      },
      {
        "key": "ciudad",
        "label": "Ciudad",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "area",
        "label": "Área de interés",
        "type": "select",
        "required": false,
        "active": true,
        "full": true,
        "options": [
          "Análisis de vibraciones",
          "Termografía infrarroja",
          "Motores eléctricos",
          "Ventas y atención a clientes",
          "Administración",
          "Otra"
        ]
      },
      {
        "key": "message",
        "placeholder": "Tu experiencia, certificaciones y el área donde te gustaría trabajar",
        "label": "Cuéntanos de tu experiencia",
        "type": "textarea",
        "required": false,
        "active": true
      }
        ]
  },
  // Postulación en la página de cada vacante (Carreras)
  postulacion: {
    "label": "Postulación a vacantes",
    "recipientEmail": "contacto@mpc.mx",
    "ccEmail": "",
    "subject": "Nueva postulación – MPC México",
    "successMessage": "Gracias por postularte. Revisaremos tu perfil y te contactaremos si avanzas en el proceso.",
    "active": true,
    "fields": [
      {
        "key": "name",
        "label": "Nombre completo",
        "type": "text",
        "required": true,
        "active": true
      },
      {
        "key": "email",
        "label": "Correo",
        "type": "email",
        "required": true,
        "active": true
      },
      {
        "key": "phone",
        "label": "Teléfono",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "whatsapp",
        "label": "WhatsApp",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "linkedin",
        "label": "Perfil de LinkedIn",
        "type": "url",
        "required": false,
        "active": true,
        "full": true,
        "placeholder": "https://www.linkedin.com/in/tu-perfil"
      },
      {
        "key": "cv",
        "label": "CV",
        "type": "file",
        "required": true,
        "active": true
      },
      {
        "key": "pais",
        "label": "País",
        "type": "select",
        "required": true,
        "active": true,
        "options": [
          "México",
          "Estados Unidos",
          "Canadá",
          "Guatemala",
          "Colombia",
          "Perú",
          "Chile",
          "Argentina",
          "España",
          "Otro"
        ]
      },
      {
        "key": "estado",
        "label": "Estado",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Aguascalientes",
          "Baja California",
          "Baja California Sur",
          "Campeche",
          "Chiapas",
          "Chihuahua",
          "Ciudad de México",
          "Coahuila",
          "Colima",
          "Durango",
          "Estado de México",
          "Guanajuato",
          "Guerrero",
          "Hidalgo",
          "Jalisco",
          "Michoacán",
          "Morelos",
          "Nayarit",
          "Nuevo León",
          "Oaxaca",
          "Puebla",
          "Querétaro",
          "Quintana Roo",
          "San Luis Potosí",
          "Sinaloa",
          "Sonora",
          "Tabasco",
          "Tamaulipas",
          "Tlaxcala",
          "Veracruz",
          "Yucatán",
          "Zacatecas"
        ],
        "showIf": {
          "field": "pais",
          "equals": "México"
        }
      },
      {
        "key": "ciudad",
        "label": "Ciudad",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "message",
        "placeholder": "Cuéntanos qué te motiva de esta vacante y qué experiencia te respalda",
        "label": "¿Por qué te interesa esta vacante?",
        "type": "textarea",
        "required": true,
        "active": true
      }
        ]
  },
  // Ventana "Cotizar este producto" en la ficha de cada producto
  'cotizacion-producto': {
    "label": "Cotización de producto",
    "recipientEmail": "contacto@mpc.mx",
    "ccEmail": "",
    "subject": "Nueva cotización de producto – MPC México",
    "successMessage": "Gracias, recibimos tu solicitud. Un especialista te enviará la cotización y confirmará la configuración adecuada.",
    "active": true,
    "fields": [
      {
        "key": "name",
        "label": "Nombre",
        "type": "text",
        "required": true,
        "active": true
      },
      {
        "key": "company",
        "label": "Empresa",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "email",
        "label": "Correo",
        "type": "email",
        "required": true,
        "active": true
      },
      {
        "key": "phone",
        "label": "Teléfono",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "cantidad",
        "label": "Cantidad de piezas",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "aplicacion",
        "label": "¿En qué equipo se instalará?",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Motores eléctricos",
          "Bombas",
          "Ventiladores",
          "Compresores",
          "Reductores / cajas de engranes",
          "Otro equipo"
        ]
      },
      {
        "key": "montaje",
        "label": "Tipo de montaje",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Espárrago (stud)",
          "Base magnética",
          "Adhesivo",
          "No estoy seguro"
        ]
      },
      {
        "key": "ambiente",
        "label": "Condiciones del área",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Estándar",
          "Alta temperatura",
          "Húmeda o con lavado",
          "Área clasificada",
          "No estoy seguro"
        ]
      },
      {
        "key": "cableado",
        "label": "Cables y accesorios",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Necesito cables y conectores",
          "Solo el sensor",
          "No estoy seguro"
        ]
      },
      {
        "key": "plazo",
        "label": "¿Para cuándo lo necesitas?",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Lo antes posible",
          "En 1 a 2 semanas",
          "En 1 mes o más",
          "Solo estoy cotizando"
        ]
      },
      {
        "key": "message",
        "placeholder": "Modelo que reemplazas, sistema de monitoreo actual, cantidad por equipo…",
        "label": "Comentarios (sistema de monitoreo actual, modelo que reemplazas, etc.)",
        "type": "textarea",
        "required": false,
        "active": true
      }
    ]
  },
  // Descargables: datos que se piden antes de entregar un PDF (si el recurso lo requiere)
  descarga: {
    "label": "Formulario de descarga",
    "recipientEmail": "contacto@mpc.mx",
    "ccEmail": "",
    "subject": "Nueva descarga de recurso – MPC México",
    "successMessage": "Listo. Tu descarga comenzará en un momento; también puedes usar el botón de abajo.",
    "active": true,
    "fields": [
      {
        "key": "name",
        "label": "Nombre",
        "type": "text",
        "required": true,
        "active": true
      },
      {
        "key": "email",
        "label": "Correo de trabajo",
        "type": "email",
        "required": true,
        "active": true
      },
      {
        "key": "company",
        "label": "Empresa",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "perfil",
        "label": "Rol",
        "type": "select",
        "required": false,
        "active": true,
        "options": [
          "Mantenimiento",
          "Confiabilidad / Ingeniería",
          "Compras",
          "Dirección de planta / Operaciones",
          "Otro"
        ]
      }
    ]
  },
  contacto: {
    label: 'Formulario de cotización',
    recipientEmail: 'contacto@mpc.mx',
    ccEmail: '',
    subject: 'Nueva solicitud de cotización – MPC México',
    successMessage: 'Gracias, recibimos tu solicitud. Un especialista de MPC te contactará para preparar tu propuesta.',
    active: true,
    // Las preguntas con opciones se muestran una por paso, con tarjetas e ícono
    fields: [
      {
        "key": "perfil",
        "label": "¿Cuál es tu rol en la planta?",
        "type": "choice",
        "required": false,
        "active": true,
        "hint": "Así preparamos la información que te resulte útil.",
        "options": [
          "Mantenimiento",
          "Confiabilidad / Ingeniería",
          "Compras",
          "Dirección de planta / Operaciones",
          "Otro"
        ]
      },
      {
        "key": "industria",
        "label": "¿En qué industria operas?",
        "type": "choice",
        "required": false,
        "active": true,
        "hint": "Cada sector tiene equipos y modos de falla distintos.",
        "options": [
          "Acerera",
          "Cementera",
          "Papelera",
          "Minera",
          "Automotriz",
          "Alimentos y bebidas",
          "Química",
          "Otra industria"
        ]
      },
      {
        "key": "interes",
        "label": "¿Qué necesitas hoy?",
        "type": "multichoice",
        "required": false,
        "active": true,
        "hint": "Puedes elegir varias opciones.",
        "options": [
          "Pólizas de monitoreo de condición",
          "Análisis de vibraciones",
          "Análisis avanzado de vibración",
          "Motores eléctricos",
          "Termografía infrarroja",
          "Instrumentos y sensores",
          "Plataforma ORIOS",
          "Cursos con certificación"
        ]
      },
      {
        "key": "situacion",
        "label": "¿Cuál es tu situación actual?",
        "type": "choice",
        "required": false,
        "active": true,
        "hint": "Nos ayuda a priorizar tu solicitud.",
        "options": [
          "Tengo un equipo con falla o síntomas",
          "Quiero iniciar un programa predictivo",
          "Quiero mejorar mi programa actual",
          "Estoy comparando opciones"
        ]
      },
      {
        "key": "name",
        "label": "Nombre",
        "type": "text",
        "required": true,
        "active": true
      },
      {
        "key": "company",
        "label": "Empresa",
        "type": "text",
        "required": false,
        "active": true
      },
      {
        "key": "email",
        "label": "Correo",
        "type": "email",
        "required": true,
        "active": true
      },
      {
        "key": "phone",
        "label": "Teléfono",
        "type": "tel",
        "required": false,
        "active": true
      },
      {
        "key": "message",
        "placeholder": "Equipos críticos, fallas recientes, número de activos…",
        "label": "Cuéntanos más de tu planta (opcional)",
        "type": "textarea",
        "required": false,
        "active": true
      }
        ],
  },
})

// ── SEO por página: título propio + descripción tomada del contenido de la página ──
const home = read('home.json')
const svc = (k) => read(`service-${k}.json`)
const firstLead = (s) => plain(s.intro?.paras?.[0] || '')
const seo = {
  home: { title: 'MPC México | Monitoreo de condición y confiabilidad industrial', description: cut(plain(home.hero.text) + ' ' + plain(home.solutions.lead)) },
  soluciones: { title: 'Soluciones de confiabilidad industrial | MPC México', description: cut(plain(home.solutions.lead)) },
  'polizas-de-monitoreo-de-condicion': { title: 'Pólizas de monitoreo de condición | MPC México', description: cut(firstLead(svc('polizas-de-monitoreo-de-condicion'))) },
  'analisis-avanzado-de-vibracion': { title: 'Análisis avanzado de vibración | MPC México', description: cut(firstLead(svc('analisis-avanzado-de-vibracion'))) },
  'analisis-de-circuitos-de-motores-electricos': { title: 'Análisis de circuitos de motores eléctricos | MPC México', description: cut(firstLead(svc('analisis-de-circuitos-de-motores-electricos'))) },
  'termografia-infrarroja': { title: 'Termografía infrarroja industrial | MPC México', description: cut(firstLead(svc('termografia-infrarroja'))) },
  industrias: { title: 'Industrias que atendemos | MPC México', description: cut(plain(home.industries.lead)) },
  productos: { title: 'Productos e instrumentos para monitoreo de condición | MPC México', description: 'Instrumentos y tecnología especializada para monitoreo de condición y análisis de vibraciones. Cotiza con un especialista de MPC.' },
  orios: { title: 'Plataforma ORIOS | MPC México', description: cut(plain(home.orios.lead)) },
  cursos: { title: 'Cursos de análisis de vibraciones con certificación | MPC México', description: cut(plain(read('cursos.json').intro.lead)) },
  nosotros: { title: 'Nosotros | MPC México', description: cut(plain(home.trayectoria.paras[0])) },
  recursos: { title: 'Recursos técnicos | MPC México', description: 'Artículos, noticias y casos de estudio sobre monitoreo de condición y confiabilidad industrial.' },
  blog: { title: 'Blog de confiabilidad y mantenimiento | MPC México', description: 'Artículos sobre monitoreo de condición, mantenimiento predictivo y confiabilidad industrial.' },
  descargables: { title: 'Descargables: guías y documentos técnicos | MPC México', description: 'Guías, boletines y documentos técnicos sobre monitoreo de condición, análisis de vibraciones y confiabilidad industrial para descargar.' },
  'casos-de-estudio': { title: 'Casos de estudio | MPC México', description: 'Confiabilidad aplicada a resultados reales: casos de estudio de MPC en la industria.' },
  carreras: { title: 'Carreras y vacantes | MPC México', description: 'Desarrolla tu criterio a nivel profesional. Conoce las vacantes de MPC México.' },
  contacto: { title: 'Contacto | MPC México', description: 'El siguiente paso hacia la certeza operativa. Agenda una llamada con un especialista de MPC.' },
  'aviso-de-privacidad': { title: 'Aviso de privacidad | MPC México', description: 'Aviso de privacidad de MPC México.' },
}
for (const i of read('extra.json').industries) seo[i.slug] = { title: `Industria ${i.name.toLowerCase()} | MPC México`, description: `Monitoreo de condición y confiabilidad para la industria ${i.name.toLowerCase()}. MPC México.` }
for (const k of Object.keys(seo)) seo[k].ogImage = ''
// SEO trabajado con base en búsquedas reales (auditoría nov. 2026): tiene prioridad sobre los valores generados arriba
const seoMpc = JSON.parse(fs.readFileSync(new URL('./seo-mpc.json', import.meta.url), 'utf8'))
for (const [k, v] of Object.entries(seoMpc)) seo[k] = { ...(seo[k] || {}), ...v }
save('seo.json', seo)

// ── Correo (SMTP): se configura en el panel ──
save('email-config.json', { provider: 'custom', host: '', port: '587', secure: false, user: '', password: '', fromName: 'MPC México', fromEmail: '', notifyEmail: '' })

// ── Imágenes, textos y vacantes: vacíos al inicio (se usan las plantillas) ──
for (const f of ['media.json', 'texts.json']) if (!fs.existsSync(path.join(D, f))) save(f, {})
if (!fs.existsSync(path.join(D, 'vacancies.json'))) save('vacancies.json', [])
if (!fs.existsSync(path.join(D, 'downloads.json'))) save('downloads.json', [])
// Cursos: se migran una vez desde src/site/content/cursos-detalle.json (ver data/courses.json)
console.log('Datos iniciales listos en data/')
