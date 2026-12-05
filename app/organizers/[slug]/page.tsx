import { notFound } from 'next/navigation'
import { getPublicOrganization } from '@/lib/repositories/public-organization-repository'
import { formatDate, formatPrice } from '@/lib/catalog-data'

export const dynamic = 'force-dynamic'

export default async function OrganizerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await getPublicOrganization(slug)
  if (result.status === 'ready' && !result.organization) notFound()
  if (result.status !== 'ready') {
    return <main className="organizer-profile"><a className="back-link" href="/organizers">← All organizers</a><section className="customer-empty"><span>Organizer profile unavailable</span><p>{result.status === 'not-configured' ? 'Organizer profiles are temporarily unavailable. Please try again later.' : 'We could not load this organizer. Please try again later.'}</p></section></main>
  }

  const organizer = result.organization
  if (!organizer) notFound()

  return <main className="organizer-profile"><a className="back-link" href="/organizers">← All organizers</a><div className="profile-banner"><span>{organizer.name.slice(0, 1)}</span><div><p className="section-kicker">EVENT ORGANIZER</p><h1>{organizer.name}</h1><p>{organizer.description}</p></div></div><section className="profile-events"><h2>Published events from {organizer.name}</h2>{result.events.length ? <div className="related-grid">{result.events.map((event) => <a key={event.slug} href={`/events/${event.slug}`}>{event.image && <img src={event.image} alt="" loading="lazy" />}<strong>{event.title}</strong><span>{formatDate(event.date)} · {event.city} · {formatPrice(event.price)}</span></a>)}</div> : <p>No upcoming events are currently published.</p>}</section></main>
}
