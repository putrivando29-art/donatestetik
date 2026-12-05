import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { Flavor } from '../../lib/flavors'
import { smoothstep, throwPhase } from '../../lib/throwSplat'
import { createToppings, type ToppingParticle } from './donutGeometry'

/** Matriks dunia masterDonutGroup sebagai fungsi murni progres scroll. */
export type PoseFn = (progress: number, out: THREE.Matrix4) => THREE.Matrix4

/** Bidang "kaca layar" tempat topping menempel setelah tumbukan (koordinat dunia). */
export interface GlassPlane {
  z: number
  halfW: number
  halfH: number
  /** skala dunia topping saat menempel di kaca */
  scale: number
}

export interface SplatConfig {
  progress: MutableRefObject<number>
  pose: PoseFn
  glass: MutableRefObject<GlassPlane>
}

interface Props {
  flavor: Flavor
  /** Hanya Hero: koreografi lempar -> splat -> melorot. Tanpa ini topping selalu terkunci di glasir. */
  splat?: SplatConfig
}

const _m = new THREE.Matrix4()
const _inv = new THREE.Matrix4()
const _w = new THREE.Matrix4()
const _p = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _t = new THREE.Quaternion()
const _lp = new THREE.Vector3()

/** Parameter tumbukan deterministik per butir (diturunkan dari data seeded topping). */
function impactOf(pt: ToppingParticle) {
  pt.local.decompose(_lp, _q, _s)
  const k1 = (pt.fallSpeed - 2.8) / 2.4 // 0..1
  const k2 = (pt.tumbleSpeed - 2) / 4 // 0..1
  return {
    /** dilepas dari glasir pada p 0.36-0.42 */
    threshold: 0.36 + ((pt.releaseThreshold - 0.12) / 0.24) * 0.06,
    /** arah sebar radial = posisi butir di bidang donat */
    angle: Math.atan2(_lp.z, _lp.x) + pt.driftX * 0.35,
    radius: 0.28 + k1 * 0.78,
    /** kecepatan melorot (fraksi tinggi layar pada t3 = 1) */
    slide: 0.15 + k2 * 0.45,
  }
}

/**
 * 44 topping instanced, SELALU anak dari masterDonutGroup (koordinat lokal donat),
 * jadi ikut setiap rotasi/drag/skala grup induk.
 * Di Hero, setelah tumbukan, matriks lokal tiap butir dihitung sebagai
 * inverse(pose grup) x posisi-dunia-di-kaca, sehingga butir tetap milik grup namun tampak menempel di kaca.
 */
export function Toppings({ flavor, splat }: Props) {
  const set = useMemo(() => createToppings(flavor.toppingType, flavor.toppings), [flavor.toppingType, flavor.toppings])
  const impacts = useMemo(() => new Map(set.particles.map((pt) => [pt, impactOf(pt)])), [set])
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])

  useEffect(() => () => set.groups.forEach((g) => g.geometry.dispose()), [set])

  useLayoutEffect(() => {
    set.particles.forEach((pt) => {
      const mesh = meshes.current[pt.group]
      if (!mesh) return
      mesh.setColorAt(pt.slot, pt.color)
      mesh.setMatrixAt(pt.slot, pt.local)
    })
    meshes.current.forEach((m) => {
      if (!m) return
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    })
  }, [set])

  useFrame(() => {
    if (!splat) return
    const p = splat.progress.current
    const { t3 } = throwPhase(p)
    const g = splat.glass.current
    _inv.copy(splat.pose(p, _m)).invert()
    for (const pt of set.particles) {
      const mesh = meshes.current[pt.group]
      if (!mesh) continue
      const im = impacts.get(pt)!
      if (p <= im.threshold) {
        mesh.setMatrixAt(pt.slot, pt.local)
        continue
      }
      // pose dunia saat lepas dari glasir (murni fungsi progres)
      splat.pose(im.threshold, _w).multiply(pt.local).decompose(_p, _q, _s)
      const e = smoothstep(im.threshold, im.threshold + 0.1, p)
      const gx = Math.cos(im.angle) * im.radius * g.halfW
      const gy = Math.sin(im.angle) * im.radius * g.halfH - im.slide * 2 * g.halfH * t3
      _p.set(_p.x + (gx - _p.x) * e, _p.y + (gy - _p.y) * e, _p.z + (g.z - _p.z) * e)
      // sedikit sway saat terseret cairan kental
      _p.x += Math.sin(t3 * 5 + pt.slot) * 0.025 * t3
      const sc = _s.x + (g.scale - _s.x) * e
      _t.setFromAxisAngle(pt.tumbleAxis, e * 1.4 + t3 * pt.tumbleSpeed * 0.3)
      _q.premultiply(_t)
      _w.compose(_p, _q, _s.set(sc, sc, sc))
      mesh.setMatrixAt(pt.slot, _m.multiplyMatrices(_inv, _w))
    }
    meshes.current.forEach((m) => {
      if (m) m.instanceMatrix.needsUpdate = true
    })
  })

  return (
    <>
      {set.groups.map((g, i) => (
        <instancedMesh
          key={`${flavor.toppingType}-${i}`}
          ref={(m) => {
            meshes.current[i] = m
          }}
          args={[g.geometry, undefined, g.count]}
          frustumCulled={false}
          castShadow
        >
          <meshPhysicalMaterial roughness={g.roughness} metalness={g.metalness} clearcoat={g.clearcoat} clearcoatRoughness={0.1} />
        </instancedMesh>
      ))}
    </>
  )
}
