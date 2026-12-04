import { AuthPage } from '@/components/auth-page'

export const metadata = { title: 'Create an account | Eventia' }

export default function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string, status?: string, setup?: string }> }) {
  return <AuthPage mode="register" searchParams={searchParams} />
}
