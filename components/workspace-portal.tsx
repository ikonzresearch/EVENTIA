import { ArrowLeft, Ticket } from 'lucide-react'
import { SavedEventsPanel } from '@/components/saved-events-panel'
import type { EventRecord } from '@/lib/catalog-data'
import { signOutAction } from '@/app/auth/actions'

type Link = { title: string, href: string }
type PortalProps = {
  title: string
  description: string
  links: Link[]
  kind: 'organizer' | 'admin' | 'scanner' | 'customer' | 'support'
  route: string
  userEmail: string
  events: EventRecord[]
  eventLoadStatus: 'ready' | 'not-configured' | 'error'
}

export function WorkspacePortal({ title, description, links, kind, route, userEmail, events, eventLoadStatus }: PortalProps) {
  if (route === '/account/favorites') return <main className="portal-layout"><section className="portal-main"><header className="portal-header"><div><p className="section-kicker">YOUR ACCOUNT</p><h1>{title}</h1><p>Manage your saved events and keep them synced across devices.</p></div></header>{eventLoadStatus === 'error' ? <p className="portal-notice" role="alert">Saved event details could not be loaded. Please try again later.</p> : eventLoadStatus === 'not-configured' ? <p className="portal-notice" role="status">Saved event details will appear when the live event catalog is connected.</p> : <SavedEventsPanel events={events} />}</section></main>

  const message = route === '/account/orders'
    ? 'No orders are available. Ticket checkout is paused while Eventia approves a marketplace-compatible payment provider.'
    : route === '/account/profile'
      ? 'Profile editing is not enabled yet. Your account is signed in, and no profile changes have been made.'
      : route.startsWith('/scanner')
        ? 'Ticket scanning is not enabled. Do not use this page to validate entry.'
        : route.startsWith('/admin')
          ? 'This administration function is not enabled yet. No platform records or actions are available here.'
          : route.startsWith('/organizer')
            ? 'This organizer function is not enabled yet. No event, attendee, or financial records are displayed or changed here.'
            : 'This account function is not available yet. No records have been changed.'

  return <main className="portal-layout">
    <aside className="portal-sidebar">
      <a className="brand" href="/"><span className="brand-mark"><Ticket /></span><span>EVENT<span className="brand-accent">.</span>PLATFORM</span></a>
      <span className="portal-mode">{kind.toUpperCase()} WORKSPACE</span>
      <nav aria-label={`${kind} workspace`}>{links.map((item) => <a key={item.href} className={route === item.href ? 'current' : ''} href={item.href}>{item.title}</a>)}</nav>
      <div className="portal-account"><strong>{userEmail}</strong><form action={signOutAction}><button className="portal-signout">Sign out</button></form></div>
    </aside>
    <section className="portal-main">
      <header className="portal-header"><div><p className="section-kicker">{kind.toUpperCase()} WORKSPACE</p><h1>{title}</h1><p>{description}</p></div></header>
      <section className="portal-overview" role="status"><h2>Not available yet</h2><p>{message}</p><div className="overview-actions"><a className="button button-dark" href="/events">Explore events</a><a className="button button-light" href="/"><ArrowLeft /> Home</a></div></section>
    </section>
  </main>
}
