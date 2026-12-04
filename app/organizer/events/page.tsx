import { EventListPage } from '@/components/organizer/event-list-page'

export default function OrganizerEventsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <EventListPage searchParams={searchParams} />
}
