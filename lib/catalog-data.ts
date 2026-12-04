export type EventRecord = {
  slug: string
  title: string
  date: string
  time: string
  venue: string
  city: string
  region: string
  category: string
  price: number
  image: string | null
  description: string
  organizer: string
  organizerSlug?: string
  featured?: boolean
  trending?: boolean
}

export const cameroonRegions = [
  {
    slug: 'adamaoua',
    name: 'Adamaoua (Adamawa)',
    city: { slug: 'ngaoundere', name: 'Ngaoundéré', imageKey: 'ngaoundere', imageAlt: 'Main entrance to the University of Ngaoundéré in Cameroon', note: 'Find events across the Adamawa highlands, from Ngaoundéré to smaller communities.' },
  },
  {
    slug: 'centre',
    name: 'Centre',
    city: { slug: 'yaounde', name: 'Yaoundé', imageKey: 'yaounde', imageAlt: 'Prime Minister Building in Yaoundé, Cameroon', note: 'Discover events in the capital and across the Centre Region.' },
  },
  {
    slug: 'est',
    name: 'Est (East)',
    city: { slug: 'bertoua', name: 'Bertoua', imageKey: 'bertoua', imageAlt: 'Bertoua City Hall in Cameroon', note: 'Find local gatherings in Bertoua and communities across the East Region.' },
  },
  {
    slug: 'extreme-nord',
    name: 'Extrême-Nord (Far North)',
    city: { slug: 'maroua', name: 'Maroua', imageKey: 'maroua', imageAlt: 'Maroua Third District City Hall in Cameroon', note: 'Explore events in Maroua and across the Far North Region.' },
  },
  {
    slug: 'littoral',
    name: 'Littoral',
    city: { slug: 'douala', name: 'Douala', imageKey: 'douala', imageAlt: 'GICAM headquarters in the Bonanjo district of Douala, Cameroon', note: 'Discover events in Douala and the wider Littoral Region.' },
  },
  {
    slug: 'nord',
    name: 'Nord (North)',
    city: { slug: 'garoua', name: 'Garoua', imageKey: 'garoua', imageAlt: 'Central mosque in Garoua, Cameroon', note: 'Find community events in Garoua and across the North Region.' },
  },
  {
    slug: 'nord-ouest',
    name: 'Nord-Ouest (Northwest)',
    city: { slug: 'bamenda', name: 'Bamenda', imageKey: 'bamenda', imageAlt: 'Panoramic city view of Bamenda, Cameroon', note: 'Explore local events in Bamenda and communities across the Northwest.' },
  },
  {
    slug: 'sud',
    name: 'Sud (South)',
    city: { slug: 'ebolowa', name: 'Ebolowa', imageKey: 'ebolowa', imageAlt: 'Street and Bengo Hotel in Ebolowa, Cameroon', note: 'Discover gatherings in Ebolowa and across Cameroon’s South Region.' },
  },
  {
    slug: 'sud-ouest',
    name: 'Sud-Ouest (Southwest)',
    city: { slug: 'buea', name: 'Buea', imageKey: 'buea', imageAlt: 'University of Buea Main Street in Cameroon', note: 'Find events in Buea, Limbe and communities across the Southwest Region.' },
  },
  {
    slug: 'ouest',
    name: 'Ouest (West)',
    city: { slug: 'bafoussam', name: 'Bafoussam', imageKey: 'bafoussam', imageAlt: 'Aerial view of Bafoussam, Cameroon', note: 'Discover events in Bafoussam and the wider West Region.' },
  },
] as const

export const featuredCities = cameroonRegions.map(({ name: region, slug: regionSlug, city }) => ({
  ...city,
  region,
  regionSlug,
}))

export const cities = [
  ...featuredCities,
  {
    slug: 'limbe',
    name: 'Limbe',
    imageKey: 'limbe',
    imageAlt: 'Atlantic coastline beside Limbe Botanical Garden in Cameroon at dusk',
    region: 'Sud-Ouest (Southwest)',
    regionSlug: 'sud-ouest',
    note: 'Discover coastal events in Limbe and nearby communities.',
  },
] as const

export function getCityBySlug(slug: string) {
  return cities.find((city) => city.slug === slug)
}

export const categories = [
  { slug: 'music', name: 'Music', description: 'Live shows, concerts and music experiences.' },
  { slug: 'concerts', name: 'Concerts', description: 'Big stages and intimate live performances.' },
  { slug: 'nightlife', name: 'Nightlife', description: 'Evenings out, parties and late-night sessions.' },
  { slug: 'festivals', name: 'Festivals', description: 'Days full of music, food and community.' },
  { slug: 'business', name: 'Business', description: 'Meetups, conferences and ideas in motion.' },
  { slug: 'technology', name: 'Technology', description: 'Build, learn and connect across technology.' },
  { slug: 'education', name: 'Education', description: 'Workshops and learning for curious minds.' },
  { slug: 'sports', name: 'Sports', description: 'Join a team, find a challenge or cheer together.' },
  { slug: 'food-culture', name: 'Food & culture', description: 'Taste, tradition and creative local culture.' },
  { slug: 'comedy', name: 'Comedy', description: 'Stand-up, improv and nights of laughter.' },
  { slug: 'fashion', name: 'Fashion', description: 'Runways, makers and style communities.' },
  { slug: 'family', name: 'Family', description: 'Welcoming activities for all ages.' },
] as const

export const events: EventRecord[] = []

export const organizers: { slug: string, name: string, description: string, events: string[] }[] = []

export const formatPrice = (amount: number) => amount === 0 ? 'Free' : `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`
export const formatDate = (date: string) => new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${date}T12:00:00`))
