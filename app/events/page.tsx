import { EventBrowser } from '@/components/event-browser'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'
export const metadata = { title: 'Discover events in Cameroon | Eventia' }
export default async function EventsPage({ searchParams }: { searchParams: Promise<{ query?: string, city?: string }> }) {
  const params = await searchParams
  const result = await getPublicEvents()
  return <EventBrowser events={result.events} dataStatus={result.status} initialQuery={params.query ?? ''} initialCity={params.city ?? ''} />
}
