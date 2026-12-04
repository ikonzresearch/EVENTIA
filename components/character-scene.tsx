'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState } from 'react'

function CharacterFallback({ role }: { role: 'explorer' | 'organizer' }) {
  return <div className="character-fallback" role="img" aria-label={`Illustrated ${role} character`}><span className="character-head"><i /><i /></span><span className="character-body" /><span className="character-arm" /><small>{role === 'explorer' ? 'Explorer' : 'Organizer'}</small></div>
}

const Scene = dynamic(() => import('./character-scene-inner').then((module) => module.CharacterSceneInner), { ssr: false })

class SceneErrorBoundary extends Component<{ children: React.ReactNode, role: 'explorer'|'organizer' }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <CharacterFallback role={this.props.role} /> : this.props.children }
}

export function CharacterScene({ role = 'explorer', className = '' }: { role?: 'explorer'|'organizer', className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update(); media.addEventListener('change', update)
    const node = root.current
    let observer: IntersectionObserver | null = null
    if (node && 'IntersectionObserver' in window) observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer?.disconnect() } }, { rootMargin: '120px' })
    if (node && observer) observer.observe(node)
    else setVisible(true)
    return () => { media.removeEventListener('change', update); observer?.disconnect() }
  }, [])
  return <div ref={root} className={`character-scene ${className}`}>{visible && !reduced ? <SceneErrorBoundary role={role}><Scene role={role} /></SceneErrorBoundary> : <CharacterFallback role={role} />}</div>
}
