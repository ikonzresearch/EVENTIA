'use client'

import { useState, useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { QRCodeSVG } from 'qrcode.react'
import { issueComplimentaryTicketAction, type ComplimentaryTicketState } from '@/app/organizer/attendees/actions'

function IssueButton() {
  const { pending } = useFormStatus()
  return <button className="button button-dark" type="submit" disabled={pending}>{pending ? 'Issuing…' : 'Issue free ticket'}</button>
}

function CopyTicketCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return <button className="button button-light" type="button" onClick={() => void copyCode()}>{copied ? 'Code copied' : 'Copy ticket code'}</button>
}

export function ComplimentaryTicketForm({ eventId, tierId, tierName }: { eventId: string, tierId: string, tierName: string }) {
  const initialState: ComplimentaryTicketState = {}
  const [state, formAction] = useActionState(issueComplimentaryTicketAction, initialState)

  return <div className="complimentary-ticket-panel">
    <form className="complimentary-ticket-form" action={formAction}>
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="tierId" value={tierId} />
      <p className="event-form-help">Issue a no-charge invitation for the {tierName} tier. This does not open paid checkout.</p>
      <label>Attendee name<input name="attendeeName" autoComplete="name" minLength={2} maxLength={120} required /></label>
      <label>Attendee email <span>(optional; a ticket code is emailed when delivery is configured)</span><input name="attendeeEmail" type="email" autoComplete="email" maxLength={254} /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <IssueButton />
    </form>
    {state.ticket && <section className="issued-ticket" aria-live="polite">
      <div><h4>Complimentary ticket issued</h4><p>{state.ticket.attendeeName} · {state.ticket.eventTitle} · {state.ticket.tierName}</p><p>{new Intl.DateTimeFormat('en-CM', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Douala' }).format(new Date(state.ticket.startsAt))} · {state.ticket.venue}</p></div>
      <QRCodeSVG value={state.ticket.code} size={192} level="Q" includeMargin aria-label={`Private admission QR code for ${state.ticket.attendeeName}`} />
      {state.ticket.emailStatus === 'sent'
        ? <p className="portal-notice" role="status">A copy of the one-time admission code was emailed to the attendee.</p>
        : state.ticket.emailStatus === 'failed'
          ? <p className="form-error" role="alert">The ticket was issued, but email delivery failed. Give the attendee this QR code or code securely and try email again only after confirming delivery status.</p>
          : state.ticket.emailStatus === 'not-configured'
            ? <p className="event-form-help">Email delivery is not configured. Give the attendee this QR code or code securely.</p>
            : <p className="event-form-help">This QR code is shown only once. Give it securely to the attendee.</p>}
      <CopyTicketCode code={state.ticket.code} />
    </section>}
  </div>
}
