import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useBox } from '../../lib/box'
import { routes } from '../../lib/routes'
import { RouteLink } from '../ui/RouteLink'

/** Navbar mengambang berbentuk pil, tautan rute aktif ditandai gelembung yang bergeser. */
export function Navbar() {
  const { items, size } = useBox()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const badge = (
    <>
      <span aria-hidden="true" className="grid min-w-7 place-items-center rounded-full bg-white/15 px-1.5 py-0.5 text-xs tabular-nums">
        {items.length}/{size}
      </span>
      <span className="sr-only">, {items.length} dari {size} donat di box</span>
    </>
  )

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 md:top-5 md:px-8">
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto relative mx-auto flex max-w-[1280px] items-center justify-between gap-3 rounded-[28px] border border-crust bg-surface/95 py-1.5 pl-5 pr-1.5 shadow-[0_10px_40px_-20px_rgba(59,31,20,0.45)] backdrop-blur-md"
      >
        <RouteLink to="/" className="flex min-h-11 items-center font-display text-xl text-ink" aria-label="Velvet Dough, Beranda">
          Velvet<span className="text-cta">·</span>Dough
        </RouteLink>
        <ul className="hidden items-center gap-1 md:flex">
          {routes.map((r) => {
            const active = pathname === r.to
            return (
              <li key={r.to} className="relative">
                {active && (
                  <motion.span
                    layoutId="nav-bubble"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-hero-choco"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <RouteLink
                  to={r.to}
                  aria-current={active ? 'page' : undefined}
                  data-cursor="EXPLORE"
                  className="relative inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-ink"
                >
                  {r.label}
                </RouteLink>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-1.5">
          <RouteLink
            to="/box"
            data-cursor="ADD BOX"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cta px-4 text-sm font-bold text-white transition-colors hover:bg-cta-hover md:px-5"
          >
            <span className="sm:hidden">Box</span>
            <span className="hidden sm:inline">Build a Box</span>
            {badge}
          </RouteLink>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.ul
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-[calc(100%+8px)] grid gap-1 rounded-[24px] border border-crust bg-surface p-2 shadow-[0_20px_40px_-20px_rgba(59,31,20,0.5)] md:hidden"
            >
              {routes.map((r) => (
                <li key={r.to}>
                  <RouteLink
                    to={r.to}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === r.to ? 'page' : undefined}
                    className="flex min-h-12 items-center rounded-2xl px-4 font-semibold text-ink aria-[current=page]:bg-hero-choco"
                  >
                    {r.label}
                  </RouteLink>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
