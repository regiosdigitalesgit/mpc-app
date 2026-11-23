'use client'
import { useEffect } from 'react'

// Barra superior de la vista de impresión (no sale en el PDF)
export default function PrintBar({ id, folio }) {
  useEffect(() => { if (new URLSearchParams(location.search).get('pdf') === '1') setTimeout(() => window.print(), 600) }, [])
  return (
    <div className="qd-printbar no-print">
      <a href={`/admin/quotes/${id}/`}>← Volver a la cotización</a>
      <span>{folio}</span>
      <button type="button" onClick={() => window.print()}>Descargar PDF</button>
    </div>
  )
}
