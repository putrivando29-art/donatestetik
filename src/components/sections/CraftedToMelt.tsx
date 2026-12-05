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
  { n: '01', title: 'Rested dough', body: 'Our butter brioche proofs slowly overnight, so the crumb turns soft, fine, and light.' },
  { n: '02', title: 'Fried to golden', body: 'Small batches fried once, leaving the signature pale ring around the waist of each donut.' },
  { n: '03', title: 'Dipped while warm', body: 'The glaze is poured at just the right temperature so it drips, then sets into a glossy shell.' },
]

const DH = 220
const BAND = 24
const band = hangingPath(BAND, 0, [])
const drips = dripSet.map((d) => singleDripPath(d, BAND - 2))
const meltFill = { fill: 'var(--active-melt-color)' }

interface ContentProps {
  teaser?: boolean
  /** Dikendalikan progres scroll (di dalam stage Hero). Tanpa ini: reveal saat masuk viewport. */
  play?: boolean
  compact?: boolean
}

/** Isi seksi "Crafted to Melt"; warna teks & garis selalu dari var(--active-melt-*). */
export function CraftedContent({ teaser = false, play, compact = false }: ContentProps) {
  const controlled = play !== undefined
  const listAnim = controlled ? { animate: play ? 'show' : 'hidden' } : { whileInView: 'show', viewport: { once: true, amount: 0.3 } }
  return (
    <div className={`relative mx-auto max-w-[1440px] px-5 md:px-20 ${compact ? 'pb-10 pt-24 md:pb-12 md:pt-28' : 'pb-16 pt-14 md:pb-24 md:pt-20'}`}>
      <p className="mb-4 text-xs font-bold tracking-[0.3em] md:mb-6">CRAFTED TO MELT</p>
      <MaskedTextReveal
        id="crafted-title"
        lines={['Soft on the inside,', 'glossy on the outside,', 'melting on the tongue.']}
        play={play}
        className={`max-w-5xl ${compact ? 'text-[clamp(2.1rem,min(6vw,8.5svh),5.5rem)]' : 'text-[clamp(2.6rem,7vw,6.25rem)]'}`}
      />
      <motion.ol variants={stagger} initial="hidden" {...listAnim} className={`grid gap-3 md:grid-cols-3 md:gap-5 ${compact ? 'mt-6 md:mt-10' : 'mt-16'}`}>
        {steps.map((s) => (
          <motion.li
            key={s.n}
            variants={rise}
            className={`rounded-[28px] border transition-colors duration-500 ${compact ? 'p-5 md:p-7' : 'p-7'}`}
            style={{ borderColor: 'var(--active-melt-border)' }}
          >
            <span className={`font-display ${compact ? 'text-3xl md:text-5xl' : 'text-5xl'}`}>{s.n}</span>
            <h3 className={`leading-tight ${compact ? 'mt-2 text-xl md:mt-5 md:text-2xl' : 'mt-6 text-2xl'}`}>{s.title}</h3>
            <p className="mt-2 md:mt-3">{s.body}</p>
          </motion.li>
        ))}
      </motion.ol>
      {teaser && (
        <RouteLink to="/story" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-[6px] md:mt-10">
          Read our story <ArrowRight size={18} aria-hidden="true" />
        </RouteLink>
      )}
    </div>
  )
}

/** Tepi bawah berupa tetesan hidup (GSAP sine yoyo tak berujung), warna var(--active-melt-color). */
export function LiveDrips({ className = '' }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || !root.current) return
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
    }, root)
    return () => ctx.revert()
  }, [reduced])
  return (
    <svg
      ref={root}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-[calc(100%-1px)] h-[130px] w-full overflow-visible md:h-[220px] ${className}`}
      viewBox={`0 0 1440 ${DH}`}
      preserveAspectRatio="none"
    >
      <path d={band} className="transition-colors duration-500" style={meltFill} />
      {drips.map((d, i) => (
        <path key={i} data-live-drip d={d} className="transition-colors duration-500" style={meltFill} />
      ))}
    </svg>
  )
}

/**
 * Seksi kedua sebagai seksi biasa (halaman Cerita, dan Beranda saat prefers-reduced-motion).
 * Di Beranda dengan gerak aktif, isi yang sama tampil di dalam stage Hero (Layer 4).
 */
export function CraftedToMelt({ teaser = false }: { teaser?: boolean }) {
  return (
    <section
      id="crafted"
      aria-labelledby="crafted-title"
      className="on-melt relative z-10 transition-colors duration-500"
      style={{ background: 'var(--active-melt-color)', color: 'var(--active-melt-text)' }}
    >
      <CraftedContent teaser={teaser} />
      <LiveDrips />
    </section>
  )
}
