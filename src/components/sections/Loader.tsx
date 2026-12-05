import { useEffect, useRef, useState } from 'react'
import { flavors, renderSrc } from '../../lib/flavors'
import { completeTask, onProgress, registerTask } from '../../lib/loading'
import { prefersReducedMotion } from '../../lib/motion'
import { gsap, setScrollLocked } from '../../lib/smooth'

const R = 92
const CIRC = 2 * Math.PI * R

/** Preload render + font, lalu tirai naik (translateY -100%, power4.inOut). */
export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    setScrollLocked(true)
    // gambar render untuk kartu & box
    const imgs = flavors.flatMap((f) => [renderSrc(f.id, 'angle'), renderSrc(f.id, 'top')])
    imgs.forEach((src) => {
      registerTask(src)
      const img = new Image()
      img.onload = img.onerror = () => completeTask(src)
      img.src = src
    })
    registerTask('fonts')
    document.fonts.ready.then(() => completeTask('fonts'))
    // jaring pengaman bila WebGL lambat: jangan pernah menahan pengguna > 9 detik
    const safety = window.setTimeout(() => completeTask('hero-3d'), 9000)

    const ctx = gsap.context(() => {})
    const shown = { v: 0 }
    let target = 0
    let finished = false
    const minEnd = performance.now() + (prefersReducedMotion() ? 300 : 1600)

    const render = () => {
      const pct = Math.round(shown.v * 100)
      if (counter.current) counter.current.textContent = String(pct)
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRC * (1 - shown.v))
      root.current?.setAttribute('aria-valuenow', String(pct))
    }

    const finish = () => {
      if (finished) return
      finished = true
      const reduced = prefersReducedMotion()
      ctx.add(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            setScrollLocked(false)
            setGone(true)
          },
        })
        tl.to(root.current, reduced ? { opacity: 0, duration: 0.3 } : { yPercent: -100, duration: 1.1, ease: 'power4.inOut', delay: 0.15 })
        // donat Hero mulai jatuh saat tirai sudah setengah jalan
        tl.call(onDone, [], reduced ? 0 : 0.7)
      })
    }

    const tick = () => {
      // angka hanya boleh naik, dipercepat menuju progres sebenarnya
      const timeCap = Math.min(1, 1 - (minEnd - performance.now()) / 1600)
      const goal = Math.min(target, Math.max(timeCap, 0))
      shown.v += (goal - shown.v) * 0.12
      if (goal >= 1 && shown.v > 0.995) shown.v = 1
      render()
      if (shown.v >= 1) finish()
    }
    gsap.ticker.add(tick)
    const off = onProgress((p) => {
      target = p
    })
    return () => {
      gsap.ticker.remove(tick)
      off()
      clearTimeout(safety)
      ctx.kill()
    }
  }, [onDone])

  if (gone) return null
  return (
    <div
      ref={root}
      role="progressbar"
      aria-label="Memuat Velvet Dough"
      aria-valuemin={0}
      aria-valuemax={100}
      className="on-dark fixed inset-0 z-[80] flex flex-col items-center justify-center gap-10 bg-dark text-on-dark"
    >
      <div className="relative size-[220px]">
        <svg viewBox="0 0 220 220" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="110" cy="110" r={R} fill="none" stroke="#3B1F14" strokeWidth="3" />
          <circle
            ref={ring}
            cx="110"
            cy="110"
            r={R}
            fill="none"
            stroke="#F4C382"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC}
          />
        </svg>
        <img
          src={renderSrc('chocolate', 'top')}
          alt=""
          width={150}
          height={150}
          className="loader-spin absolute left-1/2 top-1/2 size-[150px] -translate-x-1/2 -translate-y-1/2"
        />
      </div>
      <p className="font-display text-[clamp(4rem,12vw,8rem)] leading-none text-gold tabular-nums" aria-hidden="true">
        <span ref={counter}>0</span>
        <span className="text-[0.45em] align-top">%</span>
      </p>
      <p className="absolute bottom-10 text-xs font-bold tracking-[0.32em] text-on-dark">VELVET DOUGH · ARTISANAL GLAZED DONUTS</p>
    </div>
  )
}
