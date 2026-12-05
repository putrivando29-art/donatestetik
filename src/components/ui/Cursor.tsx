import { useEffect, useRef, useState } from 'react'
import { useFinePointer, useReducedMotion } from '../../lib/motion'

/**
 * Kursor kustom: titik mengikuti langsung, cincin mengikuti dengan lerp.
 * Label kontekstual dibaca dari atribut data-cursor terdekat ("DRAG 3D", "TILT", "EXPLORE", "ADD BOX").
 * Hanya aktif di pointer: fine.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [dark, setDark] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-custom-cursor')
    const pos = { x: -100, y: -100 }
    const lag = { x: -100, y: -100 }
    let raf = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      pos.x = e.clientX
      pos.y = e.clientY
      setVisible(true)
      const t = e.target as Element | null
      const host = t?.closest?.('[data-cursor]')
      setLabel(host?.getAttribute('data-cursor') ?? '')
      setDark(!!t?.closest?.('.on-dark'))
    }
    const leave = () => setVisible(false)
    const loop = () => {
      const k = reduced ? 1 : 0.18
      lag.x += (pos.x - lag.x) * k
      lag.y += (pos.y - lag.y) * k
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [fine, reduced])

  if (!fine) return null
  const active = label !== ''
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className={`grid size-[88px] place-items-center rounded-full border-[1.5px] transition-[transform,opacity] duration-300 ease-[var(--ease-velvet)] ${
            dark ? 'border-gold' : 'border-ink'
          }`}
          style={{ transform: `translate(-50%, -50%) scale(${active ? 1 : 0.42})` }}
        >
          <span
            className={`absolute inset-0 rounded-full transition-opacity duration-300 ${dark ? 'bg-gold' : 'bg-ink'}`}
            style={{ opacity: active ? 1 : 0 }}
          />
          <span
            className={`relative text-[11px] font-bold tracking-[0.14em] transition-opacity duration-200 ${dark ? 'text-ink' : 'text-on-dark'}`}
            style={{ opacity: active ? 1 : 0 }}
          >
            {label}
          </span>
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0">
        <div
          className={`size-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity ${dark ? 'bg-gold' : 'bg-ink'}`}
          style={{ opacity: active ? 0 : 1 }}
        />
      </div>
    </div>
  )
}
