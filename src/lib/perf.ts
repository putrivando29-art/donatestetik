import { useSyncExternalStore } from 'react'
import { useReducedMotion } from './motion'
import { hasWebGL } from './webgl'

/**
 * Tingkat render Hero 3D:
 *  - high   : desktop, DPR hingga 2, geometri penuh
 *  - lite   : layar < 768px, DPR hingga 1.5, geometri & bayangan lebih ringan
 *  - static : tanpa WebGL, prefers-reduced-motion, Save-Data, atau memori perangkat <= 2 GB
 *             -> gambar render statis, chunk Three.js tidak diunduh sama sekali
 */
export type RenderTier = 'high' | 'lite' | 'static'

const mobileQuery = '(max-width: 767px)'

function subscribe(cb: () => void) {
  const mq = window.matchMedia(mobileQuery)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false)
}

interface NavigatorHints {
  connection?: { saveData?: boolean }
  deviceMemory?: number
}

function constrainedDevice() {
  const nav = navigator as Navigator & NavigatorHints
  return nav.connection?.saveData === true || (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2)
}

export function useRenderTier(): RenderTier {
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  if (!hasWebGL() || reduced || constrainedDevice()) return 'static'
  return mobile ? 'lite' : 'high'
}
