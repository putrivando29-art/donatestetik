import { useBox } from '../../lib/box'
import { useFold } from '../../lib/fold'

const links = [
  { href: '#crafted', label: 'Story' },
  { href: '#flavors', label: 'Flavors' },
  { href: '#grab', label: 'Menu' },
]

/** Navbar mengambang berbentuk pil dengan CTA "Build a Box". */
export function Navbar() {
  const { go } = useFold()
  const { items, size } = useBox()
  const nav = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    go(href)
  }
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 md:top-5 md:px-8">
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto flex max-w-[1280px] items-center justify-between gap-3 rounded-full border border-crust bg-surface/95 py-1.5 pl-5 pr-1.5 shadow-[0_10px_40px_-20px_rgba(59,31,20,0.45)] backdrop-blur-md"
      >
        <a href="#top" onClick={nav('#top')} className="flex min-h-11 items-center font-display text-xl text-ink" aria-label="Velvet Dough, kembali ke atas">
          Velvet<span className="text-cta">·</span>Dough
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={nav(l.href)}
                data-cursor="EXPLORE"
                className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#box"
          onClick={nav('#box')}
          data-cursor="ADD BOX"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
        >
          Build a Box
          <span aria-hidden="true" className="grid min-w-7 place-items-center rounded-full bg-white/15 px-1.5 py-0.5 text-xs tabular-nums">
            {items.length}/{size}
          </span>
          <span className="sr-only">, {items.length} dari {size} donat di box</span>
        </a>
      </nav>
    </header>
  )
}
