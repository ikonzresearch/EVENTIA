'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { updateProfileAction, type ProfileFormState } from '@/app/account/actions'

function SaveProfileButton() {
  const { pending } = useFormStatus()
  return <button className="button button-dark" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save profile'}</button>
}

export function ProfileForm({ displayName }: { displayName: string }) {
  const [state, formAction] = useActionState<ProfileFormState, FormData>(updateProfileAction, {})

  return <form className="portal-form profile-form" action={formAction}>
    <label htmlFor="profile-display-name">Display name</label>
    <input id="profile-display-name" name="displayName" autoComplete="name" minLength={2} maxLength={80} defaultValue={displayName} required />
    <p className="event-form-help">Your email address is managed in account settings and cannot be changed here.</p>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    {state.message && <p className="portal-notice" role="status">{state.message}</p>}
    <SaveProfileButton />
  </form>
}
