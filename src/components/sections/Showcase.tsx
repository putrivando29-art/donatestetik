import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useBox } from '../../lib/box'
import { flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { easeVelvet, useReducedMotion } from '../../lib/motion'
import { gsap, ScrollTrigger } from '../../lib/smooth'
import { LineReveal } from '../ui/LineReveal'
import { MagneticButton } from '../ui/MagneticButton'

/** Story & Pinned Flavor Showcase: seksi dipin, rasa berganti 01/04 → 04/04 mengikuti scroll. */
export function Showcase() {
  const section = useRef<HTMLElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const { add, isFull } = useBox()
  const f = flavors[active]

  useEffect(() => {
    const el = section.current
    if (!el) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setActive(Math.min(flavors.length - 1, Math.floor(self.progress * flavors.length))),
      })
      if (!reduced) {
        gsap.to(plate.current, {
          rotate: 300,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 1 },
        })
      }
    }, el)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={section}
      id="flavors"
      aria-labelledby="flavors-title"
      className="relative"
      style={{ height: `${flavors.length * 100 + 40}svh` }}
    >
      <div className="sticky top-0 isolate flex h-[100svh] flex-col overflow-hidden pt-[clamp(150px,22vh,260px)] md:pt-[clamp(170px,26vh,280px)]">
        {flavors.map((x, i) => (
          <div
            key={x.id}
            aria-hidden="true"
            className="absolute inset-0 -z-10 transition-opacity duration-700"
            style={{ background: x.heroBg, opacity: i === active ? 0.6 : 0 }}
          />
        ))}
        <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-6 px-5 pb-8 md:grid-cols-12 md:gap-5 md:px-20">
          <div className="md:col-span-5">
            <p className="text-xs font-bold tracking-[0.3em] text-cocoa">SATU ADONAN, EMPAT KARAKTER</p>
            <LineReveal id="flavors-title" lines={['The Flavor', 'Showcase']} className="mt-3 text-[clamp(2.25rem,5vw,4.25rem)]" />
            <div className="mt-6 flex items-baseline gap-3 md:mt-10" aria-live="polite">
              <span className="font-display text-[clamp(3.5rem,8vw,7rem)] leading-none tabular-nums">{f.index}</span>
              <span className="font-display text-2xl text-cocoa">/04</span>
              <span className="sr-only">: {f.name}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: easeVelvet }}
              >
                <h3 className="mt-3 text-[clamp(1.75rem,3vw,2.75rem)]">{f.name}</h3>
                <p className="mt-3 max-w-md text-cocoa">{f.note}</p>
                <ul className="mt-4 hidden flex-wrap gap-2 sm:flex">
                  {f.notes.map((n) => (
                    <li key={n} className="rounded-full border border-crust bg-surface px-3 py-1 text-sm text-cocoa">
                      {n}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <MagneticButton variant="choco" cursor="ADD BOX" disabled={isFull} onClick={() => add(f.id)}>
                    Tambah ke box
                  </MagneticButton>
                  <span className="font-display text-2xl">{formatIDR(f.price)}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="relative order-first mx-auto aspect-square w-[min(52vw,240px)] md:order-none md:col-span-6 md:col-start-7 md:w-full md:max-w-[620px]">
            <div aria-hidden="true" className="absolute inset-[6%] rounded-full border border-crust bg-surface" />
            <div ref={plate} className="absolute inset-0">
              <AnimatePresence>
                <motion.img
                  key={f.id}
                  src={renderSrc(f.id, 'top')}
                  alt={`Donat ${f.name} dilihat dari atas`}
                  width={900}
                  height={900}
                  className="absolute inset-0 size-full object-contain"
                  initial={{ opacity: 0, scale: 0.86, rotate: -40 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.08 }}
                  transition={{ duration: 0.7, ease: easeVelvet }}
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-[1440px] gap-2 px-5 pb-6 md:px-20 md:pb-10" aria-hidden="true">
          {flavors.map((x, i) => (
            <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-crust">
              <span
                className="block h-full origin-left rounded-full bg-ink transition-transform duration-500"
                style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
