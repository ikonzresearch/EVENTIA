import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { EventEditorForm, type OrganizerEventFormData } from '@/components/organizer/event-editor-form'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'
import { getOrganizerOrganizations } from '@/lib/repositories/organizer-event-repository'

const eventRowSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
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
  capacity: z.number().int().nullable(),
  cover_image_path: z.string().nullable(),
})

const ticketTierRowsSchema = z.array(z.object({
  name: z.string(),
  description: z.string(),
  price_xaf: z.number().int(),
  capacity: z.number().int(),
}))

export async function EventEditorPage({ eventId }: { eventId?: string }) {
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Supabase is not configured</span><p>Event drafts require the configured Supabase project and applied event-authoring migrations.</p><a className="button button-dark" href="/login">Account setup</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent(eventId ? `/organizer/events/edit?id=${eventId}` : '/organizer/events/create')}`)

  const organizations = await getOrganizerOrganizations(session.supabase, session.user.id)
  if (organizations.length === 0) redirect('/organizer/onboarding')
  const organizationIds = organizations.map((organization) => organization.id)

  let initialEvent: OrganizerEventFormData | undefined
  if (eventId) {
    if (!z.uuid().safeParse(eventId).success) notFound()
    const { data: event, error: eventError } = await session.supabase
      .from('events')
      .select('id,slug,organization_id,title,summary,description,category,city,region,venue,starts_at,ends_at,capacity,cover_image_path')
      .eq('id', eventId)
      .in('organization_id', organizationIds)
      .in('status', ['draft', 'pending_review', 'rejected'])
      .maybeSingle()

    if (eventError) {
      console.error('Unable to load organizer event for editing:', eventError.message)
      throw new Error('Could not load this event for editing.')
    }
    if (!event) notFound()

    const parsedEvent = eventRowSchema.safeParse(event)
    if (!parsedEvent.success) {
      console.error('Supabase returned an event with an invalid edit shape.')
      throw new Error('Could not load this event for editing.')
    }

    const { data: ticketRows, error: ticketError } = await session.supabase
      .from('ticket_tiers')
      .select('name,description,price_xaf,capacity')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true })

    if (ticketError) {
      console.error('Unable to load organizer ticket tiers:', ticketError.message)
      throw new Error('Could not load this event for editing.')
    }
    const parsedTickets = ticketTierRowsSchema.safeParse(ticketRows)
    if (!parsedTickets.success) {
      console.error('Supabase returned ticket tiers with an invalid edit shape.')
      throw new Error('Could not load this event for editing.')
    }

    const organization = organizations.find((item) => item.id === parsedEvent.data.organization_id)
    if (!organization) notFound()

    let coverImageUrl: string | null = null
    if (parsedEvent.data.cover_image_path) {
      const { data: signedImage, error: imageError } = await session.supabase
        .storage
        .from('event-covers')
        .createSignedUrl(parsedEvent.data.cover_image_path, 3600)
      if (imageError) {
        console.error('Unable to create the event-cover preview URL:', imageError.message)
      } else {
        coverImageUrl = signedImage.signedUrl
      }
    }

    initialEvent = {
      id: parsedEvent.data.id,
      slug: parsedEvent.data.slug,
      organizationId: parsedEvent.data.organization_id,
      organizationName: organization.name,
      title: parsedEvent.data.title,
      summary: parsedEvent.data.summary,
      description: parsedEvent.data.description,
      category: parsedEvent.data.category,
      city: parsedEvent.data.city,
      region: parsedEvent.data.region,
      venue: parsedEvent.data.venue,
      startsAt: parsedEvent.data.starts_at,
      endsAt: parsedEvent.data.ends_at,
      capacity: parsedEvent.data.capacity,
      coverImagePath: parsedEvent.data.cover_image_path,
      coverImageUrl,
      ticketTiers: parsedTickets.data.map((tier) => ({
        name: tier.name,
        description: tier.description,
        price: tier.price_xaf,
        capacity: tier.capacity,
      })),
    }
  }

  return <main className="portal-layout"><section className="portal-main">
    <header className="portal-header"><div>
      <p className="section-kicker">EVENTIA · ORGANIZERS</p>
      <h1>{initialEvent ? 'Edit event' : 'Create an event'}</h1>
      <p>{initialEvent ? 'Update your private draft or resubmit it for review.' : 'Prepare a real event listing for your organizer account.'}</p>
    </div><a className="button button-light" href="/organizer/events">Back to events</a></header>
    <EventEditorForm organizations={organizations} initialEvent={initialEvent} />
  </section></main>
}
