const STORAGE_KEY = 'eventia:saved-events:v1'
const isValidSlug = (slug: string) => slug.length <= 160 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)

function getStorage(): Storage {
  if (typeof window === 'undefined') throw new Error('Saved events are only available in a browser.')
  try {
    return window.localStorage
  } catch {
    throw new Error('Browser storage is unavailable. Saved events could not be loaded.')
  }
}

export function readSavedEventSlugs(): string[] {
  const raw = getStorage().getItem(STORAGE_KEY)
  if (raw === null) return []

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('Saved-event data on this device is unreadable. Clear browser storage to reset it.')
  }

  if (!Array.isArray(value) || value.some((slug) => typeof slug !== 'string' || !isValidSlug(slug))) {
    throw new Error('Saved-event data on this device is invalid. Clear browser storage to reset it.')
  }

  return [...new Set(value)]
}

export function writeSavedEventSlugs(slugs: string[]): void {
  if (slugs.some((slug) => !isValidSlug(slug))) {
    throw new Error('An invalid event identifier cannot be saved.')
  }
  try {
    getStorage().setItem(STORAGE_KEY, JSON.stringify([...new Set(slugs)]))
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Browser storage')) throw error
    throw new Error('Browser storage is full or unavailable. Saved events could not be updated.')
  }
}
