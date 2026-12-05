import { redirect } from 'next/navigation'
import { getWorkspaceSession, hasOrganizationRole } from '@/lib/auth/workspace-access'

export async function OrganizerWorkspacePage({ title, description }: { title: string, description: string }) {
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><section className="customer-empty"><span>Organizer workspace unavailable</span><p>Organizer tools are not available in this deployment. Please try again later.</p><a className="button button-dark" href="/login">Sign in</a></section></main>
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/organizer/events')}`)
  if (!(await hasOrganizationRole(session.supabase, session.user.id, ['owner', 'editor']))) redirect('/organizer/onboarding')

  return <main className="portal-layout"><section className="portal-main">
    <header className="portal-header"><div><p className="section-kicker">EVENTIA · ORGANIZERS</p><h1>{title}</h1><p>{description}</p></div></header>
    <section className="portal-overview" role="status"><h2>This organizer tool is not enabled yet</h2><p>Event drafts, cover uploads, ticket tiers and review submissions are available from Your events. This workspace tool does not yet have a verified database-backed workflow.</p><div className="overview-actions"><a className="button button-dark" href="/organizer/events">Your events</a><a className="button button-light" href="/events">Browse events</a></div></section>
  </section></main>
}
