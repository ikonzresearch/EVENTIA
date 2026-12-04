'use client'

import { useActionState } from 'react'
import { createOrganizationAction } from '@/app/organizer/actions'
import type { AuthFormState } from '@/app/auth/actions'

export function OrganizationOnboardingForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(createOrganizationAction, {})
  return <form className="portal-form" action={formAction}>
    <h2>Organizer details</h2>
    <p>Your profile is created privately. Events will require review before they become public.</p>
    <label htmlFor="organization-name">Organizer or organization name<input id="organization-name" name="name" minLength={2} maxLength={120} required /></label>
    <label htmlFor="organization-description">About your organization<textarea id="organization-description" name="description" rows={4} maxLength={1000} /></label>
    <button className="button button-dark" type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create organizer profile'}</button>
    {state.error && <p className="portal-notice auth-error" role="alert">{state.error}</p>}
  </form>
}
