'use client'

import { CalendarDays, Heart, MapPin } from 'lucide-react'
import { formatDate, formatPrice, type EventRecord } from '@/lib/catalog-data'
import { useSavedEvents } from '@/components/use-saved-events'

export function SavedEventsPanel({ events }: { events: EventRecord[] }) {
  const { savedSlugs, error, ready, saving, loadFailed, accountSynced, toggleSaved, refresh } = useSavedEvents()
  const savedEvents = events.filter((event) => savedSlugs.includes(event.slug))

  if (error) return <div className="portal-notice" role="alert"><p>{error}</p>{loadFailed && <button type="button" className="text-link" onClick={() => void refresh()}>Retry</button>}</div>
  if (!ready) return <p className="portal-notice" role="status">Loading your saved events…</p>
  if (!savedEvents.length) return <section className="customer-empty"><span>No saved upcoming events</span><p>Save a published event and it will appear here{accountSynced ? ' on any device when you sign in' : ' on this device'}.</p><a className="button button-dark" href="/events">Discover events</a></section>

  return <section aria-label="Saved events">
    <p className="status-note">{accountSynced ? 'Synced to your Eventia account.' : 'Saved on this device only. Sign in to sync favorites across devices.'}</p>
    <div className="catalog-grid saved-event-grid">{savedEvents.map((event) => <article className="catalog-card" key={event.slug}>
      <a className="catalog-image" href={`/events/${event.slug}`}>{event.image && <img src={event.image} alt="" loading="lazy" />}<span className="catalog-tag">{event.category}</span></a>
      <button type="button" className="catalog-save saved" aria-pressed="true" aria-label={`Remove ${event.title} from saved events`} disabled={saving} onClick={() => void toggleSaved(event.slug)}><Heart fill="currentColor" /></button>
      <div className="catalog-copy"><p className="catalog-date"><CalendarDays /> {formatDate(event.date)} · {event.time}</p><a href={`/events/${event.slug}`}><h3>{event.title}</h3></a><p className="catalog-place"><MapPin /> {event.venue}, {event.city}, {event.region}</p><div className="catalog-bottom"><strong>{formatPrice(event.price)}</strong><a href={`/events/${event.slug}`}>View event →</a></div></div>
    </article>)}</div>
  </section>
}
