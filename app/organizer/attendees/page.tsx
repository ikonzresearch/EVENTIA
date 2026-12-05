import { redirect } from 'next/navigation'
import { z } from 'zod'
import { ComplimentaryTicketForm } from '@/components/organizer/complimentary-ticket-form'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export const dynamic = 'force-dynamic'

const membershipsSchema = z.array(z.object({ organization_id: z.uuid() }))
const eventsSchema = z.array(z.object({
  id: z.uuid(),
  title: z.string(),
  city: z.string(),
  region: z.string(),
  venue: z.string(),
  starts_at: z.iso.datetime(),
  capacity: z.number().int().positive().nullable(),
}))
const tiersSchema = z.array(z.object({
  id: z.uuid(),
  event_id: z.uuid(),
  name: z.string(),
  capacity: z.number().int().positive(),
  quantity_sold: z.number().int().nonnegative(),
}))

export default async function OrganizerAttendeesPage() {
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Attendee tools unavailable</span><p>Organizer ticket tools are not available in this deployment. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/organizer/attendees')}`)

  const { data: membershipRows, error: membershipError } = await session.supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', session.user.id)
    .in('role', ['owner', 'editor'])

  if (membershipError) {
    console.error('Unable to load ticket-issuing organization access:', membershipError.message)
    throw new Error('Could not load attendee tools.')
  }
  const memberships = membershipsSchema.safeParse(membershipRows)
  if (!memberships.success) throw new Error('Could not load attendee tools.')
  const organizationIds = [...new Set(memberships.data.map(({ organization_id }) => organization_id))]
  if (organizationIds.length === 0) {
    return <main className="portal-layout"><section className="portal-main"><header className="portal-header"><div><p className="section-kicker">EVENTIA · ORGANIZERS</p><h1>Complimentary tickets</h1><p>Issue and manage free admissions for your events.</p></div></header><section className="customer-empty"><span>Organizer access required</span><p>Create an organizer profile or ask an organization owner to grant you editor access.</p><a className="button button-dark" href="/organizer/onboarding">Set up organizer profile</a></section></section></main>
  }

  const { data: eventRows, error: eventsError } = await session.supabase
    .from('events')
    .select('id,title,city,region,venue,starts_at,capacity')
    .in('organization_id', organizationIds)
    .eq('status', 'published')
    .order('starts_at', { ascending: true })

  if (eventsError) {
    console.error('Unable to load organizer ticket events:', eventsError.message)
    throw new Error('Could not load events for complimentary tickets.')
  }
  const events = eventsSchema.safeParse(eventRows)
  if (!events.success) throw new Error('Could not load events for complimentary tickets.')

  const eventIds = events.data.map(({ id }) => id)
  const { data: tierRows, error: tiersError } = eventIds.length > 0
    ? await session.supabase.from('ticket_tiers').select('id,event_id,name,capacity,quantity_sold').in('event_id', eventIds).eq('price_xaf', 0).order('created_at', { ascending: true })
    : { data: [], error: null }

  if (tiersError) {
    console.error('Unable to load complimentary ticket tiers:', tiersError.message)
    throw new Error('Could not load complimentary ticket tiers.')
  }
  const tiers = tiersSchema.safeParse(tierRows)
  if (!tiers.success) throw new Error('Could not load complimentary ticket tiers.')
  const tiersByEvent = new Map<string, typeof tiers.data>()
  for (const tier of tiers.data) {
    const eventTiers = tiersByEvent.get(tier.event_id) ?? []
    eventTiers.push(tier)
    tiersByEvent.set(tier.event_id, eventTiers)
  }

  return <main className="portal-layout">
    <aside className="portal-sidebar">
      <a className="brand" href="/">EVENT<span className="brand-accent">.</span>PLATFORM</a>
      <span className="portal-mode">ORGANIZER WORKSPACE</span>
      <nav aria-label="Organizer workspace"><a href="/organizer/events">Events</a><a className="current" href="/organizer/attendees">Complimentary tickets</a><a href="/organizer">Organizer overview</a></nav>
      <div className="portal-account"><strong>{session.user.email}</strong><a className="portal-signout" href="/account">Account</a></div>
    </aside>
    <section className="portal-main">
      <header className="portal-header"><div><p className="section-kicker">EVENTIA · ORGANIZERS</p><h1>Complimentary tickets</h1><p>Issue no-charge invitations for published events with a free ticket tier. Paid ticket sales stay disabled.</p></div></header>
      {events.data.length === 0
        ? <section className="customer-empty"><span>No published events</span><p>Publish an event with a free ticket tier before issuing complimentary tickets.</p><a className="button button-dark" href="/organizer/events">View your events</a></section>
        : <section className="organizer-ticket-events" aria-label="Published events">
          {events.data.map((event) => {
            const eventTiers = tiersByEvent.get(event.id) ?? []
            return <article className="organizer-ticket-event" key={event.id}>
              <header><div><p className="section-kicker">{event.city}, {event.region}</p><h2>{event.title}</h2><p>{event.venue} · {new Intl.DateTimeFormat('en-CM', { dateStyle: 'medium', timeZone: 'Africa/Douala' }).format(new Date(event.starts_at))}</p></div><a className="button button-light" href={`/scanner/events`}>Scanner workspace</a></header>
              {event.capacity && <p className="event-form-help">Overall capacity: {event.capacity.toLocaleString('en')}</p>}
              {eventTiers.length === 0
                ? <p className="portal-notice">No free ticket tiers are available. Paid tiers cannot be used for complimentary admission.</p>
                : eventTiers.map((tier) => <section className="organizer-ticket-tier" key={tier.id}>
                  <div><h3>{tier.name}</h3><p>{tier.quantity_sold.toLocaleString('en')} / {tier.capacity.toLocaleString('en')} issued</p></div>
                  {tier.quantity_sold < tier.capacity
                    ? <ComplimentaryTicketForm eventId={event.id} tierId={tier.id} tierName={tier.name} />
                    : <p className="portal-notice">Ticket tier is at capacity.</p>}
                </section>)}
            </article>
          })}
        </section>}
    </section>
  </main>
}
