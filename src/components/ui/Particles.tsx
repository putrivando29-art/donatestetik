import { useEffect, useRef } from 'react'
import { gsap } from '../../lib/smooth'
import { useFinePointer, useReducedMotion } from '../../lib/motion'
import { useIsMobile } from '../../lib/perf'

type Kind = 'shard' | 'berry' | 'pistachio' | 'drop'

export interface Particle {
  kind: Kind
  x: number // %
  y: number // %
  size: number // px
  depth: number // 0.2 .. 1.4
  rot: number
}

function Shape({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'shard':
      return (
        <svg viewBox="0 0 40 30" className="size-full">
          <path d="M2 18 14 3l22 5-4 16-19 4Z" fill="#3B1F14" />
          <path d="M14 3l22 5-12 3-10-8Z" fill="#6B3D22" />
        </svg>
      )
    case 'berry':
      return (
        <svg viewBox="0 0 36 36" className="size-full">
          <path d="M5 13c3-8 20-11 26-3 4 7-1 18-10 21-9 2-19-7-16-18Z" fill="#B2284B" />
          <path d="M9 14c5-5 15-6 19-1-5 1-12 2-19 1Z" fill="#D95376" />
          <g fill="#F4A3B8">
            <circle cx="13" cy="20" r="1.3" />
            <circle cx="20" cy="24" r="1.3" />
            <circle cx="24" cy="17" r="1.3" />
          </g>
        </svg>
      )
    case 'pistachio':
      return (
        <svg viewBox="0 0 30 24" className="size-full">
          <path d="M3 12c1-7 12-10 20-7 6 3 5 11-2 14-8 3-19 0-18-7Z" fill="#6E9440" />
          <path d="M9 9c4-3 10-3 13 0-4 1-9 1-13 0Z" fill="#A8C06B" />
        </svg>
      )
    case 'drop':
      return (
        <svg viewBox="0 0 24 32" className="size-full">
          <path d="M12 1C9 9 3 14 3 21a9 9 0 0 0 18 0c0-7-6-12-9-20Z" fill="#F4C382" />
          <ellipse cx="9" cy="20" rx="2" ry="4" fill="#FAF3EB" opacity="0.7" />
        </svg>
      )
  }
}

/** Blur 1 sampai 3px: makin jauh (depth kecil) makin buram. */
const blurFor = (depth: number) => Math.min(3, Math.max(1, 3 - (depth - 0.2) * 1.67))

/**
 * Partikel parallax dekoratif: bergeser mengikuti scroll (GSAP scrub) dan mouse (lerp).
 * aria-hidden, pointer-events none, blur 1-3px; diletakkan pemanggil di zona tepi aman.
 * Gerak dimatikan untuk prefers-reduced-motion.
 */
export function Particles({ items, className = '', scroll = true }: { items: Particle[]; className?: string; scroll?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const mobile = useIsMobile()
  // layar kecil: separuh partikel, tanpa blur (filter blur mahal di GPU ponsel)
  const visible = mobile ? items.filter((_, i) => i % 2 === 0) : items

  useEffect(() => {
    const el = root.current
    if (!el || reduced) return
    const outers = el.querySelectorAll<HTMLElement>('[data-depth]')
    const ctx = gsap.context(() => {
      if (!scroll) return
      outers.forEach((node) => {
        const depth = Number(node.dataset.depth)
        gsap.to(node, {
          yPercent: -120 * depth,
          rotate: `+=${40 * depth}`,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 },
        })
      })
    }, el)

    let raf = 0
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    const inners = el.querySelectorAll<HTMLElement>('[data-mouse]')
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth - 0.5
      target.y = e.clientY / window.innerHeight - 0.5
    }
    let onScreen = true
    const loop = () => {
      if (!onScreen) {
        raf = 0
        return
      }
      cur.x += (target.x - cur.x) * 0.06
      cur.y += (target.y - cur.y) * 0.06
      inners.forEach((n) => {
        const d = Number(n.dataset.mouse)
        n.style.transform = `translate3d(${cur.x * d * -48}px, ${cur.y * d * -36}px, 0)`
      })
      raf = requestAnimationFrame(loop)
    }
    // jeda loop mouse saat lapisan partikel di luar viewport
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (onScreen && fine && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(el)
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true })
      raf = requestAnimationFrame(loop)
    }
    return () => {
      ctx.revert()
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [reduced, fine, mobile, scroll])

  return (
    <div ref={root} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {visible.map((p, i) => (
        <div
          key={i}
          data-depth={p.depth}
          className="absolute will-change-transform"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, rotate: `${p.rot}deg` }}
        >
          <div data-mouse={p.depth} className="size-full" style={{ filter: mobile ? undefined : `blur(${blurFor(p.depth).toFixed(1)}px)` }}>
            <Shape kind={p.kind} />
          </div>
        </div>
      ))}
    </div>
  )
}
