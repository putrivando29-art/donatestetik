import { useEffect, useRef, useState } from 'react'
import { useFinePointer, useReducedMotion } from '../../lib/motion'

const INTERACTIVE = 'a, button, label, input, select, textarea, summary, [role="button"]'
const LABELS = new Set(['DRAG', 'VIEW'])

/**
 * Kursor kustom (hanya pointer: fine):
 *  - titik 6px (lerp 0.28) + cincin 28px border 1.5px (lerp 0.14)
 *  - di atas tombol/tautan: cincin hanya membesar ke 38px, tetap transparan
 *  - pill label kecil "DRAG"/"VIEW" HANYA di atas kanvas 3D atau foto kartu produk
 * Warna mengikuti warna teks elemen di bawah kursor, sehingga selalu kontras dengan latarnya.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [hover, setHover] = useState(false)
  const [color, setColor] = useState('#1E120C')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-custom-cursor')
    const pos = { x: -100, y: -100 }
    const d = { x: -100, y: -100 }
    const r = { x: -100, y: -100 }
    let raf = 0
    let lastTarget: Element | null = null
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      pos.x = e.clientX
      pos.y = e.clientY
      setVisible(true)
      const t = e.target as Element | null
      if (!t?.closest) return
      // label dibaca setiap gerak: atribut DRAG Hero berubah tanpa ganti elemen target (raycast 3D)
      const interactive = !!t.closest(INTERACTIVE)
      const tag = interactive ? '' : (t.closest('[data-cursor]')?.getAttribute('data-cursor') ?? '')
      setLabel(LABELS.has(tag) ? tag : '')
      setHover(interactive)
      if (t === lastTarget) return
      lastTarget = t
      setColor(getComputedStyle(t).color)
    }
    const leave = () => setVisible(false)
    const loop = () => {
      const kd = reduced ? 1 : 0.28
      const kr = reduced ? 1 : 0.14
      d.x += (pos.x - d.x) * kd
      d.y += (pos.y - d.y) * kd
      r.x += (pos.x - r.x) * kr
      r.y += (pos.y - r.y) * kr
      if (dot.current) dot.current.style.transform = `translate3d(${d.x}px, ${d.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`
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
  const showLabel = label !== ''
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className="size-7 rounded-full border-[1.5px] transition-[transform,opacity] duration-300 ease-[var(--ease-velvet)]"
          style={{
            borderColor: color,
            transform: `translate(-50%, -50%) scale(${hover ? 38 / 28 : 1})`,
            opacity: showLabel ? 0 : 1,
          }}
        />
        <span
          className="absolute left-0 top-0 grid h-6 max-w-[50px] place-items-center rounded-full bg-[#1E120C]/80 px-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#FAF3EB] backdrop-blur-md transition-[transform,opacity] duration-300 ease-[var(--ease-velvet)]"
          style={{ transform: `translate(-50%, -50%) scale(${showLabel ? 1 : 0.6})`, opacity: showLabel ? 1 : 0 }}
        >
          {label}
        </span>
      </div>
      <div ref={dot} className="absolute left-0 top-0">
        <div className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: color }} />
      </div>
    </div>
  )
}
