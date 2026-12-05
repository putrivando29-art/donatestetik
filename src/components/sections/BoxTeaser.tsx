import { ArrowRight } from 'lucide-react'
import { BoxSlots } from '../box/BoxSlots'
import { FlavorPickCards } from '../box/FlavorPickCards'
import { SizePicker } from '../box/SizePicker'
import { LineReveal } from '../ui/LineReveal'
import { RouteLink } from '../ui/RouteLink'

/** Cuplikan Build Your Box di Beranda; isi kotak tersimpan dan berlanjut di /box. */
export function BoxTeaser() {
  return (
    <section aria-labelledby="teaser-title" className="mx-auto max-w-[1440px] px-5 py-24 md:px-20 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold tracking-[0.3em] text-cocoa">TANPA AKUN, TANPA LOGIN</p>
          <LineReveal id="teaser-title" lines={['Build Your Box']} className="mt-3 text-[clamp(2.5rem,6.4vw,5.5rem)]" />
        </div>
        <RouteLink
          to="/box"
          data-cursor="EXPLORE"
          className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold underline decoration-2 underline-offset-[6px]"
        >
          Buka Box Builder lengkap <ArrowRight size={18} aria-hidden="true" />
        </RouteLink>
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-5">
        <div className="space-y-6 lg:col-span-6">
          <SizePicker name="teaser-size" />
          <FlavorPickCards compact />
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <BoxSlots />
          <RouteLink
            to="/box"
            data-cursor="ADD BOX"
            className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-cta px-6 font-bold text-white transition-colors hover:bg-cta-hover"
          >
            Lanjut ke Preview Order <ArrowRight size={18} aria-hidden="true" />
          </RouteLink>
        </div>
      </div>
    </section>
  )
}
