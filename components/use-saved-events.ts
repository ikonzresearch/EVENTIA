'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'
import { getCurrentUser } from '@/lib/auth/current-user'
import { readSavedEventSlugs, writeSavedEventSlugs } from '@/lib/repositories/saved-event-repository'

const updateEvent = 'eventia:saved-events-updated'

export function useSavedEvents() {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([])
  const [accountUserId, setAccountUserId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)
  const savingRef = useRef(false)

  const refresh = useCallback(async () => {
    setReady(false)
    setAccountUserId(null)
    setLoadFailed(false)
    try {
      const supabase = createSupabaseBrowserClient()
      if (!supabase) {
        setAccountUserId(null)
        setSavedSlugs(readSavedEventSlugs())
        setError('')
        return
      }

      const { user, error: userError } = await getCurrentUser(supabase)
      if (userError) throw userError
      if (!user) {
        setAccountUserId(null)
        setSavedSlugs(readSavedEventSlugs())
        setError('')
        return
      }

      setAccountUserId(user.id)
      const deviceSlugs = readSavedEventSlugs()
      if (deviceSlugs.length > 0) {
        const { data: deviceEvents, error: deviceEventsError } = await supabase
          .from('events')
          .select('id')
          .eq('status', 'published')
          .in('slug', deviceSlugs)
        if (deviceEventsError) throw deviceEventsError

        if (deviceEvents.length > 0) {
          const { error: importError } = await supabase
            .from('user_saved_events')
            .upsert(
              deviceEvents.map(({ id }) => ({ user_id: user.id, event_id: id })),
              { onConflict: 'user_id,event_id', ignoreDuplicates: true },
            )
          if (importError) throw importError
        }
        writeSavedEventSlugs([])
      }

      const { data: savedRows, error: savedError } = await supabase
        .from('user_saved_events')
        .select('event_id')
        .eq('user_id', user.id)
      if (savedError) throw savedError

      const eventIds = savedRows.map(({ event_id }) => event_id)
      if (eventIds.length === 0) {
        setSavedSlugs([])
      } else {
        const { data: savedEvents, error: eventsError } = await supabase
          .from('events')
          .select('slug')
          .eq('status', 'published')
          .in('id', eventIds)
        if (eventsError) throw eventsError
        setSavedSlugs(savedEvents.map(({ slug }) => slug))
      }
      setError('')
    } catch (caught) {
      console.error('Unable to load or synchronize saved events:', caught)
      setError('Saved events could not be synchronized. Please try again.')
      setLoadFailed(true)
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    const refreshSavedEvents = () => { void refresh() }
    refreshSavedEvents()
    window.addEventListener('storage', refreshSavedEvents)
    window.addEventListener(updateEvent, refreshSavedEvents)
    return () => {
      window.removeEventListener('storage', refreshSavedEvents)
      window.removeEventListener(updateEvent, refreshSavedEvents)
    }
  }, [refresh])

  const toggleSaved = useCallback(async (slug: string) => {
    if (!ready || savingRef.current) return
    const next = savedSlugs.includes(slug)
      ? savedSlugs.filter((item) => item !== slug)
      : [...savedSlugs, slug]

    try {
      savingRef.current = true
      setSaving(true)
      if (accountUserId) {
        const supabase = createSupabaseBrowserClient()
        if (!supabase) throw new Error('Supabase is no longer configured.')

        const { data: event, error: eventError } = await supabase
          .from('events')
          .select('id')
          .eq('slug', slug)
          .eq('status', 'published')
          .maybeSingle()
        if (eventError) throw eventError
        if (!event) throw new Error('This event is no longer available to save.')

        if (savedSlugs.includes(slug)) {
          const { error: deleteError } = await supabase
            .from('user_saved_events')
            .delete()
            .eq('user_id', accountUserId)
            .eq('event_id', event.id)
          if (deleteError) throw deleteError
        } else {
          const { error: insertError } = await supabase
            .from('user_saved_events')
            .upsert(
              { user_id: accountUserId, event_id: event.id },
              { onConflict: 'user_id,event_id', ignoreDuplicates: true },
            )
          if (insertError) throw insertError
        }
      } else {
        writeSavedEventSlugs(next)
      }

      setSavedSlugs(next)
      setError('')
      window.dispatchEvent(new Event(updateEvent))
    } catch (caught) {
      console.error('Unable to update saved events:', caught)
      setError('This event could not be saved right now. Please try again.')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }, [accountUserId, ready, savedSlugs])

  return { savedSlugs, error, ready, saving, loadFailed, accountSynced: accountUserId !== null, toggleSaved, refresh }
}
