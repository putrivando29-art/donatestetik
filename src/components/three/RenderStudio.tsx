import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { flavors, type FlavorId } from '../../lib/flavors'
import { DonutModel } from './DonutModel'
import { Studio } from './Studio'

declare global {
  interface Window {
    __renderResult?: string
  }
}

/**
 * Halaman render statis: /?render=chocolate&view=angle
 * Dipakai scripts/render-donuts.mjs untuk membuat public/renders/*.webp.
 */
export default function RenderStudio() {
  const params = new URLSearchParams(location.search)
  const id = (params.get('render') as FlavorId) || 'chocolate'
  const view = params.get('view') === 'top' ? 'top' : 'angle'
  const flavor = flavors.find((f) => f.id === id) ?? flavors[0]
  const [frames, setFrames] = useState(0)
  const camera = view === 'top' ? { position: [0, 6.2, 0.001] as const, fov: 36 } : { position: [0, 3.1, 4.6] as const, fov: 37 }

  return (
    <div style={{ width: 900, height: 900, background: 'transparent' }}>
      <Canvas
        dpr={1}
        camera={{ position: [...camera.position], fov: camera.fov }}
        gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }}
        onCreated={({ camera: c }) => c.lookAt(0, view === 'top' ? 0 : -0.15, 0)}
      >
        <Studio rim={flavor.light} instant />
        <group rotation={[0, view === 'top' ? 0.4 : -0.5, 0]}>
          <DonutModel
            flavor={flavor.id}
            instant
            onReady={() => {
              // tunggu beberapa frame agar environment & shadow selesai
              let n = 0
              const tick = () => {
                n++
                setFrames(n)
                if (n < 20) requestAnimationFrame(tick)
                else {
                  const canvas = document.querySelector('canvas')!
                  window.__renderResult = canvas.toDataURL('image/webp', 0.9)
                }
              }
              requestAnimationFrame(tick)
            }}
          />
        </group>
      </Canvas>
      <span hidden>{frames}</span>
    </div>
  )
}
