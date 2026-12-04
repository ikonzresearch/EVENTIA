const eventImageKeys = [
  'music',
  'concerts',
  'nightlife',
  'festival',
  'business',
  'technology',
  'education',
  'sports',
  'food',
  'comedy',
  'fashion',
  'family',
] as const

export type EventImageKey = typeof eventImageKeys[number]

export function getEventImageUrl(key: EventImageKey, width = 3840) {
  const assetWidth = width <= 1280 ? 1280 : width <= 1920 ? 1920 : 3840
  return `/event-imagery/${key}-${assetWidth}.jpg`
}

export function getEventImageSrcSet(key: EventImageKey) {
  return `${getEventImageUrl(key, 1280)} 1280w, ${getEventImageUrl(key, 1920)} 1920w, ${getEventImageUrl(key, 3840)} 3840w`
}

export function getCategoryImageKey(slug: string): EventImageKey {
  const imageByCategory: Record<string, EventImageKey> = {
    music: 'music',
    concerts: 'concerts',
    nightlife: 'nightlife',
    festivals: 'festival',
    business: 'business',
    technology: 'technology',
    education: 'education',
    sports: 'sports',
    'food-culture': 'food',
    comedy: 'comedy',
    fashion: 'fashion',
    family: 'family',
  }
  return imageByCategory[slug] ?? 'music'
}
