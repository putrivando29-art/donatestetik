import { BoxTeaser } from '../components/sections/BoxTeaser'
import { CraftedToMelt } from '../components/sections/CraftedToMelt'
import { Hero } from '../components/sections/Hero'
import { Showcase } from '../components/sections/Showcase'
import { usePageMeta } from '../lib/usePageMeta'

export default function HomePage({ entered }: { entered: boolean }) {
  usePageMeta('Velvet Dough', 'Butik donat brioche artisan dengan glasir yang lumer. Pilih rasa, putar donat 3D, dan susun Box of 4, 6, atau Party Box 12.')
  return (
    <>
      <Hero entered={entered} />
      <CraftedToMelt teaser />
      {/* ruang untuk tetesan cokelat yang menggantung dari seksi sebelumnya */}
      <div className="pt-[150px] md:pt-[260px]">
        <Showcase />
      </div>
      <BoxTeaser />
    </>
  )
}
