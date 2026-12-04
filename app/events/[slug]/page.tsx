import { notFound } from 'next/navigation'
import { ShareEventButton } from '@/components/share-event-button'
import { SaveEventButton } from '@/components/save-event-button'
import { getPublicEvent } from '@/lib/repositories/public-event-repository'
import { formatDate, formatPrice } from '@/lib/catalog-data'
import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await getPublicEvent(slug)

  if (result.status !== 'ready') {
    return <main className="event-detail-page"><a className="back-link" href="/events"><ArrowLeft /> All events</a><section className="customer-empty"><span>{result.status === 'not-configured' ? 'Event service not connected' : 'Event listings are temporarily unavailable'}</span><p>{result.status === 'not-configured' ? 'Connect Supabase to view published event details.' : result.message}</p></section></main>
  }
  if (!result.event) notFound()

  const event = result.event
  return <main className="event-detail-page">
    <a className="back-link" href="/events"><ArrowLeft /> All events</a>
    <div className="detail-layout">
      <article>
        {event.image && <img className="detail-cover" src={event.image} alt={`${event.title} event`} />}
        <p className="section-kicker">{event.category} · {event.city} · {event.region}</p>
        <h1>{event.title}</h1>
        <p className="detail-description">{event.description}</p>
        <SaveEventButton slug={event.slug} title={event.title} />
        <div className="detail-facts"><p><CalendarDays />{formatDate(event.date)} at {event.time}</p><p><MapPin />{event.venue}, {event.city}, {event.region}, Cameroon</p></div>
        {event.organizerSlug && <section className="organizer-mini"><span className="organizer-avatar">{event.organizer.slice(0, 1)}</span><div><small>Presented by</small><a href={`/organizers/${event.organizerSlug}`}><strong>{event.organizer}</strong></a></div><a className="text-link" href={`/organizers/${event.organizerSlug}`}>View organizer →</a></section>}
        <section className="detail-policy"><h2>Before you go</h2><p>Confirm event details and entry requirements with the organizer before making travel plans. Eventia checkout is not available yet.</p><ShareEventButton /></section>
      </article>
      <aside className="ticket-panel"><h2>Ticket sales are not open</h2><p>{formatDate(event.date)} · {event.city}, {event.region}</p><strong>{formatPrice(event.price)}</strong><p>We are holding checkout until a payment provider with marketplace settlement support is approved. This listing does not reserve a ticket.</p><a className="button button-dark" href={`/organizers/${event.organizerSlug ?? ''}`}>Contact the organizer</a></aside>
    </div>
  </main>
}
