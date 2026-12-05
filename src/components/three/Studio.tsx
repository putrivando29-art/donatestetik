import { Environment } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import cityExr from '@pmndrs/assets/hdri/city.exr'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface Props {
  rim?: string
  instant?: boolean
}

/**
 * Pencahayaan: environment "city" (HDR yang sama dengan preset="city" drei, tetapi dibundel lokal dari
 * @pmndrs/assets agar tidak bergantung CDN saat runtime), key light hangat, dan dua rim light
 * yang warnanya berpindah halus mengikuti rasa.
 */
export function Studio({ rim = '#F4C382', instant }: Props) {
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
      <Environment files={cityExr} environmentIntensity={0.55} />
      <ambientLight intensity={0.06} color="#FAF3EB" />
      <directionalLight position={[3.5, 5, 4]} intensity={1.1} color="#FFF1DE" />
      <spotLight ref={a} position={[-3.4, 2.8, -4]} angle={0.6} penumbra={0.8} intensity={42} color={rim} />
      <spotLight ref={b} position={[3.8, 1.4, -3.4]} angle={0.7} penumbra={1} intensity={18} color={rim} />
    </>
  )
}
