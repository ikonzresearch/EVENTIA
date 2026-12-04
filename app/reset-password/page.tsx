import { AuthPage } from '@/components/auth-page'

export const metadata = { title: 'Choose a new password | Eventia' }

export default function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ next?: string, status?: string, setup?: string }> }) {
  return <AuthPage mode="reset-password" searchParams={searchParams} />
}
