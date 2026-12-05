import type { SupabaseClient } from '@supabase/supabase-js'

export async function getCurrentUser(supabase: SupabaseClient) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { user: null, error: null }

  const { data: { user }, error } = await supabase.auth.getUser()
  return { user, error }
}
