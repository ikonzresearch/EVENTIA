type ComplimentaryTicketEmail = {
  attendeeName: string
  attendeeEmail: string
  eventTitle: string
  tierName: string
  code: string
  startsAt: string
  venue: string
}

export type TicketEmailResult =
  | { status: 'sent' }
  | { status: 'not-configured' }
  | { status: 'failed' }

export async function sendComplimentaryTicketEmail(ticket: ComplimentaryTicketEmail): Promise<TicketEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.EMAIL_FROM?.trim()
  if (!apiKey || !from) return { status: 'not-configured' }

  let date: string
  try {
    date = new Intl.DateTimeFormat('en-CM', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Africa/Douala',
    }).format(new Date(ticket.startsAt))
  } catch (error) {
    console.error('Unable to format complimentary-ticket email event time:', error)
    return { status: 'failed' }
  }

  let response: Response
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [ticket.attendeeEmail],
        subject: `Your complimentary ticket: ${ticket.eventTitle}`,
        text: [
          `Hello ${ticket.attendeeName},`,
          '',
          `Your complimentary ${ticket.tierName} ticket for ${ticket.eventTitle} is ready.`,
          `Date and time: ${date} (Cameroon time)`,
          `Venue: ${ticket.venue}`,
          '',
          `Your one-time admission code: ${ticket.code}`,
          '',
          'Show this code to an authorized Eventia scanner at the event entrance. Keep it private; anyone with the code may present the ticket.',
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    console.error('Complimentary-ticket email delivery request failed:', error instanceof Error ? error.name : 'Unknown error')
    return { status: 'failed' }
  }

  if (!response.ok) {
    console.error('Complimentary-ticket email provider rejected the request:', response.status)
    return { status: 'failed' }
  }

  return { status: 'sent' }
}
