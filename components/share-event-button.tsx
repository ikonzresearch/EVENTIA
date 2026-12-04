'use client'

import { useState } from 'react'
import { Share2 } from 'lucide-react'

export function ShareEventButton() {
  const [message, setMessage] = useState('')
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href })
      else { await navigator.clipboard.writeText(location.href); setMessage('Link copied') }
    } catch { setMessage('Sharing was cancelled') }
  }
  return <span><button className="share-button" onClick={share}><Share2 /> Share event</button>{message && <small role="status">{message}</small>}</span>
}
