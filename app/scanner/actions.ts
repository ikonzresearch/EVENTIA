'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export type TicketCheckInState = {
  result?: 'accepted' | 'already_checked_in' | 'cancelled' | 'event_unavailable' | 'invalid'
  attendeeName?: string
  tierName?: string
  eventTitle?: string
  checkedInAt?: string | null
  error?: string
}

const checkInSchema = z.object({
  eventId: z.uuid(),
  ticketCode: z.string().trim().max(512),
})

const checkInResultSchema = z.array(z.object({
  result: z.enum(['accepted', 'already_checked_in', 'cancelled', 'event_unavailable', 'invalid']),
  attendee_name: z.string().nullable(),
  tier_name: z.string().nullable(),
  event_title: z.string().nullable(),
  checked_in_at: z.iso.datetime().nullable(),
}))

export async function checkInTicketAction(
  _previousState: TicketCheckInState,
  formData: FormData,
): Promise<TicketCheckInState> {
  const parsed = checkInSchema.safeParse({
    eventId: formData.get('eventId'),
    ticketCode: formData.get('ticketCode'),
  })
  if (!parsed.success) return { result: 'invalid' }

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') return { error: 'Ticket scanning is temporarily unavailable. Please try again later.' }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent(`/scanner/scan?event=${parsed.data.eventId}`)}`)

  const { data, error } = await session.supabase.rpc('check_in_event_ticket', {
    target_event_id: parsed.data.eventId,
    ticket_code: parsed.data.ticketCode,
  })

  if (error) {
    console.error('Unable to check in ticket:', error.code, error.message)
    if (error.code === '42501') return { error: 'You do not have scanner access to this event.' }
    return { error: 'The ticket could not be checked. Please try again or contact the event organizer.' }
  }

  const checkedIn = checkInResultSchema.safeParse(data)
  if (!checkedIn.success || checkedIn.data.length !== 1) {
    console.error('Supabase returned an invalid ticket check-in result.')
    return { error: 'The scanner could not verify this ticket. Please try again.' }
  }

  const result = checkedIn.data[0]
  return {
    result: result.result,
    attendeeName: result.attendee_name ?? undefined,
    tierName: result.tier_name ?? undefined,
    eventTitle: result.event_title ?? undefined,
    checkedInAt: result.checked_in_at,
  }
}
