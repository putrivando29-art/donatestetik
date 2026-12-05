import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CraftedToMelt } from '../components/sections/CraftedToMelt'
import { MaskedTextReveal } from '../components/ui/MaskedTextReveal'
import { RouteLink } from '../components/ui/RouteLink'
import { renderSrc } from '../lib/flavors'
import { usePageMeta } from '../lib/usePageMeta'
import { rise, stagger } from '../lib/variants'

const values = [
  { title: 'Batch kecil', body: 'Adonan dibuat sedikit demi sedikit supaya setiap donat masih lembut saat sampai di tanganmu.' },
  { title: 'Satu adonan, banyak karakter', body: 'Brioche mentega yang sama menjadi kanvas; glasir dan taburan yang membuat setiap rasa berbeda.' },
  { title: 'Glasir yang menetes', body: 'Kami suka glasir yang dibiarkan meleleh alami di tepi. Tidak rapi sempurna, tapi jujur.' },
]

export default function StoryPage() {
  usePageMeta('Cerita Kami', 'Cerita di balik Velvet Dough: brioche mentega, glasir yang dituang hangat, dan donat yang dibuat untuk dinikmati pelan-pelan.')
  return (
    <>
      <section className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-5 pb-20 pt-32 md:grid-cols-12 md:gap-5 md:px-20 md:pb-28 md:pt-44">
        <div className="relative z-10 min-w-0 md:col-span-7">
          <p className="text-xs font-bold tracking-[0.3em] text-cocoa">CERITA KAMI</p>
          <MaskedTextReveal as="h1" play delay={0.45} lines={['Dibuat untuk', 'dinikmati', 'pelan-pelan.']} className="mt-3 text-[clamp(2.75rem,5.6vw,5.75rem)]" />
          <p className="mt-6 max-w-lg text-lg text-cocoa">
            Velvet Dough lahir dari satu pertanyaan sederhana: bagaimana kalau donat diperlakukan seperti pastry butik? Adonannya diberi waktu, glasirnya dibiarkan meleleh, dan setiap gigitan dinikmati tanpa terburu-buru.
          </p>
        </div>
        <motion.div
          className="pointer-events-none relative mx-auto aspect-square w-[min(80vw,480px)] md:col-span-5 md:w-full md:max-w-[480px]"
          initial={{ opacity: 0, rotate: -30, scale: 0.9 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 80, damping: 16, delay: 0.5 }}
        >
          <div aria-hidden="true" className="absolute inset-[6%] rounded-full bg-hero-choco" />
          <img src={renderSrc('chocolate', 'top')} alt="Donat Belgian Dark Melt dilihat dari atas" width={900} height={900} className="relative size-full object-contain" />
        </motion.div>
      </section>

      <CraftedToMelt />

      <section aria-labelledby="values-title" className="mx-auto max-w-[1440px] px-5 pb-40 pt-[190px] md:px-20 md:pb-56 md:pt-[320px]">
        <MaskedTextReveal id="values-title" lines={['Yang kami pegang']} className="text-[clamp(2.5rem,6vw,5rem)]" />
        <motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} className="mt-12 grid gap-5 md:grid-cols-3">
          {values.map((v, i) => (
            <motion.li key={v.title} variants={rise} className="rounded-[28px] border border-crust bg-surface p-7">
              <span className="font-display text-4xl text-cta">0{i + 1}</span>
              <h3 className="mt-5 text-2xl leading-tight">{v.title}</h3>
              <p className="mt-3 text-cocoa">{v.body}</p>
            </motion.li>
          ))}
        </motion.ul>
        <p className="mt-10 max-w-2xl text-sm text-cocoa">
          Catatan: Velvet Dough adalah brand fiktif untuk proyek demo desain. Cerita di halaman ini menggambarkan konsep brand, bukan sejarah usaha nyata.
        </p>
        <RouteLink
          to="/menu"
          className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-cta px-6 font-bold text-white transition-colors hover:bg-cta-hover"
        >
          Lihat menu <ArrowRight size={18} aria-hidden="true" />
        </RouteLink>
      </section>
    </>
  )
}
