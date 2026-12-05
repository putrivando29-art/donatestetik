import { BoxSlots } from '../components/box/BoxSlots'
import { FlavorPickCards } from '../components/box/FlavorPickCards'
import { OrderPanel } from '../components/box/OrderPanel'
import { SizePicker } from '../components/box/SizePicker'
import { MaskedTextReveal } from '../components/ui/MaskedTextReveal'
import { usePageMeta } from '../lib/usePageMeta'

export default function BoxPage() {
  usePageMeta('Box Builder', 'Build your Velvet Dough box: choose a Box of 4, Box of 6, or Party Box 12, fill it with your favorite flavors, then preview the order.')
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-40 pt-32 md:px-20 md:pb-56 md:pt-44">
      <p className="text-xs font-bold tracking-[0.3em] text-cocoa">BOX BUILDER</p>
      <MaskedTextReveal as="h1" play delay={0.45} lines={['Build', 'Your Box']} className="mt-3 text-[clamp(3rem,9vw,8rem)]" />
      <p className="mt-5 max-w-lg text-cocoa">
        Pick a box size, then click a flavor card to fill a slot. Click a donut inside the box to take it out. Your box is saved while this tab stays open.
      </p>
      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-5">
        <div className="space-y-8 lg:col-span-6">
          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-ink">1. PICK A SIZE</h2>
            <SizePicker />
          </div>
          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-ink">2. CLICK A FLAVOR TO FILL</h2>
            <FlavorPickCards />
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="space-y-5 lg:sticky lg:top-28">
            <h2 className="font-sans text-sm font-bold tracking-[0.2em] text-ink">3. CHECK YOUR BOX</h2>
            <BoxSlots />
            <OrderPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
