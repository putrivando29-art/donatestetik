import { motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { flavors, formatIDR, renderSrc, type Flavor } from '../../lib/flavors'
import { useDonutDrag } from '../../lib/drag'
import { useFold } from '../../lib/fold'
import { completeTask } from '../../lib/loading'
import { useReducedMotion } from '../../lib/motion'
import { useRenderTier } from '../../lib/perf'
import { gsap } from '../../lib/smooth'
import { useFlavorTheme } from '../../lib/theme'
import { curtainEnd, curtainStart, risingPath } from '../ui/drip'
import { LiquidMeltCurtain } from '../ui/LiquidMeltCurtain'
import { LiquidFill, MagneticButton, useMagnetic } from '../ui/MagneticButton'
import { MaskedTextReveal } from '../ui/MaskedTextReveal'
import { Particles, type Particle } from '../ui/Particles'
import { RouteLink } from '../ui/RouteLink'

const DonutCanvas3D = lazy(() => import('../three/DonutCanvas3D'))

/** Hanya bila WebGL tidak tersedia: render statis dari model yang sama, crossfade antar rasa. */
function StaticDonut({ flavor }: { flavor: Flavor }) {
  return (
    <div className="absolute inset-x-0 top-[30%] mx-auto aspect-square h-[36%] md:inset-x-auto md:right-[8%] md:top-[18%] md:h-[64%]">
      {flavors.map((f) => (
        <img
          key={f.id}
          src={renderSrc(f.id, 'angle')}
          alt=""
          width={900}
          height={900}
          className="absolute inset-0 size-full object-contain transition-opacity duration-500"
          style={{ opacity: f.id === flavor.id ? 1 : 0 }}
        />
      ))}
    </div>
  )
}

// Dekorasi hanya di zona tepi aman (jauh dari judul, pill, dan tombol).
const particles: Particle[] = [
  { kind: 'shard', x: 94, y: 13, size: 40, depth: 1.1, rot: -18 },
  { kind: 'pistachio', x: 62, y: 94, size: 24, depth: 0.5, rot: 40 },
  { kind: 'drop', x: 96, y: 74, size: 22, depth: 1.3, rot: 12 },
  { kind: 'berry', x: 72, y: 90, size: 28, depth: 0.7, rot: -30 },
  { kind: 'shard', x: 2, y: 4, size: 26, depth: 0.35, rot: 60 },
]

function FlavorPill({ f, checked, onSelect }: { f: Flavor; checked: boolean; onSelect: () => void }) {
  const mag = useMagnetic<HTMLLabelElement>()
  return (
    <motion.label
      ref={mag.ref}
      style={mag.style}
      onMouseMove={mag.onMouseMove}
      onMouseLeave={mag.onMouseLeave}
      whileTap={{ scale: 0.96 }}
      className="magnetic relative isolate inline-flex min-h-11 cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-ink/15 bg-surface/60 py-1.5 pl-1.5 pr-4 text-sm font-semibold backdrop-blur transition-colors has-[:checked]:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--hero-cta)]"
    >
      <input type="radio" name="hero-flavor" value={f.id} checked={checked} onChange={onSelect} className="sr-only" />
      {/* isian cair: glasir rasa diencerkan, teks gelap tetap kontras >= 7:1 */}
      <LiquidFill color={`color-mix(in srgb, ${f.glaze3d} 24%, #FFFDF9)`} />
      <span aria-hidden="true" className="relative z-10 size-8 rounded-full border border-ink/10" style={{ background: f.glaze3d }} />
      <span className="relative z-10">{f.short}</span>
    </motion.label>
  )
}

/**
 * Pinned Scroll Stage (240vh): Hero di dalam sticky h-screen.
 * Satu timeline GSAP (scrub 0.8) menggerakkan teks, progres 3D (dibaca di useFrame), dan tirai luberan.
 */
export function Hero({ entered }: { entered: boolean }) {
  const { activeFlavor, setActiveFlavor } = useFlavorTheme()
  const { go } = useFold()
  const reduced = useReducedMotion()
  const tier = useRenderTier()
  const use3D = tier !== 'static'
  const stage = useRef<HTMLElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const curtain = useRef<SVGPathElement>(null)
  const progress = useRef(0)
  const { drag, handlers } = useDonutDrag()

  // tanpa WebGL: Three.js tidak dimuat, loader tidak perlu menunggu kanvas
  useEffect(() => {
    if (!use3D) completeTask('hero-3d')
  }, [use3D])

  useEffect(() => {
    if (reduced || !stage.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: stage.current, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      })
      tl.to(progress, { current: 1, duration: 1 }, 0)
      tl.to(text.current, { y: -90, autoAlpha: 0, duration: 0.48, ease: 'power2.in' }, 0)
      // 0.32 -> 0.85: tirai menuang hingga menutup 100% viewport, ditahan sampai 1.0
      tl.fromTo(curtain.current, { attr: { d: curtainStart } }, { attr: { d: curtainEnd }, duration: 0.53, ease: 'power1.in' }, 0.32)
    }, stage)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      ref={stage}
      id="top"
      aria-labelledby="hero-title"
      className={`relative ${reduced ? '' : 'h-[240vh]'}`}
      style={{ color: 'var(--hero-text)' }}
    >
      <div className={`${reduced ? 'relative min-h-screen' : 'sticky top-0 h-screen'} isolate overflow-hidden`}>
        {flavors.map((f) => (
          <div
            key={f.id}
            aria-hidden="true"
            className="absolute inset-0 -z-10 transition-opacity duration-500"
            style={{ background: f.heroBg, opacity: f.id === activeFlavor.id ? 1 : 0 }}
          />
        ))}
        <Particles items={particles} className="-z-[5]" scroll={false} />

        <div className="pointer-events-none absolute inset-0">
          {use3D ? (
            <Suspense fallback={null}>
              <DonutCanvas3D
                flavor={activeFlavor}
                mode="hero"
                quality={tier === 'high' ? 'high' : 'lite'}
                progress={progress}
                entered={entered}
                reduced={reduced}
                drag={drag}
                onReady={() => completeTask('hero-3d')}
              />
            </Suspense>
          ) : (
            <StaticDonut flavor={activeFlavor} />
          )}
        </div>
        {use3D && (
          <div
            aria-hidden="true"
            data-cursor="DRAG"
            className="absolute inset-x-0 top-[30%] h-[36%] touch-pan-y select-none md:inset-x-auto md:right-0 md:top-[12%] md:h-[76%] md:w-[48%]"
            {...handlers}
          />
        )}

        <div
          ref={text}
          className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pb-6 pt-24 md:justify-center md:px-20 md:pb-10"
        >
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.28em] text-cocoa md:mb-4">ARTISANAL GLAZED DONUTS</p>
            <MaskedTextReveal
              as="h1"
              id="hero-title"
              lines={['Velvet', 'Dough']}
              play={entered}
              className="text-[clamp(3.25rem,min(14vw,14svh),10rem)]"
            />
            <p className="mt-4 hidden max-w-md text-lg leading-relaxed text-cocoa md:block">
              Brioche mentega yang lembut, dicelup glasir hangat sampai lumer pelan di lidah. Pilih rasamu, lalu scroll dan lihat donatnya meleleh.
            </p>
          </div>

          <div className="md:max-w-[46%]">
            <fieldset className="pointer-events-auto mt-6">
              <legend className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">PILIH RASA</legend>
              <div className="flex flex-wrap gap-2">
                {flavors.map((f) => (
                  <FlavorPill key={f.id} f={f} checked={activeFlavor.id === f.id} onSelect={() => setActiveFlavor(f.id)} />
                ))}
              </div>
            </fieldset>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-7">
              <MagneticButton
                href="/box"
                arrow
                onClick={(e) => {
                  e.preventDefault()
                  go('/box')
                }}
              >
                Build a Box
              </MagneticButton>
              <RouteLink to="/menu" className="inline-flex min-h-11 items-center text-[15px] font-bold underline decoration-2 underline-offset-[6px]">
                Lihat menu
              </RouteLink>
            </div>
            <p className="mt-3 text-sm text-cocoa md:mt-5" aria-live="polite">
              {activeFlavor.name} · {formatIDR(activeFlavor.price)} per donat
            </p>
          </div>
        </div>

        {reduced ? (
          <svg aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] z-20 h-[90px] w-full" viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d={risingPath(120, 46, 14)} className="transition-colors duration-500" style={{ fill: 'var(--active-melt-color)' }} />
          </svg>
        ) : (
          <LiquidMeltCurtain pathRef={curtain} />
        )}
      </div>
    </section>
  )
}
