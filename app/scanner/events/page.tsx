import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export const dynamic = 'force-dynamic'

const membershipSchema = z.array(z.object({ organization_id: z.uuid() }))
const scannerEventSchema = z.array(z.object({
  id: z.uuid(),
  title: z.string(),
  city: z.string(),
  region: z.string(),
  venue: z.string(),
  starts_at: z.iso.datetime(),
}))

export default async function ScannerEventsPage() {
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Scanner unavailable</span><p>Ticket scanning is temporarily unavailable. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/scanner/events')}`)

  const { data: membershipRows, error: membershipError } = await session.supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', session.user.id)
    .in('role', ['owner', 'scanner'])
  if (membershipError) {
    console.error('Unable to load scanner organization access:', membershipError.message)
    throw new Error('Could not load assigned scanner events.')
  }
  const memberships = membershipSchema.safeParse(membershipRows)
  if (!memberships.success) throw new Error('Could not load assigned scanner events.')
  const organizationIds = [...new Set(memberships.data.map(({ organization_id }) => organization_id))]
  const { data: eventRows, error: eventsError } = organizationIds.length > 0
    ? await session.supabase.from('events').select('id,title,city,region,venue,starts_at').in('organization_id', organizationIds).eq('status', 'published').order('starts_at', { ascending: true }).limit(100)
    : { data: [], error: null }
  if (eventsError) {
    console.error('Unable to load published scanner events:', eventsError.message)
    throw new Error('Could not load assigned scanner events.')
  }
  const events = scannerEventSchema.safeParse(eventRows)
  if (!events.success) throw new Error('Could not load assigned scanner events.')

  return <main className="portal-layout">
    <aside className="portal-sidebar"><a className="brand" href="/">EVENTIA</a><span className="portal-mode">SCANNER WORKSPACE</span><nav aria-label="Scanner workspace"><a className="current" href="/scanner/events">Assigned events</a></nav><div className="portal-account"><strong>{session.user.email}</strong><a className="portal-signout" href="/account">Account</a></div></aside>
    <section className="portal-main">
      <header className="portal-header"><div><p className="section-kicker">EVENTIA · ENTRANCE TEAM</p><h1>Assigned events</h1><p>Choose an event to scan complimentary tickets. Only assigned organization owners and scanners can check attendees in.</p></div></header>
      {events.data.length === 0
        ? <section className="customer-empty"><span>No published events assigned</span><p>Ask an organization owner to assign you the scanner role and publish the event.</p><a className="button button-light" href="/account">Account</a></section>
        : <section className="scanner-event-list" aria-label="Published assigned events">
          {events.data.map((event) => <article className="scanner-event-card" key={event.id}>
            <div><p className="section-kicker">{event.city}, {event.region}</p><h2>{event.title}</h2><p>{event.venue} · {new Intl.DateTimeFormat('en-CM', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Douala' }).format(new Date(event.starts_at))}</p></div>
            <div className="scanner-event-actions"><a className="button button-dark" href={`/scanner/scan?event=${event.id}`}>Scan tickets</a><a className="button button-light" href={`/scanner/history?event=${event.id}`}>Scan history</a></div>
          </article>)}
        </section>}
    </section>
  </main>
}
