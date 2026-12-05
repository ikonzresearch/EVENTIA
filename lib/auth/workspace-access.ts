import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/current-user'

export async function getWorkspaceSession() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { status: 'not-configured' as const }

  const { user, error } = await getCurrentUser(supabase)
  if (error) throw new Error(`Could not verify the current user: ${error.message}`)
  if (!user) return { status: 'anonymous' as const, supabase }
  return { status: 'authenticated' as const, supabase, user }
}

export async function hasOrganizationRole(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
  roles: ('owner' | 'editor' | 'scanner')[],
) {
  const { data, error } = await supabase
    .from('organization_members')
    .select('role')
    .eq('user_id', userId)
    .in('role', roles)
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Unable to verify organization membership:', error.message)
    throw new Error('Could not verify access to this organizer workspace.')
  }
  return Boolean(data)
}

export async function isPlatformAdmin(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('Unable to verify administrator access:', error.message)
    throw new Error('Could not verify administrator access.')
  }
  return data?.role === 'admin'
}
