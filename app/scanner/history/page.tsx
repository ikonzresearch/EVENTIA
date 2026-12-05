import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export const dynamic = 'force-dynamic'

const historySchema = z.array(z.object({
  ticket_id: z.uuid(),
  attendee_name: z.string(),
  tier_name: z.string(),
  result: z.enum(['accepted', 'already_checked_in', 'cancelled', 'event_unavailable']),
  scanned_at: z.iso.datetime(),
}))

const resultLabels = {
  accepted: 'Admitted',
  already_checked_in: 'Already checked in',
  cancelled: 'Cancelled ticket',
  event_unavailable: 'Event unavailable',
} as const

export default async function ScannerHistoryPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event: eventId } = await searchParams
  if (!z.uuid().safeParse(eventId).success) redirect('/scanner/events')

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Scan history unavailable</span><p>Ticket scanning is temporarily unavailable. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent(`/scanner/history?event=${eventId}`)}`)

  const [{ data: eventRow, error: eventError }, { data: historyRows, error: historyError }] = await Promise.all([
    session.supabase.from('events').select('id,title,city,region,venue').eq('id', eventId).eq('status', 'published').maybeSingle(),
    session.supabase.rpc('get_event_checkin_history', { target_event_id: eventId, requested_limit: 100 }),
  ])
  if (eventError) {
    console.error('Unable to load scanner history event:', eventError.message)
    throw new Error('Could not load scan history.')
  }
  if (historyError) {
    console.error('Unable to load ticket scan history:', historyError.code, historyError.message)
    if (historyError.code === '42501') {
      return <main className="auth-page"><section className="customer-empty"><span>Scanner access required</span><p>This account cannot view check-in history for that event.</p><a className="button button-dark" href="/scanner/events">Assigned events</a></section></main>
    }
    throw new Error('Could not load scan history.')
  }
  if (!eventRow) {
    return <main className="auth-page"><section className="customer-empty"><span>Event unavailable</span><p>This event is not published or your account does not have scanner access.</p><a className="button button-dark" href="/scanner/events">Assigned events</a></section></main>
  }
  const history = historySchema.safeParse(historyRows)
  if (!history.success) throw new Error('Could not load scan history.')

  return <main className="portal-layout"><section className="portal-main scanner-page">
    <a className="back-link" href="/scanner/events">← Assigned events</a>
    <header className="portal-header"><div><p className="section-kicker">EVENTIA · TICKET SCANNER</p><h1>Scan history</h1><p>{eventRow.title} · {eventRow.venue}, {eventRow.city}</p></div><a className="button button-dark" href={`/scanner/scan?event=${eventId}`}>Scan tickets</a></header>
    {history.data.length === 0
      ? <section className="customer-empty"><span>No scans yet</span><p>Valid, duplicate and cancelled ticket scans will appear here.</p></section>
      : <section className="scanner-history-list" aria-label="Recent ticket scans">
        {history.data.map((entry, index) => <article className="scanner-history-row" key={`${entry.ticket_id}-${entry.scanned_at}-${index}`}>
          <div><h2>{entry.attendee_name}</h2><p>{entry.tier_name} · {new Intl.DateTimeFormat('en-CM', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Douala' }).format(new Date(entry.scanned_at))}</p></div>
          <span className={`scanner-result scanner-result-${entry.result}`}>{resultLabels[entry.result]}</span>
        </article>)}
      </section>}
  </section></main>
}
