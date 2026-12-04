export type SupabaseConfig = {
  url: string
  publishableKey: string
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url && !publishableKey) return null
  if (!url || !publishableKey) {
    throw new Error('Configure NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.')
  }

  try {
    const parsedUrl = new URL(url)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      throw new Error('Unsupported protocol')
    }
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must be an absolute HTTP or HTTPS URL.')
  }

  return { url, publishableKey }
}

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configuredUrl) {
    try {
      const parsedUrl = new URL(configuredUrl)
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        throw new Error('Unsupported protocol')
      }
      return parsedUrl.origin
    } catch {
      throw new Error('NEXT_PUBLIC_SITE_URL must be an absolute HTTP or HTTPS URL.')
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim()
  return vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000'
}
