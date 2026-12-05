import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/motion'
import { gsap } from '../../lib/smooth'
import { rise, stagger } from '../../lib/variants'
import { dripSet, hangingPath, singleDripPath } from '../ui/drip'
import { MaskedTextReveal } from '../ui/MaskedTextReveal'
import { RouteLink } from '../ui/RouteLink'

const steps = [
  { n: '01', title: 'Adonan diistirahatkan', body: 'Brioche mentega difermentasi perlahan semalaman agar seratnya halus dan ringan.' },
  { n: '02', title: 'Digoreng sampai keemasan', body: 'Satu batch kecil sekali goreng, menyisakan pita pucat khas di pinggang donat.' },
  { n: '03', title: 'Dicelup selagi hangat', body: 'Glasir dituang di suhu yang tepat sehingga menetes, lalu mengeras jadi lapisan berkilau.' },
]

const DH = 220
const BAND = 24
const band = hangingPath(BAND, 0, [])
const drips = dripSet.map((d) => singleDripPath(d, BAND - 2))
const meltFill = { fill: 'var(--active-melt-color)' }

/**
 * Seksi kedua. Latar, teks, garis, dan tetesan di bawahnya membaca var(--active-melt-*),
 * jadi selalu sewarna dengan tirai luberan Hero dan glasir 3D rasa aktif.
 */
export function CraftedToMelt({ teaser = false }: { teaser?: boolean }) {
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  // tetesan hidup: setiap tetesan memanjang-memendek pelan (sine yoyo, tak berujung)
  useEffect(() => {
    if (reduced || !section.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGPathElement>('[data-live-drip]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { scaleY: 0.55 + (i % 3) * 0.08 },
          {
            scaleY: 1.12 + (i % 4) * 0.06,
            duration: 2.2 + ((i * 7) % 5) * 0.45,
            delay: -((i * 0.83) % 2.5),
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            transformOrigin: '50% 0%',
          },
        )
      })
    }, section)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={section}
      id="crafted"
      aria-labelledby="crafted-title"
      className="on-melt relative z-10 transition-colors duration-500"
      style={{ background: 'var(--active-melt-color)', color: 'var(--active-melt-text)' }}
    >
      <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-14 md:px-20 md:pb-24 md:pt-20">
        <p className="mb-6 text-xs font-bold tracking-[0.3em] transition-colors duration-500">CRAFTED TO MELT</p>
        <MaskedTextReveal
          id="crafted-title"
          lines={['Lembut di dalam,', 'berkilau di luar,', 'lumer di lidah.']}
          className="max-w-5xl text-[clamp(2.6rem,7vw,6.25rem)]"
        />
        <motion.ol
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mt-16 grid gap-5 md:grid-cols-3"
        >
          {steps.map((s) => (
            <motion.li
              key={s.n}
              variants={rise}
              className="rounded-[28px] border p-7 transition-colors duration-500"
              style={{ borderColor: 'var(--active-melt-border)' }}
            >
              <span className="font-display text-5xl">{s.n}</span>
              <h3 className="mt-6 text-2xl leading-tight">{s.title}</h3>
              <p className="mt-3">{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
        {teaser && (
          <RouteLink to="/story" className="mt-10 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-[6px]">
            Baca cerita kami <ArrowRight size={18} aria-hidden="true" />
          </RouteLink>
        )}
      </div>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[calc(100%-1px)] overflow-visible h-[130px] w-full md:h-[220px]"
        viewBox={`0 0 1440 ${DH}`}
        preserveAspectRatio="none"
      >
        <path d={band} className="transition-colors duration-500" style={meltFill} />
        {drips.map((d, i) => (
          <path key={i} data-live-drip d={d} className="transition-colors duration-500" style={meltFill} />
        ))}
      </svg>
    </section>
  )
}
