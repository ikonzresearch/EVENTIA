import { notFound } from 'next/navigation'
import { EventBrowser } from '@/components/event-browser'
import { categories } from '@/lib/catalog-data'
import { getCategoryImageKey, getEventImageSrcSet, getEventImageUrl } from '@/lib/event-imagery'
import { getPublicEvents } from '@/lib/repositories/public-event-repository'
export function generateStaticParams() { return categories.map(({ slug }) => ({ slug })) }
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = categories.find((item) => item.slug === slug)
  if (!category) notFound()
  const result = await getPublicEvents()
  const image = getCategoryImageKey(category.slug)
  return <EventBrowser
    events={result.events}
    dataStatus={result.status}
    initialCategory={category.name}
    title={`${category.name} events`}
    description={category.description}
    heroImage={{
      src: getEventImageUrl(image, 1920),
      srcSet: getEventImageSrcSet(image),
      alt: `${category.name} event atmosphere`,
    }}
  />
}
