import { redirect } from 'next/navigation'
import { z } from 'zod'
import { AdminEventReviewForm } from '@/components/admin/admin-event-review-form'
import { getWorkspaceSession, isPlatformAdmin } from '@/lib/auth/workspace-access'

const reviewEventsSchema = z.array(z.object({
  id: z.uuid(),
  organization_id: z.uuid(),
  title: z.string(),
  summary: z.string(),
  description: z.string(),
  category: z.string(),
  city: z.string(),
  region: z.string(),
  venue: z.string(),
  starts_at: z.iso.datetime(),
  ends_at: z.iso.datetime().nullable(),
  price_xaf: z.number().int().nonnegative(),
  capacity: z.number().int().positive().nullable(),
  cover_image_path: z.string().nullable(),
  created_at: z.iso.datetime(),
}))

const organizationSchema = z.array(z.object({ id: z.uuid(), name: z.string() }))
const ticketTierSchema = z.array(z.object({
  event_id: z.uuid(),
  name: z.string(),
  price_xaf: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
}))

function formatCameroonDate(value: string) {
  return new Intl.DateTimeFormat('en-CM', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Africa/Douala',
  }).format(new Date(value))
}

export async function AdminEventReviewPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams
  const requestedPage = Number(params.page)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const pageSize = 50
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Event moderation is unavailable</span><p>Moderation tools are not available in this deployment. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/admin/events')}`)
  if (!(await isPlatformAdmin(session.supabase, session.user.id))) {
    return <main className="auth-page"><section className="customer-empty"><span>Administrator access required</span><p>This account does not have permission to review event submissions.</p><a className="button button-dark" href="/account">Return to your account</a></section></main>
  }

  const { data: eventRows, error: eventError, count: eventCount } = await session.supabase
    .from('events')
    .select('id,organization_id,title,summary,description,category,city,region,venue,starts_at,ends_at,price_xaf,capacity,cover_image_path,created_at', { count: 'exact' })
    .eq('status', 'pending_review')
    .order('created_at', { ascending: true })
    .range((page - 1) * pageSize, page * pageSize - 1)

  if (eventError) {
    console.error('Unable to load event review queue:', eventError.message)
    throw new Error('Could not load the event review queue.')
  }
  const events = reviewEventsSchema.safeParse(eventRows)
  if (!events.success) {
    console.error('Supabase returned an invalid event review queue shape.')
    throw new Error('Could not load the event review queue.')
  }

  const eventIds = events.data.map((event) => event.id)
  const totalCount = eventCount ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const organizationIds = [...new Set(events.data.map((event) => event.organization_id))]
  const [organizationResult, tierResult] = eventIds.length > 0
    ? await Promise.all([
      session.supabase.from('organizations').select('id,name').in('id', organizationIds),
      session.supabase.from('ticket_tiers').select('event_id,name,price_xaf,capacity').in('event_id', eventIds).order('created_at', { ascending: true }),
    ])
    : [{ data: [], error: null }, { data: [], error: null }]

  if (organizationResult.error) {
    console.error('Unable to load event review organizations:', organizationResult.error.message)
    throw new Error('Could not load event organizer details.')
  }
  if (tierResult.error) {
    console.error('Unable to load event review ticket tiers:', tierResult.error.message)
    throw new Error('Could not load event ticket details.')
  }

  const organizations = organizationSchema.safeParse(organizationResult.data)
  const tiers = ticketTierSchema.safeParse(tierResult.data)
  if (!organizations.success || !tiers.success) {
    console.error('Supabase returned invalid event review details.')
    throw new Error('Could not load event review details.')
  }

  const organizationNames = new Map(organizations.data.map((organization) => [organization.id, organization.name]))
  if (events.data.some((event) => !organizationNames.has(event.organization_id))) {
    console.error('An event in the review queue has no accessible organizer record.')
    throw new Error('Could not load event organizer details.')
  }
  const ticketsByEvent = new Map<string, typeof tiers.data>()
  for (const tier of tiers.data) {
    const eventTiers = ticketsByEvent.get(tier.event_id) ?? []
    eventTiers.push(tier)
    ticketsByEvent.set(tier.event_id, eventTiers)
  }

  const reviewItems = await Promise.all(events.data.map(async (event) => {
    let coverImageUrl: string | null = null
    if (event.cover_image_path) {
      const { data, error } = await session.supabase.storage.from('event-covers').createSignedUrl(event.cover_image_path, 300)
      if (error) {
        console.error(`Unable to preview event cover for ${event.id}:`, error.message)
        throw new Error('Could not load an event cover for review.')
      }
      coverImageUrl = data.signedUrl
    }

    return {
      ...event,
      organizationName: organizationNames.get(event.organization_id)!,
      ticketTiers: ticketsByEvent.get(event.id) ?? [],
      coverImageUrl,
    }
  }))

  return <main className="portal-layout"><section className="portal-main admin-review-page">
    <header className="portal-header"><div><p className="section-kicker">EVENTIA · ADMINISTRATION</p><h1>Event review queue</h1><p>Review submitted listings before they appear publicly. Only approved listings are published.</p></div><a className="button button-light" href="/admin/dashboard">Admin overview</a></header>
    <p className="portal-notice" role="status">Page {page} of {totalPages} · {totalCount} submissions waiting. Rejections require a reason and return feedback to the organizer.</p>
    {reviewItems.length === 0
      ? <section className="portal-overview"><h2>{totalCount === 0 ? 'Review queue is clear' : 'No submissions on this page'}</h2><p>{totalCount === 0 ? 'There are no events waiting for approval.' : 'The review queue changed while you were browsing.'}</p><a className="button button-light" href={totalCount === 0 ? '/admin/dashboard' : `/admin/events?page=${totalPages}`}>{totalCount === 0 ? 'Return to administration' : 'Go to the latest queue page'}</a></section>
      : <section className="admin-review-list" aria-label="Events awaiting review">
        {reviewItems.map((event) => <article className="admin-review-card" key={event.id}>
          {event.coverImageUrl && <img className="admin-review-cover" src={event.coverImageUrl} alt={`Cover image submitted for ${event.title}`} />}
          <div className="admin-review-body">
            <div className="admin-review-heading"><div><p className="section-kicker">SUBMITTED BY {event.organizationName}</p><h2>{event.title}</h2><p>{event.category} · {event.city}, {event.region} · {event.venue}</p></div><span className="organizer-event-status">Pending review</span></div>
            <p className="admin-review-date">Event: {formatCameroonDate(event.starts_at)} · Submitted: {formatCameroonDate(event.created_at)}</p>
            {event.ends_at && <p className="admin-review-date">Ends: {formatCameroonDate(event.ends_at)}</p>}
            <p className="admin-review-summary">{event.summary || event.description}</p>
            <details className="admin-review-description"><summary>Read full event description</summary><p>{event.description}</p></details>
            <section className="admin-review-tiers" aria-label={`Ticket tiers for ${event.title}`}>
              <h3>Ticket tiers</h3>
              {event.ticketTiers.length === 0
                ? <p>No ticket tiers were found for this submission.</p>
                : <ul>{event.ticketTiers.map((tier) => <li key={`${event.id}-${tier.name}`}>{tier.name} · {tier.price_xaf.toLocaleString('en')} XAF · capacity {tier.capacity.toLocaleString('en')}</li>)}</ul>}
            </section>
            {event.capacity && <p className="admin-review-date">Event capacity: {event.capacity.toLocaleString('en')}</p>}
            <AdminEventReviewForm eventId={event.id} />
          </div>
        </article>)}
      </section>}
    {totalCount > 0 && <nav className="admin-review-pagination" aria-label="Review queue pages">
      {page > 1 ? <a className="button button-light" href={`/admin/events?page=${page - 1}`}>Previous page</a> : <span />}
      {page < totalPages && <a className="button button-light" href={`/admin/events?page=${page + 1}`}>Next page</a>}
    </nav>}
  </section></main>
}
