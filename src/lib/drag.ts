import { useRef, type PointerEvent as RPointerEvent } from 'react'

export interface DragState {
  y: number
  x: number
  vy: number
  vx: number
  active: boolean
}

/** Inersia setelah dilepas: kecepatan meluruh, kemiringan kembali ke nol. */
export function stepDrag(d: DragState, dt: number) {
  if (d.active) return
  d.y += d.vy
  d.vy *= Math.pow(0.92, dt * 60)
  d.x -= d.x * Math.min(1, dt * 1.5)
}

/** Seret untuk memutar donat 3D; inersia diproses di useFrame kanvas. */
export function useDonutDrag() {
  const drag = useRef<DragState>({ y: 0, x: 0, vy: 0, vx: 0, active: false })
  const last = useRef({ x: 0, y: 0 })
  const up = () => {
    drag.current.active = false
  }
  const handlers = {
    onPointerDown: (e: RPointerEvent<HTMLElement>) => {
      drag.current.active = true
      last.current = { x: e.clientX, y: e.clientY }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      const d = drag.current
      if (!d.active) return
      const dx = e.clientX - last.current.x
      const dy = e.clientY - last.current.y
      last.current = { x: e.clientX, y: e.clientY }
      d.vy = dx * 0.01
      d.y += d.vy
      d.x = Math.max(-0.6, Math.min(0.6, d.x + dy * 0.004))
    },
    onPointerUp: up,
    onPointerCancel: up,
  }
  return { drag, handlers }
}

/**
 * Mulai seret dari titik mana pun (mis. raycast mesh R3F), lalu lacak lewat window.
 * Dipakai Hero, karena kanvasnya full-screen dengan pointer-events: none.
 */
export function beginDrag(d: DragState, x: number, y: number) {
  d.active = true
  let lx = x
  let ly = y
  const move = (e: PointerEvent) => {
    const dx = e.clientX - lx
    const dy = e.clientY - ly
    lx = e.clientX
    ly = e.clientY
    d.vy = dx * 0.01
    d.y += d.vy
    d.x = Math.max(-0.6, Math.min(0.6, d.x + dy * 0.004))
  }
  const up = () => {
    d.active = false
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
}
