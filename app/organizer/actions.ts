'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { AuthFormState } from '@/app/auth/actions'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/current-user'

const organizationSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must have at least 2 characters.').max(120, 'Organization name must be 120 characters or fewer.'),
  description: z.string().trim().max(1000, 'Description must be 1000 characters or fewer.'),
})

const slugify = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export async function createOrganizationAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = organizationSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') ?? '',
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Review the organization details and try again.' }

  const slug = slugify(parsed.data.name)
  if (!slug) return { error: 'Choose a name containing letters or numbers.' }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Organizer setup is temporarily unavailable. Please try again later.' }

  const { user, error: userError } = await getCurrentUser(supabase)
  if (userError) return { error: 'We could not verify your account. Sign in again and retry.' }
  if (!user) redirect(`/login?next=${encodeURIComponent('/organizer/onboarding')}`)

  const { error } = await supabase.rpc('create_organization', {
    organization_name: parsed.data.name,
    organization_slug: slug,
    organization_description: parsed.data.description,
  })
  if (error) {
    if (error.code === '23505') return { error: 'An organizer account with a similar name already exists. Choose a more specific name.' }
    console.error('Unable to create organizer organization:', error.message)
    return { error: 'We could not create the organizer account. Please try again later.' }
  }

  redirect('/organizer/events')
}
