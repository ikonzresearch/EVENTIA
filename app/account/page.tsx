import { redirect } from 'next/navigation'
import { signOutAction } from '@/app/auth/actions'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export const metadata = { title: 'Your account | Eventia' }

export default async function AccountPage() {
  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return <main className="auth-page"><div className="customer-empty"><span>Account service not connected</span><p>Add Supabase credentials from <code>.env.example</code> and apply the ordered database migrations.</p><a className="button button-dark" href="/login">Sign in</a></div></main>
  }
  if (session.status === 'anonymous') redirect('/login?next=%2Faccount')

  return <main className="auth-page">
    <div className="auth-heading"><p className="section-kicker">EVENTIA · YOUR ACCOUNT</p><h1>Your account</h1><p>Signed in as {session.user.email}.</p></div>
    <section className="customer-empty"><span>Account overview</span><p>Saved events can sync to your account. Ticket orders and profile editing will appear here when those services are connected.</p><div className="overview-actions"><a className="button button-dark" href="/account/favorites">View saved events</a><a className="button button-light" href="/account/orders">View orders</a><form action={signOutAction}><button className="button button-light" type="submit">Sign out</button></form></div></section>
  </main>
}
