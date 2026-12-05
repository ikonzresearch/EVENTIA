import { notFound, redirect } from 'next/navigation'
import { WorkspacePortal } from '@/components/workspace-portal'
import { OrganizationOnboardingForm } from '@/components/organizer/organization-onboarding-form'
import { getWorkspaceSession, hasOrganizationRole, isPlatformAdmin } from '@/lib/auth/workspace-access'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'
import { getSiteContacts } from '@/lib/site-contacts'

type Link = { title: string, href: string }

const organizerLinks: Link[] = [
  { title: 'Events', href: '/organizer/events' }, { title: 'Create event', href: '/organizer/events/create' }, { title: 'Complimentary tickets', href: '/organizer/attendees' },
]
const adminLinks: Link[] = [
  { title: 'Event moderation', href: '/admin/events' },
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
  '/about': { title: 'About Eventia', description: 'An event discovery and organizer platform focused on Cameroon.' },
  '/contact': { title: 'Contact Eventia', description: 'How to reach event organizers and what support is currently available.' },
  '/help': { title: 'Help centre', description: 'Practical information about accounts, event publishing, free tickets, and check-in.' },
  '/faq': { title: 'Frequently asked questions', description: 'Answers about discovering events, organizer accounts, and complimentary admission.' },
  '/privacy': { title: 'Privacy notice', description: 'What information Eventia processes, why it is used, and what remains to be configured.' },
  '/terms': { title: 'Terms of use', description: 'The current rules for using Eventia while paid ticket sales remain unavailable.' },
  '/cookies': { title: 'Cookies and local storage', description: 'How authentication cookies, saved events, and production analytics work.' },
  '/refund-policy': { title: 'Refund and cancellation information', description: 'Current ticket and payment status, including what to do if an event changes.' },
  '/organizer-terms': { title: 'Organizer terms', description: 'Responsibilities for publishing event information and issuing complimentary tickets.' },
  '/accessibility': { title: 'Accessibility', description: 'Current accessibility features and how to report a barrier.' },
  '/security': { title: 'Security information', description: 'A plain-language summary of current account, database, and ticket controls.' },
  '/data-deletion': { title: 'Data access and deletion', description: 'What you can currently remove yourself and what still requires an operator process.' },
  '/promoters': { title: 'Promote events', description: 'Referral tracking, commissions, and promoter payouts are not currently available.' },
}

type InfoSection = { title: string, paragraphs: string[], links?: { label: string, href: string }[] }

const publicInfoSections: Record<string, InfoSection[]> = {
  '/about': [
    { title: 'A home for live experiences', paragraphs: ['Eventia helps people discover published events and helps organizers prepare events for review. The platform is focused on Cameroon, with prices shown in XAF and event locations available across the country’s ten regions, including towns and villages entered by organizers.'] },
    { title: 'For audiences', paragraphs: ['Browse public event listings, explore categories and locations, and save events on this device or to a signed-in account. Event details are supplied by organizers; check the listing and organizer information before making travel plans.'] },
    { title: 'For organizers', paragraphs: ['Organizers can create an account, set up an organization, prepare event listings, and submit them for moderation. Owners and editors can issue limited complimentary tickets for published events that have a free ticket tier. Scanner access is limited to authorized organization members.'], links: [{ label: 'Organizer information', href: '/organizer' }] },
    { title: 'What is not available yet', paragraphs: ['Paid checkout, payment processing, refunds, organizer payouts, and promoter commissions are not enabled. Organizers can email complimentary ticket details when Eventia email delivery is configured; otherwise they must deliver the QR code or admission code directly to the attendee.'] },
  ],
  '/contact': [
    { title: 'Questions about a specific event', paragraphs: ['Event details and event changes are managed by the organizer. Open the event listing and use its organizer profile for event-specific questions. Do not send payment details, passwords, or identity documents through public event pages.'], links: [{ label: 'Browse published events', href: '/events' }, { label: 'Organizer directory', href: '/organizers' }] },
    { title: 'Eventia account, privacy, or security issue', paragraphs: ['Use the relevant Eventia contact address below when one is listed. If an address is not shown, the operator has not made that contact channel available yet. A message to an event organizer is not a message to Eventia support. Never email passwords, ticket admission codes, or payment details.'] },
  ],
  '/help': [
    { title: 'Creating an account', paragraphs: ['Register with an email address and password, then follow the confirmation email if email confirmation is enabled for the project. Use the password-reset link if you cannot sign in. Email delivery and redirect settings depend on the configured Supabase Auth project.'], links: [{ label: 'Sign in', href: '/login' }, { label: 'Create an account', href: '/register' }] },
    { title: 'Finding events', paragraphs: ['The public calendar shows events published through Eventia. If no events are listed, there may not yet be a published event for the selected filters. Event locations include Cameroon’s regions and places entered by organizers.'] },
    { title: 'Publishing an event', paragraphs: ['An organizer creates an account, sets up an organization, prepares an event with ticket tiers, and submits it for moderation. A submission is not public until it is approved and published. Owners and editors can update eligible drafts or rejected submissions.'], links: [{ label: 'Organizer information', href: '/organizer' }] },
    { title: 'Tickets and check-in', paragraphs: ['Paid checkout is disabled: Eventia does not take payment or create paid orders. An event organizer may issue complimentary tickets for a published event with an available free tier. If email delivery is configured, the organizer can send the ticket to the attendee; otherwise they must deliver the QR code or code directly. Each valid code is admitted once by an authorized scanner. Allow camera access for QR scanning or enter the code manually.'] },
    { title: 'Changes or event cancellation', paragraphs: ['Contact the event organizer using the event listing or organizer profile. Eventia is not processing ticket payments or refunds at this time.'] },
  ],
  '/faq': [
    { title: 'Can I buy a ticket on Eventia?', paragraphs: ['No. Paid checkout is disabled, so Eventia does not charge attendees, reserve paid inventory, or create paid orders.'] },
    { title: 'Are complimentary tickets available?', paragraphs: ['Organizers can issue capacity-limited complimentary tickets for published events with free ticket tiers. The organizer currently delivers each attendee’s QR code or code directly; Eventia does not send ticket emails.'] },
    { title: 'How do I publish an event?', paragraphs: ['Create an organizer account, set up an organization, submit an event for moderation, and wait for an administrator to publish it.'] },
    { title: 'Why is an event not visible?', paragraphs: ['Only published events appear in public discovery. Drafts and pending submissions are visible only in the organizer workflow; rejected submissions need changes and resubmission.'] },
    { title: 'How do I get help or request account deletion?', paragraphs: ['Event-specific questions should go to the organizer. A monitored platform contact address has not been chosen or published, and self-service account deletion is not available. The operator must set these processes before public launch.'] },
  ],
  '/privacy': [
    { title: 'Who operates the service', paragraphs: ['Eventia is the service name. The legal operator, jurisdiction, registered address, and monitored privacy contact have not yet been decided by the service owner. This information must be added before this notice can serve as a complete production privacy notice.'] },
    { title: 'Information the service handles', paragraphs: ['Account data can include your email address and the display name you provide. Organizer use creates organization memberships and event records, including event descriptions, venue/location, dates, ticket tiers, and uploaded cover images. Published event and organizer information is visible publicly.', 'If an organizer issues a complimentary ticket, the system stores the attendee name and optional email, event and ticket-tier identifiers, ticket status, and check-in time and staff account. The QR secret is stored as a cryptographic hash, not as the original secret. Guest saved-event slugs are stored in this browser; signed-in saved events are associated with the account.'] },
    { title: 'Why information is used', paragraphs: ['Information is used to create and secure accounts, provide event discovery and organizer tools, store saved events, review event submissions, issue and validate complimentary tickets, prevent duplicate admission, and maintain the limited scan history required by the scanner workflow. Do not include sensitive personal information in public event descriptions.'] },
    { title: 'Service providers and analytics', paragraphs: ['Supabase provides the configured authentication, database, and storage services. The project is located in Europe; the exact region identifier has not been confirmed. The application also loads Vercel Web Analytics in production to measure site usage. Provider retention settings and a complete operator-controlled deletion schedule have not been decided; the operator must confirm and publish those details.'] },
    { title: 'Payments, retention, and choices', paragraphs: ['Paid checkout is disabled and Eventia does not collect card or payment details for ticket purchases. No complete retention schedule or self-service account deletion tool is currently configured. You can remove guest saved events by clearing this browser’s Eventia local storage; signed-in saved events are stored with your account and require an operator-supported deletion process.'] },
    { title: 'Security and privacy requests', paragraphs: ['The application uses Supabase authentication and row-level access controls, and ticket secrets are stored as hashes. These technical measures do not eliminate all risk. A monitored privacy/security email and documented request-handling process have not yet been chosen. The operator must add them and obtain qualified privacy/legal review before public launch.'] },
  ],
  '/cookies': [
    { title: 'Authentication cookies', paragraphs: ['Supabase SSR authentication uses browser cookies to maintain and refresh a signed-in session. Clearing these cookies will usually sign you out. These cookies support account functionality and are not used by Eventia to run advertising campaigns.'] },
    { title: 'Saved events in browser storage', paragraphs: ['When you save events as a guest, Eventia stores event slugs in this browser’s local storage under the key eventia:saved-events:v1. This is browser storage, not a cookie. Clearing site storage removes those guest saves. Signed-in saved events are synchronized with the account instead.'] },
    { title: 'Production analytics', paragraphs: ['Vercel Web Analytics is loaded on production builds to measure site usage. The site does not currently provide an analytics preference or consent control. Review Vercel’s privacy information for its handling of analytics data. The operator must assess and configure any consent requirements for the audiences and jurisdictions served before launch.'], links: [{ label: 'Vercel Analytics privacy information', href: 'https://vercel.com/docs/analytics/privacy-policy' }] },
    { title: 'Managing browser storage', paragraphs: ['You can review or clear cookies and local storage in your browser settings. Blocking authentication cookies can prevent sign-in; clearing local storage removes guest saved events. This page reflects the current application code and should be updated if analytics, advertising, or other storage technologies are added.'] },
  ],
  '/terms': [
    { title: 'Scope and acceptance', paragraphs: ['These working terms describe the current Eventia website and its event discovery, account, organization, event-submission, and complimentary-ticket features. The legal service operator and a monitored legal contact have not been supplied. Obtain qualified review and identify the operator before treating these terms as final or opening the service publicly.'] },
    { title: 'Accounts and safe use', paragraphs: ['Provide accurate account information, keep your sign-in credentials private, and use only accounts and workspaces you are authorized to access. Do not attempt to bypass access controls, interfere with the service, upload malicious content, or use Eventia to facilitate unlawful activity.'] },
    { title: 'Event listings and organizer content', paragraphs: ['Organizers are responsible for the accuracy and lawful use of event details, venue information, images, and other material they submit. Submissions may be reviewed, rejected, or removed under platform moderation. Publication does not mean Eventia has independently verified every statement or guarantees that an event will take place.'] },
    { title: 'Tickets and payments', paragraphs: ['Paid checkout, payment collection, paid orders, refunds, and payouts are not available. Eventia does not accept payment for listed events. Organizers may issue complimentary tickets for eligible published events; admission is checked by authorized event staff. These terms do not establish terms for any separate transaction arranged outside Eventia.'] },
    { title: 'Availability and changes', paragraphs: ['The service and individual features may change or be unavailable. Event details may be updated by organizers. Check current details with the organizer before travel. The service operator must add governing-law, liability, dispute, and formal notice terms after obtaining qualified legal advice.'] },
  ],
  '/refund-policy': [
    { title: 'No paid Eventia purchases', paragraphs: ['Paid checkout is disabled. Eventia does not currently collect ticket payments, create paid orders, or process ticket refunds. A payment or arrangement made directly with an organizer outside Eventia is not processed by Eventia; contact that organizer about it.'] },
    { title: 'Complimentary admission', paragraphs: ['Complimentary tickets do not involve an Eventia ticket charge. If an event changes, is postponed, or is cancelled, contact the organizer using the event listing or organizer profile for updated information.'] },
    { title: 'Before paid sales begin', paragraphs: ['A complete refund policy must be published before paid checkout is enabled. It must state cancellation and postponement rules, refund timelines, fees, payment-provider responsibilities, and how customers can submit a request. No future refund terms are promised by this current notice.'] },
  ],
  '/organizer-terms': [
    { title: 'Organizer account and authority', paragraphs: ['Create an organization only if you are authorized to represent it. Keep account access secure and ensure that staff receive only the organization roles needed for their work. Eventia’s role controls do not replace your own staff-management responsibilities.'] },
    { title: 'Event details and content rights', paragraphs: ['You are responsible for complete, current event details, ticket-tier names and capacities, venue/location information, and any organizer-provided attendee information. Upload only images and other content you have permission to use. Do not publish unlawful, misleading, discriminatory, or unsafe event material.'] },
    { title: 'Review and publication', paragraphs: ['An event submission is not public until it has been approved and published. Eventia may request corrections or reject a submission. You are responsible for keeping published details accurate and notifying attendees about changes using channels you control. Eventia does not guarantee attendance, sales, or event success.'] },
    { title: 'Complimentary tickets and scanner access', paragraphs: ['Owners and editors may issue capacity-limited complimentary tickets for published events with free ticket tiers. You are responsible for entering attendee details accurately and sharing each one-time QR code securely with its intended attendee. Assign scanner roles only to authorized staff and protect scanner devices and accounts. No attendee email delivery is currently provided by Eventia.'] },
    { title: 'Commercial features', paragraphs: ['Paid ticket sales, platform payment collection, organizer payouts, refunds, promoter commissions, and paid promotion are not enabled. No commission or payout arrangement is created by these terms. Separate commercial terms must be published before those services launch.'] },
  ],
  '/accessibility': [
    { title: 'Current experience', paragraphs: ['Eventia uses semantic page headings, labeled form controls, visible navigation links, and responsive layouts. Some pages include motion and image-heavy design; browser reduced-motion preferences are respected where configured. These implementation choices are not a certification of conformance to any accessibility standard.'] },
    { title: 'Report a barrier', paragraphs: ['A monitored accessibility contact has not yet been chosen. The service operator must publish one before public launch. In the meantime, keyboard and screen-reader testing remains part of the launch work.'] },
  ],
  '/security': [
    { title: 'Current controls', paragraphs: ['Account authentication is handled through Supabase SSR. Database access uses row-level security and role checks. Complimentary ticket codes are randomly generated, stored as hashes, and validated through authorization-checked database functions; check-in locks a ticket so it cannot be admitted twice. Browser responses include baseline framing, MIME-sniffing, and permission headers.'] },
    { title: 'Limits and reporting', paragraphs: ['Paid payment processing is disabled. Application controls are not a guarantee against every security incident; authenticated role isolation, migration behavior, deployment settings, monitoring, backups, and incident response still require operational testing. A monitored security-reporting contact has not yet been chosen; add one before public launch.'] },
  ],
  '/data-deletion': [
    { title: 'What you can remove yourself', paragraphs: ['Guest saved events can be removed in the app or by clearing this browser’s local storage. You can sign out of an account from the account page. Signing out does not delete the account or its database records.'] },
    { title: 'Account and event data', paragraphs: ['A self-service account deletion feature and documented operator request process are not currently available. Account profiles, saved events, organizer/event records, and ticket/check-in records may require different handling, including event-operation and legal obligations. Retention and deletion timelines have not yet been decided. The operator must define verified request handling, retention, backups, and deletion timelines and publish a monitored contact before public launch.'] },
  ],
  '/promoters': [
    { title: 'Promotion features are not enabled', paragraphs: ['Eventia does not currently offer referral tracking, promoter accounts, commissions, or payouts. Do not represent yourself as an Eventia promoter or promise an Eventia commission.'] },
    { title: 'For event organizers', paragraphs: ['Organizers can share their published event using their own channels. Use only accurate event information and links.'], links: [{ label: 'Browse published events', href: '/events' }] },
  ],
}

const legalRoutes = new Set(['/privacy', '/cookies', '/terms', '/refund-policy', '/organizer-terms', '/data-deletion'])

function PublicInfoPage({ route, page, contacts }: { route: string, page: { title: string, description: string }, contacts: ReturnType<typeof getSiteContacts> }) {
  const sections = publicInfoSections[route] ?? []
  return <main className="public-info-page">
    <p className="section-kicker">EVENTIA · CAMEROON</p>
    <h1>{page.title}</h1>
    <p className="public-info-lead">{page.description}</p>
    {legalRoutes.has(route) && <aside className="policy-notice" role="note">
      <strong>Current product information · 5 December 2026</strong>
      <p>This notice describes the features currently in the application. It is not a substitute for legal advice. The operator’s legal identity, monitored policy contact, retention schedule, and legal terms have not yet been decided; complete and review these items before public launch.</p>
    </aside>}
    {route === '/contact' && <section className="info-block">
      <h2>Eventia contacts</h2>
      {contacts.support
        ? <p>General support: <a href={`mailto:${contacts.support}`}>{contacts.support}</a></p>
        : <p>General support email has not been configured.</p>}
      {contacts.privacy
        ? <p>Privacy requests: <a href={`mailto:${contacts.privacy}`}>{contacts.privacy}</a></p>
        : <p>Privacy contact email has not been configured.</p>}
      {contacts.security
        ? <p>Security reports: <a href={`mailto:${contacts.security}`}>{contacts.security}</a></p>
        : <p>Security-reporting email has not been configured.</p>}
    </section>}
    {sections.map((section) => <section className="info-block" key={section.title}>
      <h2>{section.title}</h2>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {section.links && <div className="info-links">{section.links.map((link) => <a key={link.href} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noreferrer' : undefined}>{link.label} →</a>)}</div>}
    </section>)}
    <nav className="policy-links" aria-label="Related information">
      <a href="/privacy">Privacy</a><a href="/cookies">Cookies</a><a href="/terms">Terms</a><a href="/refund-policy">Refund information</a><a href="/organizer-terms">Organizer terms</a><a href="/contact">Contact</a>
    </nav>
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
    return <PublicInfoPage route={route} page={page} contacts={getSiteContacts()} />
  }

  const isAdmin = route.startsWith('/admin')
  const isOrganizer = route.startsWith('/organizer')
  const isScanner = route.startsWith('/scanner')
  const isCustomer = route.startsWith('/account')
  const kind = isAdmin ? 'admin' : isScanner ? 'scanner' : isOrganizer ? 'organizer' : isCustomer ? 'customer' : 'support'
  const links = isAdmin ? adminLinks : isScanner ? scannerLinks : isOrganizer ? organizerLinks : customerLinks

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Account service unavailable</span><p>Account services are temporarily unavailable. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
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
  let profileDisplayName: string | undefined
  if (route === '/account/profile') {
    const { data, error } = await session.supabase
      .from('profiles')
      .select('display_name')
      .eq('id', session.user.id)
      .maybeSingle()
    if (error) {
      console.error('Unable to load account profile:', error.message)
      throw new Error('Could not load your account profile.')
    }
    if (!data) throw new Error('Your account profile is unavailable.')
    profileDisplayName = data.display_name
  }
  return <WorkspacePortal title={page.title} description={page.description} links={links} kind={kind} route={route} userEmail={session.user.email ?? 'Signed-in account'} events={eventResult?.events ?? []} eventLoadStatus={eventResult?.status ?? 'ready'} profileDisplayName={profileDisplayName} />
}
