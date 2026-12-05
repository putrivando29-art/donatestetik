import { motion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useDonutDrag } from '../../lib/drag'
import { flavors, formatIDR, renderSrc, type Flavor } from '../../lib/flavors'
import { useFold } from '../../lib/fold'
import { completeTask } from '../../lib/loading'
import { useReducedMotion } from '../../lib/motion'
import { useRenderTier } from '../../lib/perf'
import { gsap } from '../../lib/smooth'
import { useFlavorTheme } from '../../lib/theme'
import { smoothstep, throwPhase } from '../../lib/throwSplat'
import { risingPath } from '../ui/drip'
import { LiquidFill, MagneticButton, useMagnetic } from '../ui/MagneticButton'
import { MaskedTextReveal } from '../ui/MaskedTextReveal'
import { Particles, type Particle } from '../ui/Particles'
import { RouteLink } from '../ui/RouteLink'
import { ScreenGlazeSplatSVG } from '../ui/ScreenGlazeSplatSVG'
import { CraftedContent, LiveDrips } from './CraftedToMelt'

const DonutCanvas3D = lazy(() => import('../three/DonutCanvas3D'))

/** Hanya bila WebGL tidak tersedia: render statis dari model yang sama. */
function StaticDonut({ flavor }: { flavor: Flavor }) {
  return (
    <div data-static-donut className="absolute inset-x-0 top-[30%] mx-auto aspect-square h-[36%] md:inset-x-auto md:right-[8%] md:top-[18%] md:h-[64%]">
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
 * Stage 300vh: "Donat terlempar menghantam kaca layar -> splat -> glasir meluber turun -> rewind penuh".
 *  Layer 1 (z-10) teks Hero | Layer 2 (z-20) kanvas 3D 100vw x 100vh
 *  Layer 3 (z-30) bercak glasir di kaca | Layer 4 (z-40) isi "Crafted to Melt"
 * Satu ScrollTrigger (scrub 0.5) hanya menulis progres p; semua layer dihitung ulang dari p
 * (tanpa onEnter satu arah, tanpa state "sudah splat").
 */
export function HeroThrowSplatSection({ entered }: { entered: boolean }) {
  const { activeFlavor, setActiveFlavor } = useFlavorTheme()
  const { go } = useFold()
  const reduced = useReducedMotion()
  const tier = useRenderTier()
  const use3D = tier !== 'static'
  const stage = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const canvasLayer = useRef<HTMLDivElement>(null)
  const crafted = useRef<HTMLDivElement>(null)
  const craftedInner = useRef<HTMLDivElement>(null)
  const edge = useRef<HTMLDivElement>(null)
  const splatUpdate = useRef<((p: number) => void) | null>(null)
  const scrollProgressRef = useRef(0)
  const overflow = useRef(0)
  const [revealed, setRevealed] = useState(false)
  const { drag } = useDonutDrag()

  // tanpa WebGL: Three.js tidak dimuat, loader tidak perlu menunggu kanvas
  useEffect(() => {
    if (!use3D) completeTask('hero-3d')
  }, [use3D])

  // isi Crafted yang lebih tinggi dari layar (ponsel) digeser naik di akhir stage
  useEffect(() => {
    const inner = craftedInner.current
    const box = sticky.current
    if (!inner || !box) return
    const measure = () => {
      overflow.current = Math.max(0, inner.scrollHeight - box.clientHeight)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(inner)
    ro.observe(box)
    measure()
    return () => ro.disconnect()
  }, [reduced])

  /** Semua layer DOM = fungsi murni p. */
  const render = useCallback((p: number) => {
    const ph = throwPhase(p)
    stage.current?.style.setProperty('--splat-progress', p.toFixed(4))
    const t = text.current
    if (t) {
      const o = 1 - Math.min(1, p / 0.22)
      t.style.opacity = String(o)
      t.style.transform = `translate3d(${(-40 * ph.t1).toFixed(2)}px,0,0) scale(${(1 - 0.08 * ph.t1).toFixed(4)})`
      t.style.visibility = o <= 0.001 ? 'hidden' : 'visible'
    }
    // setelah tumbukan, kanvas (berisi topping yang menempel di kaca) berada di depan bercak glasir
    const cl = canvasLayer.current
    if (cl) {
      cl.style.zIndex = p >= 0.36 ? '35' : '20'
      // topping yang menempel di kaca diredupkan saat teks Crafted muncul, agar teks tetap terbaca
      cl.style.opacity = String(1 - 0.6 * ph.content)
    }
    const img = canvasLayer.current?.querySelector<HTMLElement>('[data-static-donut]')
    if (img) {
      img.style.transform = `scale(${(1 + 2.4 * ph.easeIn).toFixed(3)})`
      img.style.opacity = String(ph.bodyOpacity)
    }
    splatUpdate.current?.(p)
    const c = crafted.current
    if (c) {
      const k = ph.content
      const lift = overflow.current * smoothstep(0.82, 1, p)
      c.style.opacity = String(k)
      c.style.visibility = k <= 0.001 ? 'hidden' : 'visible'
      c.style.pointerEvents = k > 0.5 ? 'auto' : 'none'
      if (craftedInner.current) craftedInner.current.style.transform = `translate3d(0,${(40 * (1 - k) - lift).toFixed(2)}px,0)`
    }
    if (edge.current) edge.current.style.opacity = String(ph.edge)
    setRevealed(p > 0.6)
  }, [])

  useEffect(() => {
    if (reduced || !stage.current) {
      scrollProgressRef.current = 0
      return
    }
    render(0)
    const ctx = gsap.context(() => {
      const proxy = { p: 0 }
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        scrollTrigger: { trigger: stage.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
        onUpdate: () => {
          scrollProgressRef.current = proxy.p
          render(proxy.p)
        },
      })
    }, stage)
    return () => ctx.revert()
  }, [reduced, render])

  const onDonutHover = useCallback((over: boolean) => {
    const el = sticky.current
    if (!el) return
    if (over) el.dataset.cursor = 'DRAG'
    else delete el.dataset.cursor
  }, [])

  return (
    <section
      ref={stage}
      id="top"
      aria-labelledby="hero-title"
      className={`relative z-10 ${reduced ? '' : 'h-[300vh]'}`}
      style={{ color: 'var(--hero-text)' }}
    >
      <div ref={sticky} className={`${reduced ? 'relative min-h-screen' : 'sticky top-0 h-screen'} isolate w-full overflow-hidden`}>
        {flavors.map((f) => (
          <div
            key={f.id}
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-500"
            style={{ background: f.heroBg, opacity: f.id === activeFlavor.id ? 1 : 0 }}
          />
        ))}
        <Particles items={particles} scroll={false} />

        {/* Layer 1: teks Hero (kiri); area kanan kosong untuk donat */}
        <div
          ref={text}
          className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] origin-left flex-col justify-between px-5 pb-6 pt-24 md:justify-center md:px-20 md:pb-10"
        >
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.28em] text-cocoa md:mb-4">ARTISANAL GLAZED DONUTS</p>
            <MaskedTextReveal as="h1" id="hero-title" lines={['Velvet', 'Dough']} play={entered} className="text-[clamp(3.25rem,min(14vw,14svh),10rem)]" />
            <p className="mt-4 hidden max-w-md text-lg leading-relaxed text-cocoa md:block">
              Soft butter brioche, dipped in warm glaze until it slowly melts on your tongue. Pick your flavor, then scroll: the donut gets thrown at your screen.
            </p>
          </div>
          <div className="md:max-w-[46%]">
            <fieldset className="pointer-events-auto mt-6">
              <legend className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">PICK A FLAVOR</legend>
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
                See the menu
              </RouteLink>
            </div>
            <p className="mt-3 text-sm text-cocoa md:mt-5" aria-live="polite">
              {activeFlavor.name} · {formatIDR(activeFlavor.price)} per donut
            </p>
          </div>
        </div>

        {/* Layer 2: kanvas 3D 100vw x 100vh; pointer hanya lewat raycast mesh donat saat p < 0.08 */}
        <div ref={canvasLayer} className="pointer-events-none absolute inset-0 z-20">
          {use3D ? (
            <Suspense fallback={null}>
              <DonutCanvas3D
                flavor={activeFlavor}
                mode="hero"
                quality={tier === 'high' ? 'high' : 'lite'}
                progress={scrollProgressRef}
                entered={entered}
                reduced={reduced}
                drag={drag}
                eventSource={sticky}
                onDonutHover={onDonutHover}
                onReady={() => completeTask('hero-3d')}
              />
            </Suspense>
          ) : (
            <StaticDonut flavor={activeFlavor} />
          )}
        </div>

        {reduced ? (
          <svg aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] z-30 h-[90px] w-full" viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d={risingPath(120, 46, 14)} className="transition-colors duration-500" style={{ fill: 'var(--active-melt-color)' }} />
          </svg>
        ) : (
          <>
            {/* Layer 3: bercak glasir di kaca layar */}
            <ScreenGlazeSplatSVG updateRef={splatUpdate} />
            {/* Layer 4: isi "Crafted to Melt" di atas hamparan glasir */}
            <div
              ref={crafted}
              id="crafted"
              className="on-melt absolute inset-0 z-40 transition-colors duration-500"
              style={{ color: 'var(--active-melt-text)', opacity: 0, visibility: 'hidden' }}
            >
              <div ref={craftedInner}>
                <CraftedContent teaser compact play={revealed} />
              </div>
            </div>
          </>
        )}
      </div>
      {!reduced && (
        <div ref={edge} aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: 0 }}>
          <LiveDrips />
        </div>
      )}
    </section>
  )
}
