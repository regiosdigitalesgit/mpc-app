import { notFound } from 'next/navigation'
import { Quotes } from '@/lib/data'
import QuoteDocument from '../../QuoteDocument'
import { quoteContext } from '../../quote-context'
import PrintBar from './PrintBar'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const q = Quotes.find((await params).id)
  // El título es el nombre sugerido del PDF al guardarlo
  return { title: q ? `Cotización ${q.folio} · ${q.client?.company || q.client?.name || 'MPC México'}` : 'Cotización' }
}

export default async function QuotePrintPage({ params }) {
  const q = Quotes.find((await params).id)
  if (!q) notFound()
  return (
    <div className="qd-print">
      <PrintBar id={q.id} folio={q.folio} />
      <QuoteDocument quote={q} {...quoteContext()} />
    </div>
  )
}
