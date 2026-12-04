import { AdminEventReviewPage } from '@/components/admin/admin-event-review-page'

export const dynamic = 'force-dynamic'

export default function AdminEventsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return <AdminEventReviewPage searchParams={searchParams} />
}
