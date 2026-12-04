'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSiteUrl } from '@/lib/supabase/config'
import { getSafeReturnPath } from '@/lib/auth/safe-return-path'

export type AuthFormState = {
  error?: string
  message?: string
}

const emailSchema = z.email()
const passwordSchema = z.string().min(10, 'Use a password with at least 10 characters.')

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

export async function signInAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = formString(formData, 'email').toLowerCase()
  const password = formData.get('password')
  const nextPath = getSafeReturnPath(formString(formData, 'next'))

  if (!emailSchema.safeParse(email).success || typeof password !== 'string' || password.length === 0) {
    return { error: 'Enter a valid email address and password.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Sign-in is unavailable until Supabase is configured. Add the values from .env.example.' }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: 'We could not sign you in with those details. Check them and try again.' }

  redirect(nextPath)
}

export async function signUpAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const displayName = formString(formData, 'displayName')
  const email = formString(formData, 'email').toLowerCase()
  const password = formData.get('password')
  const nextPath = getSafeReturnPath(formString(formData, 'next'))

  if (displayName.length < 2 || displayName.length > 80) {
    return { error: 'Your name must be between 2 and 80 characters.' }
  }
  if (!emailSchema.safeParse(email).success) return { error: 'Enter a valid email address.' }
  const parsedPassword = passwordSchema.safeParse(password)
  if (!parsedPassword.success) return { error: parsedPassword.error.issues[0]?.message ?? 'Choose a stronger password.' }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Account creation is unavailable until Supabase is configured. Add the values from .env.example.' }

  const { data, error } = await supabase.auth.signUp({
    email,
    password: parsedPassword.data,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(nextPath)}`,
    },
  })
  if (error) return { error: 'We could not create your account. Check the details and try again.' }
  if (data.session) redirect(nextPath)

  return { message: 'Check your email for a confirmation link to finish creating your account.' }
}

export async function requestPasswordResetAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = formString(formData, 'email').toLowerCase()
  if (!emailSchema.safeParse(email).success) return { error: 'Enter a valid email address.' }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Password reset is unavailable until Supabase is configured. Add the values from .env.example.' }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
  })
  if (error) return { error: 'We could not send a reset email. Please try again later.' }

  return { message: 'If an account exists for that address, a password-reset link will arrive shortly.' }
}

export async function updatePasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = formData.get('password')
  const parsedPassword = passwordSchema.safeParse(password)
  if (!parsedPassword.success) return { error: parsedPassword.error.issues[0]?.message ?? 'Choose a stronger password.' }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Password updates are unavailable until Supabase is configured.' }

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) return { error: 'Your reset link is invalid or expired. Request a new one and try again.' }

  const { error } = await supabase.auth.updateUser({ password: parsedPassword.data })
  if (error) return { error: 'We could not update your password. Request a new reset link and try again.' }

  redirect('/account')
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) redirect('/login?setup=required')

  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(`Could not sign out: ${error.message}`)
  redirect('/login')
}
