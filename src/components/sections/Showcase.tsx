import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useBox } from '../../lib/box'
import { flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { easeVelvet, useReducedMotion } from '../../lib/motion'
import { useRenderTier } from '../../lib/perf'
import { gsap } from '../../lib/smooth'
import { MaskedTextReveal } from '../ui/MaskedTextReveal'
import { MagneticButton } from '../ui/MagneticButton'

const N = flavors.length
const DonutCanvas3D = lazy(() => import('../three/DonutCanvas3D'))

/**
 * Pinned 1-scroll-per-flavor showcase.
 * ScrollTrigger pin: true; satu tinggi layar scroll per rasa. Progres scroll memutar donat di tengah,
 * mengganti catatan rasa, dan menggeser latar antar preset lewat crossfade opacity.
 * Donat 3D memakai rasa slide (lokal), bukan rasa global Hero; setiap ganti slide: putar + skala memantul.
 * Seret = PresentationControls drei pada grup induk donat, jadi topping selalu ikut berputar.
 */
export function Showcase() {
  const section = useRef<HTMLElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const { add, isFull } = useBox()
  const f = flavors[active]
  const tier = useRenderTier()
  const use3D = tier !== 'static'
  const turn = useRef(0)

  useEffect(() => {
    const el = section.current
    if (!el) return
    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-bg-layer]')
      const images = gsap.utils.toArray<HTMLElement>('[data-flavor-img]')
      gsap.set(layers.slice(1), { opacity: 0 })
      if (images.length) gsap.set(images.slice(1), { opacity: 0, scale: 0.86 })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${window.innerHeight * (N - 1)}`,
          pin: true,
          scrub: reduced ? true : 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.min(N - 1, Math.floor(self.progress * (N - 1) + 0.5))),
        },
      })
      // satu "unit" timeline = satu layar scroll = satu rasa
      if (plate.current) tl.to(plate.current, { rotate: 360 * (N - 1) * 0.5, duration: N - 1 }, 0)
      // rotasi donat 3D dibaca di useFrame
      tl.to(turn, { current: 1, duration: N - 1 }, 0)
      for (let i = 1; i < N; i++) {
        const at = i - 0.75
        tl.to(layers[i], { opacity: 1, duration: 0.5 }, at)
        if (images.length) {
          tl.to(images[i - 1], { opacity: 0, scale: 1.08, duration: 0.5 }, at)
          tl.to(images[i], { opacity: 1, scale: 1, duration: 0.5 }, at)
        }
      }
    }, el)
    return () => ctx.revert()
  }, [reduced, use3D])

  return (
    <section ref={section} id="flavors" aria-labelledby="flavors-title" className="relative isolate h-[100svh] overflow-hidden">
      {flavors.map((x) => (
        <div key={x.id} data-bg-layer aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: x.heroBg }} />
      ))}
      <div className="mx-auto grid h-full max-w-[1440px] grid-rows-[auto_1fr_auto] px-5 pb-6 pt-24 md:px-20 md:pb-10 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.3em] text-cocoa">4 VARIAN ANDALAN</p>
            <MaskedTextReveal id="flavors-title" lines={['The Flavor Showcase']} className="mt-2 text-[clamp(1.9rem,4.4vw,3.75rem)]" />
          </div>
          <p className="font-display text-[clamp(1.75rem,3.4vw,3rem)] leading-none tabular-nums" aria-live="polite">
            {f.index}
            <span className="text-cocoa"> / 0{N}</span>
            <span className="sr-only">: {f.name}</span>
          </p>
        </div>

        <div className="grid min-h-0 grid-cols-1 content-center items-center gap-3 md:grid-cols-12 md:gap-5">
          <div className="order-2 md:order-1 md:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: easeVelvet }}
              >
                <h3 className="text-[clamp(1.75rem,3.2vw,3rem)]">{f.name}</h3>
                <p className="mt-2 max-w-sm text-[15px] text-cocoa md:mt-3 md:text-base">{f.note}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative order-1 mx-auto aspect-square w-[min(66vw,36svh)] md:order-2 md:col-span-4 md:w-[clamp(360px,min(32vw,58svh),440px)]">
            <div aria-hidden="true" className="absolute inset-[7%] rounded-full border border-crust bg-surface/70" />
            {use3D ? (
              <div className="absolute inset-[-8%] touch-pan-y select-none" data-cursor="DRAG" role="img" aria-label={`Donat 3D ${f.name}, bisa diputar dengan diseret`}>
                <Suspense fallback={null}>
                  <DonutCanvas3D flavor={f} mode="showcase" quality={tier === 'high' ? 'high' : 'lite'} progress={turn} reduced={reduced} />
                </Suspense>
              </div>
            ) : (
              <div ref={plate} className="absolute inset-0">
                {flavors.map((x) => (
                  <img
                    key={x.id}
                    data-flavor-img
                    src={renderSrc(x.id, 'top')}
                    alt={x.id === f.id ? `Donat ${x.name} dilihat dari atas` : ''}
                    aria-hidden={x.id !== f.id}
                    width={900}
                    height={900}
                    className="absolute inset-0 size-full object-contain"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="order-3 md:col-span-4 md:justify-self-end">
            <AnimatePresence mode="wait">
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: easeVelvet, delay: 0.05 }}
              >
                <p className="hidden text-xs font-bold tracking-[0.2em] text-cocoa md:block">CATATAN RASA</p>
                <ul className="flex md:mt-3 flex-wrap gap-2 md:flex-col md:items-start">
                  {f.notes.map((n) => (
                    <li key={n} className="rounded-full border border-crust bg-surface px-3 py-1 text-sm text-ink">
                      {n}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-4 md:mt-5">
                  <span className="font-display text-2xl">{formatIDR(f.price)}</span>
                  <MagneticButton variant="choco" disabled={isFull} onClick={() => add(f.id)}>
                    Tambah ke box
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex gap-2" aria-hidden="true">
          {flavors.map((x, i) => (
            <span key={x.id} className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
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
