'use client'

import { useActionState } from 'react'
import {
  requestPasswordResetAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  type AuthFormState,
} from '@/app/auth/actions'

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password'

const actions = {
  login: signInAction,
  register: signUpAction,
  'forgot-password': requestPasswordResetAction,
  'reset-password': updatePasswordAction,
}

const headings: Record<AuthMode, { title: string, button: string }> = {
  login: { title: 'Sign in to Eventia', button: 'Sign in' },
  register: { title: 'Create your account', button: 'Create account' },
  'forgot-password': { title: 'Reset your password', button: 'Send reset link' },
  'reset-password': { title: 'Choose a new password', button: 'Update password' },
}

export function AuthForm({
  mode,
  nextPath = '/account',
  initialMessage,
}: {
  mode: AuthMode
  nextPath?: string
  initialMessage?: string
}) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(actions[mode], {
    message: initialMessage,
  })
  const copy = headings[mode]

  return <form className="portal-form auth-form" action={formAction}>
    <h2>{copy.title}</h2>
    {mode === 'register' && <label htmlFor="displayName">Name<input id="displayName" name="displayName" autoComplete="name" minLength={2} maxLength={80} required /></label>}
    {mode !== 'reset-password' && <label htmlFor="email">Email address<input id="email" name="email" type="email" autoComplete="email" required /></label>}
    {(mode === 'login' || mode === 'register' || mode === 'reset-password') && <label htmlFor="password">{mode === 'reset-password' ? 'New password' : 'Password'}<input id="password" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={10} required /></label>}
    {(mode === 'login' || mode === 'register') && <input type="hidden" name="next" value={nextPath} />}
    <button className="button button-dark" type="submit" disabled={pending}>{pending ? 'Please wait…' : copy.button}</button>
    {state.error && <p className="portal-notice auth-error" role="alert">{state.error}</p>}
    {state.message && <p className="portal-notice auth-success" role="status">{state.message}</p>}
    {mode === 'login' && <p className="auth-links"><a href="/forgot-password">Forgot your password?</a><span>New here? <a href="/register">Create an account</a></span></p>}
    {mode === 'register' && <p className="auth-links">Already have an account? <a href="/login">Sign in</a></p>}
    {mode === 'forgot-password' && <p className="auth-links"><a href="/login">Back to sign in</a></p>}
  </form>
}
