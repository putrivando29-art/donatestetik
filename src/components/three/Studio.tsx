import { ContactShadows, Environment } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import studioExr from '@pmndrs/assets/hdri/studio.exr'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface Props {
  rim?: string
  shadowY?: number
  shadowScale?: number
  shadowResolution?: number
  /** Lompati transisi warna rim (render statis). */
  instant?: boolean
}

/** Pencahayaan studio bersama untuk Hero dan render statis. Warna rim berpindah halus antar tema. */
export function Studio({ rim = '#F4C382', shadowY = -0.62, shadowScale = 7, shadowResolution = 512, instant }: Props) {
  const a = useRef<THREE.SpotLight>(null)
  const b = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => new THREE.Color(rim), [rim])
  useLayoutEffect(() => {
    if (instant) {
      a.current?.color.copy(target)
      b.current?.color.copy(target)
    }
  }, [instant, target])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 5)
    a.current?.color.lerp(target, k)
    b.current?.color.lerp(target, k)
  })
  return (
    <>
      <Environment files={studioExr} environmentIntensity={0.62} />
      <ambientLight intensity={0.08} color="#FAF3EB" />
      <directionalLight position={[3.5, 5, 4]} intensity={1.05} color="#FFF4E6" />
      {/* rim light dari belakang untuk siluet glasir */}
      <spotLight ref={a} position={[-3.2, 2.6, -4]} angle={0.6} penumbra={0.8} intensity={38} color={rim} />
      <spotLight ref={b} position={[3.6, 1.2, -3.4]} angle={0.7} penumbra={1} intensity={16} color={rim} />
      <ContactShadows position={[0, shadowY, 0]} opacity={0.38} scale={shadowScale} blur={2.4} far={1.8} resolution={shadowResolution} color="#3B1F14" />
    </>
  )
}
