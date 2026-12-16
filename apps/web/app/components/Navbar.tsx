'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation'
import { PinPrompt } from './PinPrompt'
import { useOwnerStore } from '@/stores/use-owner'

const navItems = [
  { href: '/', label: 'BERANDA' },
  { href: '#about-heading', label: 'TENTANG SAYA' },
  { href: '#projects-heading', label: 'PROYEK' },
  { href: '#kontak', label: 'KONTAK' },
] as const

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [pinOpen, setPinOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hash, setHash] = useState('')
  const ownerMode = useOwnerStore((s) => s.ownerMode)

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash)
    syncHash()
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])

  // Nav hrefs are mostly hashes on '/', so pathname alone can never activate them (BERANDA always won).
  const isItemActive = (href: string) =>
    href.startsWith('#')
      ? (pathname === '/' && hash === href) ||
        (href === '#projects-heading' && pathname.startsWith('/projects'))
      : pathname === '/' && !hash

  useEffect(() => {
    if (ownerMode && pathname !== '/admin') {
      router.push('/admin')
    }
  }, [ownerMode, router, pathname])

  const closeMobile = () => setMobileOpen(false)

  // Manual double-click: native dblclick is unreliable here (first click soft-navigates home;
  // touch devices may never fire dblclick). Two clicks within 600ms open the PIN prompt.
  const lastLogoClickRef = useRef(0)
  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now()
    if (now - lastLogoClickRef.current < 600) {
      e.preventDefault()
      lastLogoClickRef.current = 0
      setPinOpen(true)
    } else {
      lastLogoClickRef.current = now
    }
  }

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-lg border-b-white/[0.04]">
      <nav className="container flex h-16 items-center justify-between" aria-label="Main navigation">
        <Link href="/" onClick={handleLogoClick} className="flex items-center gap-2 font-mono text-xl font-semibold text-zinc-200 cursor-pointer touch-manipulation" aria-label="Go to homepage">
          rhaditya.me
        </Link>

        <div className="hidden md:flex items-center gap-1 sm:gap-3 md:gap-5">
          {ownerMode && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-1 text-[10px] font-mono font-bold text-red-400 tracking-tight">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse-ring" />
              ADMIN
            </span>
          )}
          {navItems.map((item) => {
            const isActive = isItemActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative font-mono text-sm font-medium uppercase tracking-wider text-zinc-400 hover:text-zinc-100 transition-colors after:absolute after:-bottom-[3px] after:left-0 after:w-0 after:h-1 after:bg-red-600 after:rounded-full after:transition-all ${
                  isActive
                    ? 'text-zinc-100 after:w-[40%] after:bg-red-600'
                    : ''
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Hamburger button - only on mobile */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden inline-flex items-center justify-center rounded-full p-2 text-zinc-400 hover:text-foreground hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <span className="sr-only">Menu</span>
          {mobileOpen ? (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile menu - drawer + backdrop, only on mobile */}
      {mobileOpen && (
        <div className="md:hidden">
          {/* Backdrop - cover when clicked outside */}
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={closeMobile}
            aria-hidden="true"
          />
          {/* Drawer - slide from right */}
          <div className="fixed right-0 top-0 z-50 h-full w-64 max-w-[85%] bg-zinc-950 border-l border-white/[0.06] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
              <span className="font-mono text-lg font-semibold text-zinc-200">Menu</span>
              <button
                type="button"
                onClick={closeMobile}
                className="rounded-md p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                aria-label="Tutup menu"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-4 py-6 space-y-1">
              {ownerMode && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-1 text-[10px] font-mono font-bold text-red-400 mb-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse-ring" />
                  ADMIN
                </span>
              )}
              {navItems.map((item) => {
                const isActive = isItemActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
                    className={`block w-full rounded-lg px-3 py-3 text-left font-mono text-sm font-medium uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </header>
    {/* Outside <header>: its backdrop-blur would become the containing block for the fixed modal */}
    <PinPrompt open={pinOpen} onClose={() => setPinOpen(false)} />
    </>
  )
}
