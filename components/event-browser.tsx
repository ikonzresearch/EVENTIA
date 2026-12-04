'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarDays, Heart, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { cities, formatDate, formatPrice, type EventRecord } from '@/lib/catalog-data'
import { useSavedEvents } from '@/components/use-saved-events'

function EventCard({ event, saved, onToggleSaved }: { event: EventRecord, saved: boolean, onToggleSaved: () => void }) {
  return <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .97 }} whileHover={{ y: -5 }} transition={{ duration: .22 }} className="catalog-card">
    <a className="catalog-image" href={`/events/${event.slug}`}>{event.image && <img src={event.image} alt="" loading="lazy" />}<span className="catalog-tag">{event.category}</span></a>
    <button type="button" className={`catalog-save ${saved ? 'saved' : ''}`} onClick={onToggleSaved} aria-label={saved ? `Remove ${event.title} from saved events` : `Save ${event.title}`} aria-pressed={saved}><Heart fill={saved ? 'currentColor' : 'none'} /></button>
    <div className="catalog-copy"><p className="catalog-date"><CalendarDays /> {formatDate(event.date)} · {event.time}</p><a href={`/events/${event.slug}`}><h3>{event.title}</h3></a><p className="catalog-place"><MapPin /> {event.venue}, {event.city}, {event.region}</p><div className="catalog-bottom"><strong>{formatPrice(event.price)}</strong><a href={`/events/${event.slug}`}>Details <span aria-hidden="true">→</span></a></div></div>
  </motion.article>
}

export function EventBrowser({ events, dataStatus, initialCategory, initialCity, initialQuery = '', title = 'Find your next moment', description = 'Discover events and experiences across Cameroon.', heroImage }: { events: EventRecord[], dataStatus: 'ready' | 'not-configured' | 'error', initialCategory?: string, initialCity?: string, initialQuery?: string, title?: string, description?: string, heroImage?: { src: string, srcSet?: string, alt: string } }) {
  const [query, setQuery] = useState(initialQuery)
  const [city, setCity] = useState(initialCity ?? '')
  const [category, setCategory] = useState(initialCategory ?? '')
  const [date, setDate] = useState('')
  const [freeOnly, setFreeOnly] = useState(false)
  const [sort, setSort] = useState('soonest')
  const { savedSlugs, toggleSaved, error: savedEventsError } = useSavedEvents()
  const found = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    const filtered = events.filter((event) => (!q || `${event.title} ${event.city} ${event.region} ${event.category} ${event.organizer}`.toLocaleLowerCase().includes(q)) && (!city || event.city === city) && (!category || event.category.toLocaleLowerCase() === category.toLocaleLowerCase() || (category.toLowerCase() === 'concerts' && event.category === 'Music')) && (!date || event.date === date) && (!freeOnly || event.price === 0))
    return filtered.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'trending' ? Number(b.trending) - Number(a.trending) : a.date.localeCompare(b.date))
  }, [events, query, city, category, date, freeOnly, sort])
  return <main className="catalog-page"><header className={`catalog-heading${heroImage ? ' catalog-heading-with-image' : ''}`}>{heroImage && <img className="catalog-category-image" src={heroImage.src} srcSet={heroImage.srcSet} sizes="100vw" alt={heroImage.alt} fetchPriority="high" />}<div className="catalog-heading-copy"><p className="section-kicker">EVENTIA · CAMEROON</p><h1>{title}</h1><p>{description}</p><span className="status-note">Only published events from Eventia organizers appear here.</span></div></header>
    <section className="catalog-controls" aria-label="Event filters"><label className="catalog-search"><Search /><span className="sr-only">Search events</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events, places, organizers" /></label><label><span className="sr-only">City</span><select value={city} onChange={(e) => setCity(e.target.value)}><option value="">All cities</option>{cities.map((item) => <option key={item.slug}>{item.name}</option>)}</select></label><label><span className="sr-only">Category</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{['Music','Nightlife','Business','Sports','Food & culture','Festivals','Comedy','Technology','Fashion'].map((item) => <option key={item}>{item}</option>)}</select></label><label className="date-filter"><span className="sr-only">Event date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label><label><span className="sr-only">Sort events</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="soonest">Soonest</option><option value="trending">Trending</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><label className="free-filter"><input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} /> Free</label></section>
    <div className="catalog-result"><span><SlidersHorizontal /> {found.length} {found.length === 1 ? 'event' : 'events'}</span><button type="button" onClick={() => { setQuery(''); setCity(initialCity ?? ''); setCategory(initialCategory ?? ''); setDate(''); setFreeOnly(false); setSort('soonest') }}>Clear filters</button></div>
    {savedEventsError && <p className="portal-notice" role="status">{savedEventsError}</p>}
    {dataStatus === 'not-configured' && <div className="catalog-empty"><span>Event listings are not connected yet</span><p>Connect Supabase and apply the ordered database migrations to load published events.</p><a className="button button-dark" href="/organizer">For event organizers</a></div>}
    {dataStatus === 'error' && <div className="catalog-empty" role="alert"><span>Event listings are temporarily unavailable</span><p>We could not load live events. Please try again later.</p></div>}
    {dataStatus === 'ready' && found.length > 0 && <motion.div layout className="catalog-grid"><AnimatePresence mode="popLayout">{found.map((event) => <EventCard key={event.slug} event={event} saved={savedSlugs.includes(event.slug)} onToggleSaved={() => toggleSaved(event.slug)} />)}</AnimatePresence></motion.div>}
    {dataStatus === 'ready' && found.length === 0 && <div className="catalog-empty"><span>{events.length === 0 ? 'No events are published yet' : 'Nothing on the calendar matches'}</span><p>{events.length === 0 ? 'Check back soon as local organizers publish their events.' : 'Try another city, date or search term.'}</p>{events.length > 0 && <button type="button" className="button button-dark" onClick={() => { setQuery(''); setCity(''); setCategory(''); setDate(''); setFreeOnly(false) }}>Show all events</button>}</div>}
  </main>
}
