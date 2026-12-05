'use client'

import { useEffect, useRef, useState, useActionState } from 'react'
import { BrowserQRCodeReader, type IScannerControls } from '@zxing/browser'
import { checkInTicketAction, type TicketCheckInState } from '@/app/scanner/actions'

const resultMessages: Record<NonNullable<TicketCheckInState['result']>, string> = {
  accepted: 'Ticket accepted. Attendee checked in.',
  already_checked_in: 'This ticket has already been checked in.',
  cancelled: 'This ticket was cancelled and cannot be used.',
  event_unavailable: 'This event is no longer available for entry.',
  invalid: 'Ticket code is invalid or does not belong to this event.',
}

export function TicketScanner({ eventId, eventTitle }: { eventId: string, eventTitle: string }) {
  const [state, formAction, pending] = useActionState(checkInTicketAction, {})
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const controlsRef = useRef<IScannerControls | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const scanPendingRef = useRef(false)

  useEffect(() => () => controlsRef.current?.stop(), [])

  async function startCamera() {
    setCameraError('')
    scanPendingRef.current = false
    try {
      if (!navigator.mediaDevices?.getUserMedia || !videoRef.current) {
        setCameraError('Camera scanning is unavailable here. Enter the ticket code manually.')
        return
      }

      const reader = new BrowserQRCodeReader()
      const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result, _error, scanControls) => {
        if (!result || scanPendingRef.current || !inputRef.current || !formRef.current) return
        scanPendingRef.current = true
        scanControls.stop()
        setCameraActive(false)
        inputRef.current.value = result.getText()
        formRef.current.requestSubmit()
      })
      controlsRef.current = controls
      if (!scanPendingRef.current) setCameraActive(true)
    } catch (caught) {
      controlsRef.current?.stop()
      setCameraActive(false)
      setCameraError(caught instanceof Error && caught.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access or enter the ticket code manually.'
        : 'Could not start the camera. Enter the ticket code manually.')
    }
  }

  function stopCamera() {
    controlsRef.current?.stop()
    controlsRef.current = null
    setCameraActive(false)
  }

  return <section className="ticket-scanner-panel" aria-label="Ticket scanner">
    <p className="event-form-help">Scan the attendee’s QR code or enter its code. Each valid ticket can be admitted only once.</p>
    <div className="ticket-camera-actions">
      {!cameraActive
        ? <button className="button button-dark" type="button" onClick={() => void startCamera()} disabled={pending}>Start camera scanner</button>
        : <button className="button button-light" type="button" onClick={stopCamera}>Stop camera</button>}
      {cameraError && <p className="form-error" role="alert">{cameraError}</p>}
    </div>
    <video className="ticket-scanner-video" ref={videoRef} autoPlay muted playsInline hidden={!cameraActive} aria-label="Live ticket QR camera view" />
    <form className="ticket-checkin-form" action={formAction} ref={formRef} onSubmit={stopCamera}>
      <input type="hidden" name="eventId" value={eventId} />
      <label htmlFor={`ticket-code-${eventId}`}>Ticket code</label>
      <div><input id={`ticket-code-${eventId}`} ref={inputRef} name="ticketCode" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={512} required /><button className="button button-dark" type="submit" disabled={pending}>{pending ? 'Checking…' : 'Check in'}</button></div>
    </form>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    {state.result && <section className={`ticket-checkin-result ticket-checkin-${state.result}`} role="status" aria-live="polite">
      <h2>{resultMessages[state.result]}</h2>
      {state.attendeeName && <p><strong>{state.attendeeName}</strong>{state.tierName ? ` · ${state.tierName}` : ''}</p>}
      {state.eventTitle && <p>{state.eventTitle || eventTitle}</p>}
      {state.checkedInAt && <p>First admitted: {new Intl.DateTimeFormat('en-CM', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Douala' }).format(new Date(state.checkedInAt))}</p>}
    </section>}
  </section>
}
