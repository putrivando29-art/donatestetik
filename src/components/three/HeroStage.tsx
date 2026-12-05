import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { gsap } from '../../lib/smooth'
import type { FlavorId } from '../../lib/flavors'
import { completeTask } from '../../lib/loading'
import { DonutModel } from './DonutModel'
import type { Quality } from './donutGeometry'
import { Studio } from './Studio'

export interface StageSignals {
  /** 0..1 progres scroll Hero (dari ScrollTrigger scrub). */
  scroll: MutableRefObject<number>
  /** Rotasi tambahan dari drag pengguna (radian) & kecepatannya. */
  drag: MutableRefObject<{ y: number; x: number; vy: number; vx: number; active: boolean }>
}

interface Props extends StageSignals {
  flavor: FlavorId
  quality: Quality
  entered: boolean
  reduced: boolean
  rim: string
}

type DragState = StageSignals['drag']['current']

/** Inersia putaran setelah drag dilepas; kemiringan kembali pelan ke netral. */
function stepInertia(d: DragState, dt: number) {
  if (d.active) return
  const decay = Math.pow(0.92, dt * 60)
  d.y += d.vy
  d.x += d.vx
  d.vy *= decay
  d.vx *= decay
  d.x -= d.x * Math.min(1, dt * 1.5)
}

function Rig({ flavor, quality, entered, reduced, scroll, drag }: Omit<Props, 'rim'>) {
  const group = useRef<THREE.Group>(null)
  const drop = useRef({ y: 3.2, s: 0.85 })
  const spin = useRef({ v: 0, pop: 1 })
  const prevFlavor = useRef(flavor)

  // Ganti rasa: putaran cepat 360° + sedikit "pop" saat glasir berganti warna.
  useEffect(() => {
    if (prevFlavor.current === flavor) return
    prevFlavor.current = flavor
    if (reduced) return
    const tl = gsap.timeline()
    tl.to(spin.current, { v: spin.current.v + Math.PI * 2, duration: 1.1, ease: 'power3.out' }, 0)
    tl.fromTo(spin.current, { pop: 0.9 }, { pop: 1, duration: 0.9, ease: 'elastic.out(1, 0.4)' }, 0)
    // bukan ScrollTrigger: saat rasa berganti lagi, selesaikan putaran (bukan revert) agar donat tidak meloncat balik
    return () => {
      tl.progress(1).kill()
    }
  }, [flavor, reduced])

  useEffect(() => {
    if (!entered) return
    if (reduced) {
      drop.current = { y: 0, s: 1 }
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.to(drop.current, { y: 0, duration: 1.25, ease: 'bounce.out' })
      tl.to(drop.current, { s: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)' }, 0.35)
    })
    return () => ctx.revert()
  }, [entered, reduced])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const d = drag.current
    stepInertia(d, dt)
    const p = scroll.current
    const idle = reduced ? 0 : state.clock.elapsedTime * 0.18
    g.rotation.y = idle + d.y + spin.current.v + p * Math.PI * 2
    g.rotation.x = 0.62 + d.x + p * 0.5
    g.rotation.z = -0.12 + Math.sin(state.clock.elapsedTime * 0.6) * (reduced ? 0 : 0.03)
    g.position.y = drop.current.y - p * 0.9
    g.position.z = -p * 2.4
    g.scale.setScalar(drop.current.s * spin.current.pop)
  })

  return (
    <group ref={group} position={[0, 3.2, 0]}>
      <DonutModel flavor={flavor} quality={quality} onReady={() => completeTask('hero-3d')} />
    </group>
  )
}

export default function HeroStage(props: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  // hemat GPU: hentikan render saat Hero tidak terlihat
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="size-full">
    <Canvas
      dpr={props.quality === 'high' ? [1, 2] : [1, 1.5]}
      camera={{ position: [0, 0.3, 7.6], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: props.quality === 'high' ? 'high-performance' : 'default' }}
      frameloop={visible ? 'always' : 'never'}
      aria-hidden="true"
    >
      <Studio rim={props.rim} shadowY={-1.15} shadowScale={5} shadowResolution={props.quality === 'high' ? 512 : 256} />
      <Rig {...props} />
    </Canvas>
    </div>
  )
}
