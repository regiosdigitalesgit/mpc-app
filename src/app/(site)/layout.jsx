import Script from 'next/script'
import ChatWidget from '@/components/ChatWidget'
import { MODULES } from '@/site.config'
import { trackingScript, activeIntegrations } from '@/lib/integrations'
import fs from 'fs'
import path from 'path'

// Versión de los assets: la fecha de la última modificación de los CSS/JS de /public.
// Solo cambia cuando cambia un archivo (el navegador nunca usa una versión vieja en caché)
// y es la misma entre recargas.
function assetVersion() {
  try {
    const dir = path.join(process.cwd(), 'public')
    const newest = fs.readdirSync(dir).filter(f => /\.(css|js)$/.test(f)).reduce((m, f) => Math.max(m, fs.statSync(path.join(dir, f)).mtimeMs), 0)
    return Math.round(newest).toString(36)
  } catch { return (globalThis.__mpcAssetV ??= Date.now().toString(36)) }
}

// Los <script> del código personalizado (Integraciones) no se ejecutan si solo se insertan como HTML:
// este activador crea una copia ejecutable de cada uno en su lugar (head o final del body).
const RUN_CUSTOM = "document.querySelectorAll('[data-integrations]:not([data-ran])').forEach(function(b){b.setAttribute('data-ran','');b.querySelectorAll('script').forEach(function(o){var s=document.createElement('script');for(var i=0;i<o.attributes.length;i++)s.setAttribute(o.attributes[i].name,o.attributes[i].value);s.text=o.textContent;(b.getAttribute('data-integrations')==='head'?document.head:document.body).appendChild(s);o.remove()})})"

// Las fuentes (Switzer y Zalando Sans Expanded) son archivos propios en /public/fonts,
// igual que en el sitio original; se declaran con @font-face en styles.css.
export default function SiteLayout({ children }) {
  const V = assetVersion()
  // Analítica y pixeles configurados en el panel (Integraciones)
  const track = trackingScript()
  const { gtm, customHead, customBody } = activeIntegrations()
  return (
    <>
      <link rel="preload" href="/fonts/Switzer-Variable.ttf" as="font" type="font/ttf" crossOrigin="" />
      <link rel="stylesheet" href={`/styles.css?v=${V}`} precedence="default" />
      <link rel="stylesheet" href={`/pages.css?v=${V}`} precedence="default" />
      {MODULES.chatbot && <link rel="stylesheet" href={`/chat.css?v=${V}`} precedence="default" />}
      {/* Activa las animaciones antes de pintar (evita parpadeo); se omite si la persona pidió reducir movimiento */}
      <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')" }} />
      {customHead && <div hidden data-integrations="head" dangerouslySetInnerHTML={{ __html: customHead }} />}
      {customHead && <script dangerouslySetInnerHTML={{ __html: RUN_CUSTOM }} />}
      <script id="mpc-track" dangerouslySetInnerHTML={{ __html: track }} />
      {gtm && <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} /></noscript>}
      {children}
      {/* El widget no se muestra si el chatbot está apagado en el panel */}
      {MODULES.chatbot && <ChatWidget />}
      <Script src={`/main.js?v=${V}`} strategy="afterInteractive" />
      {customBody && <div hidden data-integrations="body" dangerouslySetInnerHTML={{ __html: customBody }} />}
      {customBody && <script dangerouslySetInnerHTML={{ __html: RUN_CUSTOM }} />}
    </>
  )
}
