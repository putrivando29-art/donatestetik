import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import type { ReactNode, PointerEvent as RPointerEvent } from 'react'
import { useFinePointer, useReducedMotion } from '../../lib/motion'

/** Kartu 3D tilt dengan kilau (sheen) dan bayangan yang ikut bergeser. */
export function TiltCard({ children, className = '', cursor = 'TILT' }: { children: ReactNode; className?: string; cursor?: string }) {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 180, damping: 18 }
  const rx = useSpring(useTransform(py, [0, 1], [9, -9]), spring)
  const ry = useSpring(useTransform(px, [0, 1], [-11, 11]), spring)
  const sheenX = useSpring(useTransform(px, [0, 1], ['-60%', '60%']), spring)
  const sheenO = useMotionValue(0)
  const sheenOpacity = useSpring(sheenO, { stiffness: 120, damping: 20 })
  const shadowX = useSpring(useTransform(px, [0, 1], [14, -14]), spring)
  const shadowY = useSpring(useTransform(py, [0, 1], [10, 26]), spring)
  const shadow = useMotionTemplate`translate3d(${shadowX}px, ${shadowY}px, 0)`
  const enabled = fine && !reduced

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
    sheenO.set(1)
  }
  const leave = () => {
    px.set(0.5)
    py.set(0.5)
    sheenO.set(0)
  }

  return (
    <div className={`relative [perspective:1000px] ${className}`} onPointerMove={move} onPointerLeave={leave} data-cursor={cursor}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-6 bottom-0 top-10 rounded-[28px] bg-melt/25 blur-2xl"
        style={{ transform: shadow }}
      />
      <motion.div
        className="relative h-full overflow-hidden rounded-[28px] border border-crust bg-surface [transform-style:preserve-3d]"
        style={{ rotateX: enabled ? rx : 0, rotateY: enabled ? ry : 0 }}
      >
        {children}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-[70%] -translate-x-1/2 bg-[linear-gradient(105deg,transparent_20%,rgba(255,255,255,0.55)_50%,transparent_80%)] mix-blend-soft-light"
          style={{ x: sheenX, opacity: sheenOpacity }}
        />
      </motion.div>
    </div>
  )
}
