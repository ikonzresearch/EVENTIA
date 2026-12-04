import { AuthPage } from '@/components/auth-page'

export const metadata = { title: 'Sign in | Eventia' }

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string, status?: string, setup?: string }> }) {
  return <AuthPage mode="login" searchParams={searchParams} />
}
