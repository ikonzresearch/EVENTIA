import { z } from 'zod'
import type { createSupabaseServerClient } from '@/lib/supabase/server'

type OrganizerSupabaseClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>

const organizationRowsSchema = z.array(z.object({
  id: z.uuid(),
  name: z.string(),
}))

export async function getOrganizerOrganizations(supabase: OrganizerSupabaseClient, userId: string) {
  const { data: memberships, error: membershipError } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', userId)
    .in('role', ['owner', 'editor'])

  if (membershipError) {
    console.error('Unable to load organizer memberships:', membershipError.message)
    throw new Error('Could not load your organizer accounts.')
  }

  const organizationIds = memberships.map((membership) => membership.organization_id)
  if (organizationIds.length === 0) return []

  const { data, error } = await supabase
    .from('organizations')
    .select('id,name')
    .in('id', organizationIds)
    .order('name', { ascending: true })

  if (error) {
    console.error('Unable to load organizer accounts:', error.message)
    throw new Error('Could not load your organizer accounts.')
  }

  const parsed = organizationRowsSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Supabase returned organizer accounts with an invalid shape.')
    throw new Error('Could not load your organizer accounts.')
  }

  return parsed.data
}
