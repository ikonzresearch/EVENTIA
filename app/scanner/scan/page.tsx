import { redirect } from 'next/navigation'
import { z } from 'zod'
import { TicketScanner } from '@/components/scanner/ticket-scanner'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export const dynamic = 'force-dynamic'

const eventSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  city: z.string(),
  region: z.string(),
  venue: z.string(),
})

export default async function ScanEventPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: eventId } = await searchParams
  if (!z.uuid().safeParse(eventId).success) redirect('/scanner/events')

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Scanner unavailable</span><p>Ticket scanning is temporarily unavailable. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent(`/scanner/scan?event=${eventId}`)}`)

  const { data: eventRow, error } = await session.supabase
    .from('events')
    .select('id,title,city,region,venue')
    .eq('id', eventId)
    .eq('status', 'published')
    .maybeSingle()
  if (error) {
    console.error('Unable to load scanner event:', error.message)
    throw new Error('Could not load this scanner event.')
  }
  const event = eventSchema.safeParse(eventRow)
  if (!event.success) {
    return <main className="auth-page"><section className="customer-empty"><span>Event unavailable</span><p>This event is not published or your account does not have scanner access.</p><a className="button button-dark" href="/scanner/events">Assigned events</a></section></main>
  }

  return <main className="portal-layout"><section className="portal-main scanner-page">
    <a className="back-link" href="/scanner/events">← Assigned events</a>
    <header className="portal-header"><div><p className="section-kicker">EVENTIA · TICKET SCANNER</p><h1>{event.data.title}</h1><p>{event.data.venue} · {event.data.city}, {event.data.region}</p></div><a className="button button-light" href={`/scanner/history?event=${eventId}`}>Scan history</a></header>
    <TicketScanner eventId={event.data.id} eventTitle={event.data.title} />
  </section></main>
}
