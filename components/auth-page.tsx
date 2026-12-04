import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSafeReturnPath } from '@/lib/auth/safe-return-path'
import { getEventImageSrcSet, getEventImageUrl } from '@/lib/event-imagery'

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password'

export async function AuthPage({
  mode,
  searchParams,
}: {
  mode: AuthMode
  searchParams: Promise<{ next?: string, status?: string, setup?: string }>
}) {
  const params = await searchParams
  const configured = Boolean(getSupabaseConfig())
  const supabase = configured ? await createSupabaseServerClient() : null

  if (mode !== 'reset-password' && supabase) {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw new Error(`Could not verify the current user: ${error.message}`)
    if (user) redirect(getSafeReturnPath(params.next))
  }

  const statusMessage = params.status === 'callback-error'
    ? 'That email link could not be verified. Request a new link and try again.'
    : params.setup === 'required'
      ? 'Supabase is not configured yet. Add the project URL and publishable key to your environment.'
      : undefined

  const image = mode === 'register' || mode === 'forgot-password' ? 'festival' : 'music'
  const artworkCopy = mode === 'register'
    ? { eyebrow: 'YOUR PEOPLE. YOUR MOMENT.', title: 'Make plans worth remembering.' }
    : mode === 'forgot-password'
      ? { eyebrow: 'THE NEXT GREAT NIGHT IS AHEAD.', title: 'Your next moment is waiting.' }
      : mode === 'reset-password'
        ? { eyebrow: 'BACK TO WHAT BRINGS US TOGETHER.', title: 'A fresh start, made secure.' }
        : { eyebrow: 'LIVE MUSIC. REAL CONNECTION.', title: 'The best stories happen together.' }

  return <main className="auth-page auth-page-event">
    <div className="auth-layout">
      <div className="auth-column">
        <div className="auth-heading">
          <p className="section-kicker">EVENTIA · YOUR ACCOUNT</p>
          <h1>{mode === 'register' ? 'Make room for more moments.' : mode === 'reset-password' ? 'Secure your account.' : mode === 'forgot-password' ? 'Find your way back.' : 'Welcome back.'}</h1>
          <p>{mode === 'register' ? 'Create an account to set up an organizer profile and access upcoming account features.' : 'Your Eventia account gives you one place to manage your event activity.'}</p>
        </div>
        {!configured && <p className="portal-notice auth-setup" role="status">Account services are not configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> from <code>.env.example</code>, then apply the Supabase migration.</p>}
        <AuthForm mode={mode} nextPath={getSafeReturnPath(params.next)} initialMessage={statusMessage} />
      </div>
      <aside className="auth-event-art">
        <img src={getEventImageUrl(image, 1920)} srcSet={getEventImageSrcSet(image)} sizes="(max-width: 760px) 100vw, 52vw" alt="" fetchPriority="high" />
        <span className="auth-event-shade" />
        <div className="auth-event-copy"><p>{artworkCopy.eyebrow}</p><h2>{artworkCopy.title}</h2><span>Discover the moments that bring the world closer.</span></div>
      </aside>
    </div>
  </main>
}
