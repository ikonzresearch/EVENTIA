import { ArrowRight, CalendarDays, ChartNoAxesCombined, ClipboardCheck } from 'lucide-react'

const tools = [
  { icon: CalendarDays, title: 'Create your organizer profile', text: 'Register and create a private organization profile linked to your account.' },
  { icon: ChartNoAxesCombined, title: 'Prepare events for review', text: 'Create event drafts with ticket tiers and location details, then submit them for moderation.' },
  { icon: ClipboardCheck, title: 'Manage complimentary entry', text: 'Owners and editors can issue limited free tickets for published events with a free ticket tier. Paid ticket sales are not enabled.' },
]

export default function OrganizerLandingPage() {
  return <main className="public-info-page organizer-landing">
    <p className="section-kicker">EVENTIA · ORGANIZERS</p>
    <h1>Bring your next event to life.</h1>
    <p className="public-info-lead">Create an Eventia account and set up your organizer profile. Submit events for review, then issue complimentary tickets for published events that include free tiers. Paid ticket sales are not available yet.</p>
    <div className="organizer-landing-actions"><a className="button button-dark" href="/register?next=%2Forganizer%2Fonboarding">Create organizer profile <ArrowRight /></a><a className="button button-light" href="/login?next=%2Forganizer%2Fonboarding">Sign in <ArrowRight /></a></div>
    <section className="organizer-tool-grid" aria-label="Organizer setup">
      {tools.map(({ icon: Icon, title, text }) => <article key={title}><Icon aria-hidden="true" /><h2>{title}</h2><p>{text}</p></article>)}
    </section>
  </main>
}
