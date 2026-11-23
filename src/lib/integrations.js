// Códigos de seguimiento del sitio público, armados con lo que se configura en el panel
// (Integraciones). Solo se insertan los que tienen ID válido y están encendidos.
import { Integrations } from '@/lib/data'
import { cleanIntegrations } from '@/lib/integrations-def'

export function activeIntegrations() {
  const { data } = cleanIntegrations(Integrations.get() || {})
  const on = (k) => (data[k] && data[`${k}On`] ? data[k] : '')
  return {
    ga4: on('ga4'), gtm: on('gtm'), clarity: on('clarity'), metaPixel: on('metaPixel'),
    googleAds: on('googleAds'), googleAdsLabel: on('googleAds') ? data.googleAdsLabel : '',
    tiktok: on('tiktok'), linkedin: on('linkedin'),
    googleVerify: on('googleVerify'), bingVerify: on('bingVerify'), metaVerify: on('metaVerify'),
    customHead: data.customHead || '', customBody: data.customBody || '',
  }
}

// Metaetiquetas de verificación (Search Console, Bing, Meta) para generateMetadata
export function verificationMeta() {
  const a = activeIntegrations()
  const other = {}
  if (a.bingVerify) other['msvalidate.01'] = a.bingVerify
  if (a.metaVerify) other['facebook-domain-verification'] = a.metaVerify
  if (!a.googleVerify && !Object.keys(other).length) return undefined
  return { ...(a.googleVerify ? { google: a.googleVerify } : {}), ...(Object.keys(other).length ? { other } : {}) }
}

// Script único con todas las etiquetas + mpcTrack(): un solo punto para registrar conversiones.
// Los IDs ya pasaron por la validación (solo letras, números y guiones), así que es seguro
// escribirlos dentro del script.
export function trackingScript() {
  const a = activeIntegrations()
  const parts = []
  const gtagIds = [a.ga4, a.googleAds].filter(Boolean)
  if (gtagIds.length) parts.push(`(function(){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=${gtagIds[0]}';document.head.appendChild(s);})();
window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());${gtagIds.map(id => `gtag('config','${id}');`).join('')}`)
  if (a.gtm) parts.push(`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${a.gtm}');`)
  if (a.clarity) parts.push(`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','${a.clarity}');`)
  if (a.metaPixel) parts.push(`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${a.metaPixel}');fbq('track','PageView');`)
  if (a.tiktok) parts.push(`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie'];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n='https://analytics.tiktok.com/i18n/pixel/events.js';ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;var o=d.createElement('script');o.async=!0;o.src=n+'?sdkid='+e+'&lib='+t;var a=d.getElementsByTagName('script')[0];a.parentNode.insertBefore(o,a)};ttq.load('${a.tiktok}');ttq.page();}(window,document,'ttq');`)
  if (a.linkedin) parts.push(`window._linkedin_partner_id='${a.linkedin}';window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push('${a.linkedin}');(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName('script')[0];var b=document.createElement('script');b.type='text/javascript';b.async=true;b.src='https://snap.licdn.com/li.lms-analytics/insight.min.js';s.parentNode.insertBefore(b,s);})(window.lintrk);`)

  // Conversiones: formularios enviados (lead) y clics a WhatsApp / teléfono / correo (contact)
  const ads = a.googleAds ? `${a.googleAds}${a.googleAdsLabel ? '/' + a.googleAdsLabel : ''}` : ''
  parts.push(`window.mpcTrack=function(type,info){info=info||{};try{
window.dataLayer=window.dataLayer||[];dataLayer.push(Object.assign({event:'mpc_'+type},info));
if(window.gtag){gtag('event',type==='lead'?'generate_lead':'contact',info);${ads ? `if(type==='lead')gtag('event','conversion',{send_to:'${ads}'});` : ''}}
if(window.fbq)fbq('track',type==='lead'?'Lead':'Contact',info);
if(window.ttq)ttq.track(type==='lead'?'SubmitForm':'Contact');
if(window.clarity)clarity('event','mpc_'+type);
}catch(e){}};
document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href]');if(!l)return;var h=l.getAttribute('href')||'';
if(/wa\\.me|api\\.whatsapp/.test(h))mpcTrack('contact',{method:'whatsapp'});else if(h.indexOf('tel:')===0)mpcTrack('contact',{method:'telefono'});else if(h.indexOf('mailto:')===0)mpcTrack('contact',{method:'correo'});},true);`)
  return parts.join('\n')
}
