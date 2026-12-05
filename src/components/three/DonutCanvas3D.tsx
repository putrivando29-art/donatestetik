import { ContactShadows, PresentationControls } from '@react-three/drei'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { beginDrag, stepDrag, type DragState } from '../../lib/drag'
import type { Flavor } from '../../lib/flavors'
import { gsap } from '../../lib/smooth'
import { smoothstep, throwPhase } from '../../lib/throwSplat'
import type { Quality } from './donutGeometry'
import { DonutBody } from './DonutModel'
import { useFirstFrame, useGlbModel } from './hooks'
import { Studio } from './Studio'
import { Toppings, type GlassPlane, type PoseFn } from './Toppings'

export type DonutMode = 'hero' | 'showcase' | 'render-angle' | 'render-top'

interface Props {
  flavor: Flavor
  mode: DonutMode
  quality: Quality
  /** hero: progres scroll 0..1 (lempar -> splat -> melorot) | showcase: progres rotasi slide */
  progress?: MutableRefObject<number>
  /** hero: donat jatuh memantul setelah loader */
  entered?: boolean
  reduced?: boolean
  /** hero: state seret (dimulai dari raycast mesh donat saat p < 0.08) */
  drag?: MutableRefObject<DragState>
  /** hero: elemen penerima event pointer (kanvas sendiri pointer-events: none) */
  eventSource?: RefObject<HTMLElement | null>
  /** hero: kursor berada di atas mesh donat dan donat masih bisa diseret */
  onDonutHover?: (over: boolean) => void
  onReady?: () => void
  /** render statis untuk npm run renders */
  preserveDrawingBuffer?: boolean
}

const DONUT_W = 2.92
const HERO_CAM_Z = 5.5
const HERO_FOV = 42
const IMPACT_Z = 4.35
const GLASS_Z = 2.6
const TAN = Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2))
const DRAG_LIMIT = 0.08
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const _qx = new THREE.Quaternion()
const _qy = new THREE.Quaternion()
const _qz = new THREE.Quaternion()
const _x = new THREE.Vector3(1, 0, 0)
const _y = new THREE.Vector3(0, 1, 0)
const _z = new THREE.Vector3(0, 0, 1)
const _S = new THREE.Matrix4()

/** M = T * S(dunia, untuk squash) * Rz * Rx * Ry */
function composePose(out: THREE.Matrix4, x: number, y: number, z: number, rx: number, rz: number, yaw: number, sxy: number, sz: number) {
  _qz.setFromAxisAngle(_z, rz)
  _qx.setFromAxisAngle(_x, rx)
  _qy.setFromAxisAngle(_y, yaw)
  _qz.multiply(_qx).multiply(_qy)
  out.makeRotationFromQuaternion(_qz)
  out.premultiply(_S.makeScale(sxy, sxy, sz))
  return out.setPosition(x, y, z)
}

interface Extras {
  idle: number
  float: number
  tiltX: number
  tiltY: number
  spin: number
  pop: number
  dropY: number
  dropS: number
}

function Rig({ flavor, mode, quality, progress, entered = true, reduced = false, drag, onDonutHover, onReady }: Props) {
  const glbUrl = useGlbModel()
  const viewport = useThree((s) => s.viewport)
  const width = useThree((s) => s.size.width)
  const masterDonutGroup = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Group>(null)
  const isHero = mode === 'hero'
  const isRender = mode === 'render-angle' || mode === 'render-top'
  const animateIn = isHero && !reduced
  const extras = useRef<Extras>({ idle: 0, float: 0, tiltX: 0, tiltY: 0, spin: 0, pop: 1, dropY: animateIn ? 3 : 0, dropS: animateIn ? 0.85 : 1 })
  const fade = useRef(1)
  const hovered = useRef(false)

  const layout = useMemo(() => {
    const vw = viewport.width
    const vh = viewport.height
    if (isHero) {
      const desktop = width >= 768
      // p = 0: kanan teks Hero (x = 1.65 pada rasio 16:10; dikecilkan bila layar lebih sempit)
      const x0 = desktop ? Math.min(1.65, vw * 0.245) : 0
      const y0 = desktop ? -0.05 : vh * 0.005
      const s0 = (desktop ? Math.min(vw * 0.36, vh * 0.62) : Math.min(vw * 0.72, vh * 0.27)) / DONUT_W
      // p = 0.38: di z = 4.35 diameter luar tampak = 1.15 x diagonal layar (lubang donat tetap terlihat)
      const magnify = HERO_CAM_Z / (HERO_CAM_Z - IMPACT_Z)
      const sImpact = (1.15 * Math.hypot(vw, vh)) / (magnify * DONUT_W)
      return { x0, y0, s0, sImpact }
    }
    const s0 = (Math.min(vw, vh) * (isRender ? 0.86 : 0.8)) / DONUT_W
    return { x0: 0, y0: 0, s0, sImpact: s0 }
  }, [viewport.width, viewport.height, width, isHero, isRender])

  // bidang kaca: topping yang terpental menempel di sini
  const glass = useRef<GlassPlane>({ z: GLASS_Z, halfW: 1, halfH: 1, scale: 1 })
  useEffect(() => {
    const halfH = (HERO_CAM_Z - GLASS_Z) * TAN
    glass.current = { z: GLASS_Z, halfH, halfW: halfH * (viewport.width / viewport.height), scale: halfH * 0.7 }
  }, [viewport.width, viewport.height])

  /** Matriks dunia masterDonutGroup = fungsi murni progres p + gerak idle saat ini. */
  const poseAt: PoseFn = useCallback(
    (p, out) => {
      const e = extras.current
      const d = drag?.current
      if (isHero) {
        const ph = throwPhase(p)
        const idleK = 1 - smoothstep(0, 0.3, p)
        const s = lerp(layout.s0, layout.sImpact, ph.easeIn) * e.dropS * e.pop
        return composePose(
          out,
          layout.x0 * (1 - ph.t1),
          layout.y0 * (1 - ph.t1) + (e.float + e.dropY) * idleK,
          IMPACT_Z * ph.easeIn,
          0.38 + (Math.PI * 0.5 - 0.38) * ph.t1 + (e.tiltX + (d?.x ?? 0)) * idleK,
          1.15 * ph.easeIn + e.tiltY * idleK,
          e.idle + (d?.y ?? 0) + e.spin,
          s * (1 + 0.45 * ph.t2),
          s * (1 - 0.65 * ph.t2),
        )
      }
      const s = layout.s0 * e.pop
      if (mode === 'render-top') return composePose(out, 0, 0, 0, Math.PI / 2, 0, -0.5, s, s)
      if (mode === 'render-angle') return composePose(out, 0, 0, 0, 0.62, -0.06, -0.5, s, s)
      // showcase: putaran scroll + spin ganti slide + hover tilt halus
      return composePose(out, 0, 0, 0, 0.62 + e.tiltX, -0.08 + e.tiltY, e.idle + e.spin + p * Math.PI * 3, s, s)
    },
    [layout, isHero, mode, drag],
  )

  // Hero: donat jatuh memantul setelah tirai loader naik
  useEffect(() => {
    if (!isHero || !entered) return
    if (reduced) {
      Object.assign(extras.current, { dropY: 0, dropS: 1 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.to(extras.current, { dropY: 0, duration: 1.25, ease: 'bounce.out' })
      gsap.to(extras.current, { dropS: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)', delay: 0.35 })
    })
    return () => ctx.revert()
  }, [entered, reduced, isHero])

  // putaran spring 360 derajat + "pop" setiap rasa berganti
  const prev = useRef(flavor.id)
  useEffect(() => {
    if (prev.current === flavor.id) return
    prev.current = flavor.id
    if (reduced || isRender) return
    const e = extras.current
    const tween = gsap.to(e, { spin: e.spin + Math.PI * 2, duration: 1.4, ease: 'elastic.out(1, 0.55)' })
    const pop = gsap.fromTo(e, { pop: 0.86 }, { pop: 1, duration: 1, ease: 'elastic.out(1, 0.4)' })
    return () => {
      tween.progress(1).kill()
      pop.progress(1).kill()
    }
  }, [flavor.id, reduced, isRender])

  const setHover = useCallback(
    (over: boolean) => {
      if (hovered.current === over) return
      hovered.current = over
      onDonutHover?.(over)
    },
    [onDonutHover],
  )

  useFrame((state, dt) => {
    const e = extras.current
    const p = progress?.current ?? 0
    if (!reduced && !isRender) {
      // idle hanya berjalan sebelum lemparan, jadi pose setelah p 0.3 murni fungsi p (rewind presisi)
      const idleK = isHero ? 1 - smoothstep(0, 0.3, p) : 1
      e.idle += dt * 0.28 * idleK
      e.float = Math.sin(state.clock.elapsedTime * 1.15) * 0.06 * layout.s0
      const k = 1 - Math.exp(-dt * 4)
      // showcase: hover tilt lebih halus
      const amp = isHero ? 1 : 0.6
      e.tiltX += (-state.pointer.y * 0.16 * amp - e.tiltX) * k
      e.tiltY += (-state.pointer.x * 0.14 * amp - e.tiltY) * k
    }
    if (drag?.current) stepDrag(drag.current, dt)
    const g = masterDonutGroup.current
    if (g) {
      poseAt(p, g.matrix)
      g.matrixWorldNeedsUpdate = true
    }
    if (isHero) {
      fade.current = throwPhase(p).bodyOpacity
      if (p >= DRAG_LIMIT) setHover(false)
      const sh = shadow.current
      if (sh) {
        const f = 1 - smoothstep(0.02, 0.18, p)
        sh.scale.setScalar(Math.max(0.001, f))
        sh.visible = f > 0.01
      }
    }
  })
  // tunggu sampai model (prosedural atau GLB) benar-benar terpasang
  useFirstFrame(glbUrl === undefined ? undefined : onReady)

  if (glbUrl === undefined) return null

  const heroEvents = isHero
    ? {
        onPointerDown: (ev: ThreeEvent<PointerEvent>) => {
          if (!drag || (progress?.current ?? 0) >= DRAG_LIMIT) return
          ev.stopPropagation()
          beginDrag(drag.current, ev.nativeEvent.clientX, ev.nativeEvent.clientY)
        },
        onPointerOver: () => setHover((progress?.current ?? 0) < DRAG_LIMIT),
        onPointerOut: () => setHover(false),
      }
    : {}

  // SATU grup induk: brioche + pita goreng + glasir + tetesan + seluruh topping instanced
  const donut = (
    <group ref={masterDonutGroup} matrixAutoUpdate={false} {...heroEvents}>
      <DonutBody flavor={flavor} quality={quality} instant={isRender} glbUrl={glbUrl} fade={isHero ? fade : undefined} />
      <Toppings flavor={flavor} splat={isHero && progress ? { progress, pose: poseAt, glass } : undefined} />
    </group>
  )

  let stage: ReactNode = donut
  if (mode === 'showcase' && !reduced) {
    stage = (
      <PresentationControls global={false} cursor={false} snap speed={1.6} polar={[-0.6, 0.6]} azimuth={[-Math.PI, Math.PI]}>
        {donut}
      </PresentationControls>
    )
  }

  return (
    <>
      <Studio rim={flavor.light} instant={isRender} />
      {stage}
      {mode !== 'render-top' && (
        <group ref={shadow} position={[layout.x0, layout.y0 - layout.s0 * 1.0, 0]}>
          <ContactShadows
            opacity={0.35}
            blur={2.4}
            scale={layout.s0 * 4.6}
            far={layout.s0 * 2}
            resolution={quality === 'high' ? 512 : 256}
            color="#3B1F14"
          />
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
  const hero = props.mode === 'hero'
  return (
    <div ref={wrap} className="size-full">
      <Canvas
        dpr={props.preserveDrawingBuffer ? 1 : high ? [1, 2] : [1, 1.5]}
        camera={hero ? { position: [0, 0, HERO_CAM_Z], fov: HERO_FOV, near: 0.05 } : { position: [0, 0, 8], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: high ? 'high-performance' : 'default', preserveDrawingBuffer: props.preserveDrawingBuffer }}
        frameloop={visible ? 'always' : 'never'}
        eventSource={hero ? (props.eventSource as RefObject<HTMLElement>) : undefined}
        eventPrefix={hero ? 'client' : 'offset'}
        aria-hidden="true"
      >
        <Rig {...props} />
      </Canvas>
    </div>
  )
}
