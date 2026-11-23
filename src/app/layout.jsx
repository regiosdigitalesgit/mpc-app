// Layout raíz: el sitio público y el panel definen sus propios estilos.
export default function RootLayout({ children }) {
  return (
    <html lang="es-MX" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
