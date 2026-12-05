import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { Flavor } from '../../lib/flavors'
import { createDoughGeometry, createGlazeGeometry, type Quality } from './donutGeometry'
import { getDoughTexture } from './textures'

interface BodyProps {
  flavor: Flavor
  quality: Quality
  instant?: boolean
  glbUrl: string | null
  /** Opacity roti + glasir (0..1), dibaca per frame. Topping tidak ikut memudar. */
  fade?: MutableRefObject<number>
}

/** Badan donat: brioche + glasir prosedural, atau GLB buatan sendiri bila tersedia. */
export function DonutBody({ flavor, quality, instant, glbUrl, fade }: BodyProps) {
  return glbUrl ? (
    <GlbDonut url={glbUrl} flavor={flavor} instant={instant} fade={fade} />
  ) : (
    <ProceduralBody flavor={flavor} quality={quality} instant={instant} fade={fade} />
  )
}

/** Terapkan opacity ke material; mode transparan hanya aktif saat benar-benar memudar. */
function applyFade(materials: THREE.Material[], o: number) {
  const transparent = o < 0.999
  for (const m of materials) {
    if (m.transparent !== transparent) {
      m.transparent = transparent
      m.depthWrite = !transparent
      m.needsUpdate = true
    }
    m.opacity = o
    m.visible = o > 0.001
  }
}

function useFade(materials: THREE.Material[], fade?: MutableRefObject<number>) {
  useFrame(() => {
    if (fade) applyFade(materials, fade.current)
  })
}

function useGlazeLerp(materials: THREE.MeshStandardMaterial[], hex: string, instant?: boolean) {
  const target = useMemo(() => new THREE.Color(hex), [hex])
  useLayoutEffect(() => {
    if (instant) materials.forEach((m) => m.color.copy(target))
  }, [instant, target, materials])
  useFrame((_, dt) => {
    if (instant) return
    const k = 1 - Math.exp(-dt * 7)
    materials.forEach((m) => m.color.lerp(target, k))
  })
}

function ProceduralBody({ flavor, quality, instant, fade }: Omit<BodyProps, 'glbUrl'>) {
  const dough = useMemo(() => createDoughGeometry(quality), [quality])
  const glaze = useMemo(() => createGlazeGeometry(quality), [quality])
  useEffect(() => () => [dough, glaze].forEach((g) => g.dispose()), [dough, glaze])
  const doughTex = useMemo(() => getDoughTexture(), [])
  const glazeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: flavor.glaze3d,
        roughness: 0.12,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        reflectivity: 0.9,
      }),
    // material dibuat sekali; warnanya di-lerp setiap frame
    // oxlint-disable-next-line react/exhaustive-deps
    [],
  )
  const doughMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, map: doughTex, bumpMap: doughTex, bumpScale: 1.4, roughness: 0.76, metalness: 0.02 }),
    [doughTex],
  )
  useEffect(() => () => [glazeMat, doughMat].forEach((m) => m.dispose()), [glazeMat, doughMat])
  const mats = useMemo(() => [glazeMat], [glazeMat])
  const all = useMemo(() => [doughMat, glazeMat], [doughMat, glazeMat])
  useGlazeLerp(mats, flavor.glaze3d, instant)
  useFade(all, fade)
  return (
    <group>
      <mesh geometry={dough} material={doughMat} castShadow receiveShadow />
      <mesh geometry={glaze} material={glazeMat} castShadow />
    </group>
  )
}

/** Decoder Draco disajikan lokal dari /draco/ (tanpa CDN pihak ketiga). */
const DRACO_PATH = '/draco/'
const GLAZE_NAME = /glaze|icing|frosting|glasir/i

/** GLB buatan sendiri; material bernama glaze/icing/frosting/glasir diwarnai ulang mengikuti rasa. */
function GlbDonut({ url, flavor, instant, fade }: { url: string; flavor: Flavor; instant?: boolean; fade?: MutableRefObject<number> }) {
  const { scene } = useGLTF(url, DRACO_PATH)
  const { model, glazeMats, allMats } = useMemo(() => {
    const clone = scene.clone(true)
    const found: THREE.MeshStandardMaterial[] = []
    const every: THREE.Material[] = []
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const next = list.map((m) => {
        // salinan agar opacity per-instance tidak mengubah cache GLTF
        const copy = (m as THREE.MeshStandardMaterial).clone()
        every.push(copy)
        if ((GLAZE_NAME.test(m.name) || GLAZE_NAME.test(mesh.name)) && 'color' in copy) found.push(copy)
        return copy
      })
      mesh.material = Array.isArray(mesh.material) ? next : next[0]
    })
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const k = 2.9 / Math.max(size.x, size.z, 0.0001)
    clone.position.sub(center.multiplyScalar(k))
    clone.scale.setScalar(k)
    return { model: clone, glazeMats: found, allMats: every }
  }, [scene])
  useGlazeLerp(glazeMats, flavor.glaze3d, instant)
  useFade(allMats, fade)
  return <primitive object={model} />
}
