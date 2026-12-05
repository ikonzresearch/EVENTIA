'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { cameroonRegions, categories } from '@/lib/catalog-data'
import { getCurrentUser } from '@/lib/auth/current-user'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export type EventFormState = { error?: string }

const localDateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const eventFormSchema = z.object({
  organizationId: z.uuid(),
  eventId: z.string(),
  eventSlug: z.string(),
  title: z.string().trim().min(3).max(160),
  summary: z.string().trim().max(300),
  description: z.string().trim().min(20).max(10000),
  category: z.string().refine((value) => categories.some((category) => category.name === value)),
  city: z.string().trim().min(2).max(100),
  region: z.string().refine((value) => value === 'other' || cameroonRegions.some((region) => region.name === value)),
  customRegion: z.string().trim().max(80),
  venue: z.string().trim().min(2).max(200),
  startsAt: z.string().regex(localDateTimePattern),
  endsAt: z.string(),
  capacity: z.string().regex(/^\d*$/),
  intent: z.enum(['draft', 'review']),
  coverImagePath: z.string(),
})

const ticketTierSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300),
  price: z.string().regex(/^\d+$/),
  capacity: z.string().regex(/^\d+$/),
})

function formString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function toCameroonIsoDate(value: string) {
  return new Date(`${value}:00+01:00`).toISOString()
}

function parseCameroonDateTime(value: string) {
  const parsedDate = new Date(`${value}:00+01:00`)
  if (!Number.isFinite(parsedDate.getTime())) return null
  const localParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Douala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(parsedDate)
  const localDateTime = `${localParts.find((part) => part.type === 'year')?.value}-${localParts.find((part) => part.type === 'month')?.value}-${localParts.find((part) => part.type === 'day')?.value}T${localParts.find((part) => part.type === 'hour')?.value}:${localParts.find((part) => part.type === 'minute')?.value}`
  return localDateTime === value ? parsedDate.getTime() : null
}

function slugify(value: string) {
  return value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

async function hasExpectedImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (file.type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (file.type === 'image/png') {
    return bytes[0] === 0x89
      && bytes[1] === 0x50
      && bytes[2] === 0x4e
      && bytes[3] === 0x47
      && bytes[4] === 0x0d
      && bytes[5] === 0x0a
      && bytes[6] === 0x1a
      && bytes[7] === 0x0a
  }
  if (file.type === 'image/webp') {
    return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
      && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  }
  return false
}

export async function saveOrganizerEventAction(_state: EventFormState, formData: FormData): Promise<EventFormState> {
  const parsed = eventFormSchema.safeParse({
    organizationId: formString(formData, 'organizationId'),
    eventId: formString(formData, 'eventId'),
    eventSlug: formString(formData, 'eventSlug'),
    title: formString(formData, 'title'),
    summary: formString(formData, 'summary'),
    description: formString(formData, 'description'),
    category: formString(formData, 'category'),
    city: formString(formData, 'city'),
    region: formString(formData, 'region'),
    customRegion: formString(formData, 'customRegion'),
    venue: formString(formData, 'venue'),
    startsAt: formString(formData, 'startsAt'),
    endsAt: formString(formData, 'endsAt'),
    capacity: formString(formData, 'capacity'),
    intent: formString(formData, 'intent'),
    coverImagePath: formString(formData, 'coverImagePath'),
  })

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Review the event details and try again.' }

  const eventRegion = parsed.data.region === 'other' ? parsed.data.customRegion : parsed.data.region
  if (eventRegion.length < 2) return { error: 'Enter the custom region name, or select one of Cameroon’s 10 regions.' }

  const startTime = parseCameroonDateTime(parsed.data.startsAt)
  if (startTime === null || startTime <= Date.now()) {
    return { error: 'Choose a future start time. Event times are entered in Cameroon time (WAT).' }
  }
  const endTime = parsed.data.endsAt ? parseCameroonDateTime(parsed.data.endsAt) : null
  if (parsed.data.endsAt && (endTime === null || endTime <= startTime)) {
    return { error: 'The event end time must be after its start time.' }
  }

  const eventCapacity = parsed.data.capacity ? Number(parsed.data.capacity) : null
  if (eventCapacity !== null && (!Number.isSafeInteger(eventCapacity) || eventCapacity < 1 || eventCapacity > 10000000)) {
    return { error: 'Enter an event capacity between 1 and 10,000,000.' }
  }

  const tierNames = formData.getAll('tierName')
  const tierDescriptions = formData.getAll('tierDescription')
  const tierPrices = formData.getAll('tierPrice')
  const tierCapacities = formData.getAll('tierCapacity')
  if (tierNames.length < 1 || tierNames.length > 3 || [tierDescriptions, tierPrices, tierCapacities].some((values) => values.length !== tierNames.length)) {
    return { error: 'Review the ticket tier fields and try again.' }
  }

  const ticketTiers = []
  for (let index = 0; index < tierNames.length; index += 1) {
    const name = tierNames[index]
    const description = tierDescriptions[index]
    const price = tierPrices[index]
    const capacity = tierCapacities[index]
    if ([name, description, price, capacity].some((value) => typeof value !== 'string')) {
      return { error: 'Ticket tier details must be plain text.' }
    }
    if (typeof name !== 'string' || typeof description !== 'string' || typeof price !== 'string' || typeof capacity !== 'string') {
      return { error: 'Ticket tier details must be plain text.' }
    }
    const blankOptionalTier = index > 0 && [name, description, price, capacity].every((value) => value.trim() === '')
    if (blankOptionalTier) continue

    const tier = ticketTierSchema.safeParse({ name, description, price, capacity })
    if (!tier.success) return { error: tier.error.issues[0]?.message ?? 'Review each ticket tier.' }

    const parsedPrice = Number(tier.data.price)
    const parsedCapacity = Number(tier.data.capacity)
    if (!Number.isSafeInteger(parsedPrice) || parsedPrice > 1000000000) {
      return { error: 'Ticket prices must be whole XAF amounts no greater than 1,000,000,000.' }
    }
    if (!Number.isSafeInteger(parsedCapacity) || parsedCapacity < 1 || parsedCapacity > 10000000) {
      return { error: 'Each ticket tier needs a capacity between 1 and 10,000,000.' }
    }

    ticketTiers.push({
      name: tier.data.name,
      description: tier.data.description,
      price_xaf: parsedPrice,
      capacity: parsedCapacity,
    })
  }

  if (ticketTiers.length === 0) return { error: 'Add at least one ticket tier.' }
  if (eventCapacity !== null && ticketTiers.reduce((sum, tier) => sum + tier.capacity, 0) > eventCapacity) {
    return { error: 'Combined ticket tier capacity cannot exceed the event capacity.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { error: 'Event authoring is temporarily unavailable. Please try again later.' }

  const { user, error: userError } = await getCurrentUser(supabase)
  if (userError) return { error: 'We could not verify your account. Sign in again and retry.' }
  if (!user) redirect(`/login?next=${encodeURIComponent('/organizer/events/create')}`)

  const existingEventId = parsed.data.eventId || null
  if (existingEventId && !z.uuid().safeParse(existingEventId).success) {
    return { error: 'This event link is invalid. Return to your event list and try again.' }
  }

  let uploadedPath: string | null = null
  let coverImagePath = parsed.data.coverImagePath || null
  const rawCover = formData.get('coverImage')
  const coverFile = rawCover instanceof File && rawCover.size > 0 ? rawCover : null

  if (coverFile) {
    const imageExtensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }
    const extension = imageExtensions[coverFile.type]
    if (!extension) return { error: 'Choose a JPEG, PNG or WebP event cover image.' }
    if (coverFile.size > 8 * 1024 * 1024) return { error: 'Event cover images must be 8 MB or smaller.' }
    if (!(await hasExpectedImageSignature(coverFile))) return { error: 'The selected file is not a valid JPEG, PNG or WebP image.' }

    uploadedPath = `${parsed.data.organizationId}/${user.id}/${crypto.randomUUID().replace(/-/g, '')}.${extension}`
    const { error: uploadError } = await supabase.storage
      .from('event-covers')
      .upload(uploadedPath, coverFile, { contentType: coverFile.type, upsert: false })

    if (uploadError) {
      console.error('Unable to upload organizer event cover:', uploadError.message)
      return { error: 'The event cover could not be uploaded. Check your connection and try again.' }
    }
    coverImagePath = uploadedPath
  }

  const baseSlug = parsed.data.eventSlug || `${slugify(parsed.data.title).slice(0, 110) || 'event'}-${crypto.randomUUID().slice(0, 8)}`
  const { data: savedEventId, error: saveError } = await supabase.rpc('save_organizer_event', {
    event_data: {
      organization_id: parsed.data.organizationId,
      slug: baseSlug,
      title: parsed.data.title,
      summary: parsed.data.summary,
      description: parsed.data.description,
      category: parsed.data.category,
      city: parsed.data.city,
      region: eventRegion,
      venue: parsed.data.venue,
      starts_at: toCameroonIsoDate(parsed.data.startsAt),
      ends_at: parsed.data.endsAt ? toCameroonIsoDate(parsed.data.endsAt) : null,
      capacity: eventCapacity,
      cover_image_path: coverImagePath,
      status: parsed.data.intent === 'review' ? 'pending_review' : 'draft',
    },
    ticket_data: ticketTiers,
    target_event_id: existingEventId,
  })

  if (saveError) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('event-covers').remove([uploadedPath])
      if (cleanupError) console.error('Unable to remove an unused event cover upload:', cleanupError.message)
    }
    console.error('Unable to save organizer event:', saveError.message)
    if (saveError.code === '23505') return { error: 'An event with a similar URL already exists. Change the event title and try again.' }
    return { error: 'We could not save this event. Check the details and try again.' }
  }

  if (typeof savedEventId !== 'string' || !z.uuid().safeParse(savedEventId).success) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('event-covers').remove([uploadedPath])
      if (cleanupError) console.error('Unable to remove an unused event cover upload:', cleanupError.message)
    }
    console.error('The event save RPC returned an invalid event identifier.')
    return { error: 'We could not confirm the event was saved. Refresh your events and try again.' }
  }

  const previousCoverPath = parsed.data.coverImagePath
  if (previousCoverPath && previousCoverPath !== coverImagePath && previousCoverPath.split('/')[1] === user.id) {
    const { error: removeError } = await supabase.storage.from('event-covers').remove([previousCoverPath])
    if (removeError) console.error('Unable to remove the replaced event cover:', removeError.message)
  }

  if (parsed.data.intent === 'review') redirect('/organizer/events?status=submitted')
  redirect('/organizer/events?status=saved')
}
