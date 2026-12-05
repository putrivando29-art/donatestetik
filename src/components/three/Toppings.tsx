import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Flavor } from '../../lib/flavors'
import { createToppings, type ToppingParticle } from './donutGeometry'

export type PoseFn = (progress: number, out: THREE.Matrix4) => THREE.Matrix4

interface Props {
  flavor: Flavor
  /** Pose donat (world) sebagai fungsi progres scroll. */
  pose: PoseFn
  /** Progres koreografi 0..1 (null = selalu menempel). */
  progress: { current: number } | null
}

const _m = new THREE.Matrix4()
const _p = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _t = new THREE.Quaternion()

/**
 * 44 topping instanced. Menempel di glasir selama progress <= releaseThreshold,
 * lalu rontok: y -= fallSpeed * u^2, bergoyang ke samping, dan berputar di udara.
 * Saat scroll kembali, topping tertarik lagi ke posisinya (murni fungsi dari progres).
 */
export function Toppings({ flavor, pose, progress }: Props) {
  const set = useMemo(() => createToppings(flavor.toppingType, flavor.toppings), [flavor.toppingType, flavor.toppings])
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])
  // pose saat partikel dilepas; dibekukan agar serpihan yang jatuh tidak ikut berputar bersama donat
  const frozen = useRef(new Map<ToppingParticle, THREE.Matrix4>())

  useEffect(() => () => set.groups.forEach((g) => g.geometry.dispose()), [set])

  useLayoutEffect(() => {
    frozen.current.clear()
    set.particles.forEach((pt) => meshes.current[pt.group]?.setColorAt(pt.slot, pt.color))
    meshes.current.forEach((m) => {
      if (m?.instanceColor) m.instanceColor.needsUpdate = true
    })
  }, [set])

  useFrame(() => {
    const p = progress?.current ?? 0
    for (const pt of set.particles) {
      const mesh = meshes.current[pt.group]
      if (!mesh) continue
      if (p <= pt.releaseThreshold) {
        frozen.current.delete(pt)
        pose(p, _m).multiply(pt.local)
      } else {
        let base = frozen.current.get(pt)
        if (!base) {
          base = pose(pt.releaseThreshold, new THREE.Matrix4()).multiply(pt.local)
          frozen.current.set(pt, base)
        }
        const u = (p - pt.releaseThreshold) / (1 - pt.releaseThreshold)
        base.decompose(_p, _q, _s)
        _p.x += pt.driftX * u + Math.sin(u * 9 + pt.slot) * 0.06 * u
        _p.y -= pt.fallSpeed * u * u
        _p.z += Math.cos(u * 7 + pt.slot) * 0.05 * u
        _t.setFromAxisAngle(pt.tumbleAxis, pt.tumbleSpeed * u * Math.PI)
        _q.premultiply(_t)
        _m.compose(_p, _q, _s)
      }
      mesh.setMatrixAt(pt.slot, _m)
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
