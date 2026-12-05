import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { flavorById, type FlavorId } from '../../lib/flavors'
import { createDoughGeometry, createDrizzle, createGlazeGeometry, createToppings, type Quality } from './donutGeometry'
import { getDoughTexture } from './textures'

const GLB_URL = '/models/donut.glb'

/**
 * Cek apakah /models/donut.glb benar-benar ada. Fallback SPA di Vercel/Netlify
 * mengembalikan index.html dengan status 200, jadi yang dicek adalah magic bytes "glTF".
 */
let glbProbe: Promise<string | null> | null = null
function probeGlb(): Promise<string | null> {
  glbProbe ??= fetch(GLB_URL)
    .then(async (res) => {
      if (!res.ok) return null
      const buf = await res.arrayBuffer()
      const head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength))
      const magic = String.fromCharCode(...head)
      if (magic !== 'glTF') return null
      return URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }))
    })
    .catch(() => null)
  return glbProbe
}

interface DonutProps {
  flavor: FlavorId
  quality?: Quality
  /** Lompati transisi warna (dipakai render statis). */
  instant?: boolean
  onReady?: () => void
}

export function DonutModel({ flavor, quality, instant, onReady }: DonutProps) {
  const [glb, setGlb] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    probeGlb().then((url) => alive && setGlb(url))
    return () => {
      alive = false
    }
  }, [])
  if (glb === undefined) return null
  return glb ? (
    <GlbDonut url={glb} flavor={flavor} instant={instant} onReady={onReady} />
  ) : (
    <ProceduralDonut flavor={flavor} quality={quality} instant={instant} onReady={onReady} />
  )
}

/** Decoder Draco disajikan lokal dari /draco/ (tanpa CDN pihak ketiga). */
const DRACO_PATH = '/draco/'
const GLAZE_NAME = /glaze|icing|frosting|glasir/i

/**
 * Model .glb buatan sendiri. Material yang namanya mengandung "glaze"/"icing"/"frosting"/"glasir"
 * diwarnai ulang mengikuti preset rasa, sehingga theme switcher tetap bekerja.
 */
function GlbDonut({ url, flavor, instant, onReady }: { url: string; flavor: FlavorId; instant?: boolean; onReady?: () => void }) {
  const { scene } = useGLTF(url, DRACO_PATH)
  const target = useMemo(() => new THREE.Color(flavorById[flavor].glaze3d), [flavor])
  const { model, glazeMats } = useMemo(() => {
    const clone = scene.clone(true)
    const found: THREE.MeshStandardMaterial[] = []
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const next = mats.map((m) => {
        if (!GLAZE_NAME.test(m.name) && !GLAZE_NAME.test(mesh.name)) return m
        const copy = (m as THREE.MeshStandardMaterial).clone()
        if ('color' in copy) found.push(copy)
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
    return { model: clone, glazeMats: found }
  }, [scene])
  useLayoutEffect(() => {
    if (instant) glazeMats.forEach((m) => m.color.copy(target))
  }, [instant, target, glazeMats])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 6)
    glazeMats.forEach((m) => m.color.lerp(target, k))
  })
  useReadySignal(onReady)
  return <primitive object={model} />
}

function useReadySignal(onReady?: () => void) {
  const fired = useRef(false)
  useFrame(() => {
    if (!fired.current) {
      fired.current = true
      onReady?.()
    }
  })
}

function ProceduralDonut({ flavor, quality = 'high', instant, onReady }: DonutProps) {
  const f = flavorById[flavor]
  const dough = useMemo(() => createDoughGeometry(quality), [quality])
  const glaze = useMemo(() => createGlazeGeometry(quality), [quality])
  const drizzle = useMemo(() => createDrizzle(quality), [quality])
  useEffect(() => () => [dough, glaze, drizzle].forEach((g) => g.dispose()), [dough, glaze, drizzle])
  const toppings = useMemo(() => createToppings(flavor, f.toppings), [flavor, f.toppings])
  const doughTex = useMemo(() => getDoughTexture(), [])

  const glazeMat = useRef<THREE.MeshPhysicalMaterial>(null)
  const target = useMemo(() => new THREE.Color(f.glaze3d), [f.glaze3d])
  const inst = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = inst.current
    if (!mesh) return
    toppings.matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
    toppings.colors.forEach((c, i) => mesh.setColorAt(i, c))
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [toppings])

  useLayoutEffect(() => {
    if (instant && glazeMat.current) glazeMat.current.color.copy(target)
  }, [instant, target])

  useFrame((_, dt) => {
    const m = glazeMat.current
    if (m && !instant) m.color.lerp(target, 1 - Math.exp(-dt * 6))
  })
  useReadySignal(onReady)

  return (
    <group>
      <mesh geometry={dough} castShadow receiveShadow>
        <meshStandardMaterial
          color="#D89A5B"
          vertexColors
          map={doughTex}
          bumpMap={doughTex}
          bumpScale={1.6}
          roughness={0.78}
          metalness={0.02}
        />
      </mesh>
      <mesh geometry={glaze} castShadow>
        <meshPhysicalMaterial
          ref={glazeMat}
          color={instant ? f.glaze3d : '#3B1F14'}
          roughness={0.14}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
      <instancedMesh
        key={flavor}
        ref={inst}
        args={[toppings.geometry, undefined, toppings.count]}
        castShadow
      >
        <meshStandardMaterial roughness={toppings.roughness} metalness={0} />
      </instancedMesh>
      {flavor === 'caramel' && (
        <mesh geometry={drizzle}>
          <meshPhysicalMaterial color="#7A3E10" roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
      )}
    </group>
  )
}
