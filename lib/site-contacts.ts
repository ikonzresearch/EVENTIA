import { z } from 'zod'

const emailSchema = z.email()

function readContact(name: 'SUPPORT_EMAIL' | 'PRIVACY_EMAIL' | 'SECURITY_EMAIL') {
  const value = process.env[name]?.trim()
  if (!value) return undefined

  const parsed = emailSchema.safeParse(value)
  if (!parsed.success) throw new Error(`${name} must be a valid email address.`)
  return parsed.data
}

export function getSiteContacts() {
  return {
    support: readContact('SUPPORT_EMAIL'),
    privacy: readContact('PRIVACY_EMAIL'),
    security: readContact('SECURITY_EMAIL'),
  }
}
