import { useFold } from '../../lib/fold'
import { hangingPath } from '../ui/drip'

const footerDrip = hangingPath(18, 0.7, [
  { x: 120, w: 30, len: 50 },
  { x: 380, w: 22, len: 30 },
  { x: 610, w: 36, len: 70 },
  { x: 900, w: 24, len: 38 },
  { x: 1130, w: 34, len: 62 },
  { x: 1330, w: 22, len: 28 },
])

const nav = [
  { href: '#top', label: 'Beranda' },
  { href: '#crafted', label: 'Crafted to Melt' },
  { href: '#flavors', label: 'Flavor Showcase' },
  { href: '#grab', label: 'Grab a Donut' },
  { href: '#box', label: 'Build Your Box' },
]

/** Footer editorial dengan tepi lelehan krim di atas latar gelap. */
export function Footer() {
  const { go } = useFold()
  return (
    <footer className="on-dark relative bg-dark text-on-dark">
      <svg aria-hidden="true" className="absolute inset-x-0 top-0 h-[70px] w-full md:h-[120px]" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d={footerDrip} fill="#FAF3EB" />
      </svg>
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-32 md:px-20 md:pt-44">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-xs font-bold tracking-[0.3em] text-gold">VELVET DOUGH</p>
            <p className="mt-5 max-w-md font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">
              Donat brioche artisan yang dibuat untuk dinikmati pelan-pelan.
            </p>
          </div>
          <nav aria-label="Navigasi footer" className="md:col-span-3">
            <p className="text-xs font-bold tracking-[0.2em] text-gold">JELAJAHI</p>
            <ul className="mt-4 space-y-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    data-cursor="EXPLORE"
                    onClick={(e) => {
                      e.preventDefault()
                      go(n.href)
                    }}
                    className="inline-flex min-h-11 items-center text-on-dark/90 underline-offset-4 hover:text-gold hover:underline"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className="text-xs font-bold tracking-[0.2em] text-gold">CATATAN</p>
            <p className="mt-4 text-on-dark/85">
              Ini situs demo desain. Rasa, harga, dan brand Velvet Dough bersifat ilustratif; belum ada toko fisik maupun pemesanan online.
            </p>
          </div>
        </div>
        <p aria-hidden="true" className="mt-20 select-none whitespace-nowrap pb-[0.12em] font-display text-[clamp(3rem,14.2vw,13rem)] leading-[0.9] text-gold">
          Velvet Dough
        </p>
        <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-on-dark/15 pt-6 text-sm text-on-dark/80">
          <p>© 2026 Velvet Dough · Proyek demo</p>
          <p>Gambar donat: render 3D prosedural, bukan foto produk.</p>
        </div>
      </div>
    </footer>
  )
}
