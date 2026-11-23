'use client'
import { useState, useEffect, useRef } from 'react'

const B = ''

// ── Default config (matches chatbot.json seed) ────────────
const DEFAULT_CONFIG = {
  enabled: true,
  team: 'Equipo MPC',
  welcome: {
    greeting: '¡Hola! 👋 Soy el asistente de MPC México. ¿En qué te puedo ayudar hoy?',
    options: [
      { label: 'Quiero cotizar o agendar una demo', funnel: 'prospecto' },
      { label: 'Ya soy cliente y necesito soporte', funnel: 'soporte' },
    ],
  },
  funnels: {
    prospecto: {
      name: 'Prospectos', icon: '🏭', formType: 'contacto',
      steps: [
        { id: 'service', question: '¿Qué solución te interesa?', field: null, dataKey: 'solution', options: [
          { label: 'Pólizas de monitoreo', value: 'Pólizas de monitoreo de condición' },
          { label: 'Análisis de vibración', value: 'Análisis avanzado de vibración' },
          { label: 'Motores eléctricos o termografía', value: 'Motores eléctricos / Termografía' },
          { label: 'Productos, ORIOS o cursos', value: 'Productos / ORIOS / Cursos' },
        ]},
        { id: 'industry', question: '¿En qué industria opera tu planta?', field: null, dataKey: 'industry', options: [
          { label: 'Acerera o minería', value: 'Acerera / Minería' },
          { label: 'Cemento o química', value: 'Cemento / Química' },
          { label: 'Automotriz', value: 'Automotriz' },
          { label: 'Alimentos, papel u otra', value: 'Alimentos / Papel / Otra' },
        ]},
        { id: 'name', question: 'Para conectarte con un asesor, ¿cuál es tu nombre?', field: 'name', placeholder: 'Tu nombre completo' },
        { id: 'company', question: '¿Cuál es el nombre de tu empresa?', field: 'company', placeholder: 'Nombre de tu empresa' },
        { id: 'email', question: '¿Y cuál es tu correo electrónico?', field: 'email', placeholder: 'tu@empresa.com', inputType: 'email' },
      ],
      successMessage: '¡Listo, {name}! Un asesor de MPC México te contactará en menos de 24 horas. 🎯',
      successOptions: [
        { label: 'Ver casos de estudio', action: 'link:/casos-de-estudio/' },
        { label: 'Cerrar chat', action: 'close' },
      ],
      noteTemplate: '[Chatbot] Interés: {solution} | Industria: {industry}',
    },
    soporte: {
      name: 'Soporte', icon: '🛠️', formType: 'contacto',
      steps: [
        { id: 'topic', question: '¿Con qué necesitas ayuda?', field: null, dataKey: 'topic', options: [
          { label: 'Plataforma o acceso', value: 'Plataforma / acceso' },
          { label: 'Dispositivo o instalación', value: 'Dispositivo / instalación' },
          { label: 'Facturación', value: 'Facturación' },
          { label: 'Otro tema', value: 'Otro' },
        ]},
        { id: 'name', question: '¿Cuál es tu nombre?', field: 'name', placeholder: 'Tu nombre completo' },
        { id: 'email', question: '{name}, ¿a qué correo te contactamos?', field: 'email', placeholder: 'tu@empresa.com', inputType: 'email' },
      ],
      successMessage: 'Gracias, {name}. Nuestro equipo de soporte te escribirá en breve.',
      successOptions: [
        { label: 'Ir a contacto', action: 'link:/contacto/' },
        { label: 'Cerrar chat', action: 'close' },
      ],
      noteTemplate: '[Chatbot Soporte] Tema: {topic}',
    },
  },
}

function interpolate(text, data) {
  return text.replace(/\{(\w+)\}/g, (_, key) => data[key] || '')
}

// ── Icons ─────────────────────────────────────────────────
const IconChat = () => (
  <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconClose = () => (
  <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)
const IconSend = () => (
  <svg viewBox="0 0 24 24" fill="none" width="16" height="16">
    <path d="M22 2L11 13M22 2L15 22 11 13 2 9l20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconBack = () => (
  <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
    <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

// ── Componente ─────────────────────────────────────────────
export default function ChatWidget() {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)
  const [phase, setPhase] = useState('welcome') // welcome | funnel | done
  const [funnelKey, setFunnelKey] = useState(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [collectedData, setCollectedData] = useState({})
  const [messages, setMessages] = useState([])
  const [inputVal, setInputVal] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [ready, setReady] = useState(false)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  const L_UI = { team: config?.team || 'Equipo MPC', available: 'Disponible ahora', sending: 'Enviando…', back: 'Volver' }

  useEffect(() => {
    fetch(`${B}/api/chatbot`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setConfig(data) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (config) {
      resetToWelcome(config)
      setReady(true)
    }
  }, [config])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (open && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open, stepIndex, phase])

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 2000)
    return () => clearTimeout(t)
  }, [])

  function resetToWelcome(cfg = config) {
    setPhase('welcome')
    setFunnelKey(null)
    setStepIndex(0)
    setCollectedData({})
    setInputVal('')
    const greeting = cfg?.welcome?.greeting || DEFAULT_CONFIG.welcome.greeting
    setMessages([{ type: 'bot', text: greeting }])
  }

  function startFunnel(key) {
    const funnel = config.funnels?.[key]
    if (!funnel) return
    setFunnelKey(key)
    setStepIndex(0)
    setCollectedData({})
    setPhase('funnel')
    const firstStep = funnel.steps[0]
    const question = interpolate(firstStep.question, {})
    setMessages(prev => [...prev, { type: 'bot', text: question }])
  }

  function handleWelcomeOption(opt) {
    setMessages(prev => [...prev, { type: 'user', text: opt.label }])
    setTimeout(() => startFunnel(opt.funnel), 350)
  }

  function handleStepOption(opt) {
    const funnel = config.funnels[funnelKey]
    const currentStep = funnel.steps[stepIndex]
    setMessages(prev => [...prev, { type: 'user', text: opt.label }])
    const newData = { ...collectedData, [currentStep.dataKey]: opt.value }
    setCollectedData(newData)
    setTimeout(() => advanceStep(newData, funnel), 350)
  }

  function handleStepInput() {
    const funnel = config.funnels[funnelKey]
    const currentStep = funnel.steps[stepIndex]
    const val = inputVal.trim()
    if (!val) return
    setInputVal('')
    setMessages(prev => [...prev, { type: 'user', text: val }])
    const newData = { ...collectedData, [currentStep.field]: val }
    setCollectedData(newData)
    setTimeout(() => advanceStep(newData, funnel), 350)
  }

  function advanceStep(data, funnel) {
    const nextIndex = stepIndex + 1
    if (nextIndex < funnel.steps.length) {
      setStepIndex(nextIndex)
      const nextStep = funnel.steps[nextIndex]
      const question = interpolate(nextStep.question, data)
      setMessages(prev => [...prev, { type: 'bot', text: question }])
    } else {
      completeFunnel(data, funnel)
    }
  }

  async function completeFunnel(data, funnel) {
    const successMsg = interpolate(funnel.successMessage, data)
    setMessages(prev => [...prev, { type: 'bot', text: successMsg }])
    setPhase('done')
    setSubmitting(true)
    try {
      const note = interpolate(funnel.noteTemplate || '', data)
      {
        let tracking = {}
        try { tracking = JSON.parse(localStorage.getItem('site_tracking') || '{}') } catch(e) {}
        await fetch(`${B}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.name || '',
            email: data.email || '',
            company: data.company || '',
            phone: data.phone || '',
            message: note,
            formType: funnel.formType,
            source: 'chatbot',
            ...(tracking.original ? { traffic_original: tracking.original } : {}),
            ...(tracking.recent   ? { traffic_recent:   tracking.recent   } : {}),
          }),
        })
      }
    } catch {}
    setSubmitting(false)
  }

  function handleDoneOption(opt) {
    if (opt.action === 'close') { closeChat(); return }
    if (opt.action?.startsWith('link:')) {
      closeChat()
      window.location.href = opt.action.replace('link:', '')
      return
    }
  }

  function closeChat() {
    setOpen(false)
    setTimeout(() => resetToWelcome(), 300)
  }

  function handleBack() {
    if (phase === 'funnel' && stepIndex > 0) {
      setStepIndex(i => i - 1)
      setMessages(prev => prev.slice(0, -2))
    } else {
      setMessages(prev => prev.slice(0, 1))
      setPhase('welcome')
      setFunnelKey(null)
      setStepIndex(0)
    }
  }

  if (!ready || config?.enabled === false) return null

  const welcomeOpts = config.welcome?.options || []
  const currentFunnel = funnelKey ? config.funnels?.[funnelKey] : null
  const currentStep = currentFunnel?.steps?.[stepIndex]
  const doneOptions = currentFunnel?.successOptions || []

  const showInput = phase === 'funnel' && currentStep?.field
  const showStepOptions = phase === 'funnel' && !currentStep?.field && currentStep?.options
  const showWelcomeOptions = phase === 'welcome'
  const showDoneOptions = phase === 'done'
  const showBack = phase === 'funnel' || (phase === 'done')

  return (
    <div className="chat-bubble" id="chatBubble">
      <div className={`chat-window${open ? ' open' : ''}`} id="chatWindow">

        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-avatar">
            <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
              <path d="M3 7l9-4 9 4M3 7v10l9 4 9-4V7M3 7l9 4 9-4M12 11v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="chat-header-info">
            <div className="chat-header-name">{L_UI.team}</div>
            <div className="chat-header-status">
              <span className="chat-status-dot" />
              {submitting ? L_UI.sending : L_UI.available}
            </div>
          </div>
          {showBack && (
            <button className="chat-back-btn" onClick={handleBack} title={L_UI.back}>
              <IconBack />
              <span>{L_UI.back}</span>
            </button>
          )}
        </div>

        {/* Funnel progress bar */}
        {phase === 'funnel' && currentFunnel && (
          <div className="chat-progress">
            {currentFunnel.steps.map((_, i) => (
              <div key={i} className={`chat-progress-dot${i <= stepIndex ? ' active' : ''}`} />
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="chat-body" ref={bodyRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg chat-msg-${msg.type}`}>
              {msg.type === 'bot' && (
                <div className="chat-msg-avatar">
                  <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
                    <path d="M3 7l9-4 9 4M3 7v10l9 4 9-4V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
              )}
              <div className="chat-msg-bubble">{msg.text}</div>
            </div>
          ))}
          {submitting && (
            <div className="chat-msg chat-msg-bot">
              <div className="chat-msg-avatar">
                <svg viewBox="0 0 24 24" fill="none" width="14" height="14">
                  <path d="M3 7l9-4 9 4M3 7v10l9 4 9-4V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="chat-msg-bubble chat-typing">
                <span /><span /><span />
              </div>
            </div>
          )}
        </div>

        {/* Welcome options */}
        {showWelcomeOptions && (
          <div className="chat-options">
            {welcomeOpts.map((opt, i) => (
              <button key={i} className="chat-option" onClick={() => handleWelcomeOption(opt)}>
                {opt.label}
                <svg viewBox="0 0 16 16" fill="none" width="12" height="12">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            ))}
          </div>
        )}

        {/* Step options (selection) */}
        {showStepOptions && (
          <div className="chat-options">
            {currentStep.options.map((opt, i) => (
              <button key={i} className="chat-option" onClick={() => handleStepOption(opt)}>
                {opt.label}
                <svg viewBox="0 0 16 16" fill="none" width="12" height="12">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            ))}
          </div>
        )}

        {/* Text input */}
        {showInput && (
          <div className="chat-footer">
            <input
              ref={inputRef}
              className="chat-input"
              type={currentStep.inputType || 'text'}
              placeholder={currentStep.placeholder || ''}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleStepInput()}
            />
            <button className="chat-send" onClick={handleStepInput} disabled={!inputVal.trim()}>
              <IconSend />
            </button>
          </div>
        )}

        {/* Done options */}
        {showDoneOptions && (
          <div className="chat-options">
            {doneOptions.map((opt, i) => (
              <button key={i} className="chat-option chat-option-done" onClick={() => handleDoneOption(opt)}>
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Floating button */}
      <button className={`chat-btn${open ? ' open' : ''}${entered ? ' chat-btn-entered' : ''}`} id="chatBtn" onClick={() => open ? closeChat() : setOpen(true)}>
        <div className="chat-notif" />
        {open ? <IconClose /> : <IconChat />}
      </button>
    </div>
  )
}
