/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  devIndicators: false,
  // Paquete autónomo solo para el ZIP de cPanel (scripts/build-deploy.mjs pone NEXT_STANDALONE=1).
  // En un hosting que publica desde GitHub (npm run build + npm start) se compila normal.
  ...(process.env.NEXT_STANDALONE === '1' ? { output: 'standalone' } : {}),
  // Permite compilar en otra carpeta sin tocar la del servidor de desarrollo (scripts/build-deploy.mjs)
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // El sitio usa <img> normales: sin optimizador de Next ni sharp (binario atado al sistema
  // operativo y a la versión de Node). Así el paquete es JavaScript puro y corre en cualquier Node 20+.
  images: { unoptimized: true },
  outputFileTracingExcludes: { '*': ['node_modules/sharp/**', 'node_modules/@img/**', 'node_modules/detect-libc/**', 'node_modules/@emnapi/**'] },
  // URLs del sitio original (WordPress + WooCommerce) que cambian en el nuevo
  async redirects() {
    return [
      { source: '/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug', destination: '/blog/:slug/', permanent: true },
      { source: '/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug/', destination: '/blog/:slug/', permanent: true },
      { source: '/caso-de-estudio/:slug', destination: '/casos-de-estudio/:slug/', permanent: true },
      { source: '/producto/:slug', destination: '/productos/:slug/', permanent: true },
      { source: '/categoria-producto/:slug', destination: '/productos/', permanent: true },
      { source: '/category/:slug', destination: '/blog/', permanent: true },
      { source: '/sector/:slug', destination: '/casos-de-estudio/', permanent: true },
      { source: '/author/:slug', destination: '/blog/', permanent: true },
      { source: '/tienda', destination: '/productos/', permanent: true },
      { source: '/carrito', destination: '/productos/', permanent: true },
      { source: '/finalizar-compra', destination: '/productos/', permanent: true },
      { source: '/mi-cuenta/:path*', destination: '/productos/', permanent: true },
    ]
  },
}

module.exports = nextConfig
