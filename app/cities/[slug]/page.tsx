import { notFound } from 'next/navigation'
import { EventBrowser } from '@/components/event-browser'
import { cities, getCityBySlug } from '@/lib/catalog-data'
import { getCityImageUrl } from '@/lib/city-imagery'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'
export function generateStaticParams() { return cities.map(({ slug }) => ({ slug })) }
export default async function CityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()
  const result = await getPublicEvents()
  return <EventBrowser events={result.events} dataStatus={result.status} initialCity={city.name} title={`Events in ${city.name}`} description={`${city.note} ${city.region}.`} heroImage={{ src: getCityImageUrl(city.imageKey), alt: city.imageAlt }} />
}
