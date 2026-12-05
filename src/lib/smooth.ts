import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Lenis + ScrollTrigger dalam satu ticker GSAP. Mati bila prefers-reduced-motion. */
export function initSmoothScroll() {
  if (prefersReducedMotion() || lenis) return () => {}
  lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.2 })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    lenis?.destroy()
    lenis = null
  }
}

export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToTarget(hash: string, immediate = false) {
  const el = document.querySelector<HTMLElement>(hash)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { immediate, offset: 0, duration: 1.2 })
  else el.scrollIntoView({ behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
  // pindahkan fokus untuk pengguna keyboard & pembaca layar
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export { gsap, ScrollTrigger }

/** Kembali ke atas seketika (dipakai setelah pindah rute). */
export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo(0, 0)
}

// Hanya saat pengembangan: memudahkan audit kebocoran ScrollTrigger antar-rute.
if (import.meta.env.DEV) (window as Window & { __ST?: typeof ScrollTrigger }).__ST = ScrollTrigger
