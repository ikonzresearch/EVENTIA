import { notFound, redirect } from 'next/navigation'
import { WorkspacePortal } from '@/components/workspace-portal'
import { OrganizationOnboardingForm } from '@/components/organizer/organization-onboarding-form'
import { getWorkspaceSession, hasOrganizationRole, isPlatformAdmin } from '@/lib/auth/workspace-access'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'

type Link = { title: string, href: string }

const organizerLinks: Link[] = [
  { title: 'Overview', href: '/organizer/dashboard' }, { title: 'Events', href: '/organizer/events' }, { title: 'Create event', href: '/organizer/events/create' }, { title: 'Orders', href: '/organizer/orders' }, { title: 'Attendees', href: '/organizer/attendees' }, { title: 'Promoters', href: '/organizer/promoters' }, { title: 'Analytics', href: '/organizer/analytics' }, { title: 'Finances', href: '/organizer/finances' }, { title: 'Team', href: '/organizer/team' }, { title: 'Settings', href: '/organizer/settings' },
]
const adminLinks: Link[] = [
  { title: 'Overview', href: '/admin/dashboard' }, { title: 'Users', href: '/admin/users' }, { title: 'Organizers', href: '/admin/organizers' }, { title: 'Events', href: '/admin/events' }, { title: 'Orders', href: '/admin/orders' }, { title: 'Transactions', href: '/admin/transactions' }, { title: 'Payouts', href: '/admin/payouts' }, { title: 'Promoters', href: '/admin/promoters' }, { title: 'Categories', href: '/admin/categories' }, { title: 'Locations', href: '/admin/locations' }, { title: 'Reports', href: '/admin/reports' }, { title: 'Support', href: '/admin/support' }, { title: 'Settings', href: '/admin/settings' },
]
const scannerLinks: Link[] = [{ title: 'Overview', href: '/scanner' }, { title: 'Events', href: '/scanner/events' }, { title: 'Scan tickets', href: '/scanner/scan' }, { title: 'Scan history', href: '/scanner/history' }]
const customerLinks: Link[] = [{ title: 'Account', href: '/account' }, { title: 'Profile', href: '/account/profile' }, { title: 'Orders', href: '/account/orders' }, { title: 'Favorites', href: '/account/favorites' }]

const pages: Record<string, { title: string, description: string }> = {
  '/account/profile': { title: 'Profile', description: 'Manage your account profile.' },
  '/account/orders': { title: 'Your orders', description: 'Review your Eventia ticket orders.' },
  '/account/favorites': { title: 'Saved events', description: 'Your saved upcoming events.' },
  '/orders': { title: 'Your orders', description: 'Review your Eventia ticket orders.' },
  '/checkout': { title: 'Ticket checkout', description: 'Ticket sales are not currently available.' },
  '/organizer/onboarding': { title: 'Start organizing', description: 'Create your organizer profile.' },
  '/organizer/dashboard': { title: 'Organizer overview', description: 'Manage your organizer workspace.' },
  '/organizer/events': { title: 'Your events', description: 'Manage events for your organization.' },
  '/organizer/events/create': { title: 'Create an event', description: 'Create an event for review.' },
  '/organizer/events/edit': { title: 'Edit event', description: 'Update an event.' },
  '/organizer/orders': { title: 'Orders', description: 'Review event orders.' },
  '/organizer/attendees': { title: 'Attendees', description: 'Review event attendees.' },
  '/organizer/promoters': { title: 'Promoters', description: 'Manage event promotion.' },
  '/organizer/analytics': { title: 'Analytics', description: 'Review organizer performance.' },
  '/organizer/finances': { title: 'Finances', description: 'Review organizer finances.' },
  '/organizer/team': { title: 'Team', description: 'Manage organization membership.' },
  '/organizer/settings': { title: 'Settings', description: 'Manage organization settings.' },
  '/admin': { title: 'Administration', description: 'Manage the Eventia platform.' },
  '/admin/dashboard': { title: 'Administration', description: 'Manage the Eventia platform.' },
  '/admin/users': { title: 'Users', description: 'Manage Eventia user accounts.' },
  '/admin/organizers': { title: 'Organizers', description: 'Manage organizer accounts.' },
  '/admin/events': { title: 'Event moderation', description: 'Review published and pending events.' },
  '/admin/orders': { title: 'Orders', description: 'Review marketplace orders.' },
  '/admin/transactions': { title: 'Transactions', description: 'Review payment transactions.' },
  '/admin/payouts': { title: 'Payouts', description: 'Review organizer payouts.' },
  '/admin/promoters': { title: 'Promoters', description: 'Manage promotion accounts.' },
  '/admin/categories': { title: 'Categories', description: 'Manage event categories.' },
  '/admin/locations': { title: 'Locations', description: 'Manage event locations.' },
  '/admin/reports': { title: 'Reports', description: 'Review platform reports.' },
  '/admin/support': { title: 'Support', description: 'Review customer support requests.' },
  '/admin/settings': { title: 'Platform settings', description: 'Manage platform settings.' },
  '/scanner': { title: 'Ticket scanning', description: 'Manage assigned event entry.' },
  '/scanner/events': { title: 'Assigned events', description: 'View assigned events.' },
  '/scanner/scan': { title: 'Scan tickets', description: 'Validate event tickets.' },
  '/scanner/history': { title: 'Scan history', description: 'Review ticket scan history.' },
  '/about': { title: 'About Eventia', description: 'Discover events and experiences across Cameroon.' },
  '/contact': { title: 'Contact Eventia', description: 'Contact and support information.' },
  '/help': { title: 'Help centre', description: 'Answers about Eventia accounts, event listings and ticket sales.' },
  '/faq': { title: 'Frequently asked questions', description: 'Answers to common Eventia questions.' },
  '/privacy': { title: 'Privacy notice — under review', description: 'The privacy notice requires operator details and legal review before launch.' },
  '/terms': { title: 'Terms — under review', description: 'The terms require legal review before launch.' },
  '/cookies': { title: 'Cookies — under review', description: 'Cookie disclosures require review before launch.' },
  '/refund-policy': { title: 'Refund policy — under review', description: 'Refund terms require approval before ticket sales begin.' },
  '/organizer-terms': { title: 'Organizer terms — under review', description: 'Organizer terms require legal review before launch.' },
  '/accessibility': { title: 'Accessibility', description: 'Eventia is being built to support accessible event discovery.' },
  '/security': { title: 'Security', description: 'Security setup and operational controls.' },
  '/data-deletion': { title: 'Data deletion', description: 'Information about account and data deletion.' },
  '/promoters': { title: 'Promote events', description: 'Event promotion tools are not currently available.' },
}

function PublicInfoPage({ route, page }: { route: string, page: { title: string, description: string } }) {
  return <main className="public-info-page"><p className="section-kicker">EVENTIA · CAMEROON</p><h1>{page.title}</h1><p className="public-info-lead">{page.description}</p>
    {route === '/help' || route === '/faq' ? <section className="info-block">
      <h2>Can I buy tickets?</h2><p>No. Checkout is paused while Eventia reviews a payment provider that supports marketplace settlements.</p>
      <h2>Where do public events come from?</h2><p>Only events published by organizers through the Eventia platform appear in the event catalog.</p>
      <h2>Can I create an organizer account?</h2><p>You can register and create an organizer profile. Event publishing and ticket sales are being connected.</p>
      <a className="button button-dark" href="/events">Browse the event calendar</a>
    </section>
      : route === '/contact' ? <section className="info-block"><h2>Support channels are being set up</h2><p>No contact form is available yet. Do not send sensitive account or payment details through this website.</p><a className="button button-light" href="/help">Visit the help centre</a></section>
        : route === '/about' ? <section className="info-block"><h2>Local event discovery</h2><p>Eventia is being built to connect audiences and event organizers across Cameroon, with prices displayed in XAF.</p><a href="/cities">Explore Cameroon cities →</a></section>
          : route === '/accessibility' ? <section className="info-block"><h2>Accessibility commitments</h2><p>Eventia uses semantic headings and labeled controls, supports keyboard navigation in standard controls, and honors reduced-motion preferences. Please report specific barriers through the support channel once it is available.</p></section>
            : route === '/security' ? <section className="info-block"><h2>Current security setup</h2><p>Supabase cookie-backed authentication and row-level security policies are prepared in the project migration. They remain inactive until a Supabase project is configured and the migration is applied. Checkout, ticket validation, and account data tools are not enabled.</p></section>
              : route === '/data-deletion' ? <section className="info-block"><h2>Account deletion requests</h2><p>Account deletion operations and a support channel are not yet enabled. Do not create an account until the service operator publishes its data-handling and deletion process.</p></section>
                : route === '/promoters' ? <section className="info-block"><h2>Promotion tools are not available</h2><p>Event referral tracking, commissions and payouts are not enabled.</p><a className="button button-dark" href="/events">Explore events</a></section>
                  : <section className="info-block legal-draft"><h2>Not ready for launch</h2><p>This document is not a final policy. It requires accurate operator details and review by qualified legal counsel before the service opens to customers or collects personal information.</p></section>}
  </main>
}

export default async function GenericRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ event?: string, quantity?: string }>
}) {
  const { slug } = await params
  const route = `/${slug.join('/')}`
  const page = pages[route]
  if (!page) notFound()

  if (route === '/checkout' || route === '/orders') {
    return <main className="checkout-page"><p className="section-kicker">TICKET SALES PAUSED</p><h1>{page.title}</h1><p>{page.description}</p><div className="checkout-summary"><h2>Checkout is not available</h2><p>No payment is taken, no ticket is reserved, and no order is created. Eventia will reopen ticket sales after a marketplace-compatible payment provider is approved.</p><a href="/events" className="button button-dark">Browse events</a></div></main>
  }

  if (route === '/help' || route === '/faq' || route === '/about' || route === '/contact' || route === '/privacy' || route === '/terms' || route === '/cookies' || route === '/refund-policy' || route === '/organizer-terms' || route === '/accessibility' || route === '/security' || route === '/data-deletion' || route === '/promoters') {
    return <PublicInfoPage route={route} page={page} />
  }

  const isAdmin = route.startsWith('/admin')
  const isOrganizer = route.startsWith('/organizer')
  const isScanner = route.startsWith('/scanner')
  const isCustomer = route.startsWith('/account')
  const kind = isAdmin ? 'admin' : isScanner ? 'scanner' : isOrganizer ? 'organizer' : isCustomer ? 'customer' : 'support'
  const links = isAdmin ? adminLinks : isScanner ? scannerLinks : isOrganizer ? organizerLinks : customerLinks

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Account service not connected</span><p>Add Supabase project values from <code>.env.example</code> and apply the ordered database migrations.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent(route)}`)

  if (isAdmin && !(await isPlatformAdmin(session.supabase, session.user.id))) {
    return <main className="auth-page"><section className="customer-empty"><span>Administrator access required</span><p>This account does not have permission to access platform administration.</p><a className="button button-dark" href="/account">Return to your account</a></section></main>
  }

  if (isOrganizer && route === '/organizer/onboarding') {
    if (await hasOrganizationRole(session.supabase, session.user.id, ['owner', 'editor'])) redirect('/organizer/events')
    return <main className="portal-layout"><section className="portal-main"><header className="portal-header"><div><p className="section-kicker">EVENTIA · ORGANIZERS</p><h1>{page.title}</h1><p>{page.description}</p></div></header><OrganizationOnboardingForm /></section></main>
  }

  if (isOrganizer || isScanner) {
    const roles = isScanner ? ['owner', 'scanner'] as const : ['owner', 'editor'] as const
    const permitted = await hasOrganizationRole(session.supabase, session.user.id, [...roles])
    if (!permitted) redirect('/organizer/onboarding')
  }

  const eventResult = route === '/account/favorites' ? await getPublicEvents() : null
  return <WorkspacePortal title={page.title} description={page.description} links={links} kind={kind} route={route} userEmail={session.user.email ?? 'Signed-in account'} events={eventResult?.events ?? []} eventLoadStatus={eventResult?.status ?? 'ready'} />
}
