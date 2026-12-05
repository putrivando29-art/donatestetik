import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/motion'
import { gsap } from '../../lib/smooth'
import { hangingPath } from '../ui/drip'
import { rise, stagger } from '../../lib/variants'
import { LineReveal } from '../ui/LineReveal'
import { Particles, type Particle } from '../ui/Particles'
import { RouteLink } from '../ui/RouteLink'

const steps = [
  { n: '01', title: 'Adonan diistirahatkan', body: 'Brioche mentega difermentasi perlahan semalaman agar seratnya halus dan ringan.' },
  { n: '02', title: 'Digoreng sampai keemasan', body: 'Satu batch kecil sekali goreng, menyisakan pita pucat khas di pinggang donat.' },
  { n: '03', title: 'Dicelup selagi hangat', body: 'Glasir dituang di suhu yang tepat sehingga menetes, lalu mengeras jadi lapisan berkilau.' },
]

const particles: Particle[] = [
  { kind: 'drop', x: 8, y: 14, size: 22, depth: 1.2, rot: 0 },
  { kind: 'pistachio', x: 86, y: 22, size: 30, depth: 0.7, rot: 30 },
  { kind: 'drop', x: 72, y: 70, size: 16, depth: 0.4, rot: 10 },
  { kind: 'berry', x: 92, y: 52, size: 32, depth: 1.1, rot: -20 },
  { kind: 'pistachio', x: 4, y: 64, size: 20, depth: 0.5, rot: 70 },
]

const DH = 260
const dripShort = hangingPath(26, 0.45)
const dripLong = hangingPath(26, 1.45)

export function CraftedToMelt({ teaser = false }: { teaser?: boolean }) {
  const section = useRef<HTMLElement>(null)
  const drip = useRef<SVGPathElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        drip.current,
        { attr: { d: dripShort } },
        {
          attr: { d: dripLong },
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'center center', end: 'bottom top', scrub: reduced ? true : 1 },
        },
      )
    }, section)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={section} id="crafted" aria-labelledby="crafted-title" className="on-dark relative z-10 bg-melt text-on-dark">
      <Particles items={particles} />
      <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-12 md:px-20 md:pb-24 md:pt-16">
        <p className="mb-6 text-xs font-bold tracking-[0.3em] text-gold">CRAFTED TO MELT</p>
        <LineReveal
          id="crafted-title"
          lines={['Lembut di dalam,', 'berkilau di luar,', 'lumer di lidah.']}
          className="max-w-5xl text-[clamp(2.75rem,7.4vw,6.5rem)] leading-[0.92]"
        />
        <motion.ol
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mt-16 grid gap-5 md:grid-cols-3"
        >
          {steps.map((s) => (
            <motion.li key={s.n} variants={rise} className="rounded-[28px] border border-on-dark/15 p-7">
              <span className="font-display text-5xl text-gold">{s.n}</span>
              <h3 className="mt-6 text-2xl leading-tight">{s.title}</h3>
              <p className="mt-3 text-on-dark/85">{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
        {teaser && (
          <RouteLink
            to="/story"
            data-cursor="EXPLORE"
            className="mt-10 inline-flex min-h-11 items-center gap-2 font-bold text-gold underline decoration-2 underline-offset-[6px]"
          >
            Baca cerita kami <ArrowRight size={18} aria-hidden="true" />
          </RouteLink>
        )}
      </div>
      <svg
        aria-hidden="true"
        className="absolute inset-x-0 top-full h-[150px] w-full md:h-[260px]"
        viewBox={`0 0 1440 ${DH}`}
        preserveAspectRatio="none"
      >
        <path ref={drip} d={dripShort} fill="#3B1F14" />
      </svg>
    </section>
  )
}
