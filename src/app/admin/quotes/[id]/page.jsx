import QuoteEditor from '../QuoteEditor'

export default async function QuotePage({ params }) {
  return <QuoteEditor id={(await params).id} />
}
