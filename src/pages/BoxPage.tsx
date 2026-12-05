import { BoxSlots } from '../components/box/BoxSlots'
import { FlavorPickCards } from '../components/box/FlavorPickCards'
import { OrderPanel } from '../components/box/OrderPanel'
import { SizePicker } from '../components/box/SizePicker'
import { MaskedTextReveal } from '../components/ui/MaskedTextReveal'
import { usePageMeta } from '../lib/usePageMeta'

export default function BoxPage() {
  usePageMeta('Box Builder', 'Susun kotak donat Velvet Dough: pilih Box of 4, Box of 6, atau Party Box 12, isi dengan rasa favorit, lalu preview pesanan.')
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-40 pt-32 md:px-20 md:pb-56 md:pt-44">
      <p className="text-xs font-bold tracking-[0.3em] text-cocoa">BOX BUILDER</p>
      <MaskedTextReveal as="h1" play delay={0.45} lines={['Build', 'Your Box']} className="mt-3 text-[clamp(3rem,9vw,8rem)]" />
      <p className="mt-5 max-w-lg text-cocoa">
        Pilih ukuran kotak, lalu klik kartu rasa untuk mengisi slot. Klik donat di dalam kotak untuk mengeluarkannya. Isi kotak tersimpan selama tab ini terbuka.
      </p>
      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-5">
        <div className="space-y-8 lg:col-span-6">
          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-ink">1. PILIH UKURAN</h2>
            <SizePicker />
          </div>
          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-ink">2. KLIK RASA UNTUK MENGISI</h2>
            <FlavorPickCards />
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="space-y-5 lg:sticky lg:top-28">
            <h2 className="font-sans text-sm font-bold tracking-[0.2em] text-ink">3. CEK KOTAKMU</h2>
            <BoxSlots />
            <OrderPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
