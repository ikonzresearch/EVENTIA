import { z } from 'zod'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'

const publicOrganizationSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
})

const publicOrganizationsSchema = z.array(publicOrganizationSchema)

export async function getPublicOrganizations() {
  if (!getSupabaseConfig()) return { status: 'not-configured' as const, organizations: [] }
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { status: 'not-configured' as const, organizations: [] }

  const { data, error } = await supabase
    .from('organizations')
    .select('slug,name,description,events!inner(slug,status)')
    .eq('events.status', 'published')
    .order('name', { ascending: true })

  if (error) {
    console.error('Unable to load public organizations from Supabase:', error.message)
    return { status: 'error' as const, organizations: [] }
  }

  const parsed = publicOrganizationsSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Supabase returned organization records that do not match the public organization schema.')
    return { status: 'error' as const, organizations: [] }
  }

  return { status: 'ready' as const, organizations: parsed.data }
}

export async function getPublicOrganization(slug: string) {
  const [organizationsResult, eventsResult] = await Promise.all([
    getPublicOrganizations(),
    getPublicEvents(),
  ])
  if (organizationsResult.status !== 'ready') {
    return { status: organizationsResult.status, organization: null, events: [] }
  }
  if (eventsResult.status !== 'ready') {
    return { status: eventsResult.status, organization: null, events: [] }
  }

  const organization = organizationsResult.organizations.find((item) => item.slug === slug) ?? null
  const events = organization
    ? eventsResult.events.filter((event) => event.organizerSlug === organization.slug)
    : []
  return { status: 'ready' as const, organization, events }
}
