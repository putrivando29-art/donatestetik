import { ArrowRight } from 'lucide-react'
import { FlavorGrid } from '../components/sections/FlavorGrid'
import { RouteLink } from '../components/ui/RouteLink'
import { usePageMeta } from '../lib/usePageMeta'

export default function MenuPage() {
  usePageMeta('Menu', 'Four Velvet Dough flavors: Belgian Dark Melt, Raspberry Glaze, Kyoto Matcha, and Salted Caramel on butter brioche.')
  return (
    <>
      <FlavorGrid asPage />
      <section aria-label="Continue to Box Builder" className="mx-auto max-w-[1440px] px-5 pb-40 md:px-20 md:pb-56">
        <div className="on-dark flex flex-col items-start justify-between gap-6 rounded-[32px] bg-melt p-8 text-on-dark md:flex-row md:items-center md:p-12">
          <p className="max-w-xl font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.02]">Found your favorite? Build your own box.</p>
          <RouteLink
            to="/box"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 font-bold text-ink transition-transform active:scale-95"
          >
            Open Box Builder <ArrowRight size={18} aria-hidden="true" />
          </RouteLink>
        </div>
      </section>
    </>
  )
}
