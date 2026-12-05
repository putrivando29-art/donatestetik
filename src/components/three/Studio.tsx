import { ContactShadows, Environment } from '@react-three/drei'
import studioExr from '@pmndrs/assets/hdri/studio.exr'

/** Pencahayaan studio bersama untuk Hero dan render statis. */
export function Studio({ rim = '#F4C382', shadowY = -0.62, shadowScale = 7 }: { rim?: string; shadowY?: number; shadowScale?: number }) {
  return (
    <>
      <Environment files={studioExr} environmentIntensity={0.62} />
      <ambientLight intensity={0.08} color="#FAF3EB" />
      <directionalLight position={[3.5, 5, 4]} intensity={1.05} color="#FFF4E6" />
      {/* rim light emas dari belakang untuk siluet glasir */}
      <spotLight position={[-3.2, 2.6, -4]} angle={0.6} penumbra={0.8} intensity={38} color={rim} />
      <spotLight position={[3.6, 1.2, -3.4]} angle={0.7} penumbra={1} intensity={16} color={rim} />
      <ContactShadows position={[0, shadowY, 0]} opacity={0.38} scale={shadowScale} blur={2.4} far={1.8} resolution={512} color="#3B1F14" />
    </>
  )
}
