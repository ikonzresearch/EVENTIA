import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'
import { getOrganizerOrganizations } from '@/lib/repositories/organizer-event-repository'

const organizerEventsSchema = z.array(z.object({
  id: z.uuid(),
  title: z.string(),
  status: z.enum(['draft', 'pending_review', 'published', 'rejected', 'cancelled']),
  starts_at: z.iso.datetime(),
  city: z.string(),
  region: z.string(),
  category: z.string(),
  moderation_note: z.string().nullable(),
}))

export async function EventListPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Supabase is not configured</span><p>Your event list requires the configured Supabase project and applied event-authoring migrations.</p><a className="button button-dark" href="/login">Account setup</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/organizer/events')}`)

  const organizations = await getOrganizerOrganizations(session.supabase, session.user.id)
  if (organizations.length === 0) redirect('/organizer/onboarding')

  const { data, error } = await session.supabase
    .from('events')
    .select('id,title,status,starts_at,city,region,category,moderation_note')
    .in('organization_id', organizations.map((organization) => organization.id))
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Unable to load organizer events:', error.message)
    throw new Error('Could not load your events.')
  }
  const parsedEvents = organizerEventsSchema.safeParse(data)
  if (!parsedEvents.success) {
    console.error('Supabase returned organizer events with an invalid list shape.')
    throw new Error('Could not load your events.')
  }

  const notice = params.status === 'submitted'
    ? 'Your event is in the review queue. It will not appear publicly until approved.'
    : params.status === 'saved'
      ? 'Your event draft has been saved.'
      : undefined

  return <main className="portal-layout"><section className="portal-main">
    <header className="portal-header"><div><p className="section-kicker">EVENTIA · ORGANIZERS</p><h1>Your events</h1><p>Manage your event drafts and review submissions.</p></div><a className="button button-dark" href="/organizer/events/create">Create event</a></header>
    {notice && <p className="portal-notice" role="status">{notice}</p>}
    {parsedEvents.data.length === 0
      ? <section className="portal-overview"><h2>No events yet</h2><p>Create a real event draft and prepare it for review. Drafts are private; only approved published listings appear in discovery.</p><a className="button button-dark" href="/organizer/events/create">Create your first event</a></section>
      : <section className="organizer-event-list" aria-label="Organizer events">{parsedEvents.data.map((event) => {
        const canEdit = event.status === 'draft' || event.status === 'pending_review' || event.status === 'rejected'
        return <article className="organizer-event-row" key={event.id}>
          <div><span className="organizer-event-status">{event.status.replace('_', ' ')}</span><h2>{event.title}</h2><p>{event.category} · {event.city}, {event.region} · {new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'Africa/Douala' }).format(new Date(event.starts_at))}</p></div>
          {event.status === 'rejected' && event.moderation_note && <p className="organizer-moderation-note"><strong>Moderator feedback:</strong> {event.moderation_note}</p>}
          {canEdit ? <a href={`/organizer/events/edit?id=${encodeURIComponent(event.id)}`}>{event.status === 'rejected' ? 'Edit and resubmit' : 'Edit event'}</a> : <span className="event-form-help">Editing is unavailable for this status.</span>}
        </article>
      })}</section>}
  </section></main>
}
