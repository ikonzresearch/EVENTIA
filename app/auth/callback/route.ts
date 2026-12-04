import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSafeReturnPath } from '@/lib/auth/safe-return-path'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const config = getSupabaseConfig()
  if (!code || !config) {
    return NextResponse.redirect(new URL('/login?status=callback-error', request.url))
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return NextResponse.redirect(new URL('/login?status=callback-error', request.url))

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) return NextResponse.redirect(new URL('/login?status=callback-error', request.url))

  const destination = getSafeReturnPath(request.nextUrl.searchParams.get('next'))
  return NextResponse.redirect(new URL(destination, request.url))
}
