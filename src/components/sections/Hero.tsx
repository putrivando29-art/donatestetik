import { lazy, Suspense, useEffect, useRef, type PointerEvent as RPointerEvent } from 'react'
import { flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { useFold } from '../../lib/fold'
import { completeTask } from '../../lib/loading'
import { useReducedMotion } from '../../lib/motion'
import { gsap } from '../../lib/smooth'
import { useTheme } from '../../lib/theme'
import { useRenderTier } from '../../lib/perf'
import { risingPath } from '../ui/drip'
import { LineReveal } from '../ui/LineReveal'
import { MagneticButton } from '../ui/MagneticButton'
import { Particles, type Particle } from '../ui/Particles'
import { RouteLink } from '../ui/RouteLink'

const HeroStage = lazy(() => import('../three/HeroStage'))

/** Fallback ringan: render statis dari model yang sama, crossfade antar rasa. */
function StaticDonut() {
  const { flavor } = useTheme()
  return (
    <div className="relative mx-auto aspect-square h-full max-w-full">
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

const particles: Particle[] = [
  { kind: 'shard', x: 6, y: 18, size: 54, depth: 1.1, rot: -18 },
  { kind: 'berry', x: 44, y: 9, size: 34, depth: 0.4, rot: 20 },
  { kind: 'pistachio', x: 88, y: 16, size: 30, depth: 0.8, rot: 40 },
  { kind: 'drop', x: 92, y: 58, size: 26, depth: 1.3, rot: 12 },
  { kind: 'shard', x: 52, y: 78, size: 30, depth: 0.35, rot: 60 },
  { kind: 'berry', x: 3, y: 68, size: 42, depth: 0.9, rot: -30 },
  { kind: 'pistachio', x: 36, y: 62, size: 22, depth: 1.25, rot: 0 },
  { kind: 'drop', x: 24, y: 30, size: 18, depth: 0.5, rot: -8 },
]

const H = 160
const dripStart = risingPath(H, 34, 10)
const dripEnd = risingPath(H, 132, 24)
// lapisan glasir rasa di belakang lelehan cokelat (puncak berselang-seling)
const glazeStart = risingPath(H, 52, -12)
const glazeEnd = risingPath(H, 150, -28)

export function Hero({ entered }: { entered: boolean }) {
  const { flavor, setFlavor } = useTheme()
  const { go } = useFold()
  const reduced = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const dripPath = useRef<SVGPathElement>(null)
  const scroll = useRef(0)
  const drag = useRef({ y: 0, x: 0, vy: 0, vx: 0, active: false })
  const last = useRef({ x: 0, y: 0 })
  const tier = useRenderTier()
  const use3D = tier !== 'static'

  // mode statis: Three.js tidak dimuat, loader tidak perlu menunggu kanvas
  useEffect(() => {
    if (!use3D) completeTask('hero-3d')
  }, [use3D])

  useEffect(() => {
    if (!section.current) return
    const ctx = gsap.context(() => {
      const st = { trigger: section.current, start: 'top top', end: 'bottom top', scrub: reduced ? true : 1 }
      gsap.to(scroll, { current: 1, ease: 'none', scrollTrigger: st })
      gsap.fromTo(dripPath.current, { attr: { d: dripStart } }, { attr: { d: dripEnd }, ease: 'none', scrollTrigger: st })
      gsap.fromTo('[data-glaze-wave]', { attr: { d: glazeStart } }, { attr: { d: glazeEnd }, ease: 'none', scrollTrigger: st })
    }, section)
    return () => ctx.revert()
  }, [reduced])

  const down = (e: RPointerEvent<HTMLDivElement>) => {
    drag.current.active = true
    last.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    last.current = { x: e.clientX, y: e.clientY }
    d.vy = dx * 0.01
    d.vx = dy * 0.004
    d.y += d.vy
    d.x = Math.max(-0.6, Math.min(0.6, d.x + d.vx))
  }
  const up = () => {
    drag.current.active = false
  }

  return (
    <section ref={section} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pb-40" style={{ color: 'var(--hero-text)' }}>
      {flavors.map((f) => (
        <div
          key={f.id}
          aria-hidden="true"
          className="absolute inset-0 -z-10 transition-opacity duration-700"
          style={{ background: f.heroBg, opacity: f.id === flavor.id ? 1 : 0 }}
        />
      ))}
      <Particles items={particles} className="-z-[5]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col px-5 pt-28 md:grid md:grid-cols-12 md:content-center md:gap-x-5 md:px-20 md:pb-28 md:pt-32">
        <div className="relative z-10 md:self-end md:[grid-column:1/span_7] lg:[grid-column:1/span_6]">
          <p className="mb-5 text-xs font-bold tracking-[0.28em] text-cocoa">ARTISANAL GLAZED DONUTS</p>
          <LineReveal
            as="h1"
            id="hero-title"
            lines={['Velvet', 'Dough']}
            play={entered}
            className="text-[clamp(4.5rem,17vw,11rem)] leading-[0.86]"
          />
        </div>
        <div
          className="relative -mx-5 mt-2 h-[min(76vw,360px)] touch-pan-y select-none md:absolute md:inset-y-0 md:right-0 md:mx-0 md:mt-0 md:h-auto md:w-[56%]"
          data-cursor={use3D ? 'DRAG 3D' : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {use3D ? (
            <Suspense fallback={null}>
              <HeroStage
                flavor={flavor.id}
                quality={tier === 'high' ? 'high' : 'lite'}
                entered={entered}
                reduced={reduced}
                rim={flavor.light}
                scroll={scroll}
                drag={drag}
              />
            </Suspense>
          ) : (
            <StaticDonut />
          )}
          {use3D && (
            <p className="pointer-events-none absolute bottom-6 right-6 hidden text-xs font-bold tracking-[0.2em] text-cocoa md:block lg:bottom-48 lg:right-20">
              SERET UNTUK MEMUTAR
            </p>
          )}
        </div>
        <div className="relative z-10 md:self-start md:[grid-column:1/span_6] lg:[grid-column:1/span_5]">
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cocoa">
            Brioche mentega yang lembut, dicelup glasir hangat sampai lumer pelan di lidah. Pilih rasamu, putar donatnya.
          </p>

          <fieldset className="mt-8">
            <legend className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">PILIH RASA</legend>
            <div className="flex flex-wrap gap-2">
              {flavors.map((f) => (
                <label key={f.id} className="relative cursor-pointer" data-cursor="EXPLORE">
                  <input
                    type="radio"
                    name="hero-flavor"
                    value={f.id}
                    checked={flavor.id === f.id}
                    onChange={() => setFlavor(f.id)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-surface/55 py-1.5 pl-1.5 pr-4 text-sm font-semibold backdrop-blur transition-colors peer-checked:border-ink peer-checked:bg-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--hero-cta)]">
                    <span aria-hidden="true" className="size-8 rounded-full border border-ink/10" style={{ background: f.glaze3d }} />
                    {f.short}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <MagneticButton
              href="/box"
              cursor="ADD BOX"
              onClick={(e) => {
                e.preventDefault()
                go('/box')
              }}
            >
              Build a Box
              <span aria-hidden="true">→</span>
            </MagneticButton>
            <RouteLink
              to="/menu"
              data-cursor="EXPLORE"
              className="inline-flex min-h-11 items-center text-[15px] font-bold underline decoration-2 underline-offset-[6px]"
            >
              Lihat menu
            </RouteLink>
          </div>
          <p className="mt-6 text-sm text-cocoa" aria-live="polite">
            {flavor.name} · {formatIDR(flavor.price)} per donat
          </p>
        </div>
      </div>

      <svg aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-[120px] w-full md:h-[160px]" viewBox={`0 0 1440 ${H}`} preserveAspectRatio="none">
        {flavors.map((f) => (
          <path
            key={f.id}
            data-glaze-wave
            d={glazeStart}
            fill={f.melt}
            className="transition-opacity duration-700"
            style={{ opacity: f.id === flavor.id ? 1 : 0 }}
          />
        ))}
        <path ref={dripPath} d={dripStart} fill="#3B1F14" />
      </svg>
    </section>
  )
}
