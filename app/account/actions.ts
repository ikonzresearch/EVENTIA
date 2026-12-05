'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export type ProfileFormState = {
  error?: string
  message?: string
}

const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80, 'Name must be 80 characters or fewer.'),
})

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const parsed = profileSchema.safeParse({ displayName: formData.get('displayName') })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Enter a valid name.' }

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') return { error: 'Profile updates are unavailable in this deployment.' }
  if (session.status === 'anonymous') return { error: 'Sign in again before updating your profile.' }

  const { data, error } = await session.supabase
    .from('profiles')
    .update({ display_name: parsed.data.displayName })
    .eq('id', session.user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Unable to update account profile:', error.message)
    return { error: 'Your profile could not be updated. Please try again later.' }
  }
  if (!data) {
    console.error('No profile row was updated for the authenticated account.')
    return { error: 'Your account profile is unavailable. Contact support if this continues.' }
  }

  revalidatePath('/account')
  revalidatePath('/account/profile')
  return { message: 'Your profile has been updated.' }
}
