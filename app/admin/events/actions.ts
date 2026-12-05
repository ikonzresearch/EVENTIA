'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWorkspaceSession, isPlatformAdmin } from '@/lib/auth/workspace-access'

export type ModerationFormState = { error?: string, success?: string }

const moderationSchema = z.object({
  eventId: z.uuid(),
  decision: z.enum(['published', 'rejected']),
  note: z.string().trim().max(1000),
})

export async function moderateEventAction(
  _previousState: ModerationFormState,
  formData: FormData,
): Promise<ModerationFormState> {
  const parsed = moderationSchema.safeParse({
    eventId: formData.get('eventId'),
    decision: formData.get('decision'),
    note: formData.get('note'),
  })

  if (!parsed.success) return { error: 'Review the moderation details and try again.' }
  if (parsed.data.decision === 'rejected' && parsed.data.note.length === 0) {
    return { error: 'Add a clear reason before rejecting this event.' }
  }

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') {
    return { error: 'Event moderation is temporarily unavailable. Please try again later.' }
  }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/admin/events')}`)
  if (!(await isPlatformAdmin(session.supabase, session.user.id))) {
    return { error: 'Administrator access is required to moderate events.' }
  }

  const { error } = await session.supabase.rpc('moderate_event', {
    target_event_id: parsed.data.eventId,
    decision: parsed.data.decision,
    note: parsed.data.note || null,
  })

  if (error) {
    console.error('Unable to moderate event:', error.message)
    if (error.code === 'P0002') return { error: 'This event has already been reviewed. Refresh the queue before continuing.' }
    return { error: 'The event could not be updated. Please retry or contact the platform administrator.' }
  }

  revalidatePath('/admin/events')
  revalidatePath('/')
  revalidatePath('/events')
  revalidatePath('/cities')
  revalidatePath('/categories')
  revalidatePath('/organizers')

  return { success: parsed.data.decision === 'published' ? 'Event approved and published.' : 'Event rejected. The organizer can see your note in their event list.' }
}
