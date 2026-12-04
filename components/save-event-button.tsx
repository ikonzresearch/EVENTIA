'use client'

import { Heart } from 'lucide-react'
import { useSavedEvents } from '@/components/use-saved-events'

export function SaveEventButton({ slug, title }: { slug: string, title: string }) {
  const { savedSlugs, toggleSaved, error, ready, saving, loadFailed, accountSynced, refresh } = useSavedEvents()
  const saved = savedSlugs.includes(slug)

  return <div className="save-event-action">
    <button type="button" className={`button ${saved ? 'button-coral' : 'button-light'}`} aria-pressed={saved} disabled={!ready || loadFailed || saving} onClick={() => void toggleSaved(slug)}>
      <Heart fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save event'}
    </button>
    {error && <span role="alert">{error}</span>}
    {loadFailed && <button type="button" className="text-link" onClick={() => void refresh()}>Retry</button>}
    <span className="sr-only">{title} {accountSynced ? 'is saved to your Eventia account across devices.' : 'is saved on this device when signed out.'}</span>
  </div>
}
