import { flavors, type FlavorId } from '../../lib/flavors'
import DonutCanvas3D from './DonutCanvas3D'

declare global {
  interface Window {
    __renderResult?: string
  }
}

/**
 * Halaman render statis: /?render=chocolate&view=angle
 * Dipakai scripts/render-donuts.mjs untuk membuat public/renders/*.webp
 * dari kanvas, model, dan topping yang sama dengan Hero.
 */
export default function RenderStudio() {
  const params = new URLSearchParams(location.search)
  const id = (params.get('render') as FlavorId) || 'chocolate'
  const view = params.get('view') === 'top' ? 'top' : 'angle'
  const flavor = flavors.find((f) => f.id === id) ?? flavors[0]

  const capture = () => {
    // tunggu beberapa frame agar environment & bayangan selesai
    let n = 0
    const tick = () => {
      if (++n < 20) requestAnimationFrame(tick)
      else window.__renderResult = document.querySelector('canvas')!.toDataURL('image/webp', 0.9)
    }
    requestAnimationFrame(tick)
  }

  return (
    <div style={{ width: 900, height: 900, background: 'transparent' }}>
      <DonutCanvas3D flavor={flavor} mode={view === 'top' ? 'render-top' : 'render-angle'} quality="high" reduced preserveDrawingBuffer onReady={capture} />
    </div>
  )
}
