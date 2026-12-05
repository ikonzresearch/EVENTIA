'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Menu, Ticket, X } from 'lucide-react'

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const privateArea = /^\/(admin|scanner)(\/|$)/.test(pathname) || /^\/organizer\/.+/.test(pathname)
  if (pathname === '/' || privateArea) return children
  const links = [{ label: 'Discover', href: '/events' }, { label: 'Categories', href: '/categories' }, { label: 'Cities', href: '/cities' }, { label: 'For organizers', href: '/organizer' }]
  return <><div className="site-announcement">Find your next moment across Cameroon <ArrowRight /></div><header className="route-nav"><a className="brand" href="/"><span className="brand-mark"><Ticket /></span><span>EVENTIA</span></a><nav>{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav><div className="route-actions"><a href="/login">Sign in</a><a className="button button-dark" href="/events">Explore events <ArrowRight /></a></div><button className="route-menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></header><AnimatePresence>{open && <motion.nav className="route-mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .2 }}>{links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}<a href="/login" onClick={() => setOpen(false)}>Sign in</a></motion.nav>}</AnimatePresence>{children}<footer className="route-footer"><a className="brand footer-brand" href="/"><span className="brand-mark"><Ticket /></span><span>EVENTIA</span></a><nav><a href="/about">About</a><a href="/help">Help</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/cookies">Cookies</a><a href="/terms">Terms</a><a href="/refund-policy">Refunds</a><a href="/organizer-terms">Organizer terms</a><a href="/accessibility">Accessibility</a><a href="/security">Security</a><a href="/data-deletion">Data deletion</a></nav><small>© 2026 Eventia · Cameroon</small></footer></>
}
