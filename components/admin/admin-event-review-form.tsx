'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { moderateEventAction, type ModerationFormState } from '@/app/admin/events/actions'

function ModerationButtons() {
  const { pending } = useFormStatus()

  return <div className="admin-review-actions">
    <button className="button button-dark" type="submit" name="decision" value="published" disabled={pending}>
      {pending ? 'Saving…' : 'Approve and publish'}
    </button>
    <button className="button button-danger" type="submit" name="decision" value="rejected" disabled={pending}>
      Reject event
    </button>
  </div>
}

export function AdminEventReviewForm({ eventId }: { eventId: string }) {
  const initialState: ModerationFormState = {}
  const [state, action] = useActionState(moderateEventAction, initialState)

  return <form className="admin-review-form" action={action}>
    <input type="hidden" name="eventId" value={eventId} />
    <label htmlFor={`moderation-note-${eventId}`}>Decision note <span>(required when rejecting, visible to organizer)</span></label>
    <textarea id={`moderation-note-${eventId}`} name="note" maxLength={1000} rows={3} placeholder="Explain any changes needed before resubmission." />
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    {state.success && <p className="form-success" role="status">{state.success}</p>}
    <ModerationButtons />
  </form>
}
