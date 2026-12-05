import { BoxTeaser } from '../components/sections/BoxTeaser'
import { CraftedToMelt } from '../components/sections/CraftedToMelt'
import { HeroThrowSplatSection } from '../components/sections/HeroThrowSplatSection'
import { Showcase } from '../components/sections/Showcase'
import { useReducedMotion } from '../lib/motion'
import { usePageMeta } from '../lib/usePageMeta'

export default function HomePage({ entered }: { entered: boolean }) {
  usePageMeta('Velvet Dough', 'An artisanal brioche donut boutique with melting glazes. Pick a flavor, spin the 3D donut, and build a Box of 4, 6, or a Party Box 12.')
  const reduced = useReducedMotion()
  return (
    <>
      <HeroThrowSplatSection entered={entered} />
      {/* gerak aktif: isi Crafted to Melt tampil di dalam stage (Layer 4) */}
      {reduced && <CraftedToMelt teaser />}
      {/* ruang untuk tetesan glasir yang menggantung dari seksi sebelumnya */}
      <div className="pt-[160px] md:pt-[260px]">
        <Showcase />
      </div>
      <BoxTeaser />
    </>
  )
}
