import { AuthPage } from '@/components/auth-page'

export const metadata = { title: 'Reset your password | Eventia' }

export default function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ next?: string, status?: string, setup?: string }> }) {
  return <AuthPage mode="forgot-password" searchParams={searchParams} />
}
