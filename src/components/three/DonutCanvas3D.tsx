import { ContactShadows } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { stepDrag, type DragState } from '../../lib/drag'
import type { Flavor } from '../../lib/flavors'
import { gsap } from '../../lib/smooth'
import type { Quality } from './donutGeometry'
import { DonutBody } from './DonutModel'
import { useFirstFrame, useGlbModel } from './hooks'
import { Studio } from './Studio'
import { Toppings, type PoseFn } from './Toppings'

export type DonutMode = 'hero' | 'showcase' | 'render-angle' | 'render-top'

interface Props {
  flavor: Flavor
  mode: DonutMode
  quality: Quality
  /** hero: progres koreografi scroll 0..1 | showcase: progres rotasi */
  progress?: MutableRefObject<number>
  /** hero: donat jatuh memantul setelah loader */
  entered?: boolean
  reduced?: boolean
  drag?: MutableRefObject<DragState>
  onReady?: () => void
  /** render statis untuk npm run renders */
  preserveDrawingBuffer?: boolean
}

const DONUT_W = 2.92
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const _qx = new THREE.Quaternion()
const _qy = new THREE.Quaternion()
const _qz = new THREE.Quaternion()
const _x = new THREE.Vector3(1, 0, 0)
const _y = new THREE.Vector3(0, 1, 0)
const _z = new THREE.Vector3(0, 0, 1)
const _pos = new THREE.Vector3()
const _scl = new THREE.Vector3()

function Rig({ flavor, mode, quality, progress, entered = true, reduced = false, drag, onReady }: Props) {
  const glbUrl = useGlbModel()
  const viewport = useThree((s) => s.viewport)
  const width = useThree((s) => s.size.width)
  const group = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Group>(null)
  const isRender = mode === 'render-angle' || mode === 'render-top'
  const extras = useRef({ idle: 0, float: 0, tiltX: 0, tiltY: 0, spin: 0, pop: 1, dropY: mode === 'hero' && !reduced ? 4 : 0, dropS: mode === 'hero' && !reduced ? 0.85 : 1 })

  const layout = useMemo(() => {
    const vw = viewport.width
    const vh = viewport.height
    if (mode === 'hero') {
      return width >= 768
        ? { x: vw * 0.2, y: -vh * 0.03, scale: Math.min(vw * 0.36, vh * 0.66) / DONUT_W, fall: vh * 1.15 }
        : { x: 0, y: vh * 0.005, scale: Math.min(vw * 0.72, vh * 0.27) / DONUT_W, fall: vh * 1.15 }
    }
    return { x: 0, y: 0, scale: (Math.min(vw, vh) * (isRender ? 0.86 : 0.8)) / DONUT_W, fall: 0 }
  }, [viewport.width, viewport.height, width, mode, isRender])

  /** Pose donat = fungsi murni dari progres + gerak idle/drag/spin saat ini. */
  const poseAt: PoseFn = useCallback(
    (p, out) => {
      const e = extras.current
      const yaw = e.idle + (drag?.current.y ?? 0) + e.spin
      let x = layout.x
      let y = layout.y + e.float + e.dropY
      let rx = 0.55 + e.tiltX + (drag?.current.x ?? 0)
      let rz = -0.08 + e.tiltY
      if (mode === 'hero') {
        const c = smooth(0, 0.25, p)
        const a = smooth(0, 0.48, p)
        const f = smooth(0.14, 0.62, p)
        x = lerp(layout.x, 0, c)
        y = lerp(layout.y, 0, c) - f * f * layout.fall + e.float + e.dropY
        rx += a * Math.PI * 1.15
        rz += a * 0.35
      } else if (mode === 'showcase') {
        rx = 0.62 + e.tiltX
      } else if (mode === 'render-top') {
        rx = Math.PI / 2
        rz = 0
      } else {
        rx = 0.62
        rz = -0.06
      }
      const turn = mode === 'showcase' ? p * Math.PI * 3 : 0
      _qx.setFromAxisAngle(_x, rx)
      _qz.setFromAxisAngle(_z, rz)
      _qy.setFromAxisAngle(_y, yaw + turn + (isRender ? -0.5 : 0))
      _qx.multiply(_qz).multiply(_qy)
      const s = layout.scale * e.dropS * e.pop
      return out.compose(_pos.set(x, y, 0), _qx, _scl.set(s, s, s))
    },
    [layout, mode, drag, isRender],
  )

  // donat jatuh memantul setelah tirai loader naik
  useEffect(() => {
    if (mode !== 'hero' || !entered) return
    if (reduced) {
      Object.assign(extras.current, { dropY: 0, dropS: 1 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.to(extras.current, { dropY: 0, duration: 1.25, ease: 'bounce.out' })
      gsap.to(extras.current, { dropS: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)', delay: 0.35 })
    })
    return () => ctx.revert()
  }, [entered, reduced, mode])

  // putaran spring 360 derajat + "pop" setiap rasa berganti
  const prev = useRef(flavor.id)
  useEffect(() => {
    if (prev.current === flavor.id) return
    prev.current = flavor.id
    if (reduced || isRender) return
    const e = extras.current
    const tween = gsap.to(e, { spin: e.spin + Math.PI * 2, duration: 1.4, ease: 'elastic.out(1, 0.55)' })
    const pop = gsap.fromTo(e, { pop: 0.86 }, { pop: 1, duration: 1, ease: 'elastic.out(1, 0.4)' })
    // bukan ScrollTrigger: selesaikan (bukan revert) agar donat tidak meloncat balik
    return () => {
      tween.progress(1).kill()
      pop.progress(1).kill()
    }
  }, [flavor.id, reduced, isRender])

  const matrix = useMemo(() => new THREE.Matrix4(), [])
  useFrame((state, dt) => {
    const e = extras.current
    const d = drag?.current
    if (!reduced && !isRender) {
      e.idle += dt * 0.28
      e.float = Math.sin(state.clock.elapsedTime * 1.15) * 0.07 * layout.scale
      const k = 1 - Math.exp(-dt * 4)
      e.tiltX += (-state.pointer.y * 0.16 - e.tiltX) * k
      e.tiltY += (-state.pointer.x * 0.14 - e.tiltY) * k
    }
    if (d) stepDrag(d, dt)
    const p = progress?.current ?? 0
    const g = group.current
    if (g) {
      poseAt(p, matrix)
      g.matrix.copy(matrix)
      g.matrixWorldNeedsUpdate = true
    }
    const sh = shadow.current
    if (sh && mode === 'hero') {
      const c = smooth(0, 0.25, p)
      const f = 1 - smooth(0.05, 0.3, p)
      sh.position.x = lerp(layout.x, 0, c)
      sh.scale.setScalar(Math.max(0.001, f))
      sh.visible = f > 0.01
    }
  })
  // tunggu sampai model (prosedural atau GLB) benar-benar terpasang
  useFirstFrame(glbUrl === undefined ? undefined : onReady)

  if (glbUrl === undefined) return null
  const shadowY = layout.y - layout.scale * 1.0
  return (
    <>
      <Studio rim={flavor.light} instant={isRender} />
      <group ref={group} matrixAutoUpdate={false}>
        <DonutBody flavor={flavor} quality={quality} instant={isRender} glbUrl={glbUrl} />
      </group>
      {!glbUrl && <Toppings flavor={flavor} pose={poseAt} progress={mode === 'hero' ? (progress ?? null) : null} />}
      {mode !== 'render-top' && (
        <group ref={shadow} position={[layout.x, shadowY, 0]}>
          <ContactShadows opacity={0.35} blur={2.4} scale={layout.scale * 4.6} far={layout.scale * 2} resolution={quality === 'high' ? 512 : 256} color="#3B1F14" />
        </group>
      )}
    </>
  )
}

/** Kanvas WebGL donat 3D. Render berhenti saat kanvas di luar viewport. */
export default function DonutCanvas3D(props: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const high = props.quality === 'high'
  return (
    <div ref={wrap} className="size-full">
      <Canvas
        dpr={props.preserveDrawingBuffer ? 1 : high ? [1, 2] : [1, 1.5]}
        camera={{ position: [0, props.mode === 'render-top' ? 0 : 0, 8], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: high ? 'high-performance' : 'default', preserveDrawingBuffer: props.preserveDrawingBuffer }}
        frameloop={visible ? 'always' : 'never'}
        aria-hidden="true"
      >
        <Rig {...props} />
      </Canvas>
    </div>
  )
}
