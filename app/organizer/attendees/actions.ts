'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { sendComplimentaryTicketEmail } from '@/lib/email/resend'
import { getWorkspaceSession } from '@/lib/auth/workspace-access'

export type ComplimentaryTicketState = {
  error?: string
  ticket?: {
    code: string
    attendeeName: string
    eventTitle: string
    tierName: string
    startsAt: string
    venue: string
    emailStatus?: 'sent' | 'not-configured' | 'failed'
  }
}

const issueTicketSchema = z.object({
  eventId: z.uuid(),
  tierId: z.uuid(),
  attendeeName: z.string().trim().min(2).max(120),
  attendeeEmail: z.union([z.literal(''), z.email().max(254)]),
})

const issuedTicketSchema = z.array(z.object({
  issued_ticket_id: z.uuid(),
  secret_code: z.string().regex(/^[0-9a-f]{64}$/),
  issued_tier_name: z.string(),
  issued_event_title: z.string(),
  issued_starts_at: z.iso.datetime(),
  issued_venue: z.string(),
}))

export async function issueComplimentaryTicketAction(
  _previousState: ComplimentaryTicketState,
  formData: FormData,
): Promise<ComplimentaryTicketState> {
  const parsed = issueTicketSchema.safeParse({
    eventId: formData.get('eventId'),
    tierId: formData.get('tierId'),
    attendeeName: formData.get('attendeeName'),
    attendeeEmail: formData.get('attendeeEmail'),
  })

  if (!parsed.success) return { error: 'Enter the attendee name and a valid optional email address.' }

  const session = await getWorkspaceSession()
  if (session.status === 'not-configured') return { error: 'Ticket issuing is temporarily unavailable. Please try again later.' }
  if (session.status === 'anonymous') redirect(`/login?next=${encodeURIComponent('/organizer/attendees')}`)

  const { data, error } = await session.supabase.rpc('issue_complimentary_ticket', {
    target_event_id: parsed.data.eventId,
    target_ticket_tier_id: parsed.data.tierId,
    target_attendee_name: parsed.data.attendeeName,
    target_attendee_email: parsed.data.attendeeEmail || null,
  })

  if (error) {
    console.error('Unable to issue complimentary ticket:', error.code, error.message)
    if (error.code === '42501') return { error: 'Only event owners and editors can issue complimentary tickets.' }
    if (error.code === 'P0001') return { error: 'This event or ticket tier has reached capacity.' }
    if (error.code === 'P0002') return { error: 'This published event or ticket tier is no longer available.' }
    if (error.code === '22023') return { error: error.message }
    return { error: 'The ticket could not be issued. Please try again or contact support.' }
  }

  const ticket = issuedTicketSchema.safeParse(data)
  if (!ticket.success || ticket.data.length !== 1) {
    console.error('Supabase returned an invalid complimentary ticket result.')
    return { error: 'The ticket could not be issued. Please try again or contact support.' }
  }

  const issued = ticket.data[0]
  const emailStatus = parsed.data.attendeeEmail
    ? await sendComplimentaryTicketEmail({
      attendeeName: parsed.data.attendeeName,
      attendeeEmail: parsed.data.attendeeEmail,
      eventTitle: issued.issued_event_title,
      tierName: issued.issued_tier_name,
      code: issued.secret_code,
      startsAt: issued.issued_starts_at,
      venue: issued.issued_venue,
    })
    : undefined

  return {
    ticket: {
      code: issued.secret_code,
      attendeeName: parsed.data.attendeeName,
      eventTitle: issued.issued_event_title,
      tierName: issued.issued_tier_name,
      startsAt: issued.issued_starts_at,
      venue: issued.issued_venue,
      emailStatus: emailStatus?.status,
    },
  }
}
