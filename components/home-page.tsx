'use client'

import { useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Heart,
  MapPin,
  Menu,
  Music2,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { CharacterScene } from '@/components/character-scene'
import { useSavedEvents } from '@/components/use-saved-events'
import type { EventRecord } from '@/lib/catalog-data'
import { cities, featuredCities, formatPrice } from '@/lib/catalog-data'
import { getCityImageUrl } from '@/lib/city-imagery'
import { getEventImageSrcSet, getEventImageUrl } from '@/lib/event-imagery'

type HomepageEvent = { title: string, date: string, day: string, location: string, city: string, region: string, price: string, category: string, image: string, featured?: boolean, slug: string, startsAt: string }

const categories = [
  { label: 'Music', slug: 'music', image: 'music', icon: Music2, color: 'coral' },
  { label: 'Nightlife', slug: 'nightlife', image: 'nightlife', icon: Sparkles, color: 'violet' },
  { label: 'Business', slug: 'business', image: 'business', icon: Users, color: 'gold' },
  { label: 'Sports', slug: 'sports', image: 'sports', icon: Zap, color: 'mint' },
  { label: 'Culture', slug: 'food-culture', image: 'food', icon: Compass, color: 'sky' },
] as const

export default function HomePage({
  liveEvents,
  eventStatus,
  organizers,
  organizerStatus,
}: {
  liveEvents: EventRecord[]
  eventStatus: 'ready' | 'not-configured' | 'error'
  organizers: { slug: string, name: string, description: string }[]
  organizerStatus: 'ready' | 'not-configured' | 'error'
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { savedSlugs, toggleSaved, error: savedEventsError } = useSavedEvents()
  const [city, setCity] = useState('All cities')
  const [activeTab, setActiveTab] = useState('Trending')

  const events: HomepageEvent[] = liveEvents.map((event) => {
    const startsAt = new Date(`${event.date}T${event.time}:00+01:00`)
    return {
      title: event.title,
      date: new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short' }).format(startsAt),
      day: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(startsAt).toUpperCase(),
      location: event.venue,
      city: event.city,
      region: event.region,
      price: formatPrice(event.price),
      category: event.category,
      image: event.image ?? '',
      featured: true,
      slug: event.slug,
      startsAt: event.date,
    }
  })

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesQuery = !query || `${event.title} ${event.category} ${event.city} ${event.region}`.toLowerCase().includes(query.toLowerCase())
    const matchesCity = city === 'All cities' || event.city === city
    const date = new Date(`${event.startsAt}T12:00:00`)
    const now = new Date()
    const matchesTab = activeTab === 'Free events' ? event.price === 'Free' : activeTab === 'Trending' ? true : date >= now && date.getTime() <= now.getTime() + 7 * 86400000
    return matchesQuery && matchesCity && matchesTab
  }), [events, query, city, activeTab])

  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaf8] text-[#1e1c1b]">
      <div className="announcement"><span className="pulse-dot" /> Made for memorable moments across Cameroon <ArrowRight aria-hidden="true" /></div>
      <nav className="site-nav" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="Eventia home"><span className="brand-mark"><Ticket aria-hidden="true" /></span><span>EVENTIA</span></a>
        <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
          <a href="/events">Discover</a><a href="/events?sort=soonest">Upcoming events</a><a href="/categories">Categories</a><a href="/organizers">Organizers</a><a href="/organizer/events/create">Create event</a><a href="/help">Help</a>
          <a className="mobile-signin" href="/account/favorites">Saved events{savedSlugs.length ? ` (${savedSlugs.length})` : ''}</a><a className="mobile-signin" href="/login">Sign in</a>
        </div>
        <div className="nav-actions"><a className="signin" href="/account/favorites">Saved events{savedSlugs.length ? ` (${savedSlugs.length})` : ''}</a><a className="signin" href="/login">Sign in</a><a className="nav-cta" href="/organizer/events/create">Create event <ArrowRight aria-hidden="true" /></a><button className="menu-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
      </nav>

      <section id="top" className="hero-section">
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
        <div className="hero-copy reveal-up"><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT STORY STARTS HERE</div><h1>Find the <em>feeling.</em><br />Keep the memory.</h1><p className="hero-description">Discover the concerts, nights out, ideas and moments that make Cameroon come alive.</p>
          <div className="hero-buttons"><a className="button button-dark" href="/events">Explore events <ArrowRight aria-hidden="true" /></a><a className="button button-quiet" href="/organizer/events/create">Create an event <span className="button-circle"><ArrowRight aria-hidden="true" /></span></a></div>
        </div>
        <div className="hero-art reveal-scale" aria-label="A colorful collage representing live events"><div className="shape shape-circle" /><div className="shape shape-square" /><div className="shape shape-ring" /><div className="hero-photo"><img src={getEventImageUrl('music', 1280)} srcSet={getEventImageSrcSet('music')} sizes="(max-width: 680px) 65vw, 30vw" alt="Crowd enjoying a live concert" fetchPriority="high" /></div><CharacterScene className="hero-character" /><div className="floating-note note-one">LIVE<br /><strong>LOUD</strong></div><div className="floating-note note-two">LIVE<br /><strong>TOGETHER</strong></div><div className="hero-ticket"><Ticket aria-hidden="true" /><span>YOUR<br /><strong>PASS</strong></span></div></div>
        <a className="scroll-cue" href="#discover"><span>SCROLL TO DISCOVER</span><span className="scroll-line" /></a>
      </section>

      <section id="discover" className="search-section"><div className="section-kicker">THE GOOD STUFF, CLOSE TO YOU</div><div className="search-row"><div className="search-box"><Search aria-hidden="true" /><input aria-label="Search events" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events, artists, organizers..." /></div><div className="select-wrap"><MapPin aria-hidden="true" /><select aria-label="Filter by city" value={city} onChange={(event) => setCity(event.target.value)}><option>All cities</option>{cities.map((item) => <option key={item.slug}>{item.name}</option>)}</select><ChevronDown aria-hidden="true" /></div><a className="button button-coral" href={`/events?${new URLSearchParams({ ...(query ? { query } : {}), ...(city !== 'All cities' ? { city } : {}) }).toString()}`}>Browse all <ArrowRight aria-hidden="true" /></a></div>{query && <p className="search-result">Showing {filteredEvents.length} results for <strong>“{query}”</strong></p>}</section>

      <section id="categories" className="content-section categories-section"><div className="section-header"><div><div className="section-kicker">EXPLORE YOUR MOOD</div><h2>Something for <em>everyone.</em></h2></div><a className="text-link" href="/categories">View all categories <ArrowRight aria-hidden="true" /></a></div><div className="category-grid">{categories.map(({ label, slug, image, icon: Icon, color }) => <a className={`category-tile category-photo-tile ${color}`} href={`/categories/${slug}`} key={label}><img src={getEventImageUrl(image, 1280)} srcSet={getEventImageSrcSet(image)} sizes="(max-width: 680px) 45vw, 16vw" alt="" loading="lazy" /><span className="category-photo-shade" /><Icon aria-hidden="true" /><span className="category-photo-title">{label}</span><ArrowRight aria-hidden="true" /></a>)}</div></section>

      <section id="upcoming" className="content-section events-section"><div className="section-header"><div><div className="section-kicker">PUBLISHED BY LOCAL ORGANIZERS</div><h2>Make plans worth <em>keeping.</em></h2></div><div className="event-tabs">{["Trending", "This week", "Free events"].map((tab) => <button key={tab} type="button" aria-pressed={activeTab === tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div></div>{savedEventsError && <p className="portal-notice" role="status">{savedEventsError}</p>}{filteredEvents.length === 0 && <div className="homepage-empty"><strong>{eventStatus === 'ready' ? 'No events match these filters.' : eventStatus === 'error' ? 'Live events are temporarily unavailable.' : 'Event listings are unavailable.'}</strong><p>{eventStatus === 'ready' ? liveEvents.length ? 'Try another city or tab.' : 'Check back soon as local organizers publish events.' : 'Please try again later.'}</p><a className="text-link" href="/events">Browse the event calendar &rarr;</a></div>}<div className="event-grid">{filteredEvents.slice(0, 3).map((event, index) => <EventCard key={event.title} event={event} index={index} favorite={savedSlugs.includes(event.slug)} onFavorite={() => toggleSaved(event.slug)} />)}</div><div className="event-grid small-grid">{filteredEvents.slice(3).map((event, index) => <EventCard key={event.title} event={event} index={index + 3} favorite={savedSlugs.includes(event.slug)} onFavorite={() => toggleSaved(event.slug)} />)}</div></section>

      <section className="cities-section"><div className="cities-copy"><div className="section-kicker">WHERE THE ENERGY IS</div><h2>All 10 regions.<br /><em>One shared scene.</em></h2><p>From Douala to Maroua, every region has its own rhythm. Find your people in the city, town or village you call home.</p><a className="button button-dark" href="/cities">Explore Cameroon <ArrowRight aria-hidden="true" /></a></div><div className="city-collage">{featuredCities.map((item) => <a className="city-region-card" key={item.slug} href={`/cities/${item.slug}`}><img src={getCityImageUrl(item.imageKey)} alt={item.imageAlt} loading="lazy" /><span className="city-region-card-shade" /><span className="city-region-card-copy"><small>{item.region}</small><strong>{item.name}</strong></span></a>)}</div></section>

      <section className="featured-organizers"><div className="section-kicker">THE PEOPLE BEHIND THE MOMENTS</div><div className="section-header"><h2>Meet local <em>organizers.</em></h2><a className="text-link" href="/organizers">View organizers <ArrowRight aria-hidden="true" /></a></div>{organizers.length ? <div className="featured-organizer-grid">{organizers.slice(0, 3).map((organizer) => <a href={`/organizers/${organizer.slug}`} key={organizer.slug}><span>{organizer.name.slice(0, 2).toUpperCase()}</span><strong>{organizer.name}</strong><small>{organizer.description}</small></a>)}</div> : <div className="homepage-empty"><strong>{organizerStatus === 'ready' ? 'Organizer profiles will appear here.' : organizerStatus === 'error' ? 'Organizer profiles are temporarily unavailable.' : 'Organizer profiles are unavailable.'}</strong><p>{organizerStatus === 'ready' ? 'We only show organizers who have published events on Eventia.' : 'Please try again later.'}</p><a className="text-link" href="/organizer">Create an organizer account →</a></div>}</section>

      <section id="organizers" className="organizer-section"><div className="organizer-shape" /><div className="organizer-content"><div className="section-kicker light">FOR THE ONES WHO MAKE IT HAPPEN</div><h2>Turn your <em>idea</em><br />into an experience.</h2><p>Prepare events for review, share published listings, and manage complimentary admissions. Paid ticket sales are not available yet.</p><a className="button button-light" href="/organizer">Start creating <ArrowRight aria-hidden="true" /></a></div><CharacterScene role="organizer" className="organizer-character" /><div className="organizer-card"><div className="organizer-avatar"><Users aria-hidden="true" /></div><span className="organizer-label">ORGANIZER MODE</span><strong>Make it<br />unforgettable.</strong><div className="organizer-lines"><i /><i /><i /></div></div></section>

      <section className="trust-section"><div className="trust-intro"><div className="section-kicker">BUILT FOR SHARED MOMENTS</div><h2>More than a ticket.<br /><em>It&apos;s your night.</em></h2></div><div className="trust-grid"><TrustItem icon={<ShieldCheck />} title="Verified publication" text="Only events published through an organizer account appear in the public catalog." /><TrustItem icon={<Check />} title="Clear information" text="Event pages show organizer-submitted details and will never invent listings." /><TrustItem icon={<Sparkles />} title="Payments on hold" text="Ticket sales remain unavailable while a marketplace-compatible payment partner is reviewed." /></div></section>

      <section className="newsletter-section"><div><div className="section-kicker">STAY IN THE LOOP</div><h2>Good things are<br /><em>coming your way.</em></h2></div><div className="newsletter-form"><p>Event updates are being prepared. No email addresses are collected at this time.</p><a href="/events" className="button button-dark">Explore the calendar <ArrowRight aria-hidden="true" /></a></div></section>

      <footer id="footer" className="footer"><div className="footer-top"><a className="brand footer-brand" href="/"><span className="brand-mark"><Ticket aria-hidden="true" /></span><span>EVENTIA</span></a><p>Make room for the moments<br />you&apos;ll talk about forever.</p><div className="footer-social"><a href="/events">Explore events</a><a href="/organizer">For organizers</a></div></div><div className="footer-bottom"><span>© 2026 Eventia · Cameroon</span><div><a href="/about">About</a><a href="/help">Help</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/cookies">Cookies</a><a href="/terms">Terms</a><a href="/refund-policy">Refunds</a><a href="/organizer-terms">Organizer terms</a><a href="/accessibility">Accessibility</a><a href="/data-deletion">Data deletion</a></div></div></footer>
    </main>
  )
}

function EventCard({ event, index, favorite, onFavorite }: { event: HomepageEvent, index: number, favorite: boolean, onFavorite: () => void }) {
  return <article className={`event-card reveal-up delay-${Math.min(index + 1, 3)}`}><div className="event-image">{event.image && <img src={event.image} alt="" />}<span className="event-date"><strong>{event.date.split(' ')[0]}</strong><small>{event.date.split(' ')[1]}</small></span><button type="button" className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? `Remove ${event.title} from favorites` : `Add ${event.title} to favorites`}><Heart aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} /></button><span className="event-category">{event.category}</span></div><div className="event-info"><div><h3>{event.title}</h3><p><MapPin aria-hidden="true" /> {event.location} · {event.city}, {event.region}</p></div><strong className="event-price">{event.price}</strong></div><a className="event-link" href={`/events/${event.slug}`}>View event <ArrowRight aria-hidden="true" /></a></article>
}

function TrustItem({ icon, title, text }: { icon: React.ReactNode, title: string, text: string }) { return <div className="trust-item"><div className="trust-icon">{icon}</div><h3>{title}</h3><p>{text}</p></div> }
