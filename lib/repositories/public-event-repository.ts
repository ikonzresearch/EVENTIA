import { z } from 'zod'
import type { EventRecord } from '@/lib/catalog-data'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'

const publicEventSchema = z.object({
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  description: z.string(),
  category: z.string(),
  city: z.string(),
  region: z.string(),
  venue: z.string(),
  starts_at: z.iso.datetime(),
  price_xaf: z.number().int(),
  cover_image_url: z.string().nullable(),
  cover_image_path: z.string().nullable().optional(),
  organization: z.object({ name: z.string(), slug: z.string() }).nullable(),
})

const rowsSchema = z.array(publicEventSchema)

export type PublicEventsResult =
  | { status: 'ready', events: EventRecord[] }
  | { status: 'not-configured', events: [] }
  | { status: 'error', events: [], message: string }

function toEventRecord(row: z.infer<typeof publicEventSchema>, image: string | null): EventRecord {
  const startsAt = new Date(row.starts_at)
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Douala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(startsAt)
  const date = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]))
  return {
    slug: row.slug,
    title: row.title,
    date: `${date.year}-${date.month}-${date.day}`,
    time: new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Douala', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(startsAt),
    venue: row.venue,
    city: row.city,
    region: row.region,
    category: row.category,
    price: row.price_xaf,
    image,
    description: row.description || row.summary,
    organizer: row.organization?.name ?? '',
    organizerSlug: row.organization?.slug,
  }
}

export async function getPublicEvents(): Promise<PublicEventsResult> {
  if (!getSupabaseConfig()) return { status: 'not-configured', events: [] }
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { status: 'not-configured', events: [] }

  const { data, error } = await supabase
    .from('events')
    .select('slug,title,summary,description,category,city,region,venue,starts_at,price_xaf,cover_image_url,cover_image_path,organization:organizations(name,slug)')
    .eq('status', 'published')
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true })

  if (error) {
    console.error('Unable to load public events from Supabase:', error.message)
    return { status: 'error', events: [], message: 'Live event listings could not be loaded. Please try again later.' }
  }

  const parsed = rowsSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Supabase returned event records that do not match the public event schema.')
    return { status: 'error', events: [], message: 'Live event listings could not be loaded. Please try again later.' }
  }

  const events = await Promise.all(parsed.data.map(async (row) => {
    let image = row.cover_image_url
    if (row.cover_image_path) {
      const { data: signedImage, error: imageError } = await supabase
        .storage
        .from('event-covers')
        .createSignedUrl(row.cover_image_path, 3600)
      if (imageError) {
        console.error(`Unable to create a public event-cover URL for ${row.slug}:`, imageError.message)
      } else {
        image = signedImage.signedUrl
      }
    }
    return toEventRecord(row, image)
  }))

  return { status: 'ready', events }
}

export async function getPublicEvent(slug: string) {
  const result = await getPublicEvents()
  if (result.status !== 'ready') return { ...result, event: null }
  return { ...result, event: result.events.find((event) => event.slug === slug) ?? null }
}
