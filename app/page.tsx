import HomePage from '@/components/home-page'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'
import { getPublicOrganizations } from '@/lib/repositories/public-organization-repository'

export default async function Page() {
  const [eventResult, organizerResult] = await Promise.all([
    getPublicEvents(),
    getPublicOrganizations(),
  ])
  return <HomePage
    liveEvents={eventResult.events}
    eventStatus={eventResult.status}
    organizers={organizerResult.status === 'ready' ? organizerResult.organizations : []}
    organizerStatus={organizerResult.status}
  />
}
